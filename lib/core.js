/** 深鲸图寻 · 会话解析核心：只读本机会话日志与附件对象，不联网。 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, basename } from 'node:path';
import { spawnSync } from 'node:child_process';
import zlib from 'node:zlib';

export function dshHome() {
  if (process.env.DSH_HOME) return process.env.DSH_HOME;
  const mac = join(process.env.HOME || '', 'Library/Application Support/DeepWhale Desktop/dsh-home');
  return mac;
}

function walk(dir, depth, out) {
  if (depth < 0) return;
  let names = [];
  try { names = readdirSync(dir); } catch { return; }
  for (const n of names) {
    const p = join(dir, n);
    let st; try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walk(p, depth - 1, out);
    else if (n.endsWith('.jsonl.zstd') || n.endsWith('.jsonl')) out.push(p);
  }
}

export function findSessionFile(sessionId) {
  const root = join(dshHome(), 'sessions');
  if (!existsSync(root)) return null;
  const files = []; walk(root, 3, files);
  const want = String(sessionId || '');
  const hit = files.find(f => {
    const d = basename(join(f, '..'));
    const u = d.startsWith('session-') ? d.slice(8) : d;
    return d === want || u === want || f.includes(want);
  });
  return hit || null;
}

function readJsonl(file) {
  let buf;
  if (file.endsWith('.zstd')) {
    // 会话日志是「追加写」的多帧 zstd，必须用 CLI 才能一次解完（Node 的 zstdDecompressSync 只解第一帧）
    const r = spawnSync('zstd', ['-dc', file], { maxBuffer: 256 * 1024 * 1024 });
    if (r.status === 0 && r.stdout && r.stdout.length) buf = r.stdout;
    else if (typeof zlib.zstdDecompressSync === 'function') buf = zlib.zstdDecompressSync(readFileSync(file));
    else throw new Error('需要 zstd 解压（brew install zstd）：' + (r.stderr?.toString() || ''));
  } else buf = readFileSync(file);
  return buf.toString('utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
}

export function attachmentPath(id) {
  const h = String(id || '').replace(/^sha256:/, '');
  if (!/^[0-9a-f]{2,}$/i.test(h)) return null;
  return join(dshHome(), 'attachments', 'v1', 'objects', h.slice(0, 2), h);
}

function textOf(content) {
  return (content || []).filter(p => p && p.type === 'text' && p.text).map(p => p.text).join('\n');
}

export function loadSession(sessionId) {
  const file = findSessionFile(sessionId);
  if (!file) return { ok: false, error: '未找到该会话的本地记录' };
  const events = readJsonl(file);
  const images = [], messages = [];
  for (const e of events) {
    const t = e.type;
    if (t !== 'user/message' && t !== 'assistant/message') continue;
    const data = e.data || {};
    const msg = t === 'user/message' ? data : (data.message || {});
    const id = data.id || msg.id || `${e.seq}`;
    const role = msg.role || (t === 'user/message' ? 'user' : 'assistant');
    const time = e.time || 0;
    const content = msg.content || data.content || [];
    const text = textOf(content);
    messages.push({ id, seq: e.seq, role, time, text });
    for (const part of content) {
      if (!part || part.type !== 'image' || !part.attachment) continue;
      const a = part.attachment;
      images.push({
        id: a.attachmentId, messageId: id, seq: e.seq, role, time,
        mediaType: a.mediaType || '', bytes: a.bytes || 0,
        width: a.width || 0, height: a.height || 0, name: a.name || '图片',
        alt: a.alt || '', snippet: (text || '').slice(0, 40),
      });
    }
  }
  images.sort((a, b) => b.time - a.time);
  return { ok: true, file, images, messages };
}

export function searchSession(sessionId, q, limit = 50) {
  const r = loadSession(sessionId);
  if (!r.ok) return r;
  const needle = String(q || '').trim().toLowerCase();
  if (!needle) return { ok: true, results: [], total: 0 };
  const out = [];
  for (const m of r.messages) {
    const hay = (m.text || '').toLowerCase();
    const at = hay.indexOf(needle);
    if (at < 0) continue;
    const start = Math.max(0, at - 40), end = Math.min(m.text.length, at + needle.length + 60);
    out.push({ messageId: m.id, seq: m.seq, role: m.role, time: m.time, snippet: (start > 0 ? '…' : '') + m.text.slice(start, end) + (end < m.text.length ? '…' : '') });
    if (out.length >= limit) break;
  }
  return { ok: true, results: out, total: out.length };
}
