// Inject the runtime into every page / iframe / webview of a Chromium-based app over CDP,
// including targets created later (auto-attach, paused until the script is registered).
import { Cdp, getBrowserWsUrl, redactUrl } from './cdp.mjs';

export const WORLD_NAME = 'agl-engine';

const withTimeout = (p, ms, label) => Promise.race([
  p,
  new Promise((_, rej) => setTimeout(() => rej(new Error(`${label}: no answer within ${ms}ms`)), ms)),
]);
const UI_TYPES = new Set(['page', 'iframe', 'webview']);
/** Per-attempt answer timeouts when injecting into a target (ms). */
export const RETRY_TIMEOUTS = [5000, 10000, 20000];

/**
 * @param {object} o
 * @param {Cdp} [o.cdp]          an open browser-level connection (e.g. Cdp.fromPipe); otherwise `port` is used
 * @param {number} [o.port]       DevTools port on 127.0.0.1
 * @param {string} o.source       runtime source (runtimeSource(dict, options))
 * @param {(msg: string) => void} [o.log]
 * @param {number[]} [o.retryTimeouts]  answer timeout per attempt when injecting into a target (ms)
 * @returns {Promise<{ cdp: Cdp, status: () => Promise<any[]>, disableAll: () => Promise<any[]>, targets: Map }>}
 */
export async function startInjector({ cdp: given, port, source, log = () => {}, retryTimeouts = RETRY_TIMEOUTS }) {
  const cdp = given || await Cdp.connect(await getBrowserWsUrl(port));
  const targets = new Map(); // sessionId -> { targetId, type, url, contexts: Set<number> }
  const handled = new Set(); // targetIds

  const onSession = async (sessionId, info, waiting) => {
    if (!UI_TYPES.has(info.type) || /^devtools:/.test(info.url)) {
      if (waiting) await cdp.send('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => {});
      await cdp.send('Target.detachFromTarget', { sessionId }).catch(() => {});
      return;
    }
    if (handled.has(info.targetId)) {
      // A second session to an already injected target (auto-attach raced with the initial scan).
      if (waiting) await cdp.send('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => {});
      await cdp.send('Target.detachFromTarget', { sessionId }).catch(() => {});
      return;
    }
    handled.add(info.targetId);
    const t = { targetId: info.targetId, type: info.type, url: redactUrl(info.url), contexts: new Set(), error: null };
    targets.set(sessionId, t);
    // Send everything at once, in this order, without awaiting in between: some commands (e.g. Runtime.enable)
    // do not answer while the target is paused, so waiting for them before resuming would deadlock the page.
    // The script is registered first, so it is in place before the target resumes.
    const attempt = (ms) => Promise.allSettled([
      // Page domain must be enabled for new-document scripts to be evaluated (observed: without it nothing ran).
      ['Page.enable', {}],
      // Runs in every future document of this target, and immediately in the current one.
      ['Page.addScriptToEvaluateOnNewDocument', { source, worldName: WORLD_NAME, runImmediately: true }],
      // Child frames in other processes (OOPIF / webviews) get the same treatment.
      ['Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }],
      ...(waiting ? [['Runtime.runIfWaitingForDebugger', {}]] : []),
      ['Runtime.enable', {}], // to learn the engine's execution context ids (for status / disable)
    ].map(([method, params]) => withTimeout(cdp.send(method, params, sessionId), ms, method)));
    // A slow or late page may not answer in time (seen once in Windows Sandbox): retry with longer timeouts.
    // Only this target waits; other targets are handled independently. The runtime ignores a second start.
    let results;
    for (const [n, ms] of retryTimeouts.entries()) {
      results = await attempt(ms);
      if (results[1].status === 'fulfilled' || !targets.has(sessionId)) break; // injected, or the target is gone
      if (n < retryTimeouts.length - 1) log(`inject retry ${n + 1} ${t.type} ${t.url}`);
    }
    const failed = results.map((r) => (r.status === 'rejected' ? r.reason.message : null)).filter(Boolean);
    if (results[1].status === 'rejected') {
      t.error = failed.join('; ');
      log(`inject failed ${t.type} ${t.url}: ${t.error}`);
      if (waiting) await cdp.send('Runtime.runIfWaitingForDebugger', {}, sessionId).catch(() => {}); // never leave a page paused
    } else {
      log(`injected ${t.type} ${t.url}${failed.length ? ` (warnings: ${failed.join('; ')})` : ''}`);
    }
  };

  cdp.on((msg) => {
    if (msg.method === 'Target.attachedToTarget') {
      const { sessionId, targetInfo, waitingForDebugger } = msg.params;
      onSession(sessionId, targetInfo, waitingForDebugger).catch((e) => log(`session error: ${e.message}`));
    } else if (msg.method === 'Target.detachedFromTarget') {
      targets.delete(msg.params.sessionId);
    } else if (msg.method === 'Runtime.executionContextCreated' && msg.sessionId) {
      const c = msg.params.context;
      if (c.name === WORLD_NAME && targets.has(msg.sessionId)) targets.get(msg.sessionId).contexts.add(c.id);
    } else if (msg.method === 'Runtime.executionContextDestroyed' && msg.sessionId) {
      targets.get(msg.sessionId)?.contexts.delete(msg.params.executionContextId);
    } else if (msg.method === 'Runtime.executionContextsCleared' && msg.sessionId) {
      targets.get(msg.sessionId)?.contexts.clear();
    }
  });

  // New top-level targets are attached automatically and paused until injected.
  await cdp.send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  // Existing targets (auto-attach may already cover them; duplicates are ignored).
  const { targetInfos } = await cdp.send('Target.getTargets');
  const pending = []; // handled concurrently, so one slow target does not hold up the others
  for (const info of targetInfos) {
    // Do not skip on info.attached: other clients (e.g. the app's own tooling) may be attached too.
    if (!UI_TYPES.has(info.type) || handled.has(info.targetId)) continue;
    pending.push(cdp.send('Target.attachToTarget', { targetId: info.targetId, flatten: true })
      .then(({ sessionId }) => onSession(sessionId, info, false))
      .catch((e) => log(`attach failed ${info.type} ${redactUrl(info.url)}: ${e.message}`)));
  }
  await Promise.all(pending);

  const evalAll = async (expression) => {
    const out = [];
    for (const [sessionId, t] of targets) {
      for (const contextId of t.contexts) {
        try {
          const r = await cdp.send('Runtime.evaluate', { expression, contextId, returnByValue: true }, sessionId);
          out.push({ type: t.type, url: t.url, ...(r.result?.value || {}) });
        } catch (e) {
          out.push({ type: t.type, url: t.url, error: e.message });
        }
      }
      if (!t.contexts.size) out.push({ type: t.type, url: t.url, error: t.error || 'no engine context (yet)' });
    }
    return out;
  };

  return {
    cdp,
    targets,
    status: () => evalAll('globalThis.__aglEngine ? globalThis.__aglEngine.status() : null'),
    disableAll: () => evalAll('globalThis.__aglEngine ? globalThis.__aglEngine.disable() : null'),
  };
}
