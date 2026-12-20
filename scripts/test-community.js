import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import { createAI, openStore } from './ai.js';
import { pages } from './catalog.js';
import { createCommunity, openCommunityStore } from './community.js';
import { createLogin } from './login.js';

const db = openCommunityStore(openStore(':memory:'));
const config = { AI_ORIGIN: 'https://example.test' };
const { id: page, file } = pages[0];
const list = `/api/comments?page=${encodeURIComponent(page)}`;
const comment = { page, body: '  第一条评论  ' };
const feedback = { page, kind: 'typo', body: '私密纠错信息' };
const login = { user: req => req.reader };
const community = createCommunity({ db, config, login });

async function call(url, expected, { handler = community, reader, method = 'GET', body, headers } = {}) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))]);
  req.headers = {
    ...(method !== 'GET' && { origin: config.AI_ORIGIN }),
    ...(body !== undefined && { 'content-type': 'application/json' }),
    ...headers
  };
  Object.assign(req, { url, method, reader });
  const res = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    writeHead(status, fields) { this.status = status; Object.assign(this.headers, fields); return this; },
    end(text) { this.data = text && JSON.parse(text); }
  };
  await handler(req, res, url.split('?')[0]);
  assert.equal(res.status, expected, `${method} ${url}: ${JSON.stringify(res.data)}`);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  return res;
}

try {
  for (const args of [{ login: null }, { local: true, login }, { config: {}, login }]) {
    const handler = createCommunity({ db, config, ...args });
    const status = { loggedIn: false, loginAvailable: false };
    assert.deepEqual((await call('/api/community/status', 200, { handler, reader: 'A' })).data, status);
    assert.deepEqual((await call(list, 200, { handler })).data, { ...status, items: [], nextBefore: null });
    await call('/api/community/login', 503, { handler, method: 'POST', body: { page } });
    await call('/api/comments', 503, { handler, reader: 'A', method: 'POST', body: comment });
  }

  // Even without an AI provider, the shared callback must return to the right article and panel.
  const shared = createLogin({ ...config, OIDC_CLIENT_ID: 'test', OIDC_CLIENT_SECRET: 'test' }, async () => { throw Error('Offline test'); });
  const handler = createCommunity({ db, config, login: shared });
  const start = await call('/api/community/login', 200, { handler, method: 'POST', body: { page } });
  const params = new URL(start.data.url).searchParams;
  assert.equal(params.get('redirect_uri'), config.AI_ORIGIN + '/api/ai/callback');
  const finish = await call(`/api/ai/callback?error=access_denied&state=${params.get('state')}`, 303, {
    handler: createAI({ db, config, login: shared }), headers: { cookie: start.headers['Set-Cookie'].split(';')[0] }
  });
  assert.equal(finish.headers.Location, `/${file}?communityLogin=cancelled`);

  const submit = { method: 'POST', reader: 'A', body: comment };
  await call('/api/comments', 401, { ...submit, reader: undefined });
  await call('/api/comments', 403, { ...submit, headers: { origin: 'https://other.test' } });
  await call('/api/comments', 415, { ...submit, headers: { 'content-type': 'text/plain' } });
  await call('/api/comments', 400, { ...submit, body: { page, body: ' ' } });
  const posted = (await call('/api/comments', 201, submit)).data;
  assert.equal(posted.mine, true);
  assert.ok((await call('/api/comments', 429, submit)).headers['Retry-After'] > 0);
  assert.deepEqual((await call(list, 200)).data.items, [
    { id: posted.id, body: posted.body, createdAt: posted.createdAt, mine: false }
  ]);

  const item = `/api/comments/${posted.id}`;
  const remove = { method: 'DELETE', reader: 'A' };
  await call(item, 403, { ...remove, headers: { origin: undefined } });
  await call(item, 403, { ...remove, headers: { origin: 'https://other.test' } });
  await call(item, 401, { ...remove, reader: undefined });
  assert.deepEqual((await call(item, 200, remove)).data, { deleted: true });
  await call(item, 404, remove);
  assert.equal(db.prepare('SELECT state FROM comments WHERE id=?').get(posted.id).state, 'deleted');

  const send = { ...submit, body: feedback };
  await call('/api/feedback', 401, { ...send, reader: undefined });
  await call('/api/feedback', 400, { ...send, body: { ...feedback, kind: 'bad' } });
  const receipt = (await call('/api/feedback', 201, send)).data;
  assert.deepEqual(Object.keys(receipt).sort(), ['createdAt', 'id', 'received']);
  await call('/api/feedback', 429, send);
  await call('/api/feedback', 405, { reader: 'A' });
  assert.equal(db.prepare('SELECT author_key FROM feedback WHERE id=?').get(receipt.id).author_key, 'A');

  const insert = db.prepare('INSERT INTO comments(page_id, author_key, body, created_at, state) VALUES(?,?,?,?,?)');
  for (let i = 0; i <= 20; i++) insert.run(page, 'A', String(i), Date.now(), 'visible');
  insert.run(page, 'B', '不可见', Date.now(), 'hidden');
  const first = (await call(list, 200)).data;
  assert.equal(first.items.length, 20);
  assert.equal(first.items[0].body, '20');
  assert.equal(first.nextBefore, first.items.at(-1).id);
  const last = (await call(`${list}&before=${first.nextBefore}`, 200)).data;
  assert.deepEqual(last.items.map(item => item.body), ['0']);
  assert.equal(last.nextBefore, null);
  await call(`${list}&before=-1`, 400);
  console.log('Community tests passed.');
} finally {
  db.close();
}
