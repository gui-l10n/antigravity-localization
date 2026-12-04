// Injects the main-process hook through the Node inspector of the desktop app's main process.
// The app is started with --inspect-brk=127.0.0.1:<port>, so it waits for us before running any app
// code: the hook is in place before the first menu is built. By default the inspector is closed right
// after injection, so the port is open only for those few seconds.
import { Cdp } from './cdp.mjs';

export const MAIN_METHODS = new Set([
  'Runtime.enable',
  'Runtime.evaluate',
  'Runtime.runIfWaitingForDebugger',
  'Debugger.enable', // only to resume if the start-up break pauses; nothing else
  'Debugger.resume',
  'Debugger.disable',
]);

export async function getInspectorWsUrl(port, { timeoutMs = 30000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastErr;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (r.ok) {
        const list = await r.json();
        const t = list.find((x) => x.webSocketDebuggerUrl);
        if (t) return t.webSocketDebuggerUrl;
      }
    } catch (e) { lastErr = e; }
    await new Promise((res) => setTimeout(res, 200));
  }
  throw new Error(`no inspector on 127.0.0.1:${port} (${lastErr?.message || 'timeout'})`);
}

const value = (r) => {
  if (r.exceptionDetails) throw new Error(`main hook: ${r.exceptionDetails.exception?.description?.split('\n')[0] || r.exceptionDetails.text}`);
  return r.result?.value;
};

export async function injectMain({ port, source, keepInspector = false, log = () => {} }) {
  const cdp = await Cdp.connect(await getInspectorWsUrl(port), MAIN_METHODS);
  // While the process waits for the debugger, Node has not finished starting (require does not work yet).
  // --inspect-brk then pauses on the first line of the app's entry script: start-up is done and no app
  // code has run. Inject there, then resume. Without a pause (no -brk), inject as soon as possible.
  const paused = new Promise((res) => {
    const off = cdp.on((m) => { if (m.method === 'Debugger.paused') { off(); res(true); } });
    setTimeout(() => { off(); res(false); }, 10000);
  });
  await cdp.send('Runtime.enable');
  await cdp.send('Debugger.enable');
  await cdp.send('Runtime.runIfWaitingForDebugger');
  const wasPaused = await paused;
  let status = null;
  try {
    status = value(await cdp.send('Runtime.evaluate', { expression: source, includeCommandLineAPI: true, returnByValue: true }));
    log(`main process: ${status && status.hooks} hooks installed${wasPaused ? ' before app start' : ' (app was already running)'}`);
  } catch (e) {
    log(`main process: hook not installed (${e.message}); menus and dialogs stay English`);
  }
  if (wasPaused) await cdp.send('Debugger.resume').catch(() => {});
  await cdp.send('Debugger.disable').catch(() => {});
  if (keepInspector) return { cdp, status };
  // inspector.close() waits for open connections, so schedule it and disconnect.
  await cdp.send('Runtime.evaluate', {
    expression: "(() => { const i = require('inspector'); setTimeout(() => i.close(), 300); return true; })()",
    includeCommandLineAPI: true, returnByValue: true,
  }).catch(() => {});
  cdp.close();
  return { cdp: null, status };
}

/** True once nothing answers on the inspector port (polls up to `timeoutMs`). */
export async function inspectorClosed(port, { timeoutMs = 5000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const open = await fetch(`http://127.0.0.1:${port}/json/list`).then(() => true, () => false);
    if (!open) return true;
    await new Promise((res) => setTimeout(res, 200));
  }
  return false;
}

/** Status / restore while the inspector is kept open. */
export const mainStatus = async (cdp) => value(await cdp.send('Runtime.evaluate', { expression: 'globalThis.__aglMain ? globalThis.__aglMain.status() : null', returnByValue: true }));
export const mainDisable = async (cdp) => value(await cdp.send('Runtime.evaluate', { expression: 'globalThis.__aglMain ? globalThis.__aglMain.disable() : null', returnByValue: true }));
