import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { generateKeyPairSync, sign, createHash } from 'node:crypto';
import { createAI, openStore } from './ai.js';
import { createCommunity, openCommunityStore } from './community.js';
import { createLogin } from './login.js';

const db = openStore(':memory:');
openCommunityStore(db);
const config = { AI_DAILY_LIMIT: '2', API_KEY: 'test-secret', BASE_URL: 'https://example.invalid/v1/', MODEL_NAME: 'test', AI_ORIGIN: 'https://school.invalid' };
const question = { page: 'sam', chapter: '哪些子串可以合并', context: 'abcbc', quote: '结束位置', question: '是什么意思？', history: [] };
let count = 0, last, release, markPending;
const started = new Promise(resolve => { markPending = resolve; });
async function request(url, options) {
  count++;
  last = { url, ...options, body: JSON.parse(options.body) };
  if (last.body.messages.at(-1).content.endsWith('错误')) return new Response(config.API_KEY, { status: 500 });
  if (last.body.messages.at(-1).content.endsWith('等待')) await new Promise(resolve => { release = resolve; markPending(); });
  return Response.json({ choices: [{ message: { content: '位置为 3 和 5。' } }] });
}
const issuer = 'https://login.0xcjy.top';
config.OIDC_CLIENT_ID = 'oi-tutorial';
config.OIDC_CLIENT_SECRET = 'mock-secret';
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test', alg: 'RS256', use: 'sig' };
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
let authorization;
async function oidcTransport(url, options) {
  if (String(url) === issuer + '/.well-known/jwks.json') return Response.json({ keys: [jwk] });
  assert.equal(String(url), issuer + '/oauth/token');
  const body = new URLSearchParams(options.body);
  assert.equal(body.get('redirect_uri'), config.AI_ORIGIN + '/api/ai/callback');
  assert.equal(body.get('client_secret'), 'mock-secret');
  assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'), authorization.get('code_challenge'));
  const sub = body.get('code'), now = Math.floor(Date.now() / 1000);
  const data = encode({ alg: 'RS256', kid: 'test' }) + '.' + encode({
    iss: issuer, aud: config.OIDC_CLIENT_ID, sub, iat: now, exp: now + 300,
    nonce: sub === 'bad-nonce' ? 'different' : authorization.get('nonce')
  });
  const signature = sign('sha256', Buffer.from(data), privateKey);
  if (sub === 'bad-signature') signature[0] ^= 1;
  return Response.json({ token_type: 'Bearer', access_token: 'test', id_token: data + '.' + signature.toString('base64url') });
}
const dev = createAI({ db, config, local: true, request });
const localCommunity = createCommunity({ db, login: null, config, local: true });
// Use the very same login object that owns the authenticated OIDC sessions.
const prodLogin = createLogin(config, oidcTransport);
const prod = createAI({ db, config, request, login: prodLogin });
const productionCommunity = createCommunity({ db, login: prodLogin, config });
let handler = dev;
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path.startsWith('/api/comments') || path.startsWith('/api/feedback') || path.startsWith('/api/community/')) {
    return (handler === dev ? localCommunity : productionCommunity)(req, res, path);
  }
  return handler(req, res, path);
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const base = `http://127.0.0.1:${server.address().port}`;
async function call(status, data, token = '', path = '', origin = handler === dev ? base : config.AI_ORIGIN) {
  const response = await fetch(`${base}/api/ai${path}`, {
    method: data ? 'POST' : 'GET', headers: { origin, cookie: token, 'content-type': 'application/json' }, body: JSON.stringify(data)
  });
  const payload = await response.json();
  assert.equal(response.status, status, JSON.stringify(payload));
  assert.ok(!JSON.stringify(payload).includes(config.API_KEY));
  return { ...payload, cookie: response.headers.get('set-cookie') };
}
async function communityCall(path, status, data, token = '', method = data ? 'POST' : 'GET', origin = handler === dev ? base : config.AI_ORIGIN) {
  const response = await fetch(`${base}${path}`, {
    method, headers: { origin, cookie: token, ...(data ? { 'content-type': 'application/json' } : {}) },
    ...(data ? { body: JSON.stringify(data) } : {})
  });
  const payload = await response.json();
  assert.equal(response.status, status, JSON.stringify(payload));
  return { ...payload, cookie: response.headers.get('set-cookie') };
}
try {
  assert.equal((await call(200)).remaining, 2);
  await call(403, question, '', '', 'https://other.invalid');
  await call(400, { ...question, question: ' ' });
  await call(400, { ...question, history: [{ role: 'system', content: 'ignored' }] });
  await call(413, { ...question, context: 'a'.repeat(140000) });
  assert.equal(count, 0);
  await call(502, { ...question, question: '错误' });
  assert.equal((await call(200)).remaining, 2);
  const success = await call(200, question);
  assert.equal(success.remaining, 1);
  assert.equal(last.url, 'https://example.invalid/v1/chat/completions');
  assert.equal(last.headers.Authorization, 'Bearer test-secret');
  assert.match(last.body.messages.at(-1).content, /后缀自动机.*哪些子串可以合并[\s\S]*abcbc[\s\S]*结束位置/);
  const pending = call(200, { ...question, question: '等待' });
  await Promise.race([started, pending.then(() => assert.fail('未触发并发测试'))]);
  try { await call(409, question); } finally { release(); await pending; }
  await call(429, question);
  assert.equal(count, 3);
  handler = prod;
  assert.equal((await call(200)).loggedIn, false);
  await call(401, { ...question, user: 'alice' });
  await call(403, { page: 'sam' }, '', '/login', 'https://other.invalid');
  const signin = async (name, community = false) => {
    const { url, cookie } = community ? await communityCall('/api/community/login', 200, { page: 'sam' }) : await call(200, { page: 'sam' }, '', '/login');
    const target = community ? '/sam.html?communityLogin=' : '/sam.html?aiLogin=';
    assert.equal(new URL(url).origin, issuer);
    authorization = new URL(url).searchParams;
    assert.equal(authorization.get('code_challenge_method'), 'S256');
    assert.equal(authorization.get('scope'), 'openid');
    assert.ok(!url.includes(config.OIDC_CLIENT_SECRET));
    const callback = state => fetch(`${base}/api/ai/callback?code=${name}&state=${state}`, {
      redirect: 'manual', headers: { cookie: cookie.split(';')[0] }
    });
    const state = authorization.get('state');
    assert.equal((await callback('other')).headers.get('location'), target + 'failed');
    const response = await callback(state);
    assert.equal(response.status, 303);
    const session = response.headers.getSetCookie().find(v => v.startsWith('__Host-oi_session='));
    if (name.startsWith('bad-')) {
      assert.equal(response.headers.get('location'), target + 'failed');
      assert.equal(session, undefined);
      return;
    }
    assert.equal(response.headers.get('location'), target + 'ok');
    assert.match(session, /HttpOnly; Secure; SameSite=Lax/);
    assert.equal((await callback(state)).headers.get('location'), '/index.html?aiLogin=failed');
    return session.split(';')[0];
  };
  await signin('bad-nonce');
  await signin('bad-signature');
  const alice = await signin('alice'), bob = await signin('bob', true);
  assert.equal((await communityCall('/api/community/status', 200)).loggedIn, false);
  assert.equal((await communityCall('/api/community/status', 200, null, alice)).loggedIn, true);
  await communityCall('/api/comments', 400, { page: 'missing', body: '未知文章' }, alice);
  await communityCall('/api/comments', 400, { page: 'sam', body: '<script>alert(1)</script>\u0007' }, alice);
  const first = await communityCall('/api/comments', 201, { page: 'sam', body: ' <script>只是普通文本</script> ' }, alice);
  const second = await communityCall('/api/comments', 201, { page: 'sam', body: '第二条' }, bob);
  assert.equal(first.body, '<script>只是普通文本</script>');
  const firstPage = await communityCall('/api/comments?page=sam&before='+second.id, 200);
  assert.equal(firstPage.items[0].body, first.body);
  assert.equal(firstPage.items[0].mine, false);
  const alicePage = await communityCall('/api/comments?page=sam', 200, null, alice);
  assert.deepEqual(alicePage.items.map(item => item.mine), [false, true]);
  const bobComment = await communityCall('/api/comments/'+first.id, 404, null, bob, 'DELETE');
  assert.match(bobComment.error, /不存在/);
  await communityCall('/api/comments/'+first.id, 200, null, alice, 'DELETE');
  assert.equal((await communityCall('/api/comments?page=sam', 200)).items.length, 1);
  await communityCall('/api/feedback', 403, { page: 'sam', kind: 'site', body: '越源反馈' }, alice, 'POST', 'https://attacker.invalid');
  const feedback = await communityCall('/api/feedback', 201, { page: 'sam', kind: 'typo', body: '后缀自动机：变量 $x$' }, alice);
  assert.equal(feedback.received, true);
  assert.match(db.prepare('SELECT body FROM feedback WHERE id=?').get(feedback.id).body, /变量/);
  assert.equal((await communityCall('/api/comments?page=sam', 200)).items.some(c => c.body.includes('变量')), false);
  await call(200, question, alice);
  assert.equal((await call(200, question, alice)).remaining, 0);
  await call(429, question, await signin('alice'));
  assert.equal((await call(200, question, bob)).remaining, 1);
  await call(200, {}, bob, '/logout');
  assert.equal((await communityCall('/api/community/status', 200, null, bob)).loggedIn, false);
  await call(401, question, bob);
  db.exec("UPDATE usage SET day='2000-01-01'");
  assert.equal((await call(200, question, alice)).remaining, 1);
  await call(200, {}, alice, '/logout');
  await call(401, question, alice);
  console.log('AI/社区：OIDC、PKCE、评论与反馈登录、归属、分页、隐私、同源、边界和额度测试通过');
} finally {
  server.close();
  db.close();
}
