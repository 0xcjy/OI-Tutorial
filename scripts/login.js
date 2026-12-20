import * as oidc from 'openid-client';
import { createHash, randomBytes } from 'node:crypto';
import { pages } from './catalog.js';

const issuer = 'https://login.0xcjy.top';
const callback = '/api/ai/callback';
const flowCookie = '__Host-oi_flow';
const sessionCookie = '__Host-oi_session';
const ttl = 12 * 3600;
const random = () => randomBytes(32).toString('base64url');
const cookie = (key, value, age) => `${key}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const readCookie = (req, key) => req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(key + '='))?.slice(key.length + 1);

export function createLogin({ AI_ORIGIN, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET }, transport) {
  if (!OIDC_CLIENT_ID || !OIDC_CLIENT_SECRET) return null;
  const client = new oidc.Configuration({
    issuer, authorization_endpoint: issuer + '/oauth/authorize', token_endpoint: issuer + '/oauth/token',
    jwks_uri: issuer + '/.well-known/jwks.json', id_token_signing_alg_values_supported: ['RS256']
  }, OIDC_CLIENT_ID, { client_secret: OIDC_CLIENT_SECRET, id_token_signed_response_alg: 'RS256' }, oidc.ClientSecretPost());
  oidc.enableNonRepudiationChecks(client);
  if (transport) client[oidc.customFetch] = transport;
  client.timeout = 12;
  const flows = new Map(), sessions = new Map();
  const redirect = AI_ORIGIN + callback;
  function prune(map) {
    for (const [id, item] of map) {
      if (item.expires <= Date.now()) map.delete(id);
    }
  }
  return {
    user(req) {
      prune(sessions);
      return sessions.get(readCookie(req, sessionCookie))?.user;
    },
    logout(req, res) {
      sessions.delete(readCookie(req, sessionCookie));
      flows.delete(readCookie(req, flowCookie));
      res.setHeader('Set-Cookie', [cookie(sessionCookie, '', 0), cookie(flowCookie, '', 0)]);
    },
    async start(req, res, page, intent = 'ai') {
      const file = pages.find(p => p.id === page)?.file || 'index.html';
      if (!['ai', 'community'].includes(intent)) throw Error('Invalid login intent');
      const state = oidc.randomState(), nonce = oidc.randomNonce(), verifier = oidc.randomPKCECodeVerifier();
      const url = oidc.buildAuthorizationUrl(client, {
        response_type: 'code', redirect_uri: redirect, scope: 'openid', state, nonce,
        code_challenge_method: 'S256', code_challenge: await oidc.calculatePKCECodeChallenge(verifier)
      });
      prune(flows);
      flows.delete(readCookie(req, flowCookie));
      if (flows.size >= 2048) flows.delete(flows.keys().next().value);
      const id = random();
      flows.set(id, { state, nonce, verifier, file, intent, expires: Date.now() + 600000 });
      res.setHeader('Set-Cookie', cookie(flowCookie, id, 600));
      return url.href;
    },
    async finish(req, res) {
      const id = readCookie(req, flowCookie);
      const flow = flows.get(id);
      const url = new URL(redirect);
      url.search = new URL(req.url, AI_ORIGIN).search;
      const cookies = [];
      let result = 'failed';
      if (flow && flow.expires > Date.now() && url.searchParams.get('state') === flow.state) {
        flows.delete(id);
        cookies.push(cookie(flowCookie, '', 0));
        try {
          const tokens = await oidc.authorizationCodeGrant(client, url, {
            pkceCodeVerifier: flow.verifier, expectedState: flow.state, expectedNonce: flow.nonce, idTokenExpected: true
          });
          const { iss, sub } = tokens.claims();
          if (!sub || typeof sub !== 'string') throw Error('Missing subject');
          const user = 'oidc:' + createHash('sha256').update(JSON.stringify([iss, sub])).digest('hex');
          const key = random();
          sessions.delete(readCookie(req, sessionCookie));
          prune(sessions);
          sessions.set(key, { user, expires: Date.now() + ttl * 1000 });
          cookies.push(cookie(sessionCookie, key, ttl));
          result = 'ok';
        } catch {
          if (url.searchParams.get('error') === 'access_denied') result = 'cancelled';
        }
      }
      if (cookies.length) res.setHeader('Set-Cookie', cookies);
      res.writeHead(303, { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
        Location: `/${flow?.file || 'index.html'}?${flow?.intent === 'community' ? 'communityLogin' : 'aiLogin'}=${result}` }).end();
    }
  };
}
