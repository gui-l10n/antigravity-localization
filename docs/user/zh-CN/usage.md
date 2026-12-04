# 使用说明

## 打开中文界面

1. **完全退出** Antigravity，包括任务栏右下角的托盘图标。Antigravity 只允许运行一个实例，它已经在运行时，本工具无法接管。
2. 从开始菜单或桌面打开「Antigravity（中文）」或「Antigravity IDE（中文）」。

**一定要用这两个快捷方式启动。** 直接点 Antigravity 自己的图标（或任务栏上固定的图标）打开，界面仍是英文：本工具不修改 Antigravity 的文件，只在从这两个快捷方式启动时才翻译。

界面文字会在应用启动时换成中文。没有译文的文字保持英文。

## 运行期间

- 本工具在后台运行（进程名 `antigravity-l10n.exe`），没有窗口。
- 它要一直运行到你关闭 Antigravity 为止：它和 Antigravity 之间用一条私有管道连接，管道断开时 Antigravity 会随之退出。
- 你关闭 Antigravity 后，它会自动退出。
- **不要**在任务管理器里结束 `antigravity-l10n.exe`，否则 Antigravity 会立即退出，未保存的内容可能丢失。

## 还原英文界面

关闭 Antigravity，再像平时一样（用 Antigravity 自己的快捷方式）启动，就是英文原版界面。本工具不修改任何 Antigravity 文件，所以不需要“还原”操作。

## 原生菜单

页面和面板始终会翻译。桌面应用的原生菜单、托盘菜单和对话框需要在应用主进程里挂钩子才能翻译，默认关闭。要打开或关闭，重新运行安装程序，在“原生菜单”一页勾选或取消。风险说明见[风险与声明](risks.md)。

## 日志

日志在 `%LOCALAPPDATA%\gui-l10n\antigravity\logs\launcher.log`，只记录启动信息、翻译计数和错误，不记录界面文字内容，不上传。报告问题时可以附上它。
