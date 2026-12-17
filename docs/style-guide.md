# 翻译风格指南（简体中文 zh-CN / 繁体中文 zh-TW）

> 适用范围：Antigravity Localization 的全部译文（桌面 2.0、IDE Agent 面板、IDE 语言包、文档）。
> 版本：v0.2（2026-11-28）。草案里的待决定项（Prompt、Token、Sign Out、标点、Agent、Artifact）已全部由用户定下；新的待定项会标 **【待决定】**。

## 0. 总原则

1. **和 VS Code 中文界面一致。** IDE 工作台本身用的是微软 VS Code 中文包，我们的 Agent 面板和桌面端文字放在旁边，用词、标点、空格必须和它一致，否则同一个窗口里会有两套写法。
2. **Antigravity 专有概念跟 Google 官方中文文档走**（例如 Agent、Artifact），记在 `dict/glossary/overrides.<语言>.json`，优先于微软译法。
3. **准确、简洁、自然。** 宁可短，不要逐词硬译；按钮和菜单尤其要短。
4. **不确定就留英文原文，不猜。** 引擎对没匹配上的文字本来就保留英文。

下面的“微软实际用法”数据，来自 `dict/glossary/vscode-tm.*.json` 的统计（微软 VS Code 中文包 1.106.0 / 1.108.0，两版译文一致或只出现在一版的条目，简体 19,105 对、繁体 19,067 对，2026-11-28 统计）。

## 1. 空格

| 规则 | 示例 | 微软实际用法（简体） |
|---|---|---|
| 中文与英文、数字之间**加一个半角空格** | 打开 MCP 服务器、共 3 个文件 | 加空格 5,844 处 / 不加 45 处 |
| 中文与占位符 `{0}` 之间**加空格** | 无法安装 {0}、正在打开 {0} | 加空格 1,914 处 / 不加 168 处 |
| 全角标点前后**不加空格** | 已保存“设置”。 | — |
| 半角括号与中文之间不加空格 | 打开文件(&&O) | — |

繁体同样规则（加空格 5,701 / 不加 60）。

## 2. 标点

微软中文包是**全角、半角混用**的，我们照抄它的习惯，不另立一套（**已定，2026-11-28**：问号、叹号、冒号、括号、省略号照搬微软用半角）：

| 英文 | 简体 zh-CN | 繁体 zh-TW | 依据（简体 / 繁体） |
|---|---|---|---|
| 句末 `.` | `。` | `。` | 7,212 / 7,006 处用全角 |
| 句中 `,` | `，` | `，` | 3,227 / 3,674 处全角，半角仅 73 / 111 |
| 句末 `?` | **`?`（半角）** | **`?`（半角）** | 半角 284 / 291，全角 30 / 20 |
| 句末 `!` | `!`（半角） | `!`（半角） | 半角 15 / 15，全角 2 / 3 |
| 句末 `:`（标签） | `:`（半角） | `:`（半角） | 半角 52 / 52，全角 6 / 5 |
| 分类前缀 `Developer: X` | `开发人员: X` | `開發人員: X` | 微软一律半角冒号 + 空格 |
| 括号 `( )` | `( )`（半角） | `( )`（半角） | 半角 1,851 / 1,809，全角 13 / 1 |
| 省略号 `...`（菜单项“需要后续操作”） | `...` | `...` | `...` 517 / 579，`…` 77 / 12 |
| 引号（引用界面上的名称） | `“设置”` | `「設定」` | 简体 “” 1,639；繁体 「」 236 |
| 引号（代码、标识符、值） | `'value'` 或 `"value"` 保持原样 | 同左 | 简体 ASCII 引号 893 处，多为代码 |

- 英文原文用的是 `…`（单个字符）时，译文也用 `…`，不改原文的选择。
- 不要在按钮、菜单、标签末尾加句号。
- 中文里不用英文的单引号表示强调。

## 3. 人称与语气

| | 简体 zh-CN | 繁体 zh-TW |
|---|---|---|
| 称呼用户 | **你**（微软 214 处，“您” 34 处） | **您**（微软 651 处，“你” 3 处） |
| 按钮、菜单 | 动词开头，2–6 个字：保存、重新加载、在侧边打开 | 同左：儲存、重新載入 |
| 提示、报错 | 完整句子，句号结尾：无法连接到服务器。 | 同左 |
| 确认问题 | 问句，半角 `?`：要删除此文件吗? | 同左 |

- 不用“请”开头的冗长句式，除非原文有 please。
- 不加感叹、语气词（呢、哦、啦）。
- 英文的被动语态改成中文主动说法：`File was saved` → `已保存文件`。

## 4. 不翻译的内容

1. **产品与品牌名**：Antigravity、Google、Gemini、Chrome、GitHub、Git、VS Code、Open VSX、Windows、macOS、Linux、WSL、Node.js、npm、TypeScript、JavaScript、Markdown 等。
2. **协议、格式、缩写**：MCP、API、URL、URI、JSON、YAML、HTML、CSS、HTTP(S)、SSH、ID、UI、AI、CPU、GPU。
   - 微软实际：MCP 出现在 150 句英文里，150 句译文全部保留 “MCP”。
3. **代码与命令**：代码片段、命令行、文件名和路径、设置项 ID（`antigravity.keybindingScheme`）、命令 ID、环境变量、正则、占位符 `{0}`。
4. **快捷键**：`Ctrl+L`、`Cmd+Shift+A`、`Enter`、`Tab`、`Alt`。
5. **模型名称**：界面上显示的具体模型名（Gemini 加版本号这类）保持原样。
6. **发给智能体的文字**：协议报错（如 `ACTION_FAILED: …`、`SCRIPT_TIMEOUT: …`）、系统提示词。这些是给模型看的，翻译会影响智能体行为。抽取结果里这类条目一律标为 rejected。
7. **用户和智能体生成的内容**：聊天内容、代码、文件内容。引擎跳过编辑器、终端、`pre`/`code`、输入框和 diff。

## 5. 术语

### 5.1 来源与优先级

1. `dict/glossary/overrides.<语言>.json`：Antigravity 专有术语，人工维护，**最高优先**
2. `dict/glossary/terms.<语言>.json`：微软 VS Code 术语，取出现次数最多的译法
3. 两者都没有：译者提议，记入 overrides，审校通过后生效

同一个英文概念在整个产品里**只有一种译法**。词典校验工具（`tools/build-dict/`，待开发）会检查这一点。

### 5.2 常用界面词（取自微软术语表）

| 英文 | 简体 | 繁体 | | 英文 | 简体 | 繁体 |
|---|---|---|---|---|---|---|
| File | 文件 | 檔案 | | Settings | 设置 | 設定 |
| Folder | 文件夹 | 資料夾 | | Extension | 扩展 | 延伸模組 |
| Workspace | 工作区 | 工作區 | | Terminal | 终端 | 終端機 |
| Editor | 编辑器 | 編輯器 | | Server | 服务器 | 伺服器 |
| Session | 会话 | 工作階段 | | Profile | 配置文件 | 設定檔 |
| Search | 搜索 | 搜尋 | | Save | 保存 | 儲存 |
| Undo | 撤消 | 復原 | | Redo | 恢复 | 重做 |
| Copy | 复制 | 複製 | | Paste | 粘贴 | 貼上 |
| Install | 安装 | 安裝 | | Uninstall | 卸载 | 解除安裝 |
| Enable | 启用 | 啟用 | | Disable | 禁用 | 停用 |
| Delete | 删除 | 刪除 | | Remove | 删除 | 移除 |
| Rename | 重命名 | 重新命名 | | Refresh | 刷新 | 重新整理 |
| Reload | 重新加载 | 重新載入 | | Restart | 重启 | 重新啟動 |
| Run | 运行 | 執行 | | Debug | 调试 | 偵錯 |
| Retry | 重试 | 重試 | | Continue | 继续 | 繼續 |
| Allow | 允许 | 允許 | | Deny | 拒绝 | 拒絕 |
| Accept | 接受 | 接受 | | Reject | 拒绝 | 拒絕 |
| Apply | 应用 | 套用 | | Discard | 放弃 | 捨棄 |
| Changes | 更改 | 變更 | | Repository | 仓库 | 儲存庫 |
| Sign In | 登录 | 登入 | | Sign Out | 注销 ⚠ | 登出 |
| Details | 详细信息 | 詳細資料 | | Learn More | 了解详细信息 | 深入了解 |
| Default | 默认 | 預設 | | Custom | 自定义 | 自訂 |
| Chat | 聊天 | 聊天 | | Tool | 工具 | 工具 |
| Command Palette | 命令面板 | 命令選擇區 | | Keyboard Shortcuts | 键盘快捷方式 | 鍵盤快速鍵 |
| Logs | 日志 | 記錄 | | Notifications | 通知 | 通知 |
| Commit | 提交 | 提交 | | Branch | 分支 | 分支 |

- ⚠ Sign Out：微软简体包里“注销”和“退出登录”各出现 4 次，**已定（2026-11-28）：简体统一用“注销”**（与术语表首选一致），不用“退出登录”；繁体用微软的“登出”。
- 繁体的用词和简体差别很大（檔案、延伸模組、伺服器、工作階段），**不能只靠简繁字形转换**，见第 8 节。

### 5.3 Antigravity / AI 相关术语

这些词微软 VS Code 1.107 要么没有，要么译法和项目规划不一致：

| 英文 | 微软 VS Code 译法 | 项目规划 | 建议 |
|---|---|---|---|
| Agent | 简“代理”、繁“代理程式” | “智能体”（跟 Google 官方） | **已定（2026-11-28）：简“智能体”、繁“代理程式”**；Browser subagent：简“浏览器子智能体”、繁“瀏覽器子代理程式”（证据见 5.4） |
| Artifact | 无 | “制品”（跟 Google 官方） | **已定（2026-11-28）：简“制品”、繁“構件”**（证据见 5.4） |
| Token（模型计费单位） | “令牌”（简）/“權杖”（繁）——但微软说的是**词法记号、身份验证令牌**，不是模型 token | 不翻 | **已定（2026-11-28）：按含义区分。** 模型计费、上下文长度的 token **不翻**，写作 Token（如“Token 用量”“剩余 {0} 个 Token”）；登录凭证、访问凭证类的 token 跟微软：简体“令牌”、繁体“權杖”（如“访问令牌”）。译者看不出是哪种时，标记出来交审校，不要猜 |
| Prompt | “提示”（115 句里只有 4 句保留英文） | 原规划不翻 | **已定（2026-11-28）：译为“提示”**（简繁同），与 VS Code 中文界面一致。专指“系统提示词”时可写“系统提示”；代码、文件名、设置 ID 里的 prompt 仍不翻 |
| MCP | 保留 MCP | 不翻 | 不翻，一致 |
| Model | 模型 | — | 模型 |
| Conversation | 无独立条目 | — | 对话（待定） |
| Rules / Workflows / Skills / Plugins | 无 | — | 参考 5.4，待定 |

用户决定之前，overrides 里的条目保持 `status: pending`，不要标为已审。

### 5.4 Google 中文资料核实记录（2026-11-28）

**结论：Google 没有 Antigravity 的人工中文文档。** 能找到的中文都是 Google 页面上标注过的 AI 机器翻译，所以只能当“Google 惯用译法”参考，不是定稿。

| 来源 | 性质 | 读取方式 |
|---|---|---|
| antigravity.google/docs/artifacts?hl=zh-cn | Antigravity 官方文档；**正文是英文**，只有语言选择器有中文 | 网页抓取 |
| aistudio.google.com/docs/antigravity-agent?hl=zh-cn / zh-tw（ai.google.dev 旧地址 301 跳转过来） | 正文是英文 | 网页抓取 |
| codelabs.developers.google.com/getting-started-google-antigravity?hl=zh-cn / zh-tw | 中文；页面声明“Google 会使用 AI 技术将内容翻译…AI 翻译可能包含错误” | 网页抓取 |
| codelabs.developers.google.com/getting-started-agy-ide?hl=zh-cn | 中文；同样的 AI 翻译声明 | 网页抓取 |
| docs.cloud.google.com/run/docs/ai/build-and-deploy-ai-agents/deploy-adk-agent?hl=zh-cn / zh-tw | 中文；页面语言标记为 `zh-CN-x-mtfrom-en` / `zh-TW-x-mtfrom-en`，有 AI 翻译声明 | 浏览器实际渲染 |
| gemini.google/overview/agent/?hl=zh-TW | 繁体正文，未见机翻声明 | 网页抓取 |

各来源的译法：

| 英文 | Codelab 简体（机翻） | Codelab 繁体（机翻） | Cloud 文档简体（机翻） | Cloud 文档繁体（机翻） | 其他 |
|---|---|---|---|---|---|
| Agent | 智能体（同页也有“代理”，个别误译为“客服人员”） | 代理程式（也有“服務專員”和英文 Agent） | 智能体（全文一致，含产品名“智能体开发套件”） | 代理（“AI 代理”） | Gemini 繁体产品页：“AI 代理”；微软 VS Code：简“代理”、繁“代理程式” |
| Artifact | 制品 | 構件 | — | — | — |
| Agent Manager | 保留英文 | 保留英文 | — | — | — |
| Implementation plan | 实施方案 / 实施计划（不一致） | 實作計畫 | — | — | — |
| Task list | 任务列表（IDE 教程）；另一篇保留英文 Task Lists | 保留英文 Task Lists | — | — | — |
| Walkthrough | 演练（IDE 教程）；另一篇保留英文 | 保留英文 | — | — | — |
| Rules | 规则 | 未出现 | — | — | — |
| Workflows | 工作流 | 未出现 | — | — | — |
| Skills | 技能 | 技能 | — | — | — |
| Review policy | 评价政策 | 審查政策 | — | — | — |
| Browser subagent | 浏览器子代理 | 瀏覽器子代理程式 | — | — | — |
| Plugin | 插件 | 外掛程式 | — | — | — |
| Workspace / Terminal / Editor / Model | 工作区 / 终端 / 编辑器 / 模型 | 工作區 / 終端機 / 編輯器 / 模型 | — | — | 与微软术语一致 |

建议（2026-11-28 用户已按此决定）：

- **简体 Agent = 智能体**：Google 两类中文资料（Codelab、Cloud 文档）都用它，Cloud 文档全文一致。代价是和 IDE 工作台里微软的“代理”不同——Agent 是 Antigravity 的核心概念，跟 Google 走更合理。由此“Browser subagent”应写作“浏览器子智能体”，不照搬 Codelab 的“子代理”。
- **繁体 Agent = 代理程式**：Codelab 繁体和微软 VS Code 繁体都这么写；Cloud 文档和 Gemini 产品页用更短的“代理”。
- **简体 Artifact = 制品，繁体 Artifact = 構件**：都只有 Codelab（机翻）一个来源，没有反例。
- 其余 Antigravity 概念（实施计划、任务列表、演练、规则、工作流、技能、评价政策）Google 中文本身就不统一，等抽取结果里看到实际界面文字后再逐个定。

## 6. 动态文字与占位符

- 占位符 `{0}`、`{1}` **必须原样保留**，个数、编号都不能变；可以调换顺序：`Open {0} in {1}` → `在 {1} 中打开 {0}`。
- 英文单复数（`{0} file` / `{0} files`）在中文里合并成一条：`{0} 个文件`，量词按习惯选（个、项、条、次）。
- 不要把占位符翻译成具体内容，也不要在占位符两侧加引号，除非原文有。
- 拼接出来的句子片段（抽取结果里 `fragment: true` 的条目）不要单独翻译，先找出整句，用正则规则（`rules.json`）一起处理。
- **被内联元素拆开的句子**（2026-11-29）：抽取结果里 `via: html:fragment` 的条目，例如 `Start one with <0>/swarm</0>.`。整句放进 `core.json`，标签 `<0>…</0>` 原样保留：个数、编号、顺序和标签里的内容都不能变（校验会报错），标签两侧照常按中英文空格规则加空格：`使用 <0>/swarm</0> 启动一个集群。`。带变量的整句放进 `rules.json`（如 `<0>{0} of {1}</0> tasks done` → `<0>{0}/{1}</0> 个任务已完成`）。规则：标签编号和顺序不能变；`code` 里的文字不能改；**原文在标签前后没有文字的位置，译文也不能放文字**（引擎不新建节点，否则保留英文；校验会给警告），所以“已完成 3/5 个任务”要写成“3/5 个任务已完成”。
- **很短的句型**（2026-12-03）：固定英文字母少于 4 个的句型（`{0} of {1}`、`Add ({0})`）默认不进引擎，因为它们几乎能匹配任何文字。确认安全后可以在 `rules.json` 的条目上加：
  - `"ph"`：声明占位符的类型，只匹配应用实际放进去的内容。`num` = 数字（`3`、`1,024`）；`plural` = 英文复数 `s` 或空；`num-start` = 以数字开头的文字（时长 `5m 3s`）；`word` = 不含空格的一段文字（文件名、域名），用于 `Reading {0}`、`Editing {0}` 这类会和对话标题撞上的句型。例如 `{"en":"{0} question{1}", "ph":{"0":"num","1":"plural"}}` 只匹配 “1 question / 3 questions”，不会匹配别的句子。
  - `"short": true`：放行这条短句型。只给加了 `ph`、或者有明显标点结构（`Re: {0} — {1}`、`See [{0}]({1}).`）的句型加；占位符是任意文字的短句型（`Add {0}`、`New {0}`、`{0} tab`）不要加，否则会把别处的英文译成中英混杂，这类需要时改为逐条加整句。
  - 繁体由工具自动带上这两个设置。

## 7. 长度与界面

- 按钮、标签页、菜单项的译文尽量**不长于英文**的视觉宽度。中文一个字约等于两个英文字母宽。
- 塞不下时优先缩短（“了解详细信息”可以考虑“详细信息”），不要依赖换行。缩短要在 overrides 里记录原因。
- 不加任何装饰性符号或 emoji，原文有的保留。

## 8. 繁体中文（zh-TW）流程

1. **先查微软繁体术语表**（`terms.zh-TW.json`），微软繁体用的是台湾用语，可以直接用。
2. 术语表里没有的，用 OpenCC（`s2twp`，带台湾惯用词转换）从简体转换。
3. 再套用台湾用语替换规则（见“附：数据来源”一节），并在应用里检查显示效果；目前未逐条人工校对。香港用语（zh-HK）暂不单独做。
4. 繁体称呼用户用“您”，引用界面名称用「」（见第 2、3 节）。

注意：微软繁体包里也有少量没翻译的条目（例如 Tools、History、Models 保留英文），不要照抄这类“未翻译”结果。

## 9. 流程与状态

| 状态 | 含义 | 能否发布 |
|---|---|---|
| `candidate` | 抽取出的原文，还没确认是否是界面文字 | 否 |
| `accepted` / `rejected` | 人工确认是 / 不是界面文字 | — |
| 未审（`reviewed: false`） | LLM 带术语表和上下文初译 | **否** |
| 已确认（`reviewed: true`） | 维护者确认可以发布（目前是整体批准，未逐条人工审校） | 是 |

- LLM 初译时，必须提供：术语表（overrides + terms）、本指南、条目的 `context`（按钮、菜单、报错……）。
- 发布包只放 `reviewed: true` 的词条。

## 10. 校验清单（审校和自动检查都用）

- [ ] 占位符个数、编号和原文一致
- [ ] 中英文、中文与占位符之间有空格，全角标点前后无空格
- [ ] 句号用“。”，问号、冒号、括号、省略号用半角（第 2 节）
- [ ] 术语和 overrides、terms 一致
- [ ] 第 4 节“不翻译的内容”没有被翻译
- [ ] 没有零宽字符（U+200B 等）。微软繁体包里就有这种情况：4 条 Tasks 的译文“工作”后面带了两个零宽空格（简体包为 0 条）；术语表生成时已自动去掉
- [ ] 没有首尾多余空格，没有连续空格
- [ ] 繁体：用台湾用语，称呼用“您”

## 附：数据来源

- 微软 VS Code 中文语言包（MS-CEINTL，MIT），1.106.0 和 1.108.0，从 Open VSX 下载，见 `dict/glossary/NOTICE-vscode-loc.md`
- 统计脚本：基于 `dict/glossary/vscode-tm.*.json`，排除“两版译文不同”的条目；数字是出现次数，不是条目数
- Google 官方中文文档的用语：**尚未核实**

### 5.5 暂定术语（2026-11-28 第一轮扩充词典时统一使用，待确认）

第一轮扩充（约 2,900 条初译）为了保持一致，先按下表统一。**都是暂定**，确认或修改后改成正式规则，并同步改词典。

| 英文 | 暂定译法 | 说明 |
|---|---|---|
| Conversation / Project | 对话 / 项目 | |
| Automations / Customizations | 自动化 / 自定义 | |
| Plugin / Skill / Rule / Workflow | 插件 / 技能 / 规则 / 工作流 | Google Codelab 简体用法 |
| Implementation plan / Task list / Walkthrough | 实施计划 / 任务列表 / 演练 | Codelab 不统一，取其一 |
| Knowledge | 知识 | |
| Marketplace | 市场 | 微软术语表首选 |
| Planning mode / Fast mode | 规划模式 / 快速模式 | |
| Subagent / Agent Manager | 子智能体 / 智能体管理器 | 随 Agent = 智能体 |
| Review / Approve / Review policy | 审阅 / 批准 / 审阅策略 | Codelab 用“评价政策”，未采用 |
| Comment（对制品、计划、审阅的评论） | 评论 | 不用微软代码场景的“注释” |
| Side question | 附带问题 | 各批曾出现 旁支问题 / 侧边问题 |
| Onboarding | 新手引导 | 各批曾出现 入门引导 / 引导 |
| Account | 账号 | 微软用“帐户” |
| Quota / Credits | 配额 / 额度 | |
| Sandbox / Secret | 沙盒 / 机密 | |
| Fork（对话） / Hook / Bundle | 分叉 / 钩子 / 捆绑包 | |
| Pull request / Issue（GitHub） | 拉取请求 / 议题 | |
| Trajectory | 轨迹 | |
| Plan（订阅） | 套餐 | |
| Chief of Staff / Best of N / Agent Market | **保留英文** / 保留英文 / 智能体市场（待定是否为产品名） | 功能名 |
| Google 内部工具名（Cider、CitC、Jetski、Cog 等） | 保留英文 | |

另：英文复数后缀变量（如 `Show {0} more subagent{1}` 里的 `{1}`）在中文译文里省略，词典校验允许这种省略。

#### 2026-11-29 已决定（用户按建议拍板，词典已同步修改）

全量翻译时子任务标出的 9 个待定术语。简体如下，繁体由生成工具转换（括号内为繁体）。

| 英文 | 译法 | 说明 |
|---|---|---|
| Harness | **保留英文，写作 Harness** | 智能体运行环境；原先混用 harness / 运行框架 / 执行框架，已统一 |
| Battle / Battle Mode | 对战 / 对战模式（對戰 / 對戰模式） | 维持原译 |
| elicitation（MCP 服务器向用户索取信息） | 信息请求（資訊請求） | 原为“信息征询” |
| Unmount（工作区） | 取消挂载（取消掛載） | 原为“卸载”，容易和卸载软件混淆 |
| Hub / Desktop Hub / Labs / Concierge | **保留英文** | 功能、窗口名；Labs 原为“实验室” |
| Issue | GitHub / Buganizer 等议题系统里的 issue → 议题（議題）；泛指的问题 → 问题（問題） | “报告问题”“问题报告程序”沿用微软译法 |
| Description | 字段标签 → 描述（描述） | 微软颜色说明里的“说明文本”不改 |
| Hive（集群看板） | 蜂巢 | 维持原译 |
| Pending | 待处理（待處理） | 用于 PR 状态；不用微软的“挂起”/“暫止”。繁体通过 `conversion.zh-CN_zh-TW.json` 的 `tmSkip` 跳过微软繁体译文 |

#### Swarm 插件（集群看板）暂定术语（2026-11-28 插件文字初译时使用，待确认）

| 英文 | 暂定译法 | | 英文 | 暂定译法 |
|---|---|---|---|---|
| Swarm | 集群（作为插件名或页面标题时保留 Swarm） | | Board | 看板 |
| Members / Roster | 成员 / 名单 | | Overview | 概览 |
| Coordinator / Narrator | 协调器 / 叙述者 | | Channel / Thread | 频道 / 话题 |
| Post / Poster | 帖子 / 发帖者 | | Worker | 工作者 |
| Graph / Raw / Live | 图 / 原始数据 / 实时 | | Replay / Timeline | 回放 / 时间线 |
| Mention / Recipient | 提及 / 接收者 | | Sidecar | 边车进程 |
| In progress / Done | 进行中 / 已完成 | | Killed / Retired / Stuck / Stale | 已终止 / 已退役 / 已卡住 / 已过时 |
| Standing by / In review | 待命中 / 审阅中 | | Hive | 蜂巢（2026-11-29 已决定） |

### 8.1 生成工具（2026-11-28）

`node tools/build-dict/to-zh-tw.mjs` 从 `dict/zh-CN` 生成 `dict/zh-TW/{core,rules}.json`（新生成的词条为 `reviewed: false`）。每条繁体记下生成它的简体译文（`fromZh`）：已审的繁体词条只要简体没变就保留不动；简体改了，这条重新生成并改回未审，列在 `.cache/zh-tw-review.json` 的 `outdated` 里待复审：

1. 英文原文与微软 VS Code 繁体包相同（忽略 `&&` 助记符）→ 直接用微软繁体译文（`src: vscode-tm`）。
2. 否则 OpenCC `s2twp` 转换简体译文（`src: opencc-s2twp`）：
   - 已定术语（`overrides.zh-CN.json` 与 `overrides.zh-TW.json` 中英文相同的条目，如 Agent、Artifact、Token 的凭证义）先保护再替换，不经过 OpenCC。
   - 微软繁体术语替换（如 Reset → 重設、Changes → 變更）**只用于英文 4 个词以内的短文字**；长句只写进审校建议（`.cache/zh-tw-review.json`），不自动替换。
   - 引号 “” → 「」、‘’ → 『』；“你” → “您”。规则数据在 `dict/glossary/conversion.zh-CN_zh-TW.json`。
   - **臺灣用語替换规则**（2026-11-29 第一轮整理）：同一文件的 `replace` 里有 80 多条 OpenCC 之后套用的用语替换，参照微软 VS Code 繁体用法，例如 新建→新增、賬號→帳戶、標籤頁→索引標籤、當前→目前、列表→清單、不可用→無法使用、帖子→貼文、倉庫→存放庫、後臺→背景、許可權→權限、全域性→全域、高階→進階、訪問→存取、配置/設置→設定、更改→變更、單擊→按一下、日誌→記錄。`re: true` 的条目是正则（例如“終端”后面没有“機”才补上）。只放不看上下文也不会错的词；要看上下文的词用 `en` / `enNot`（按英文原文的正则）限定，2026-11-29 定：

     | 词 | 规则 |
     |---|---|
     | 提交 | Git commit → 認可（微软繁体）；submit 仍用 提交 |
     | 上下文 | 不改 |
     | 通過 | via / through → 透過；pass（通过检查）不改 |
     | 返回 | return（传回数据）→ 傳回；Back to / Return to（导航）仍用 返回 |
     | 匹配 | 作动词 → 符合；搜索结果 → 相符項目；Match Whole Word → 全字拼寫須相符；Matcher → 比對器；正則 → 規則運算式；其余 → 相符 |
     | 查詢 | find / looking for → 尋找；query、lookup 不改 |
     | 地址 | 电子邮件地址不改；其余（主机、服务器、链接）→ 位址 |
     | 捆綁包 | → 套件組合（**微软繁体用法未核实，暂定**） |
     | 審閱 | → 檢閱（微软繁体 Review；长短句统一，2026-12-17） |
     | 應用 | apply → 套用；app / application → 應用程式 |
     | Task / Tasks | 保留 任務 |
3. Task / Tasks 暂不套用微软的“工作”（VS Code 的 tasks.json 与智能体任务不是一回事），保留“任務”，待审校决定。

OpenCC（opencc-js 1.4.2，代码 MIT，词典数据 Apache-2.0）只在生成时使用，不随引擎发布。
