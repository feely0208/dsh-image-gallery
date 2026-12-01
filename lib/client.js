/**
 * 深鲸图寻 —— 会话图片墙 + 会话内搜索（只读本机会话，不联网）
 */
window.__ModuleLoader__.load({
  id: '@deepwhale-cn/dsh-image-gallery',
  factory: (require) => {
    try {
    var module = { exports: {} }; var exports = module.exports;
    const react = require('react');
    const h = react.createElement;
    const API = '/dsh-image-gallery/api';
    const report = (stage) => { try { fetch(API + '/report', { method: 'POST', body: String(stage) }); } catch { /* ignore */ } };
    report('module-load');
    const ICON_ID = 'dsh-image-gallery/actions';

    const IcoGrid = ({ size = 15 } = {}) => h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round' },
      [0, 1].map(r => [0, 1, 2].map(c => h('rect', { key: `${r}${c}`, x: 3 + c * 7, y: 5 + r * 9, width: 4.4, height: 4.4, rx: 0.8 }))));
    const IcoSearch = ({ size = 15 } = {}) => h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' },
      h('path', { d: 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM16 16l4.5 4.5' }));

    const STYLE = `
      .dxi-wrap{position:relative;display:inline-flex;align-items:center;gap:6px}
      .dxi-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:0;background:transparent;color:var(--dsw-alias-label-secondary,inherit);opacity:1;border-radius:6px;cursor:pointer;padding:0;flex:0 0 auto}
      .dxi-btn:hover{color:var(--dsw-alias-label-primary,inherit);background:var(--dsw-alias-interactive-bg-hover,rgba(127,127,127,.14))}
      .dxi-mask{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:24px}
      .dxi-panel{width:min(960px,94vw);max-height:86vh;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#fff));color:var(--dsw-alias-label-primary,#111);border-radius:12px;box-shadow:0 18px 60px rgba(0,0,0,.35);overflow:hidden}
      .dxi-head{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));font-size:14px;font-weight:600}
      .dxi-count{color:var(--dsw-alias-label-secondary,#888);font-weight:400;font-size:12px}
      .dxi-x{margin-left:auto;border:0;background:transparent;font-size:18px;line-height:1;cursor:pointer;color:inherit;opacity:.6;padding:4px 6px}
      .dxi-x:hover{opacity:1}
      .dxi-body{padding:14px 18px 18px;overflow:auto}
      .dxi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
      .dxi-cell{position:relative;aspect-ratio:1/1;border-radius:8px;overflow:hidden;background:var(--dsw-alias-bg-base,rgba(127,127,127,.12));cursor:zoom-in;border:0;padding:0}
      .dxi-cell img{width:100%;height:100%;object-fit:cover;display:block}
      .dxi-day{grid-column:1/-1;font-size:11px;color:var(--dsw-alias-label-secondary,#888);padding:8px 2px 2px}
      .dxi-light{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.86);display:flex;flex-direction:column}
      .dxi-lightbar{display:flex;align-items:center;gap:10px;padding:10px 16px;color:#ddd;font-size:12px}
      .dxi-lightbar button{border:0;background:rgba(255,255,255,.16);color:#fff;border-radius:6px;padding:5px 10px;cursor:pointer}
      .dxi-lightimg{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 16px 16px}
      .dxi-lightimg img{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px}
      .dxi-nav{position:absolute;top:50%;transform:translateY(-50%);border:0;background:rgba(0,0,0,.5);color:#fff;width:40px;height:64px;font-size:22px;cursor:pointer;border-radius:8px}
      .dxi-empty{padding:34px 10px;text-align:center;color:var(--dsw-alias-label-secondary,#888);font-size:13px}
      .dxi-search{display:flex;gap:8px;margin-bottom:10px}
      .dxi-input{flex:1;height:34px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.3));background:transparent;color:inherit;padding:0 10px;font-size:13px;outline:none}
      .dxi-input:focus{border-color:#0a84ff}
      .dxi-res{display:flex;flex-direction:column;gap:6px}
      .dxi-hit{text-align:left;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.18));background:transparent;color:inherit;border-radius:8px;padding:9px 11px;cursor:pointer}
      .dxi-hit:hover{border-color:#0a84ff}
      .dxi-meta{font-size:11px;color:var(--dsw-alias-label-secondary,#888);margin-bottom:3px}
      .dxi-snip{font-size:13px;line-height:1.5;word-break:break-word}
      .dxi-flash{outline:2px solid #0a84ff !important;outline-offset:3px;transition:outline-color .3s}
    `;

    async function api(path, opts) {
      const r = await fetch(API + path, opts);
      const d = await r.json().catch(() => ({}));
      if (!r.ok || d.ok === false) throw new Error(d.error || ('请求失败 ' + r.status));
      return d;
    }
    const two = n => String(n || 0).padStart(2, '0');
    function fmt(t) { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}月${d.getDate()}日 ${two(d.getHours())}:${two(d.getMinutes())}`; }
    function fileUrl(img) { return `${API}/file?id=${encodeURIComponent(img.id)}&type=${encodeURIComponent(img.mediaType || '')}`; }

    function findScrollBox() {
      let best = null, bestGap = 0;
      for (const el of document.querySelectorAll('div,main,section')) {
        const st = getComputedStyle(el);
        if (st.overflowY !== 'auto' && st.overflowY !== 'scroll') continue;
        const gap = el.scrollHeight - el.clientHeight;
        if (gap > bestGap) { bestGap = gap; best = el; }
      }
      return best;
    }
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    async function seek(find, maxSteps = 150) {
      const tip = document.createElement('div');
      tip.textContent = '正在定位…';
      tip.style.cssText = 'position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:10000;background:rgba(0,0,0,.78);color:#fff;font-size:12px;padding:7px 14px;border-radius:999px;pointer-events:none';
      document.body.appendChild(tip);
      try {
        let hit = find();
        if (hit) return hit;
        const box = findScrollBox();
        if (!box) return null;
        const orig = box.scrollTop;
        const step = Math.max(120, Math.floor(box.clientHeight * 0.8));
        // 两轮：第一轮触发虚拟列表加载历史，第二轮在已加载内容里找
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < maxSteps; i++) {
            box.scrollTop = Math.max(0, box.scrollTop - step);
            await sleep(pass === 0 ? 150 : 90);
            hit = find();
            if (hit) return hit;
            if (box.scrollTop <= 0) break;
          }
          box.scrollTop = orig;
          await sleep(200);
          for (let i = 0; i < maxSteps; i++) {
            box.scrollTop = Math.min(box.scrollHeight, box.scrollTop + step);
            await sleep(pass === 0 ? 150 : 90);
            hit = find();
            if (hit) return hit;
            if (box.scrollTop + box.clientHeight >= box.scrollHeight - 2) break;
          }
          if (pass === 0) { box.scrollTop = orig; await sleep(300); }
        }
        box.scrollTop = orig;
        return null;
      } finally { tip.remove(); }
    }
    function reveal(el) {
      let sc = el.parentElement, box = null;
      while (sc && sc !== document.body) {
        const st = getComputedStyle(sc);
        if ((st.overflowY === 'auto' || st.overflowY === 'scroll') && sc.scrollHeight > sc.clientHeight + 20) { box = sc; break; }
        sc = sc.parentElement;
      }
      if (box) {
        const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - box.clientHeight / 2;
        box.scrollTop = Math.max(0, top);
      }
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch { /* ignore */ }
      el.classList.add('dxi-flash');
      setTimeout(() => el.classList.remove('dxi-flash'), 1600);
    }
    async function locateImage(img) {
      const w = Number(img.width) || 0, h = Number(img.height) || 0;
      const find = () => {
        for (const el of document.querySelectorAll('img')) {
          if (el.closest('.dxi-mask')) continue;
          const ew = el.naturalWidth || el.width, eh = el.naturalHeight || el.height;
          if (ew < 80 || eh < 40) continue; // 跳过头像/图标
          if (w && h && Math.abs(ew - w) <= 2 && Math.abs(eh - h) <= 2) return el;
        }
        return null;
      };
      const hit = await seek(find);
      report('seek-image w=' + w + ' h=' + h + ' hit=' + (hit ? 1 : 0));
      if (!hit) return false;
      reveal(hit.closest('[data-message-id],article,li,[role="listitem"]') || hit.parentElement);
      return true;
    }
    async function locateText(messageId, snippet) {
      try {
      let key = String(snippet || '').replace(/[…\s]/g, '').slice(0, 16);
      const id = String(messageId || '');
      const find = () => {
        if (id) { const byId = document.querySelector(`[data-message-id="${(window.CSS && window.CSS.escape) ? window.CSS.escape(id) : String(id).replace(/"/g, '')}"]`); if (byId) return byId; }
        if (!key) return null;
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n;
        while ((n = w.nextNode())) {
          if (n.nodeValue && n.nodeValue.replace(/\s/g, '').includes(key)) {
            return n.parentElement && (n.parentElement.closest('article,li,[role="listitem"],[data-message-id]') || n.parentElement);
          }
        }
        return null;
      };
      const hit = await seek(find);
      report('seek-text key=' + key.slice(0, 8) + ' hit=' + (hit ? 1 : 0));
      if (!hit) return false;
      reveal(hit);
      return true;
      } catch (e) { report('seek-text-error:' + (e && e.message || e)); return false; }
    }

    function Lightbox({ list, index, setIndex, onClose, closeAll }) {
      const img = list[index];
      react.useEffect(() => {
        const onKey = e => {
          if (e.key === 'Escape') onClose();
          if (e.key === 'ArrowLeft') setIndex(Math.max(0, index - 1));
          if (e.key === 'ArrowRight') setIndex(Math.min(list.length - 1, index + 1));
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
      }, [index, list.length]);
      if (!img) return null;
      return h('div', { className: 'dxi-light', onClick: e => { if (e.target === e.currentTarget) onClose(); } }, [
        h('div', { key: 'bar', className: 'dxi-lightbar' }, [
          h('span', { key: 'i' }, `${index + 1} / ${list.length}`),
          h('span', { key: 'n', style: { opacity: .75 } }, img.name || ''),
          h('span', { key: 't', style: { opacity: .6 } }, fmt(img.time)),
          h('a', { key: 'd', href: fileUrl(img), download: img.name || 'image', style: { marginLeft: 'auto', color: '#fff', background: 'rgba(255,255,255,.16)', borderRadius: 6, padding: '5px 10px', textDecoration: 'none' } }, '下载'),
          h('button', { key: 'l', onClick: async () => { onClose(); closeAll && closeAll(); await sleep(80); if (!(await locateImage(img))) alert('没有定位到原消息（可能已被清理）'); } }, '定位到原消息'),
          h('button', { key: 'x', onClick: onClose }, '关闭'),
        ]),
        h('div', { key: 'img', className: 'dxi-lightimg', style: { position: 'relative' } }, [
          h('img', { key: 'i', src: fileUrl(img), alt: img.name || '' }),
          index > 0 ? h('button', { key: 'p', className: 'dxi-nav', style: { left: 20 }, onClick: () => setIndex(index - 1) }, '‹') : null,
          index < list.length - 1 ? h('button', { key: 'n', className: 'dxi-nav', style: { right: 20 }, onClick: () => setIndex(index + 1) }, '›') : null,
        ]),
      ]);
    }

    function Gallery({ sessionId, onClose }) {
      const [state, set] = react.useState({ loading: true, images: [], error: '' });
      const [idx, setIdx] = react.useState(-1);
      react.useEffect(() => {
        api('/session?sessionId=' + encodeURIComponent(sessionId)).then(d => set({ loading: false, images: d.images || [], error: '' })).catch(e => set({ loading: false, images: [], error: String(e.message || e) }));
      }, [sessionId]);
      let lastDay = '';
      const cells = [];
      state.images.forEach((img, i) => {
        const day = new Date(img.time).toLocaleDateString('zh-CN');
        if (day !== lastDay) { lastDay = day; cells.push(h('div', { key: 'd' + day, className: 'dxi-day' }, day)); }
        cells.push(h('button', { key: img.id + i, className: 'dxi-cell', title: `${img.name} · ${fmt(img.time)}`, onClick: () => setIdx(i) },
          h('img', { src: fileUrl(img), loading: 'lazy', alt: img.name || '' })));
      });
      return h(react.Fragment, null, [
        h('div', { key: 'head', className: 'dxi-head' }, [
          h('span', { key: 't' }, '本会话图片'),
          h('span', { key: 'c', className: 'dxi-count' }, state.loading ? '加载中…' : `共 ${state.images.length} 张`),
          h('button', { key: 'x', className: 'dxi-x', onClick: onClose, 'aria-label': '关闭' }, '×'),
        ]),
        h('div', { key: 'body', className: 'dxi-body' },
          state.error ? h('div', { className: 'dxi-empty' }, '读取失败：' + state.error)
            : state.loading ? h('div', { className: 'dxi-empty' }, '正在读取本机会话…')
              : state.images.length === 0 ? h('div', { className: 'dxi-empty' }, '本会话还没有图片')
                : h('div', { className: 'dxi-grid' }, cells)),
        idx >= 0 ? h(Lightbox, { key: 'lb', list: state.images, index: idx, setIndex: setIdx, onClose: () => setIdx(-1), closeAll: onClose }) : null,
      ]);
    }

    function SearchPanel({ sessionId, onClose }) {
      const [q, setQ] = react.useState('');
      const [state, set] = react.useState({ loading: false, results: [], error: '' });
      react.useEffect(() => {
        const t = setTimeout(() => {
          if (!q.trim()) { set({ loading: false, results: [], error: '' }); return; }
          set(s => ({ ...s, loading: true, error: '' }));
          api('/search?sessionId=' + encodeURIComponent(sessionId) + '&q=' + encodeURIComponent(q)).then(d => set({ loading: false, results: d.results || [], error: '' })).catch(e => set({ loading: false, results: [], error: String(e.message || e) }));
        }, 200);
        return () => clearTimeout(t);
      }, [q, sessionId]);
      return h(react.Fragment, null, [
        h('div', { key: 'head', className: 'dxi-head' }, [
          h('span', { key: 't' }, '搜索本会话'),
          h('span', { key: 'c', className: 'dxi-count' }, state.loading ? '搜索中…' : (q.trim() ? `命中 ${state.results.length} 条` : '输入关键词，回车/点击结果定位')),
          h('button', { key: 'x', className: 'dxi-x', onClick: onClose, 'aria-label': '关闭' }, '×'),
        ]),
        h('div', { key: 'body', className: 'dxi-body' }, [
          h('div', { key: 's', className: 'dxi-search' }, h('input', { className: 'dxi-input', autoFocus: true, value: q, placeholder: '搜当前会话的消息…', onChange: e => setQ(e.target.value), onKeyDown: async e => { if (e.key === 'Enter' && state.results[0]) { onClose(); await sleep(60); if (!(await locateText(state.results[0].messageId, state.results[0].snippet))) alert('没有定位到该消息（可能已被清理）'); } } })),
          state.error ? h('div', { key: 'e', className: 'dxi-empty' }, '搜索失败：' + state.error)
            : state.results.length === 0 ? h('div', { key: 'n', className: 'dxi-empty' }, q.trim() ? '没有命中' : '支持正文搜索；工具输出暂不收录')
              : h('div', { key: 'r', className: 'dxi-res' }, state.results.map((r, i) => h('button', { key: i, className: 'dxi-hit', onClick: async () => { onClose(); await sleep(60); if (!(await locateText(r.messageId, r.snippet))) alert('没有定位到该消息（可能已被清理）'); } }, [
                h('div', { key: 'm', className: 'dxi-meta' }, `${r.role === 'user' ? '我' : '助手'} · ${fmt(r.time)}`),
                h('div', { key: 's', className: 'dxi-snip' }, r.snippet),
              ]))),
        ]),
      ]);
    }

    function Actions({ messageId, sessionId }) {
      const [mode, setMode] = react.useState('');
      const btn = (key, label, Ico, m) => h('button', {
        key, type: 'button', className: 'dxi-btn', title: label, 'aria-label': label,
        onClick: e => { e.stopPropagation(); setMode(m); },
      }, h(Ico, { size: 15 }));
      return h('span', { className: 'dxi-wrap' }, [
        h('style', { key: 'css' }, STYLE),
        btn('g', '本会话图片', IcoGrid, 'images'),
        btn('s', '搜索本会话', IcoSearch, 'search'),
        mode ? h('div', { key: 'mask', className: 'dxi-mask', onMouseDown: e => { if (e.target === e.currentTarget) setMode(''); } },
          h('div', { className: 'dxi-panel', onMouseDown: e => e.stopPropagation() },
            mode === 'images' ? h(Gallery, { sessionId, onClose: () => setMode('') }) : h(SearchPanel, { sessionId, onClose: () => setMode('') }))) : null,
      ]);
    }

    class EB extends react.Component {
      constructor(p) { super(p); this.state = { e: null }; }
      static getDerivedStateFromError(e) { return { e }; }
      render() { if (this.state.e) return h('span', { style: { fontSize: 11, opacity: .6 } }, '图寻组件出错'); return this.props ? this.props.children : null; }
    }
    const Safe = p => h(EB, null, h(Actions, p));

    const inject = ['slots'];
    function apply(ctx) {
      report('apply');
      try {
        ctx.slots.inject('conversation.chat.assistant-actions', () => { report('inject'); const r = ctx.slots.register({
          name: 'conversation.chat.assistant-actions',
          id: ICON_ID,
          order: 94,
          inject: (sessionId) => ({ sessionId: typeof sessionId === 'string' ? sessionId : '' }),
        }, Safe);
        if (r && typeof r.then === 'function') r.then(() => report('registered')).catch(e => report('register-fail:' + (e && e.message || e)));
        else report('registered');
      });
      } catch (e) { report('apply-fail:' + (e && e.message || e)); }
    }
    exports.inject = inject; exports.apply = apply; return module.exports;
    } catch (e) {
      try { fetch('/dsh-image-gallery/api/report', { method: 'POST', body: 'factory-error:' + (e && e.message || e) }); } catch { /* ignore */ }
      return { inject: [], apply() { /* 降级空实现 */ } };
    }
  },
});
