// Dictionary lookup shared by the page runtime and the desktop main-process hook.
// `makeTranslator` is serialized into both, so it must be self-contained (no outer references).
// It contains no UI text of any language: everything comes from `dict`.

export function makeTranslator(dict) {
  const exact = new Map(Object.entries(dict.exact));
  const byAnchor = new Map();
  // Rules come most specific first (see compileDictionary); `rank` keeps that order across anchors.
  for (const [rank, r] of dict.rules.entries()) {
    const rule = { rank, re: new RegExp(r.re), order: r.order, zh: r.zh };
    if (!byAnchor.has(r.anchor)) byAnchor.set(r.anchor, []);
    byAnchor.get(r.anchor).push(rule);
  }
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  // English prose inside a capture: two consecutive lowercase words, or a function word between words.
  const PROSE = /(^|[\s(])[a-z]{2,}[\s,]+[a-z]{2,}(?=$|[\s.,!?:;)])|\S\s+(in|to|the|of|for|on|with|and|or|from|by|at|is|are|as|into|a|an)\s+\S/;
  // `tr`: capture indexes whose value is a translation. The template's spaces around a placeholder are meant for
  // English text; next to a translated value they are dropped where both sides are CJK.
  const fill = (r, m, tr) => {
    const vals = {};
    r.order.forEach((n, i) => { vals[n] = m[i + 1]; });
    const marked = new Set(r.order.filter((n, i) => tr && tr.has(i)));
    const out = r.zh.replace(/\{(\d+)\}/g, (all, n) => (n in vals ? (marked.has(Number(n)) ? '\u0001' + vals[n] + '\u0002' : vals[n]) : all));
    if (!marked.size) return out;
    const C = '[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]';
    return out.replace(new RegExp('(' + C + ') \u0001(?=' + C + ')', 'g'), '$1\u0001')
      .replace(new RegExp('(' + C + ')\u0002 (?=' + C + ')', 'g'), '$1\u0002')
      .replace(new RegExp('^\u0001|\u0002$', 'g'), '').replace(/[\u0001\u0002]/g, '');
  };
  // Hover labels with a keybinding: "Explorer (Ctrl+Shift+E)" -> translation of "Explorer" + the same suffix.
  const KEYS = /^(.*\S) (\((?:(?:Ctrl|Shift|Alt|Cmd|Meta|Win|Option)\+)+\S+\))$/;
  const translate = (t) => {
    const hit = exact.get(t);
    if (hit !== undefined) return hit;
    if (t.length > 300) return null;
    const kb = KEYS.exec(t);
    if (kb && exact.has(kb[1])) return exact.get(kb[1]) + ' ' + kb[2];
    const words = t.toLowerCase().match(/[a-z][a-z'\u2019-]*/g);
    if (!words) return null;
    const tried = new Set();
    // Several patterns can match ("View {0}", "View image attachment {0}"): the most specific one wins.
    let best = null;
    for (const w of words) {
      const list = byAnchor.get(w);
      if (!list) continue;
      for (const r of list) {
        if (best && r.rank > best.rank) break; // each list is in rank order
        if (tried.has(r)) continue;
        tried.add(r);
        const m = r.re.exec(t);
        if (!m) continue;
        // A capture that is itself English prose would produce mixed-language output. Use it only when the
        // capture is a known string with its own translation ("Shortcut Ctrl+F for <Find in Pane>");
        // otherwise the pattern matched the wrong sentence, so keep looking (or keep English).
        let known = true;
        const tr = new Set();
        const caps = m.slice(1).map((c, i) => {
          if (c == null || !PROSE.test(c)) return c;
          const zh = exact.get(norm(c));
          if (zh === undefined) known = false;
          tr.add(i);
          return zh;
        });
        if (!known) continue;
        best = { rank: r.rank, r, m: [m[0], ...caps], tr };
        break;
      }
    }
    return best && fill(best.r, best.m, best.tr);
  };
  return { translate, norm, PROSE, fill };
}
