// Helpers for the installed launcher: settings, messages, log. No UI text of the app is ever logged.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const VENDOR = ['gui-l10n', 'antigravity'];

export const settingsPath = (env = process.env) => path.join(env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'), ...VENDOR, 'settings.json');
export const logDir = (env = process.env) => path.join(env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local'), ...VENDOR, 'logs');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, ''));

/** Settings written by the installer: { locale, mainHook, exe: { desktop, ide } }. Missing file: defaults. */
export function readSettings(file) {
  let s = {};
  try { s = readJson(file); } catch { /* defaults */ }
  return {
    locale: typeof s.locale === 'string' && /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(s.locale) ? s.locale : null,
    mainHook: s.mainHook === true,
    exe: s.exe && typeof s.exe === 'object' ? s.exe : {},
  };
}

/** First locale that has a dictionary in `dictDir` (dict.<locale>.json), sorted; null if none. */
export function firstLocale(dictDir) {
  try {
    return fs.readdirSync(dictDir).map((f) => /^dict\.([^.]+)\.json$/.exec(f)?.[1]).filter(Boolean).sort()[0] || null;
  } catch { return null; }
}

/** Messages for a locale, falling back to en.json for missing keys. */
export function loadMessages(dir, locale) {
  const load = (l) => { try { return readJson(path.join(dir, `${l}.json`)); } catch { return {}; } };
  return { ...load('en'), ...(locale ? load(locale) : {}) };
}

/** Replace {name} placeholders. */
export const format = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));

/** Mask the user's home folder and anything that looks like an email address. */
export function maskPaths(text, home = os.homedir()) {
  let t = String(text);
  if (home) t = t.split(home).join('%USERPROFILE%');
  return t.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g, '<email>');
}

/** Append-only local log, rotated to .1 once it passes maxBytes. */
export class Log {
  constructor(file, { maxBytes = 512 * 1024 } = {}) {
    this.file = file;
    this.maxBytes = maxBytes;
    try { fs.mkdirSync(path.dirname(file), { recursive: true }); } catch { /* logging is best effort */ }
  }

  write(line) {
    try {
      if (fs.existsSync(this.file) && fs.statSync(this.file).size > this.maxBytes) fs.renameSync(this.file, `${this.file}.1`);
      fs.appendFileSync(this.file, `${new Date().toISOString()} ${line}\n`);
    } catch { /* logging is best effort */ }
  }
}
