# Using it

## Opening the localized interface

1. **Quit** Antigravity completely, including its tray icon. Antigravity runs only one instance at a time, so the tool cannot take over a copy that is already running.
2. Open "Antigravity (localized)" or "Antigravity IDE (localized)" from the Start menu or the desktop.

**Always start from these shortcuts.** Opened from its own icon (or an icon pinned to the taskbar), Antigravity shows the English interface: the tool changes no Antigravity files and only translates when started from these shortcuts. (With a Chinese installer the shortcuts are named "Antigravity（中文）" and "Antigravity IDE（中文）".)

Interface text is replaced while the app starts. Text without a translation stays in English.

## While it runs

- The tool runs in the background (process `antigravity-l10n.exe`) without a window.
- It has to keep running until you close Antigravity: it is connected to Antigravity through a private pipe, and Antigravity quits when that pipe closes.
- When you close Antigravity, the tool exits by itself.
- Do **not** end `antigravity-l10n.exe` in Task Manager: Antigravity would quit at once and unsaved work could be lost.

## Back to English

Close Antigravity and start it the usual way (with Antigravity's own shortcut). The tool changes no Antigravity files, so there is nothing to restore.

## Native menus

Pages and panels are always translated. The desktop app's native menus, tray menu and dialogs need a hook in the app's main process and are off by default. To turn this on or off, run the installer again and change the "Native menus" page. See [Risks and notices](risks.md).

## Log

The log is `%LOCALAPPDATA%\gui-l10n\antigravity\logs\launcher.log`. It records start-up information, translation counts and errors only, never interface text, and it is never uploaded. You can attach it when reporting a problem.
