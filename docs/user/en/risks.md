# Risks and notices

## Unofficial

This is an unofficial community project. It is not made, endorsed or supported by Google. Antigravity is a trademark of Google LLC. Other names may be trademarks of their respective owners.

## Terms of service

Section 6 of the Antigravity additional terms of service restricts using third-party software to access the service, and enforcement may apply to **your account**. We asked on Google's official forum whether a localization tool is allowed; there was no answer when this version was released.

Whether to use it, and whether the risk is acceptable, is your decision. The tool is provided "as is", without warranty (see the MIT License).

## How it works

- When Antigravity starts, a translation script is injected into its interface over a private Chrome DevTools Protocol (CDP) pipe (no network port), and English text is replaced in memory.
- No Antigravity file is changed: `app.asar` is not replaced and nothing is written to the install folder.
- Whole-sentence matching only; editors, terminals, code blocks and input fields are never translated; on errors the tool turns itself off and the interface goes back to English.

## Native menus (off by default)

The desktop app's native menus, tray menu and dialogs are drawn by its main process. Translating them needs a hook in that process, placed at start-up through the Node inspector, whose port is open on this computer for a few seconds. The main process can reach sign-in credentials. The tool only replaces menu text in memory, but this carries more risk than translating pages, and our question to Google did not cover it. That is why it is off by default.

## Privacy

- It never reads, stores or forwards sign-in tokens, cookies or credentials.
- It does not call Antigravity / Gemini back-end APIs and does not intercept network traffic.
- The log stays on this computer and records counts and errors only, never interface text.

## Translation quality

Translations are machine translations, not reviewed one by one; their display was checked by running the apps. Some may be inaccurate. Text without a translation stays in English.

## Licenses

- Code: MIT.
- Translations: CC BY 4.0.
- Some IDE translations come from the Microsoft VS Code language packs (MIT); see `NOTICE.md` in the install folder.
