// Installed launcher (bundled into a single windowless exe by tools/installer/build.mjs).
//   <launcher>.exe desktop|ide [--settings <file>] [--base <dir>] [--quit-after <seconds>]
// --quit-after is for unattended tests: restore English, then quit the app after that many seconds.
// - settings: %APPDATA%\gui-l10n\antigravity\settings.json (written by the installer)
// - dictionaries and messages: next to the exe (dict\, messages\)
// - log: %LOCALAPPDATA%\gui-l10n\antigravity\logs\launcher.log (counts and errors only, no UI text, local only)
// Must keep running while the app is open: the app quits when the DevTools pipe closes.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { spawnSync } from 'node:child_process';
import { launch, defaultProducts, dictFileFor, LaunchError } from './core.mjs';
import { readSettings, settingsPath, logDir, firstLocale, loadMessages, format, Log, maskPaths } from './app-lib.mjs';

const PRODUCT_NAMES = { desktop: 'Antigravity', ide: 'Antigravity IDE' }; // product names, not translated

const { positionals, values } = parseArgs({ allowPositionals: true, options: { settings: { type: 'string' }, base: { type: 'string' }, 'quit-after': { type: 'string' } } });
const base = values.base || path.dirname(process.execPath);
const settings = readSettings(values.settings || settingsPath());
const locale = settings.locale || firstLocale(path.join(base, 'dict'));
const messages = loadMessages(path.join(base, 'messages'), locale);
const log = new Log(path.join(logDir(), 'launcher.log'));

function alert(key, vars = {}) {
  const text = format(messages[key] || key, { ...vars, log: log.file });
  log.write(`alert ${key}`);
  if (process.platform !== 'win32') return;
  // Node has no dialog of its own; Windows PowerShell is part of every supported Windows version.
  spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-Command',
    'Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show($env:AGL_TEXT, $env:AGL_TITLE, "OK", "Warning")'],
  { windowsHide: true, env: { ...process.env, AGL_TEXT: text, AGL_TITLE: messages.title || 'Antigravity Localization' } });
}

// One launcher per product: a second click while the first launcher still runs only shows a message.
function takeLock(name) {
  const file = path.join(logDir(), `${name}.lock`);
  try {
    const pid = Number(fs.readFileSync(file, 'utf8'));
    if (pid && pid !== process.pid) { try { process.kill(pid, 0); return null; } catch { /* stale lock */ } }
  } catch { /* no lock */ }
  fs.writeFileSync(file, String(process.pid));
  return () => { try { if (Number(fs.readFileSync(file, 'utf8')) === process.pid) fs.rmSync(file); } catch { /* ignore */ } };
}

async function main() {
  const name = positionals[0];
  const product = defaultProducts()[name];
  if (!product) { log.write(`bad arguments: ${positionals.join(' ')}`); alert('badArguments'); return 1; }
  const vars = { product: PRODUCT_NAMES[name] };
  const release = takeLock(name);
  if (!release) { alert('alreadyRunning', vars); return 1; }
  process.on('exit', release);

  const exe = (settings.exe && settings.exe[name]) || product.exe;
  const dictFile = dictFileFor(path.join(base, 'dict'), name, locale);
  if (!fs.existsSync(dictFile)) { log.write(`missing dictionary ${path.basename(dictFile)}`); alert('noDictionary', vars); return 1; }
  const dict = JSON.parse(fs.readFileSync(dictFile, 'utf8'));
  log.write(`start ${name} locale ${locale} mainHook ${!!settings.mainHook} dictionary ${path.basename(dictFile)}`);

  let app;
  try {
    app = await launch({ product: name, exe, image: path.basename(exe), dict, setLang: locale, withMain: !!settings.mainHook, log: (m) => log.write(maskPaths(m)) });
  } catch (e) {
    if (e instanceof LaunchError && e.code === 'already-running') { alert('appRunning', vars); return 1; }
    if (e instanceof LaunchError && e.code === 'not-found') { alert('notFound', vars); return 1; }
    throw e;
  }
  // A crash here would close the pipe and quit the app with it, so log errors and keep holding the pipe.
  process.on('uncaughtException', (e) => log.write(`error ${maskPaths(e.stack || e.message)}`));
  process.on('unhandledRejection', (e) => log.write(`error ${maskPaths((e && (e.stack || e.message)) || String(e))}`));
  const report = async (tag) => log.write(`[${tag}] ${await app.status().catch((e) => `status failed: ${e.message}`)}`);
  setTimeout(() => report('status'), 30000).unref();
  setInterval(() => report('status'), 10 * 60000).unref();
  if (values['quit-after']) {
    setTimeout(async () => { await report('test quit'); log.write(`[test quit] restored English: ${await app.stop({ quitApp: true })}`); }, Number(values['quit-after']) * 1000).unref();
  }
  await app.exited;
  log.write('app exited');
  return 0;
}

main().then((code) => process.exit(code), (e) => {
  log.write(`error ${maskPaths(e.stack || e.message || String(e))}`);
  alert('failed');
  process.exit(1);
});
