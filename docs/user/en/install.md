# Install and uninstall

## Requirements

- Windows 10 or Windows 11, 64-bit (x64). macOS and Linux are not supported yet.
- The Antigravity desktop app, Antigravity IDE, or both, already installed.
- No Node.js and no administrator rights needed.

## Install

1. Download the installer `AntigravityLocalization-<version>-setup-x64.exe`.
2. Run it. The installer is **not code-signed** yet, so Windows may show "Windows protected your PC". If you are sure the file comes from this project's release page, click "More info", then "Run anyway".
3. Follow the wizard:
   - **Before installing**: how the tool works and its risks. Please read it.
   - **Additional tasks**: whether to create desktop shortcuts (on by default).
   - **Antigravity products**: the installer looks for the desktop app and the IDE and shows the versions it finds. If a program is installed elsewhere, click "Browse" and choose its program file (`Antigravity.exe` or `Antigravity IDE.exe`). Leave a field empty to skip that product.
   - **Interface language**: Simplified or Traditional Chinese.
   - **Native menus**: whether to also translate the desktop app's native menus, tray menu and dialogs. **Off by default**; read [Risks and notices](risks.md) before turning it on.
4. When it finishes, the Start menu (and desktop) has "Antigravity (localized)" and "Antigravity IDE (localized)". When the installer runs in Chinese, the shortcuts are named 「Antigravity（中文）」 and 「Antigravity IDE（中文）」.

The setup wizard (screenshots from a Windows Sandbox test machine; the user name in the paths is the sandbox's default account):

| Before you install | Antigravity products |
|---|---|
| ![Before you install](../images/wizard-en-1-notice.png) | ![Antigravity products](../images/wizard-en-4-products.png) |
| **Interface language** | **Native menus (off by default)** |
| ![Interface language](../images/wizard-en-5-language.png) | ![Native menus](../images/wizard-en-6-native-menus.png) |

What the apps look like when opened from the shortcuts (Simplified Chinese, welcome screens before sign-in):

![Desktop app](../images/app-desktop-zh-CN.png)

![IDE](../images/app-ide-zh-CN.png)

### Where things go

| What | Where |
|---|---|
| Program and dictionaries | `%LOCALAPPDATA%\Programs\gui-l10n\antigravity` |
| Settings | `%APPDATA%\gui-l10n\antigravity\settings.json` |
| Log | `%LOCALAPPDATA%\gui-l10n\antigravity\logs` |

The installer never writes to the Antigravity install folders and never touches Antigravity's user data.

## Changing settings

Run the installer again to change the language, product locations or the native menu option. Your previous choices are filled in.

## Uninstall

Open Windows Settings → Apps → Installed apps, find **Antigravity Localization (unofficial)** and click Uninstall.

Uninstalling removes this tool's program files, dictionaries, shortcuts, settings and log.

It does **not** remove or change Antigravity itself, your Antigravity account or your data.

If you used another localization tool before, the Antigravity install folder may still contain its backup file `resources\app.asar.bak`. The uninstaller tells you when it finds one but does not delete it; delete it yourself if you no longer need it.

Quit any Antigravity window opened by this tool before uninstalling; otherwise the uninstaller asks you to quit it first.
