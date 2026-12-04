// Minimal CDP client (Node >= 22 global WebSocket) with a hard method allowlist.
// The engine only needs target management and script injection; anything touching network
// traffic, storage, cookies, credentials or screenshots is refused.

export const ENGINE_METHODS = new Set([
  'Browser.getVersion',
  'Browser.close', // only used by the launcher's --quit-app
  'Target.getTargets',
  'Target.setDiscoverTargets',
  'Target.setAutoAttach',
  'Target.attachToTarget',
  'Target.detachFromTarget',
  'Page.enable',
  'Page.addScriptToEvaluateOnNewDocument',
  'Page.getFrameTree',
  'Page.createIsolatedWorld',
  'Runtime.enable',
  'Runtime.evaluate',
  'Runtime.runIfWaitingForDebugger',
]);

export function redactUrl(url) {
  const s = String(url || '');
  if (/^(data|blob|javascript):/i.test(s)) return `${s.split(':')[0]}:(omitted)`;
  return s.split(/[?#]/)[0];
}

export async function getBrowserWsUrl(port, { timeoutMs = 30000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastErr;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) {
        const j = await r.json();
        if (j.webSocketDebuggerUrl) return j.webSocketDebuggerUrl;
      }
    } catch (e) {
      lastErr = e;
    }
    await new Promise((res) => setTimeout(res, 300));
  }
  throw new Error(`no DevTools endpoint on 127.0.0.1:${port} (${lastErr?.message || 'timeout'})`);
}

export class Cdp {
  static async connect(wsUrl, allowed = ENGINE_METHODS) {
    if (!/^ws:\/\/127\.0\.0\.1:\d+\//.test(wsUrl)) throw new Error(`refusing non-loopback DevTools URL: ${redactUrl(wsUrl)}`);
    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res, { once: true });
      ws.addEventListener('error', () => rej(new Error('websocket error')), { once: true });
    });
    return new Cdp(ws, allowed);
  }

  constructor(ws, allowed) {
    this.ws = ws;
    this.allowed = allowed;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Set();
    this.closed = new Promise((res) => ws.addEventListener('close', res, { once: true }));
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : Buffer.from(ev.data).toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej, method } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(`${method}: ${msg.error.message}`));
        else res(msg.result);
      } else if (msg.method) {
        for (const l of this.listeners) l(msg);
      }
    });
  }

  send(method, params = {}, sessionId) {
    if (!this.allowed.has(method)) return Promise.reject(new Error(`CDP method not allowed: ${method}`));
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej, method });
      try { this.ws.send(JSON.stringify(payload)); } catch (e) { this.pending.delete(id); rej(e); }
    });
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }

  close() { try { this.ws.close(); } catch { /* ignore */ } }

  /**
   * CDP over the browser's --remote-debugging-pipe (no listening port: only the process that started
   * the app holds the pipe). `toBrowser` is the child's fd 3, `fromBrowser` its fd 4.
   * Note: the app quits when the pipe closes, so the owner must keep it open while the app should run.
   */
  static fromPipe(toBrowser, fromBrowser, allowed = ENGINE_METHODS) {
    return new Cdp(new PipeSocket(toBrowser, fromBrowser), allowed);
  }
}

/** Minimal WebSocket-like wrapper around a NUL-delimited JSON message pipe. */
export class PipeSocket {
  constructor(toBrowser, fromBrowser) {
    this.out = toBrowser;
    this.handlers = { message: new Set(), close: new Set() };
    this.isClosed = false;
    let buf = Buffer.alloc(0);
    fromBrowser.on('data', (chunk) => {
      buf = buf.length ? Buffer.concat([buf, chunk]) : chunk;
      let i;
      while ((i = buf.indexOf(0)) >= 0) {
        const data = buf.subarray(0, i).toString('utf8');
        buf = buf.subarray(i + 1);
        for (const h of this.handlers.message) h({ data });
      }
    });
    const end = () => {
      if (this.isClosed) return;
      this.isClosed = true;
      for (const h of this.handlers.close) h({});
    };
    fromBrowser.on('end', end);
    fromBrowser.on('close', end);
    fromBrowser.on('error', end);
    toBrowser.on('error', end);
  }

  addEventListener(type, fn, { once = false } = {}) {
    const set = this.handlers[type];
    if (!set) return; // 'open'/'error' are not needed: the pipe is open from the start
    const h = once ? (ev) => { set.delete(h); fn(ev); } : fn;
    set.add(h);
  }

  send(text) {
    if (this.isClosed) throw new Error('DevTools pipe closed');
    this.out.write(`${text}\0`);
  }

  close() {
    try { this.out.end(); } catch { /* ignore */ }
  }
}
