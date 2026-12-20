import { pages } from './catalog.js';

const kinds = new Set(['typo', 'content', 'site', 'other']);
const pageIds = new Set(pages.map(page => page.id));
const clean = (value, max) => typeof value === 'string' && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value) && value.trim().length > 0 && value.trim().length <= max ? value.trim() : null;
const json = (res, status, data, headers = {}) => res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }).end(JSON.stringify(data));
const fail = (res, status, error, headers) => json(res, status, { error }, headers);

export function openCommunityStore(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT, page_id TEXT NOT NULL, author_key TEXT NOT NULL,
    body TEXT NOT NULL, state TEXT NOT NULL CHECK (state IN ('visible','hidden','deleted')) DEFAULT 'visible', created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS comments_page_state_id ON comments(page_id, state, id DESC);
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT, page_id TEXT NOT NULL, author_key TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('typo','content','site','other')), body TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('open','resolved')) DEFAULT 'open', created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS feedback_status_id ON feedback(status, id DESC);`);
  return db;
}

export function createCommunity({ db, login, config, local = false }) {
  const recentComment = new Map();
  const recentFeedback = new Map();
  const interval = (map, key, ms) => {
    const now = Date.now();
    const last = map.get(key) || 0;
    if (now - last < ms) return Math.ceil((ms - now + last) / 1000);
    map.set(key, now);
    return 0;
  };
  const origin = config.AI_ORIGIN;
  const loginAvailable = !local && !!login && URL.canParse(origin) && origin.startsWith('https://') && new URL(origin).origin === origin;
  return async (req, res, path) => {
    try {
      const method = req.method || 'GET';
      const user = loginAvailable ? login.user(req) : null;
      const status = { loggedIn: !!user, loginAvailable };
      if (path === '/api/community/status' && method === 'GET') return json(res, 200, status);
      if (method === 'GET' && path === '/api/comments') {
        const query = new URL(req.url, 'http://localhost').searchParams;
        const page = query.get('page');
        const before = Number(query.get('before') || Number.MAX_SAFE_INTEGER);
        if (!pageIds.has(page) || !Number.isSafeInteger(before) || before < 1) return fail(res, 400, '文章不存在或分页游标无效。');
        const rows = db.prepare(`SELECT id, body, created_at, author_key = ? AS mine FROM comments
          WHERE page_id=? AND state='visible' AND id<? ORDER BY id DESC LIMIT 21`).all(user || null, page, before);
        const more = rows.length > 20;
        const items = rows.slice(0, 20).map(row => ({ id: row.id, body: row.body, createdAt: row.created_at, mine: !!row.mine }));
        return json(res, 200, { items, nextBefore: more ? items.at(-1).id : null, ...status });
      }
      const commentMatch = path.match(/^\/api\/comments\/(\d+)$/);
      const isLogin = path === '/api/community/login';
      if (!commentMatch && !isLogin && path !== '/api/comments' && path !== '/api/feedback') return fail(res, 404, '接口不存在。');
      if (method !== (commentMatch ? 'DELETE' : 'POST')) return fail(res, 405, '请求方法不支持。');
      if (!loginAvailable) return fail(res, 503, '登录服务暂不可用。');
      if (req.headers.origin !== origin) return fail(res, 403, '请从本站发起请求。');
      if (!isLogin && !user) return fail(res, 401, '请先登录后再操作。');
      if (commentMatch) {
        const id = Number(commentMatch[1]);
        if (!Number.isSafeInteger(id) || id < 1) return fail(res, 400, '无效的评论编号。');
        const result = db.prepare("UPDATE comments SET body='[评论已删除]', state='deleted' WHERE id=? AND author_key=? AND state<>'deleted'").run(id, user);
        return result.changes ? json(res, 200, { deleted: true }) : fail(res, 404, '评论不存在。');
      }
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return fail(res, 415, '需要 JSON 请求。');
      const limit = isLogin ? 4096 : 32 * 1024;
      let size = 0;
      const chunks = [];
      for await (const chunk of req) { if ((size += chunk.length) > limit) return fail(res, 413, '提交内容过长。'); chunks.push(chunk); }
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { return fail(res, 400, '请求格式有误。'); }
      if (isLogin) {
        if (!pageIds.has(body?.page)) return fail(res, 400, '文章不存在。');
        return json(res, 200, { url: await login.start(req, res, body.page, 'community') });
      }
      if (path === '/api/comments') {
        const page = body?.page, text = clean(body?.body, 1000);
        if (!pageIds.has(page) || !text) return fail(res, 400, '请检查文章和评论内容。');
        const retry = interval(recentComment, user, 10000);
        if (retry) return fail(res, 429, '提交太频繁，请稍后再试。', { 'Retry-After': retry });
        const createdAt = Date.now();
        const result = db.prepare('INSERT INTO comments(page_id,author_key,body,created_at) VALUES(?,?,?,?)').run(page, user, text, createdAt);
        return json(res, 201, { id: Number(result.lastInsertRowid), body: text, createdAt, mine: true });
      }
      if (path === '/api/feedback') {
        const page = body?.page, kind = body?.kind, text = clean(body?.body, 4000);
        if (!pageIds.has(page) || !kinds.has(kind) || !text) return fail(res, 400, '请检查反馈类型、文章和内容。');
        const retry = interval(recentFeedback, user, 60000);
        if (retry) return fail(res, 429, '反馈提交太频繁，请稍后再试。', { 'Retry-After': retry });
        const createdAt = Date.now();
        const result = db.prepare('INSERT INTO feedback(page_id,author_key,kind,body,created_at) VALUES(?,?,?,?,?)').run(page, user, kind, text, createdAt);
        return json(res, 201, { id: Number(result.lastInsertRowid), received: true, createdAt });
      }
      return fail(res, 404, '接口不存在。');
    } catch { return fail(res, 500, '服务暂时不可用，请稍后重试。'); }
  };
}
