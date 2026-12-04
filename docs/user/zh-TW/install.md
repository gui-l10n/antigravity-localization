# 安裝與解除安裝

## 系統要求

- Windows 10 或 Windows 11，64 位（x64）。macOS 和 Linux 暫不支援。
- 已經安裝 Antigravity 桌面應用程式、Antigravity IDE，或兩者都裝了。
- 不需要安裝 Node.js，也不需要管理員權限。

## 安裝

1. 下載安裝程式 `AntigravityLocalization-<版本>-setup-x64.exe`。
2. 按兩下執行。安裝程式目前**沒有程式碼簽名**，Windows 可能顯示「Windows 已保護您的電腦」。確認檔案來自本專案的釋出頁後，點選「更多資訊」，再點「仍要執行」。
3. 按嚮導操作：
   - **安裝前須知**：說明工作方式和風險，請讀完再繼續。
   - **附加任務**：是否在桌面建立捷徑（預設建立）。
   - **Antigravity 產品**：安裝程式會自動查詢桌面應用程式和 IDE，並顯示找到的版本。裝在其他位置的，點「瀏覽」選擇它的程式檔案（`Antigravity.exe` 或 `Antigravity IDE.exe`）；某一欄留空表示不為該產品建立捷徑。
   - **介面語言**：簡體中文或繁體中文。
   - **原生選單**：是否也翻譯桌面應用程式的原生選單、系統匣選單和對話方塊。**預設關閉**，開啟前請閱讀[風險與聲明](risks.md)。
4. 安裝完成後，開始功能表（和桌面）裡會出現「Antigravity（中文）」「Antigravity IDE（中文）」。

安裝嚮導（截圖來自 Windows Sandbox 測試環境，路徑裡的使用者名稱是沙盒的預設帳戶）：

| 安裝前須知 | Antigravity 產品 |
|---|---|
| ![安裝前須知](../images/wizard-zh-TW-1-notice.png) | ![Antigravity 產品](../images/wizard-zh-TW-4-products.png) |
| **介面語言** | **原生選單（預設關閉）** |
| ![介面語言](../images/wizard-zh-TW-5-language.png) | ![原生選單](../images/wizard-zh-TW-6-native-menus.png) |

從捷徑開啟後的效果（未登入時的歡迎頁）：

![桌面應用程式](../images/app-desktop-zh-TW.png)

![IDE](../images/app-ide-zh-TW.png)

### 安裝位置

| 內容 | 位置 |
|---|---|
| 程式和詞典 | `%LOCALAPPDATA%\Programs\gui-l10n\antigravity` |
| 設定 | `%APPDATA%\gui-l10n\antigravity\settings.json` |
| 記錄檔 | `%LOCALAPPDATA%\gui-l10n\antigravity\logs` |

安裝程式不會寫入 Antigravity 的安裝資料夾，也不會碰 Antigravity 的使用者資料。

## 變更設定

重新執行安裝程式即可變更語言、產品位置和原生選單選項，上次的選擇會自動帶出。

## 解除安裝

開啟 Windows「設定」→「應用」→「安裝的應用」，找到 **Antigravity Localization (unofficial)**，點選「解除安裝」。

解除安裝會刪除：本工具的程式檔案、詞典、捷徑、設定和記錄檔。

解除安裝**不會**刪除或修改：Antigravity 本身、您的 Antigravity 帳戶和資料。

如果您以前用過其他漢化工具，Antigravity 安裝資料夾裡可能留有備份檔案 `resources\app.asar.bak`。解除安裝程式發現它時會提示您，但不會刪除；不再需要的話可以自己刪除。

解除安裝前請先結束用本工具開啟的 Antigravity，否則解除安裝程式會提示您先結束。
