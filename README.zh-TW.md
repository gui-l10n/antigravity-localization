# Antigravity Localization（非官方）

[簡體中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md)

[![release](https://img.shields.io/github/v/release/gui-l10n/antigravity-localization?include_prereleases)](https://github.com/gui-l10n/antigravity-localization/releases)
[![downloads](https://img.shields.io/github/downloads/gui-l10n/antigravity-localization/total)](https://github.com/gui-l10n/antigravity-localization/releases)
[![license](https://img.shields.io/badge/license-MIT%20%7C%20CC%20BY%204.0-blue)](#授權)

適用於 Antigravity™ 的介面本地化工具（非官方），讓 Antigravity 桌面應用程式和 Antigravity IDE 顯示中文介面，不修改任何官方檔案。

> [!WARNING]
> **非官方專案，與 Google 無關，風險自負。** Antigravity 的服務條款限制使用第三方軟體，官方尚未答覆本工具是否允許使用，處罰可能落在您的帳戶上。使用前請閱讀[風險說明](#風險說明)。

| English | 中文 |
|---|---|
| ![新對話頁（英文原版）](docs/user/images/readme-desktop-newchat-en.png) | ![新對話頁（中文）](docs/user/images/readme-desktop-newchat-zh-TW.png) |

<sub>同一畫面：左為官方英文介面，右為本工具翻譯後的介面。</sub>

## 下載與安裝

**[⬇ 從釋出頁下載安裝程式](https://github.com/gui-l10n/antigravity-localization/releases)**（Windows 10 / 11 x64，不需要 Node.js，不需要管理員權限）

1. 下載 `AntigravityLocalization-<版本>-setup-x64.exe`。
2. 按兩下安裝，按嚮導選擇要本地化的產品和介面語言。
3. 用開始功能表或桌面上的 **「Antigravity（中文）」「Antigravity IDE（中文）」** 捷徑啟動。直接點 Antigravity 自己的圖示開啟，介面仍是英文。

![安裝嚮導：選擇介面語言](docs/user/images/wizard-zh-TW-5-language.png)

<details>
<summary>安裝嚮導的其他頁面</summary>

| | |
|---|---|
| ![安裝前須知](docs/user/images/wizard-zh-TW-1-notice.png) | ![選擇 Antigravity 產品](docs/user/images/wizard-zh-TW-4-products.png) |
| ![原生選單（預設關閉）](docs/user/images/wizard-zh-TW-6-native-menus.png) | |

</details>

安裝程式目前沒有程式碼簽名，Windows 可能提示「Windows 已保護您的電腦」，處理方法見下面的[常見問題](#常見問題)。完整說明見使用者文件：[安裝與解除安裝](docs/user/zh-TW/install.md) · [使用說明](docs/user/zh-TW/usage.md)。

## 截圖

**對話頁**

![對話頁（中文）](docs/user/images/readme-desktop-chat-zh-TW.png)

<sub>對話內容由模型生成，不屬於本工具翻譯範圍（範例裡用中文提問，所以回覆也是中文）；對話標題同樣由模型生成。本工具翻譯的是介面文字，例如側邊欄、「已工作 5s」和訊息下方的時間。</sub>

**設定頁**

![設定頁（簡體中文）](docs/user/images/readme-desktop-settings-zh-CN.png)

**Antigravity IDE 代理程式面板**

![IDE 代理程式面板（簡體中文）](docs/user/images/readme-ide-agent-zh-CN.png)

**簡體與繁體**

| 簡體中文 | 繁體中文 |
|---|---|
| ![新對話頁（簡體中文）](docs/user/images/readme-desktop-newchat-zh-CN.png) | ![新對話頁（繁體中文）](docs/user/images/readme-desktop-newchat-zh-TW.png) |

<details>
<summary>與英文原版對照</summary>

對話頁裡的回覆是模型生成的，英文介面下也是中文。

| English | 中文 |
|---|---|
| ![對話頁（英文原版）](docs/user/images/readme-desktop-chat-en.png) | ![對話頁（中文）](docs/user/images/readme-desktop-chat-zh-TW.png) |
| ![設定頁（英文原版）](docs/user/images/readme-desktop-settings-en.png) | ![設定頁（簡體中文）](docs/user/images/readme-desktop-settings-zh-CN.png) |
| ![IDE 代理程式面板（英文原版）](docs/user/images/readme-ide-agent-en.png) | ![IDE 代理程式面板（簡體中文）](docs/user/images/readme-ide-agent-zh-CN.png) |

</details>

## 支援範圍

| 產品 | 翻譯範圍 | 已測版本 |
|---|---|---|
| Antigravity 桌面應用程式 | 主介面、設定、外掛等頁面；原生選單、系統匣和對話方塊為選用項（預設關閉） | 2.41.2 |
| Antigravity IDE | 代理程式面板，以及選單列、側邊欄等介面 | 2.10.0 |
| Antigravity CLI | 不翻譯 | — |

- 語言：簡體中文、繁體中文。
- 系統：Windows 10 / 11 x64。macOS、Linux 暫不支援。
- 官方應用更新後通常可以繼續使用：詞典和應用程式版本分開，新版本中新出現的文字在詞典更新前保持英文。

## 工作原理

```mermaid
%%{init: {"flowchart": {"htmlLabels": false, "padding": 20}}}%%
flowchart LR
    A["「Antigravity（中文）」<br/>捷徑"] --> B["啟動器<br/>（本工具）"]
    B -- "用私有管道啟動" --> C["Antigravity 官方應用<br/>安裝目錄不改動"]
    B -- "注入翻譯指令碼" --> D["應用裡的<br/>介面頁面"]
    E["詞典<br/>（隨本工具安裝的本機檔案）"] --> D
    D --> F["介面文字<br/>按詞典整句取代"]
```

- **不修改官方檔案**：不取代 `app.asar`，不往安裝目錄寫任何東西。
- **本工具不聯網**：詞典是本機檔案；不呼叫 Antigravity / Gemini 的後端介面，不攔截網路流量（應用本身照常聯網）。
- **不讀取登入資料**：不讀取、不儲存、不轉發任何登入權杖、Cookie 或憑證。
- 只做整句相符；編輯器、終端機、程式碼塊、輸入方塊不翻譯；沒有譯文的文字保持英文；發生錯誤時自動停用，介面回到英文。

## 與取代 app.asar 方式的區別

另一種常見的本地化做法是把桌面應用程式安裝目錄裡的 `resources/app.asar` 換成打過補丁的版本。兩種做法的差異：

| | 本工具 | 取代 app.asar |
|---|---|---|
| 是否修改官方檔案 | 不修改，安裝目錄保持原樣 | 取代安裝目錄裡的 `app.asar` |
| 官方更新後 | 詞典與應用程式版本分開，通常可以繼續使用；新出現、詞典裡沒有的文字保持英文 | 更新會寫入新的 `app.asar`，補丁隨之失效，需要重新安裝對應版本的補丁 |
| 是否需要管理員權限 | 不需要（每使用者安裝） | 取決於 Antigravity 裝在哪裡；寫入系統目錄時需要 |
| 怎麼啟動 | 要從「Antigravity（中文）」捷徑啟動，應用執行期間啟動器在背景執行 | 直接用官方圖示啟動 |
| 怎麼還原英文 | 用官方圖示啟動即為英文；解除安裝不涉及官方檔案 | 恢復備份的 `app.asar`，或重新安裝官方應用 |
| 主處理程序 | 頁面文字用 CDP 翻譯；原生選單、系統匣和對話方塊需要掛鉤主處理程序，**預設關閉** | `app.asar` 本身就是主處理程序程式碼，補丁隨主處理程序一起執行 |

## 風險說明

- Antigravity 的附加服務條款（第 6 條）限制用第三方軟體存取服務，處罰可能落在**您的帳戶**上。本專案已在官方論壇請求澄清，**截至本版本釋出時尚無官方答覆**。
- 桌面版的原生選單、系統匣和對話方塊（選用，**預設關閉**）是在應用程式主處理程序裡翻譯的。主處理程序能接觸登入憑證；本工具只在記憶體裡取代選單文字，但這一做法的風險高於只改頁面。
- 譯文以機器翻譯為主，經維護者確認後收錄，未逐條人工審校。
- 是否使用、風險是否可以接受，由您自己判斷。本工具按「原樣」提供，不作任何擔保（見 `LICENSE`）。

完整說明見[風險與聲明](docs/user/zh-TW/risks.md)。

## 常見問題

**裝好了，開啟 Antigravity 還是英文？**
請用「Antigravity（中文）」或「Antigravity IDE（中文）」捷徑啟動。直接點 Antigravity 自己的圖示開啟就是英文，這是正常的。如果 Antigravity 已經開著，先完全結束（包括系統匣圖示），再用捷徑開啟。

**Windows 提示「Windows 已保護您的電腦」？**
安裝程式目前沒有程式碼簽名。確認檔案是從本專案釋出頁下載的之後，點「更多資訊」，再點「仍要執行」。

**怎麼還原英文？**
關閉 Antigravity，再用它自己的圖示啟動，就是英文原版。本工具不修改 Antigravity 的檔案，不需要額外的還原操作。

更多問題見[常見問題](docs/user/zh-TW/faq.md)。

## 從原始碼執行（開發者）

需要 Node.js 22 或更新版本。目前只在 Windows 上測試過。

1. **完全結束** Antigravity（包括系統匣圖示）。
2. 在本存放庫目錄執行：

```powershell
node packages/launcher/src/cli.mjs desktop --locale zh-CN
```

IDE 用 `ide` 代替 `desktop`；繁體用 `--locale zh-TW`。

桌面版的原生選單、系統匣和對話方塊預設**不翻譯**；要翻譯它們，加 `--main`（會在應用程式主處理程序裡掛鉤子，風險見上文「風險說明」，啟動時也會列印提示）。

- 應用執行期間**不要關閉這個命令列視窗**（工具用私有管道連線應用，視窗關掉應用也會結束）。
- 還原：關閉應用和命令列視窗，再像平時一樣啟動 Antigravity，即為英文原版。

## 詞典與意見反應

- 源詞典：`dict/<locale>/core.json`（整句）和 `rules.json`（帶變數的句型）。
- 只收錄經維護者確認的詞條（機器翻譯為主，未逐條人工審校）；沒收錄的文字保持英文。
- 翻譯規範見 `docs/style-guide.md`。
- 發現漏譯、錯譯或顯示問題，歡迎在 Issues 裡提出（請附截圖，並遮住帳戶等個人資訊）。

## 授權

- 程式碼：MIT，見 `LICENSE`。
- 譯文：CC BY 4.0，見 `LICENSE-translations.md`。
- 第三方內容（微軟 VS Code 語言包譯文，MIT）與商標說明見 `NOTICE.md`。

Antigravity 是 Google LLC 的商標。本專案與 Google 無關，未獲 Google 認可或支援。
