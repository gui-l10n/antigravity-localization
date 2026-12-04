# FAQ

## I installed it, but Antigravity is still in English

Start Antigravity from the "Antigravity (localized)" or "Antigravity IDE (localized)" shortcut (Start menu or desktop; named "Antigravity（中文）" / "Antigravity IDE（中文）" with a Chinese installer). Opened from its own icon, an icon pinned to the taskbar or the original "Antigravity" Start menu entry, it shows the English interface. That is expected: the tool changes no Antigravity files and only translates when started from these shortcuts. If Antigravity is already open, quit it completely (including the tray icon) first.

## What happens when Antigravity updates?

Usually nothing needs to be done. The tool changes no Antigravity files, so updates do not conflict with it. New or changed text shows in English until the dictionaries are updated; dictionaries come with new versions of this tool.

## Some text is still in English

Possible reasons:
- That text has no translation yet (new features, rare messages).
- The text is put together at run time or sent by a server (for example plugin descriptions written by plugin authors); these are not translated at the moment.
- Editors, terminals, code blocks and input fields are never translated, by design.
- The desktop app's native menus are off by default; see [Using it](usage.md#native-menus).

Feedback is welcome: tell us the product, the page and the English text you saw.

## "Already running" messages

- "Antigravity is already running": quit Antigravity completely (including the tray icon), then open it from the localized shortcut.
- "Localized ... is already starting or running": a localized window is already open; switch to it.

## Does it conflict with other localization tools?

Tools that replace `app.asar` change Antigravity's files; this tool does not. Using both at once is not supported. Use one of them: restore the official files first as that tool describes (or reinstall Antigravity), then use this tool.

## Can it affect my account?

The tool never reads, stores or sends sign-in data, and it does not call Antigravity or Gemini services. However, the Antigravity terms of service restrict third-party software, and Google has not answered whether a localization tool is allowed. See [Risks and notices](risks.md).

## Windows or my antivirus warns about it

The installer and the launcher are not code-signed yet, so Windows SmartScreen may block them and some antivirus programs may report a false positive. Download only from this project's release page.

If a blue "Windows protected your PC" screen appears, first make sure you downloaded the file from this project's release page, then:

1. Click "More info".
2. Check that the publisher shows "Unknown publisher" and the app is this project's installer.
3. Click "Run anyway".

If you are unsure, scan the file with your antivirus first, or build it yourself from source (see the project README).

## Does it need the internet?

The tool itself never goes online. Dictionaries come with the installer.

## macOS / Linux?

Not yet; planned for a later version.
