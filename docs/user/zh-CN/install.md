# 安装与卸载

## 系统要求

- Windows 10 或 Windows 11，64 位（x64）。macOS 和 Linux 暂不支持。
- 已经安装 Antigravity 桌面应用、Antigravity IDE，或两者都装了。
- 不需要安装 Node.js，也不需要管理员权限。

## 安装

1. 下载安装程序 `AntigravityLocalization-<版本>-setup-x64.exe`。
2. 双击运行。安装程序目前**没有代码签名**，Windows 可能显示“Windows 已保护你的电脑”。确认文件来自本项目的发布页后，点击“更多信息”，再点“仍要运行”。
3. 按向导操作：
   - **安装前须知**：说明工作方式和风险，请读完再继续。
   - **附加任务**：是否在桌面创建快捷方式（默认创建）。
   - **Antigravity 产品**：安装程序会自动查找桌面应用和 IDE，并显示找到的版本。装在其他位置的，点“浏览”选择它的程序文件（`Antigravity.exe` 或 `Antigravity IDE.exe`）；某一栏留空表示不为该产品创建快捷方式。
   - **界面语言**：简体中文或繁體中文。
   - **原生菜单**：是否也翻译桌面应用的原生菜单、托盘菜单和对话框。**默认关闭**，打开前请阅读[风险与声明](risks.md)。
4. 安装完成后，开始菜单（和桌面）里会出现「Antigravity（中文）」「Antigravity IDE（中文）」。

安装向导（截图来自 Windows Sandbox 测试环境，路径里的用户名是沙盒的默认账户）：

| 安装前须知 | Antigravity 产品 |
|---|---|
| ![安装前须知](../images/wizard-zh-CN-1-notice.png) | ![Antigravity 产品](../images/wizard-zh-CN-4-products.png) |
| **界面语言** | **原生菜单（默认关闭）** |
| ![界面语言](../images/wizard-zh-CN-5-language.png) | ![原生菜单](../images/wizard-zh-CN-6-native-menus.png) |

从快捷方式打开后的效果（未登录时的欢迎页）：

![桌面应用](../images/app-desktop-zh-CN.png)

![IDE](../images/app-ide-zh-CN.png)

### 安装位置

| 内容 | 位置 |
|---|---|
| 程序和词典 | `%LOCALAPPDATA%\Programs\gui-l10n\antigravity` |
| 设置 | `%APPDATA%\gui-l10n\antigravity\settings.json` |
| 日志 | `%LOCALAPPDATA%\gui-l10n\antigravity\logs` |

安装程序不会写入 Antigravity 的安装文件夹，也不会碰 Antigravity 的用户数据。

## 更改设置

重新运行安装程序即可更改语言、产品位置和原生菜单选项，上次的选择会自动带出。

## 卸载

打开 Windows“设置”→“应用”→“安装的应用”，找到 **Antigravity Localization (unofficial)**，点击“卸载”。

卸载会删除：本工具的程序文件、词典、快捷方式、设置和日志。

卸载**不会**删除或修改：Antigravity 本身、你的 Antigravity 账号和数据。

如果你以前用过其他汉化工具，Antigravity 安装文件夹里可能留有备份文件 `resources\app.asar.bak`。卸载程序发现它时会提示你，但不会删除；不再需要的话可以自己删除。

卸载前请先退出用本工具打开的 Antigravity，否则卸载程序会提示你先退出。
