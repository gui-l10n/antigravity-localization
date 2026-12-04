# 使用說明

## 開啟中文介面

1. **完全結束** Antigravity，包括工作列右下角的系統匣圖示。Antigravity 只允許執行一個執行個體，它已經在執行時，本工具無法接管。
2. 從開始功能表或桌面開啟「Antigravity（中文）」或「Antigravity IDE（中文）」。

**一定要用這兩個捷徑啟動。** 直接點 Antigravity 自己的圖示（或工作列上固定的圖示）開啟，介面仍是英文：本工具不修改 Antigravity 的檔案，只在從這兩個捷徑啟動時才翻譯。

介面文字會在應用程式啟動時換成中文。沒有譯文的文字保持英文。

## 執行期間

- 本工具在背景執行（程序名 `antigravity-l10n.exe`），沒有視窗。
- 它要一直執行到您關閉 Antigravity 為止：它和 Antigravity 之間用一條私有管道連線，管道中斷時 Antigravity 會隨之結束。
- 您關閉 Antigravity 後，它會自動結束。
- **不要**在工作管理員裡結束 `antigravity-l10n.exe`，否則 Antigravity 會立即結束，未儲存的內容可能丟失。

## 還原英文介面

關閉 Antigravity，再像平時一樣（用 Antigravity 自己的捷徑）啟動，就是英文原版介面。本工具不修改任何 Antigravity 檔案，所以不需要「還原」操作。

## 原生選單

頁面和面板始終會翻譯。桌面應用程式的原生選單、系統匣選單和對話方塊需要在應用程式主處理程序裡掛鉤子才能翻譯，預設關閉。要開啟或關閉，重新執行安裝程式，在「原生選單」一頁勾選或取消。風險說明見[風險與聲明](risks.md)。

## 記錄檔

記錄檔在 `%LOCALAPPDATA%\gui-l10n\antigravity\logs\launcher.log`，只記錄啟動資訊、翻譯計數和錯誤，不記錄介面文字內容，不上傳。報告問題時可以附上它。
