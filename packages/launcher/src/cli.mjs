#!/usr/bin/env node
// Localized launcher, development command line (the installed launcher is app.mjs).
//   node packages/launcher/src/cli.mjs ide|desktop [--locale zh-CN] [--set-lang] [--status-every 30] [--main]
// Starts the app with DevTools over a private pipe (no listening port), injects the runtime into all
// UI targets, and keeps watching for new windows/frames until the app exits. Ctrl+C restores English.
// The app quits when the pipe closes, so this process must keep running while the app is open.
// Desktop native menus / tray / dialogs need a main-process hook: off unless --main is given.
// --debug-port opens a loopback DevTools port instead (any local program can connect; dev tools only).
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { launch, defaultProducts, dictFileFor } from './core.mjs';
import { CLI_OPTIONS, USAGE, wantsMainHook, MAIN_HOOK_WARNING } from './cli-options.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: CLI_OPTIONS,
  });
  const name = positionals[0];
  const product = defaultProducts()[name];
  if (!product) { console.error(USAGE); process.exit(2); }

  const dictFile = dictFileFor(path.join(REPO_ROOT, 'packages', 'engine', 'dist'), name, values.locale);
  if (!fs.existsSync(dictFile)) throw new Error(`missing ${path.relative(REPO_ROOT, dictFile)}; run: node tools/build-dict/build.mjs --locale ${values.locale}`);
  const dict = JSON.parse(fs.readFileSync(dictFile, 'utf8'));
  console.log(`dictionary file ${path.basename(dictFile)}`);
  if (name === 'desktop' && wantsMainHook(values)) console.log(`\n${MAIN_HOOK_WARNING}\n`);
  else if (name === 'desktop') console.log('native menus, tray and dialogs stay in English (add --main to translate them; see the README risks)');

  const app = await launch({
    product: name, exe: values.exe || product.exe, image: product.image, dict,
    setLang: values['set-lang'] ? values.locale : null,
    withMain: wantsMainHook(values), keepMainInspector: !!values['keep-main-inspector'], debugPort: !!values['debug-port'],
    log: (m) => console.log(`  ${m}`),
  });
  if (app.usesPipe) console.log('Keep this window open: closing it quits the app.');
  if (app.withMain && !values['keep-main-inspector']) console.log('  menus already shown stay translated until the app restarts');

  const every = Number(values['status-every']) * 1000;
  const timer = every > 0 ? setInterval(async () => console.log(`[status] ${await app.status()}`), every) : null;

  let stopping = false;
  const stop = async (why) => {
    if (stopping) process.exit(130); // second Ctrl+C: exit now (pipe mode: the app quits with us)
    stopping = true;
    if (timer) clearInterval(timer);
    const line = await app.stop({ quitApp: !!values['quit-app'] });
    console.log(`\n[${why}] restored English: ${line}${app.withMain ? ' (native menus/dialogs: English again after the app restarts)' : ''}`);
    if (values['quit-app']) {
      console.log(`quit the app${app.usesPipe ? '' : '; DevTools port closes with it'}.`);
    } else if (app.usesPipe) {
      // Closing the pipe would quit the app, so hold it until the user quits the app.
      console.log('the app keeps running in English; keep this window open until you quit the app (Ctrl+C again quits it now).');
      await app.exited;
      console.log('app exited.');
      process.exit(0);
    } else {
      console.log('the app keeps running with its DevTools port open; quit the app to close it.');
    }
    app.cdp.close();
    process.exit(0);
  };
  process.on('SIGINT', () => stop('Ctrl+C'));
  if (values.duration) setTimeout(() => stop(`after ${values.duration}s`), Number(values.duration) * 1000);

  await app.exited; // the app quit
  if (timer) clearInterval(timer);
  console.log(app.usesPipe ? 'app exited.' : 'app exited; DevTools port closed.');
}

main().catch((e) => { console.error(e.stack || e.message || e); process.exit(1); });
