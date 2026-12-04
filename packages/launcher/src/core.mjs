// Launcher core: start an Antigravity product with DevTools over a private pipe, inject the runtime into
// every UI target, and keep the pipe open until the app exits (the app quits when the pipe closes).
// Shared by the development CLI (cli.mjs) and the installed launcher (app.mjs).
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { runtimeSource } from '../../engine/src/runtime.mjs';
import { startInjector } from '../../engine/src/injector.mjs';
import { mainHookSource } from '../../engine/src/main-hook.mjs';
import { injectMain, inspectorClosed, mainStatus, mainDisable } from '../../engine/src/main-injector.mjs';
import { Cdp } from '../../engine/src/cdp.mjs';

/** Default install locations (Windows, per-user installs). */
export function defaultProducts(env = process.env) {
  const local = env.LOCALAPPDATA || '';
  return {
    ide: { exe: path.join(local, 'Programs', 'Antigravity IDE', 'Antigravity IDE.exe'), image: 'Antigravity IDE.exe' },
    desktop: { exe: path.join(local, 'Programs', 'antigravity', 'Antigravity.exe'), image: 'Antigravity.exe' },
  };
}

export function isRunning(image) {
  if (process.platform !== 'win32') return false; // other platforms: not verified yet
  const out = execFileSync('tasklist', ['/FI', `IMAGENAME eq ${image}`, '/NH'], { encoding: 'utf8', windowsHide: true });
  return out.toLowerCase().includes(image.toLowerCase());
}

/** Dictionary file for a product: the IDE build adds Microsoft's VS Code translation memory. */
export function dictFileFor(distDir, product, locale) {
  const ide = path.join(distDir, `dict.${locale}.ide.json`);
  return product === 'ide' && fs.existsSync(ide) ? ide : path.join(distDir, `dict.${locale}.json`);
}

function freePort() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); });
    s.on('error', rej);
  });
}

export const summarize = (rows) => {
  const live = rows.filter((r) => !r.error && r.version);
  const sum = (k) => live.reduce((n, r) => n + (r[k] || 0), 0);
  const disabled = live.filter((r) => r.disabled).map((r) => `${r.type}:${r.disabledReason}`);
  const maxMs = Math.max(0, ...live.map((r) => r.maxMs || 0));
  return `engines ${live.length}/${rows.length}  text ${sum('translatedText')}  attr ${sum('translatedAttr')}  frag ${sum('translatedFrag')}  kept ${sum('liveText')}+${sum('liveAttr')}  batches ${sum('batches')}  errors ${sum('errors')}  max batch ${maxMs.toFixed(1)}ms${disabled.length ? `  DISABLED ${disabled.join(',')}` : ''}`;
};

export class LaunchError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

/**
 * Start the app and localize it. Resolves once the app is running and injected, with
 * { exited: Promise (resolves when the app quits), stop(opts) }.
 * @param {object} o
 * @param {'ide'|'desktop'} o.product
 * @param {string} o.exe
 * @param {string} o.image          process image name, to refuse when the app already runs
 * @param {object} o.dict           compiled dictionary
 * @param {string|null} [o.setLang] locale for <html lang>, or null
 * @param {boolean} [o.withMain]    desktop: hook the main process (native menus, tray, dialogs)
 * @param {boolean} [o.keepMainInspector]
 * @param {boolean} [o.debugPort]   loopback DevTools port instead of the pipe (development tools only)
 * @param {(m: string) => void} [o.log]
 */
export async function launch({ product, exe, image, dict, setLang = null, withMain = false, keepMainInspector = false, debugPort = false, log = () => {} }) {
  if (!fs.existsSync(exe)) throw new LaunchError('not-found', `not found: ${exe}`);
  if (isRunning(image)) throw new LaunchError('already-running', `${image} is already running. Quit it completely first (single-instance apps ignore new launch flags).`);
  const source = runtimeSource(dict, { setLang });
  const port = debugPort ? await freePort() : null;
  // Desktop: native menus, dialogs and tray are drawn by the main process; hook it through the Node
  // inspector. --inspect-brk makes the app wait until the hook is in place (nothing is written to disk).
  const main = product === 'desktop' && withMain;
  const mainPort = main ? await freePort() : null;
  const args = [debugPort ? `--remote-debugging-port=${port}` : '--remote-debugging-pipe', ...(main ? [`--inspect-brk=127.0.0.1:${mainPort}`] : [])];
  // Pipe: the browser reads commands from fd 3 and writes replies to fd 4.
  const child = spawn(exe, args, { detached: true, windowsHide: false, stdio: debugPort ? 'ignore' : ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  if (debugPort) {
    child.unref();
    log(`started ${path.basename(exe)} pid=${child.pid}; DevTools on 127.0.0.1:${port} (open while the app runs)`);
  } else {
    log(`started ${path.basename(exe)} pid=${child.pid}; DevTools over a private pipe (no port)`);
  }
  const pageCdp = debugPort ? null : Cdp.fromPipe(child.stdio[3], child.stdio[4]);
  log(`dictionary v${dict.version}: ${Object.keys(dict.exact).length} exact + ${dict.rules.length} rules${dict.reviewedOnly ? '' : ' (includes unreviewed)'}`);

  let mainCdp = null;
  if (main) {
    const r = await injectMain({ port: mainPort, source: mainHookSource(dict), keepInspector: keepMainInspector, log });
    mainCdp = r.cdp;
    if (keepMainInspector) log(`main-process inspector kept open on 127.0.0.1:${mainPort} (closes when the app quits)`);
    else log(`main-process inspector ${(await inspectorClosed(mainPort)) ? 'closed' : 'STILL OPEN (quit the app to close it)'}`);
  }

  const inj = await startInjector({ cdp: pageCdp, port, source, log });
  const status = async () => {
    let line = summarize(await inj.status());
    if (mainCdp) {
      const m = await mainStatus(mainCdp).catch(() => null);
      if (m) line += `  | main: menu ${m.menuItems} dialogs ${m.dialogs} tray ${m.tray} notif ${m.notifications} errors ${m.errors}${m.disabled ? ` DISABLED ${m.disabledReason}` : ''}`;
    }
    return line;
  };
  /** Restore English in all pages (and the main process); optionally quit the app. Returns a summary line. */
  const stop = async ({ quitApp = false } = {}) => {
    const rows = await inj.disableAll();
    if (mainCdp) { await mainDisable(mainCdp).catch(() => null); mainCdp.close(); mainCdp = null; }
    if (quitApp) await inj.cdp.send('Browser.close').catch(() => {});
    return summarize(rows);
  };
  return { exited: inj.cdp.closed, status, stop, cdp: inj.cdp, usesPipe: !debugPort, withMain: main };
}
