/* Renders exported Kasse design pages (.dc.html format) with Preact:
   {{holes}}, <sc-for>, <sc-if>, <dc-import>, event handlers and component state. */
(function () {
  const R = window.preactCompat, h = R.createElement, Fragment = R.Fragment;
  const PAGES = window.DC_PAGES || {};
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  const mapHref = (v) => typeof v === 'string' ? v.replace(/^(?:\.\/|\/)?([A-Za-z0-9_-]+)\.dc\.html/, (m, n) => PAGES[n] || m) : v;
  function look(path, scopes) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false; if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    const parts = path.split('.');
    for (let i = scopes.length - 1; i >= 0; i--) {
      const sc = scopes[i];
      if (sc && typeof sc === 'object' && parts[0] in sc) { let v = sc; for (const p of parts) { if (v == null) return undefined; v = v[p]; } return v; }
    }
    return undefined;
  }
  const str = (v) => (v == null ? '' : String(v));
  const EV = { onchange: 'onChange', oninput: 'onInput', onclick: 'onClick', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp', onsubmit: 'onSubmit', onfocus: 'onFocus', onblur: 'onBlur', onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave', ondblclick: 'onDblClick' };
  const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const REG = {};
  function kids(node, scopes, out) {
    for (const c of Array.from(node.childNodes)) {
      if (c.nodeType === 3) { const t = c.nodeValue; out.push(t.indexOf('{{') < 0 ? t : t.replace(HOLE, (_, p) => str(look(p, scopes)))); continue; }
      if (c.nodeType !== 1) continue;
      const tag = c.localName;
      if (tag === 'sc-for') { const m = WHOLE.exec(c.getAttribute('list') || ''); const list = m ? look(m[1], scopes) : null; const as = c.getAttribute('as') || 'item'; (Array.isArray(list) ? list : []).forEach((it, i) => { const sub = []; kids(c, scopes.concat([{ [as]: it, $index: i }]), sub); out.push(h(Fragment, { key: i }, sub)); }); continue; }
      if (tag === 'sc-if') { const m = WHOLE.exec(c.getAttribute('value') || ''); if (m && look(m[1], scopes)) kids(c, scopes, out); continue; }
      if (tag === 'dc-import') {
        const props = {}; let name = '';
        for (const a of Array.from(c.attributes)) { if (a.name.startsWith('hint-')) continue; const w = WHOLE.exec(a.value); const v = w ? look(w[1], scopes) : a.value.replace(HOLE, (_, p) => str(look(p, scopes))); if (a.name === 'name') name = v; else props[camel(a.name)] = v; }
        const C = REG[name]; if (C) out.push(h(C, props)); continue;
      }
      const props = {};
      for (const a of Array.from(c.attributes)) {
        if (a.name.startsWith('hint-')) continue;
        const w = WHOLE.exec(a.value);
        let name = a.name, v;
        if (/^on[a-z]+$/.test(name)) { name = EV[name] || ('on' + name.charAt(2).toUpperCase() + name.slice(3)); v = w ? look(w[1], scopes) : undefined; if (typeof v !== 'function') continue; props[name] = v; continue; }
        v = w ? look(w[1], scopes) : (a.value.indexOf('{{') < 0 ? a.value : a.value.replace(HOLE, (_, p) => str(look(p, scopes))));
        if (name === 'href') v = mapHref(v);
        if (name === 'class') name = 'className';
        if (name === 'for') name = 'htmlFor';
        if (name === 'value' && (tag === 'input' || tag === 'textarea' || tag === 'select')) { props.value = v == null ? '' : v; continue; }
        props[name] = v;
      }
      const ch = []; kids(c, scopes, ch);
      out.push(h(tag, props, ...ch));
    }
    return out;
  }
  class DCLogic extends R.Component {
    constructor(props) { super(props); this.state = {}; }
    render() { const vals = this.renderVals ? this.renderVals() : {}; return h(Fragment, null, ...kids(this.constructor.__tpl, [vals || {}], [])); }
  }
  window.DCLogic = DCLogic;
  function load(name) {
    const tpl = document.getElementById('dc-tpl-' + name), js = document.getElementById('dc-js-' + name);
    const C = new Function('DCLogic', js.textContent + '\n;return Component;')(DCLogic);
    C.__tpl = tpl.content; C.displayName = name; REG[name] = C; return C;
  }
  function boot() {
    document.querySelectorAll('template[id^="dc-tpl-"]').forEach((t) => load(t.id.slice(7)));
    const root = document.getElementById('dc-root');
    R.render(h(REG[root.dataset.main], {}), root);
    if (location.hash.length > 1) setTimeout(() => { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }, 50);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
