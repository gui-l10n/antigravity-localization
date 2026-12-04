// Page-side localization runtime. `install` is serialized into the page (CDP isolated world),
// so it must be self-contained. It contains no UI text of any language: everything comes from `dict`.
import { makeTranslator } from './translate.mjs';

export const DEFAULT_OPTIONS = {
  // Never touch text inside these (code, editors, terminals, user input, diffs).
  hardSkip: [
    '.monaco-editor', '.monaco-diff-editor', '.xterm', 'pre', 'code', 'textarea', 'script', 'style', 'noscript',
    '[contenteditable=""]', '[contenteditable="true"]', '[contenteditable="plaintext-only"]',
  ],
  extraSkip: [], // product-specific selectors (e.g. rendered chat messages), from config
  attributes: ['placeholder', 'title', 'aria-label'],
  budgetMs: 8, // per synchronous slice; the rest is deferred
  maxErrors: 5, // auto-disable after this many errors
  slowMs: 400, // a batch slower than this counts as a strike
  maxSlowStrikes: 3, // auto-disable after this many slow batches
  setLang: null, // e.g. 'zh-CN' to set <html lang> (affects CJK font fallback); null = leave as is
};

export function install(dict, options, makeTranslator) {
  const G = globalThis;
  if (G.__aglEngine) return G.__aglEngine.status();
  const o = options;
  const SKIP = [...o.hardSkip, ...o.extraSkip].join(',');
  const ATTRS = o.attributes;
  const { translate, norm, PROSE, fill } = makeTranslator(dict);
  const st = { version: dict.version, locale: dict.locale, translatedText: 0, translatedAttr: 0, translatedFrag: 0, batches: 0, totalMs: 0, maxMs: 0, errors: 0, slowStrikes: 0, disabled: false, disabledReason: null, lastError: null };
  const origText = new Map(); // Text -> original value
  const origAttr = new Map(); // Element -> { attr: original }
  const wroteText = new WeakMap(); // Text -> value we wrote
  const wroteAttr = new WeakMap(); // Element -> { attr: value we wrote }
  const observed = new WeakSet();
  let prevLang = null;

  const skipped = (el) => !!el && !!el.closest && !!el.closest(SKIP);
  // Input-like elements: their content is user data (skipped), but their own placeholder / aria-label are UI.
  const INPUTLIKE = 'textarea,input,select,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]';
  const CODEISH = '.monaco-editor,.monaco-diff-editor,.xterm,pre,code';
  const attrsOfInputLike = (el) => { if (el.matches(INPUTLIKE) && !el.closest(CODEISH)) doAttrs(el); };

  const doText = (n) => {
    const v = n.nodeValue;
    if (!v || wroteText.get(n) === v) return;
    const t = norm(v);
    if (!t) return;
    const zh = translate(t);
    if (zh == null) { origText.delete(n); return; }
    const nv = v.match(/^\s*/)[0] + zh + v.match(/\s*$/)[0];
    origText.set(n, v);
    wroteText.set(n, nv);
    n.nodeValue = nv;
    st.translatedText++;
  };
  // Sentences split by inline elements ("Start one with <code>/swarm</code>."): the dictionary has the whole
  // sentence with numbered tags; only the existing text nodes are rewritten, elements stay where they are.
  const frag = new Map(Object.entries(dict.frag || {}));
  const fragRules = (dict.fragRules || []).map((r) => ({ re: new RegExp(r.re), order: r.order, zh: r.zh }));
  // MNEMONIC: the underlined access key in menu bar titles ("<mnemonic>F</mnemonic>ile").
  // BUTTON: link-like text buttons inside a sentence ("Modified in <button>project</button>"); a button with
  // child elements (icons) still ends the sentence.
  const INLINE = new Set(['CODE', 'KBD', 'B', 'STRONG', 'EM', 'I', 'A', 'SPAN', 'MNEMONIC', 'BUTTON']);
  const KEEP_INNER = new Set(['CODE', 'KBD']); // their text is code: never rewritten
  const TAG = /<(\d+)>([^<]*)<\/\1>/g;
  const fragLookup = (key) => {
    const hit = frag.get(key);
    if (hit !== undefined) return hit;
    for (const r of fragRules) {
      const m = r.re.exec(key);
      if (!m || m.slice(1).some((c) => PROSE.test(c))) continue; // a capture that is English prose: wrong pattern
      return fill(r, m);
    }
    return null;
  };
  // A sentence rendered as several adjacent text nodes ("…influence what ", "Antigravity", " says."):
  // translate the joined text and write it into the first node.
  const doJoined = (el) => {
    const nodes = [];
    let filled = 0;
    for (const c of el.childNodes) {
      if (c.nodeType === 8) continue;
      if (c.nodeType !== 3) return false;
      nodes.push(c);
      if (c.nodeValue.trim()) filled++;
    }
    if (filled < 2) return false;
    const key = norm(nodes.map((n) => n.nodeValue).join(''));
    const zh = frag.get(key) ?? translate(key);
    if (zh == null) return false;
    nodes.forEach((n, i) => {
      const nv = i === 0 ? zh : '';
      if (n.nodeValue !== nv) { origText.set(n, n.nodeValue); n.nodeValue = nv; }
      wroteText.set(n, nv);
    });
    st.translatedFrag++;
    return true;
  };
  const doFrag = (el) => {
    if (!el || el.nodeType !== 1) return false;
    if (!el.firstElementChild) return doJoined(el);
    const parts = [];
    const gaps = [[]];
    const els = [];
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { parts.push(c.nodeValue); gaps[els.length].push(c); continue; }
      if (c.nodeType === 8) continue;
      if (c.nodeType !== 1 || !INLINE.has(c.tagName) || c.firstElementChild) return false;
      const t = norm(c.textContent);
      if (!t) return false;
      parts.push('<' + els.length + '>' + t + '</' + els.length + '>');
      els.push(c);
      gaps.push([]);
    }
    // Menu title with an access key ("<mnemonic>F</mnemonic>ile"): translation of the whole word, key letter
    // kept and shown after it, as in "<translation>(F)".
    if (els.length === 1 && els[0].tagName === 'MNEMONIC' && gaps[0].length && gaps[1].length) {
      const word = translate(norm(el.textContent));
      if (word == null) return false;
      for (const [nodes, v] of [[gaps[0], word + '('], [gaps[1], ')']]) nodes.forEach((n, j) => {
        const nv = j === 0 ? v : '';
        if (n.nodeValue !== nv) { origText.set(n, n.nodeValue); n.nodeValue = nv; }
        wroteText.set(n, nv);
      });
      st.translatedFrag++;
      return true;
    }
    if (!frag.size && !fragRules.length) return false;
    const zh = fragLookup(norm(parts.join('')));
    if (zh == null) return false;
    const segs = [];
    const inner = [];
    let last = 0;
    TAG.lastIndex = 0;
    for (let m = TAG.exec(zh); m; m = TAG.exec(zh)) {
      if (Number(m[1]) !== inner.length) return false; // reordered elements are not supported: keep English
      segs.push(zh.slice(last, m.index));
      inner.push(m[2]);
      last = TAG.lastIndex;
    }
    segs.push(zh.slice(last));
    if (inner.length !== els.length) return false;
    for (let i = 0; i < segs.length; i++) if (segs[i].trim() && !gaps[i].length) return false; // no text node to hold it
    const writes = []; // [text node, new value]
    els.forEach((e, i) => {
      if (norm(inner[i]) === norm(e.textContent)) return;
      writes.push(KEEP_INNER.has(e.tagName) ? null : [...e.childNodes].map((n, j) => [n, j === 0 ? inner[i] : '']));
    });
    if (writes.some((w) => !w)) return false; // translation would change code text: keep English
    gaps.forEach((nodes, i) => nodes.forEach((n, j) => writes.push([[n, j === 0 ? segs[i] : '']])));
    for (const w of writes) for (const [n, nv] of w) {
      if (n.nodeValue !== nv) { origText.set(n, n.nodeValue); n.nodeValue = nv; }
      wroteText.set(n, nv);
    }
    st.translatedFrag++;
    return true;
  };
  const doAttrs = (el) => {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      if (!v) continue;
      const w = wroteAttr.get(el);
      if (w && w[a] === v) continue;
      const zh = translate(norm(v));
      if (zh == null) continue;
      const orig = origAttr.get(el) || {};
      orig[a] = v;
      origAttr.set(el, orig);
      const wrote = w || {};
      wrote[a] = zh;
      wroteAttr.set(el, wrote);
      el.setAttribute(a, zh);
      st.translatedAttr++;
    }
  };
  const observe = (root) => {
    if (observed.has(root)) return;
    observed.add(root);
    mo.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  const walk = (root) => {
    if (root.nodeType === 3) { if (!skipped(root.parentElement) && !doFrag(root.parentElement)) doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1) {
      if (skipped(root)) { attrsOfInputLike(root); return; }
      doAttrs(root);
      doFrag(root);
      if (root.shadowRoot) { observe(root.shadowRoot); walk(root.shadowRoot); }
    }
    const doc = root.ownerDocument || root;
    const tw = doc.createTreeWalker(root, 5 /* SHOW_ELEMENT | SHOW_TEXT */, {
      acceptNode: (n) => {
        if (n.nodeType !== 1 || !n.matches(SKIP)) return 1;
        attrsOfInputLike(n);
        return 2; // REJECT: skip the subtree
      },
    });
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (n.nodeType === 3) doText(n);
      else {
        doAttrs(n);
        doFrag(n);
        if (n.shadowRoot) { observe(n.shadowRoot); walk(n.shadowRoot); }
      }
    }
  };

  let queue = [];
  let timer = null;
  const now = () => (G.performance ? G.performance.now() : Date.now());
  const drain = () => {
    timer = null;
    if (st.disabled) { queue = []; return; }
    const t0 = now();
    try {
      while (queue.length) {
        walk(queue.shift());
        if (now() - t0 > o.budgetMs) break;
      }
    } catch (e) {
      st.errors++;
      st.lastError = String(e && e.message || e).slice(0, 200);
      if (st.errors >= o.maxErrors) return disable('errors');
    }
    const dt = now() - t0;
    st.batches++; st.totalMs += dt; if (dt > st.maxMs) st.maxMs = dt;
    if (dt > o.slowMs && ++st.slowStrikes >= o.maxSlowStrikes) return disable('slow');
    if (queue.length && !timer) timer = setTimeout(drain, 0);
    if (st.batches % 200 === 0) prune();
  };
  // Apps re-render (e.g. a board refreshing every few seconds): forget originals of removed nodes.
  const prune = () => {
    for (const n of origText.keys()) if (!n.isConnected) origText.delete(n);
    for (const el of origAttr.keys()) if (!el.isConnected) origAttr.delete(el);
  };
  const mo = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'childList') m.addedNodes.forEach((n) => queue.push(n));
      else queue.push(m.target);
    }
    drain(); // synchronous: runs before the next paint, so English does not flash
  });

  function disable(reason) {
    if (st.disabled) return st;
    st.disabled = true;
    st.disabledReason = reason || 'manual';
    mo.disconnect();
    if (timer) clearTimeout(timer);
    for (const [n, v] of origText) if (n.isConnected && n.nodeValue === wroteText.get(n)) n.nodeValue = v;
    for (const [el, attrs] of origAttr) {
      const w = wroteAttr.get(el) || {};
      for (const [a, v] of Object.entries(attrs)) if (el.isConnected && el.getAttribute(a) === w[a]) el.setAttribute(a, v);
    }
    origText.clear(); origAttr.clear();
    if (prevLang !== null && G.document) G.document.documentElement.setAttribute('lang', prevLang);
    return st;
  }

  const start = () => {
    const doc = G.document;
    if (!doc || !doc.documentElement) return;
    if (o.setLang) { prevLang = doc.documentElement.getAttribute('lang') || ''; doc.documentElement.setAttribute('lang', o.setLang); }
    observe(doc.documentElement);
    queue.push(doc.documentElement);
    drain();
  };
  G.__aglEngine = {
    status: () => ({ ...st, liveText: origText.size, liveAttr: origAttr.size }),
    disable: () => ({ ...disable('manual') }),
    translate, // exposed for tests / diagnostics
  };
  if (G.document && G.document.documentElement) start();
  else G.addEventListener && G.addEventListener('DOMContentLoaded', start, { once: true });
  return G.__aglEngine.status();
}

/** Source string to inject: install(dict, options) as a self-contained IIFE. */
export function runtimeSource(dict, options = {}) {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  return `(${install.toString()})(${JSON.stringify(dict)}, ${JSON.stringify(opts)}, ${makeTranslator.toString()});`;
}
