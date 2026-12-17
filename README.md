# Antigravity Localization（非官方）

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md)

[![release](https://img.shields.io/github/v/release/gui-l10n/antigravity-localization?include_prereleases)](https://github.com/gui-l10n/antigravity-localization/releases)
[![downloads](https://img.shields.io/github/downloads/gui-l10n/antigravity-localization/total)](https://github.com/gui-l10n/antigravity-localization/releases)
[![license](https://img.shields.io/badge/license-MIT%20%7C%20CC%20BY%204.0-blue)](#许可证)

适用于 Antigravity™ 的界面本地化工具（非官方），让 Antigravity 桌面应用和 Antigravity IDE 显示中文界面，不修改任何官方文件。

> [!WARNING]
> **非官方项目，与 Google 无关，风险自负。** Antigravity 的服务条款限制使用第三方软件，官方尚未答复本工具是否允许使用，处罚可能落在你的账号上。使用前请阅读[风险说明](#风险说明)。

| English | 中文 |
|---|---|
| ![新对话页（英文原版）](docs/user/images/readme-desktop-newchat-en.png) | ![新对话页（中文）](docs/user/images/readme-desktop-newchat-zh-CN.png) |

<sub>同一画面：左为官方英文界面，右为本工具翻译后的界面。</sub>

## 下载与安装

**[⬇ 从发布页下载安装程序](https://github.com/gui-l10n/antigravity-localization/releases)**（Windows 10 / 11 x64，不需要 Node.js，不需要管理员权限）

1. 下载 `AntigravityLocalization-<版本>-setup-x64.exe`。
2. 双击安装，按向导选择要本地化的产品和界面语言。
3. 用开始菜单或桌面上的 **「Antigravity（中文）」「Antigravity IDE（中文）」** 快捷方式启动。直接点 Antigravity 自己的图标打开，界面仍是英文。

![安装向导：选择界面语言](docs/user/images/wizard-zh-CN-5-language.png)

<details>
<summary>安装向导的其他页面</summary>

| | |
|---|---|
| ![安装前须知](docs/user/images/wizard-zh-CN-1-notice.png) | ![选择 Antigravity 产品](docs/user/images/wizard-zh-CN-4-products.png) |
| ![原生菜单（默认关闭）](docs/user/images/wizard-zh-CN-6-native-menus.png) | |

</details>

安装程序目前没有代码签名，Windows 可能提示“Windows 已保护你的电脑”，处理方法见下面的[常见问题](#常见问题)。完整说明见用户文档：[安装与卸载](docs/user/zh-CN/install.md) · [使用说明](docs/user/zh-CN/usage.md)。

## 截图

**对话页**

![对话页（中文）](docs/user/images/readme-desktop-chat-zh-CN.png)

<sub>对话内容由模型生成，不属于本工具翻译范围（示例里用中文提问，所以回复也是中文）；对话标题同样由模型生成。本工具翻译的是界面文字，例如侧边栏、“已工作 5s”和消息下方的时间。</sub>

**设置页**

![设置页（简体中文）](docs/user/images/readme-desktop-settings-zh-CN.png)

**Antigravity IDE 智能体面板**

![IDE 智能体面板（简体中文）](docs/user/images/readme-ide-agent-zh-CN.png)

**简体与繁体**

| 简体中文 | 繁體中文 |
|---|---|
| ![新对话页（简体中文）](docs/user/images/readme-desktop-newchat-zh-CN.png) | ![新对话页（繁體中文）](docs/user/images/readme-desktop-newchat-zh-TW.png) |

<details>
<summary>与英文原版对照</summary>

对话页里的回复是模型生成的，英文界面下也是中文。

| English | 中文 |
|---|---|
| ![对话页（英文原版）](docs/user/images/readme-desktop-chat-en.png) | ![对话页（中文）](docs/user/images/readme-desktop-chat-zh-CN.png) |
| ![设置页（英文原版）](docs/user/images/readme-desktop-settings-en.png) | ![设置页（简体中文）](docs/user/images/readme-desktop-settings-zh-CN.png) |
| ![IDE 智能体面板（英文原版）](docs/user/images/readme-ide-agent-en.png) | ![IDE 智能体面板（简体中文）](docs/user/images/readme-ide-agent-zh-CN.png) |

</details>

## 支持范围

| 产品 | 翻译范围 | 已测版本 |
|---|---|---|
| Antigravity 桌面应用 | 主界面、设置、插件等页面；原生菜单、托盘和对话框为可选项（默认关闭） | 2.41.2 |
| Antigravity IDE | 智能体面板，以及菜单栏、侧边栏等界面 | 2.10.0 |
| Antigravity CLI | 不翻译 | — |

- 语言：简体中文、繁體中文。
- 系统：Windows 10 / 11 x64。macOS、Linux 暂不支持。
- 官方应用更新后通常可以继续使用：词典和应用版本分开，新版本中新出现的文字在词典更新前保持英文。

## 工作原理

```mermaid
%%{init: {"flowchart": {"htmlLabels": false, "padding": 20}}}%%
flowchart LR
    A["「Antigravity（中文）」<br/>快捷方式"] --> B["启动器<br/>（本工具）"]
    B -- "用私有管道启动" --> C["Antigravity 官方应用<br/>安装目录不改动"]
    B -- "注入翻译脚本" --> D["应用里的<br/>界面页面"]
    E["词典<br/>（随本工具安装的本地文件）"] --> D
    D --> F["界面文字<br/>按词典整句替换"]
```

- **不修改官方文件**：不替换 `app.asar`，不往安装目录写任何东西。
- **本工具不联网**：词典是本地文件；不调用 Antigravity / Gemini 的后端接口，不拦截网络流量（应用本身照常联网）。
- **不读取登录数据**：不读取、不保存、不转发任何登录令牌、Cookie 或凭证。
- 只做整句匹配；编辑器、终端、代码块、输入框不翻译；没有译文的文字保持英文；出错时自动停用，界面回到英文。

## 与替换 app.asar 方式的区别

另一种常见的本地化做法是把桌面应用安装目录里的 `resources/app.asar` 换成打过补丁的版本。两种做法的差异：

| | 本工具 | 替换 app.asar |
|---|---|---|
| 是否修改官方文件 | 不修改，安装目录保持原样 | 替换安装目录里的 `app.asar` |
| 官方更新后 | 词典与应用版本分开，通常可以继续使用；新出现、词典里没有的文字保持英文 | 更新会写入新的 `app.asar`，补丁随之失效，需要重新安装对应版本的补丁 |
| 是否需要管理员权限 | 不需要（每用户安装） | 取决于 Antigravity 装在哪里；写入系统目录时需要 |
| 怎么启动 | 要从「Antigravity（中文）」快捷方式启动，应用运行期间启动器在后台运行 | 直接用官方图标启动 |
| 怎么还原英文 | 用官方图标启动即为英文；卸载不涉及官方文件 | 恢复备份的 `app.asar`，或重新安装官方应用 |
| 主进程 | 页面文字用 CDP 翻译；原生菜单、托盘和对话框需要挂钩主进程，**默认关闭** | `app.asar` 本身就是主进程代码，补丁随主进程一起运行 |

## 风险说明

- Antigravity 的附加服务条款（第 6 条）限制用第三方软件访问服务，处罚可能落在**你的账号**上。本项目已在官方论坛请求澄清，**截至本版本发布时尚无官方答复**。
- 桌面版的原生菜单、托盘和对话框（可选，**默认关闭**）是在应用主进程里翻译的。主进程能接触登录凭证；本工具只在内存里替换菜单文字，但这一做法的风险高于只改页面。
- 译文以机器翻译为主，经维护者确认后收录，未逐条人工审校。
- 是否使用、风险是否可以接受，由你自己判断。本工具按“原样”提供，不作任何担保（见 `LICENSE`）。

完整说明见[风险与声明](docs/user/zh-CN/risks.md)。

## 常见问题

**装好了，打开 Antigravity 还是英文？**
请用「Antigravity（中文）」或「Antigravity IDE（中文）」快捷方式启动。直接点 Antigravity 自己的图标打开就是英文，这是正常的。如果 Antigravity 已经开着，先完全退出（包括托盘图标），再用快捷方式打开。

**Windows 提示“Windows 已保护你的电脑”？**
安装程序目前没有代码签名。确认文件是从本项目发布页下载的之后，点“更多信息”，再点“仍要运行”。

**怎么还原英文？**
关闭 Antigravity，再用它自己的图标启动，就是英文原版。本工具不修改 Antigravity 的文件，不需要额外的还原操作。

更多问题见[常见问题](docs/user/zh-CN/faq.md)。

## 从源码运行（开发者）

需要 Node.js 22 或更新版本。目前只在 Windows 上测试过。

1. **完全退出** Antigravity（包括托盘图标）。
2. 在本仓库目录运行：

```powershell
node packages/launcher/src/cli.mjs desktop --locale zh-CN
```

IDE 用 `ide` 代替 `desktop`；繁体用 `--locale zh-TW`。

桌面版的原生菜单、托盘和对话框默认**不翻译**；要翻译它们，加 `--main`（会在应用主进程里挂钩子，风险见上文“风险说明”，启动时也会打印提示）。

- 应用运行期间**不要关闭这个命令行窗口**（工具用私有管道连接应用，窗口关掉应用也会退出）。
- 还原：关闭应用和命令行窗口，再像平时一样启动 Antigravity，即为英文原版。

## 词典与反馈

- 源词典：`dict/<locale>/core.json`（整句）和 `rules.json`（带变量的句型）。
- 只收录经维护者确认的词条（机器翻译为主，未逐条人工审校）；没收录的文字保持英文。
- 翻译规范见 `docs/style-guide.md`。
- 发现漏译、错译或显示问题，欢迎在 Issues 里提出（请附截图，并遮住账号等个人信息）。

## 许可证

- 代码：MIT，见 `LICENSE`。
- 译文：CC BY 4.0，见 `LICENSE-translations.md`。
- 第三方内容（微软 VS Code 语言包译文，MIT）与商标说明见 `NOTICE.md`。

Antigravity 是 Google LLC 的商标。本项目与 Google 无关，未获 Google 认可或支持。
