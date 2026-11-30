/** 深鲸图寻 · 宿主出口：只读本机会话，提供图片列表/搜索/原图读取。 */
import { createReadStream, existsSync } from 'node:fs';
import { loadSession, searchSession, attachmentPath } from './core.js';

const ROUTE = '/dsh-image-gallery';
const TYPES = { 'image/jpeg': 'image/jpeg', 'image/png': 'image/png', 'image/webp': 'image/webp', 'image/gif': 'image/gif', 'image/bmp': 'image/bmp' };
const REPORTS = [];
const json = (res, code, obj) => { const b = JSON.stringify(obj); res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(b), 'cache-control': 'no-store' }); res.end(b); };

async function handler(req, res) {
  try {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    if (u.pathname === `${ROUTE}/api/report` && req.method === 'POST') {
      const chunks = []; for await (const c of req) chunks.push(c);
      const text = Buffer.concat(chunks).toString('utf8').slice(0, 2000);
      REPORTS.push({ t: Date.now(), text }); if (REPORTS.length > 50) REPORTS.shift();
      return json(res, 200, { ok: true });
    }
    if (u.pathname === `${ROUTE}/api/report`) return json(res, 200, { ok: true, reports: REPORTS });
    const p = u.pathname;
    if (p === `${ROUTE}/api/session`) {
      const r = loadSession(u.searchParams.get('sessionId'));
      if (!r.ok) return json(res, 404, r);
      return json(res, 200, { ok: true, images: r.images, total: r.images.length });
    }
    if (p === `${ROUTE}/api/search`) {
      const r = searchSession(u.searchParams.get('sessionId'), u.searchParams.get('q'));
      return json(res, r.ok ? 200 : 404, r);
    }
    if (p === `${ROUTE}/api/file`) {
      const id = u.searchParams.get('id') || '';
      const file = attachmentPath(id);
      if (!file || !existsSync(file)) return json(res, 404, { ok: false, error: '附件不存在' });
      res.writeHead(200, { 'content-type': TYPES[String(u.searchParams.get('type') || '')] || 'application/octet-stream', 'cache-control': 'private, max-age=86400' });
      return createReadStream(file).pipe(res);
    }
    if (p === `${ROUTE}/api/info`) return json(res, 200, { ok: true, name: '深鲸图寻', version: '0.1.0' });
    return json(res, 404, { ok: false, error: 'not found' });
  } catch (e) {
    return json(res, 500, { ok: false, error: e?.message || String(e) });
  }
}

export const name = 'image-gallery';
export const inject = ['webServer'];
export function apply(ctx) {
  try { ctx.webServer.register({ kind: 'prefix', path: ROUTE, handler }); }
  catch (e) { ctx.logger?.warn?.('[图寻] API 注册失败: ' + (e?.message || e)); }
}
