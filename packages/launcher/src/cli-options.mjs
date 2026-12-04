// Command-line options of the development launcher (cli.mjs), kept apart so they can be tested.
export const CLI_OPTIONS = {
  locale: { type: 'string', default: 'zh-CN' }, 'set-lang': { type: 'boolean' }, 'status-every': { type: 'string', default: '30' }, exe: { type: 'string' },
  duration: { type: 'string' }, // seconds; then restore English and exit (for unattended tests)
  'quit-app': { type: 'boolean' }, // when stopping, also quit the app (closes the DevTools port)
  main: { type: 'boolean' }, // desktop: also translate native menus, tray and dialogs (main-process hook; off by default)
  'no-main': { type: 'boolean' }, // accepted for compatibility; the hook is off unless --main is given
  'keep-main-inspector': { type: 'boolean' }, // desktop: keep the main-process inspector open (status + restore)
  'debug-port': { type: 'boolean' }, // open a loopback DevTools port instead of the pipe (for tools/cdp-probe)
};

export const USAGE = 'usage: cli.mjs ide|desktop [--locale zh-CN] [--set-lang] [--exe <path>] [--main]';

/** The main-process hook is opt-in: only with --main, and --no-main always wins. */
export const wantsMainHook = (values) => values.main === true && values['no-main'] !== true;

export const MAIN_HOOK_WARNING = [
  'Native menus: --main hooks the desktop app\'s main process through the Node inspector for a few seconds at start-up.',
  'That process can reach sign-in credentials. The hook only replaces menu text in memory, but this carries more',
  'risk than translating pages only, and it has not been confirmed as allowed by the terms of service. Off by default.',
].join('\n');
