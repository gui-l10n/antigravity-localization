// Desktop main-process hook: native menus (context menus the page asks for, tray, app menu), message
// boxes, file dialogs, tray tooltip and notifications are drawn by Electron, not by the page, so the
// page runtime cannot reach them. `installMain` runs inside the app's main process (Node inspector,
// in memory only; no file is changed) and translates their text right before Electron uses it.
// It is serialized, so it must be self-contained. It contains no UI text: everything comes from `dict`.
// Any error inside a hook falls back to the original English call; too many errors disable the hook.
import { makeTranslator } from './translate.mjs';

export const MAIN_DEFAULT_OPTIONS = { maxErrors: 5 };

export function installMain(dict, options, makeTranslatorFn, req) {
  const G = globalThis;
  if (G.__aglMain) return G.__aglMain.status();
  const { Menu, Tray, dialog, Notification } = req('electron');
  const { translate, norm } = makeTranslatorFn(dict);
  const st = { version: dict.version, locale: dict.locale, menuItems: 0, dialogs: 0, tray: 0, notifications: 0, errors: 0, lastError: null, disabled: false, disabledReason: null, hooks: 0 };
  const originals = []; // [object, key, original]

  const plain = (s) => {
    if (typeof s !== 'string' || !s.trim()) return null;
    const z = translate(norm(s));
    return z == null || z === s ? null : z;
  };
  const tr = (s) => plain(s) ?? s;
  // Menu labels: "&File" marks a Windows access key and "&&" a literal ampersand. Look the text up
  // without them; keep the access key as a "(&F)" suffix so the keyboard shortcut still works.
  const menuLabel = (s) => {
    if (typeof s !== 'string' || !s.includes('&')) return tr(s);
    const key = s.match(/(?:^|[^&])&([^&\s])/);
    const z = plain(s.replace(/&&/g, '\u0000').replace(/&/g, '').replace(/\u0000/g, '&'));
    if (z == null) return s;
    return z.replace(/&/g, '&&') + (key ? `(&${key[1].toUpperCase()})` : '');
  };

  const fail = (e) => {
    st.errors++;
    st.lastError = String((e && e.message) || e).slice(0, 200);
    if (st.errors >= options.maxErrors) disable('errors');
  };
  const wrap = (obj, key, make) => {
    if (!obj || typeof obj[key] !== 'function') return;
    const orig = obj[key];
    const hooked = make(orig);
    try { obj[key] = hooked; } catch (e) { fail(e); return; }
    if (obj[key] !== hooked) return; // read-only: leave it alone
    originals.push([obj, key, orig]);
    st.hooks++;
  };

  const doItem = (item) => {
    for (const k of ['label', 'sublabel', 'toolTip']) {
      if (typeof item[k] !== 'string' || !item[k]) continue;
      const z = k === 'label' ? menuLabel(item[k]) : tr(item[k]);
      if (z !== item[k]) { item[k] = z; st.menuItems++; }
    }
  };
  // Apps also change labels after building a menu (e.g. a tray item "3 agents running") and then set
  // the menu again, so menus are translated again whenever they are set, popped up or about to show.
  const doMenu = (menu, depth = 0) => {
    if (!menu || !Array.isArray(menu.items) || depth > 8) return;
    for (const it of menu.items) { if (it) { doItem(it); doMenu(it.submenu, depth + 1); } }
  };
  // Every menu item passes through Menu#insert (append and buildFromTemplate use it), with the
  // default label of a role item already filled in.
  wrap(Menu && Menu.prototype, 'insert', (orig) => function (pos, item) {
    if (!st.disabled && item) { try { doItem(item); } catch (e) { fail(e); } }
    return orig.apply(this, arguments);
  });
  // Electron asks for an item's label each time the native menu draws it (internal API, present in
  // Electron 44): translating here also covers labels the app changed after building the menu, such as
  // the tray's agent count. The other hooks stay as a fallback for Electron versions without it.
  for (const [name, fn] of [['_getLabelForCommandId', menuLabel], ['_getSecondaryLabelForCommandId', tr]]) {
    wrap(Menu && Menu.prototype, name, (orig) => function () {
      const v = orig.apply(this, arguments);
      if (st.disabled || typeof v !== 'string' || !v) return v;
      try { const z = fn(v); if (z !== v) st.menuItems++; return z; } catch (e) { fail(e); return v; }
    });
  }
  wrap(Menu && Menu.prototype, 'popup', (orig) => function () {
    if (!st.disabled) { try { doMenu(this); } catch (e) { fail(e); } }
    return orig.apply(this, arguments);
  });
  wrap(Menu && Menu.prototype, 'emit', (orig) => function (name) {
    if (!st.disabled && name === 'menu-will-show') { try { doMenu(this); } catch (e) { fail(e); } }
    return orig.apply(this, arguments);
  });
  wrap(Menu, 'setApplicationMenu', (orig) => function (menu) {
    if (!st.disabled) { try { doMenu(menu); } catch (e) { fail(e); } }
    return orig.apply(this, arguments);
  });
  wrap(Tray && Tray.prototype, 'setContextMenu', (orig) => function (menu) {
    if (!st.disabled) { try { doMenu(menu); } catch (e) { fail(e); } }
    return orig.apply(this, arguments);
  });

  // dialog.showX([window,] options): translate a copy of the options; the caller's object is untouched.
  const dialogOpts = (o) => {
    if (!o || typeof o !== 'object') return o;
    const c = { ...o };
    for (const k of ['title', 'message', 'detail', 'checkboxLabel', 'buttonLabel', 'nameFieldLabel']) if (typeof c[k] === 'string') c[k] = tr(c[k]);
    if (Array.isArray(c.buttons)) c.buttons = c.buttons.map((b) => (typeof b === 'string' ? tr(b) : b));
    if (Array.isArray(c.filters)) c.filters = c.filters.map((f) => (f && typeof f.name === 'string' ? { ...f, name: tr(f.name) } : f));
    return c;
  };
  for (const name of ['showMessageBox', 'showMessageBoxSync', 'showOpenDialog', 'showOpenDialogSync', 'showSaveDialog', 'showSaveDialogSync']) {
    wrap(dialog, name, (orig) => function (...args) {
      if (!st.disabled) {
        try {
          const i = args.length > 1 && args[1] && typeof args[1] === 'object' ? 1 : 0;
          args[i] = dialogOpts(args[i]);
          st.dialogs++;
        } catch (e) { fail(e); }
      }
      return orig.apply(this, args);
    });
  }
  wrap(dialog, 'showErrorBox', (orig) => function (title, content) {
    if (!st.disabled) { try { title = tr(title); content = tr(content); st.dialogs++; } catch (e) { fail(e); } }
    return orig.call(this, title, content);
  });

  wrap(Tray && Tray.prototype, 'setToolTip', (orig) => function (t) {
    if (!st.disabled) { try { const z = tr(t); if (z !== t) { t = z; st.tray++; } } catch (e) { fail(e); } }
    return orig.call(this, t);
  });

  wrap(Notification && Notification.prototype, 'show', (orig) => function () {
    if (!st.disabled) {
      try {
        for (const k of ['title', 'subtitle', 'body']) if (typeof this[k] === 'string' && this[k]) { const z = tr(this[k]); if (z !== this[k]) this[k] = z; }
        st.notifications++;
      } catch (e) { fail(e); }
    }
    return orig.apply(this, arguments);
  });

  function disable(reason) {
    if (st.disabled) return st;
    st.disabled = true;
    st.disabledReason = reason || 'manual';
    for (const [obj, key, orig] of originals.reverse()) { try { obj[key] = orig; } catch { /* keep going */ } }
    originals.length = 0;
    return st;
  }
  G.__aglMain = {
    status: () => ({ ...st }),
    disable: () => ({ ...disable('manual') }),
    menuLabel, // exposed for tests / diagnostics
  };
  return G.__aglMain.status();
}

/** Source to evaluate in the main process (Runtime.evaluate with includeCommandLineAPI, for `require`). */
export function mainHookSource(dict, options = {}) {
  const opts = { ...MAIN_DEFAULT_OPTIONS, ...options };
  return `(${installMain.toString()})(${JSON.stringify(dict)}, ${JSON.stringify(opts)}, ${makeTranslator.toString()}, require);`;
}
