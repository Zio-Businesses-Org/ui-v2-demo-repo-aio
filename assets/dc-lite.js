/* Minimal renderer for the exported Kasse pages: {{holes}}, <sc-for>, <sc-if>, onX handlers, setState. */
(function () {
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) { this.state = Object.assign({}, this.state, typeof p === 'function' ? p(this.state) : p); this._render(); }
    forceUpdate() { this._render(); }
  }
  window.DCLogic = DCLogic;
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g, WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function look(path, scopes) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false; if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    const parts = path.split('.');
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (parts[0] in scopes[i]) { let v = scopes[i]; for (const p of parts) { if (v == null) return undefined; v = v[p]; } return v; }
    }
    return undefined;
  }
  const str = (v) => (v == null ? '' : String(v));
  function walk(src, out, scopes) {
    for (const node of Array.from(src.childNodes)) {
      if (node.nodeType === 3) { out.appendChild(document.createTextNode(node.nodeValue.replace(HOLE, (_, p) => str(look(p, scopes))))); continue; }
      if (node.nodeType !== 1) continue;
      const tag = node.tagName.toLowerCase();
      if (tag === 'sc-for') {
        const m = WHOLE.exec(node.getAttribute('list') || ''); const list = m ? look(m[1], scopes) : [];
        const as = node.getAttribute('as') || 'item';
        (list || []).forEach((it, i) => walk(node, out, scopes.concat([{ [as]: it, $index: i }])));
        continue;
      }
      if (tag === 'sc-if') {
        const m = WHOLE.exec(node.getAttribute('value') || ''); if (m && look(m[1], scopes)) walk(node, out, scopes);
        continue;
      }
      const el = node.namespaceURI === 'http://www.w3.org/2000/svg' ? document.createElementNS(node.namespaceURI, node.tagName) : document.createElement(node.tagName);
      for (const a of Array.from(node.attributes)) {
        if (a.name.startsWith('hint-')) continue;
        const w = WHOLE.exec(a.value);
        if (/^on[a-z]+$/i.test(a.name) && w) { const fn = look(w[1], scopes); if (typeof fn === 'function') el.addEventListener(a.name.slice(2).toLowerCase(), fn); continue; }
        if (w) { const v = look(w[1], scopes); if (v === false || v == null) { if (/^aria-/.test(a.name)) el.setAttribute(a.name, str(v)); continue; } el.setAttribute(a.name, str(v)); continue; }
        el.setAttribute(a.name, a.value.replace(HOLE, (_, p) => str(look(p, scopes))));
      }
      walk(node.content || node, el, scopes);
      out.appendChild(el);
    }
  }
  document.addEventListener('DOMContentLoaded', function () {
    const tpl = document.getElementById('dc-template'), mount = document.getElementById('dc-root');
    const Component = new Function('DCLogic', document.getElementById('dc-logic').textContent + '\nreturn Component;')(DCLogic);
    const c = new Component({});
    c._render = function () {
      const frag = document.createDocumentFragment(); walk(tpl.content, frag, [this.renderVals() || {}]);
      mount.replaceChildren(frag);
    };
    c._render();
    if (c.componentDidMount) c.componentDidMount();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
})();
