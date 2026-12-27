# 緊急救護職業安全介紹

純靜態網頁，不需要安裝或編譯。

## 放上 GitHub Pages

1. 建立一個 repository，把這個資料夾**裡面**的所有檔案上傳到最上層（`index.html` 要在根目錄）。
2. 到 Settings → Pages，Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save。
3. 等一兩分鐘，網址會是 `https://帳號.github.io/repository名稱/`。

## 加影片

只要改 `videos.js`，把網址貼進對應段落的引號：

```js
"kim-case": "https://youtu.be/影片代碼",
"lifting":  { url: "videos/lifting.mp4", caption: "屈髖屈膝示範" },
```

- 支援 YouTube（含 Shorts）、Vimeo、Google 雲端硬碟分享連結（權限要設為「知道連結的任何人」），以及 `videos/` 裡的 mp4。
- 網址後面加 `?slots`，可以看到每一段的影片位置和代號。
- GitHub 單一檔案上限 100 MB，從網頁上傳則是 25 MB，所以較長的影片建議放 YouTube（可設為「不公開」）。
- 直接點開電腦裡的 `index.html` 時，YouTube 可能顯示錯誤 153；放上 GitHub Pages 後就正常。

## 加照片與 QR code

輔具頁和最後一頁的灰色空格，在 `videos.js` 下半部的 `PHOTOS` 填圖檔路徑就會換成照片，例如：

```js
"eq-board-1": "img/eq-board-1.jpg",
```

## 3D 姿勢與情境示範

- `videos/pose/` 是循環影片，`img/pose/` 是分解動作圖。離開該頁會自動停止，也會跟著「暫停動畫」鈕停下來。
- 人物模型使用 Microsoft Rocketbox Avatar Library（© 2020 Microsoft，MIT License），制服顏色與臂章經修改；救護車與道具為自製。
- `videos/power-cot.mp4` 是電動擔架實拍影片，畫面中所有人的頭部已用卡通頭遮蔽。

## 插圖動畫

- 9 張插圖把人物拆成圖層（`img/rig/`），依關節轉動，背景不動；另有幾張只有疼痛部位會脈動，其餘是靜態圖。
- 設定在 `js/animate.js`，每張圖一段，刪掉就恢復靜態。
- 翻頁鈕旁邊可以暫停；看的人如果把系統設成「減少動態效果」，預設就是暫停。

## 上課播放

← → 方向鍵或簡報筆（PageUp／PageDown）可以逐段切換，按右上角的全螢幕鈕（或 F 鍵、F11）進入全螢幕，下方會顯示標誌與「EMS 保背計畫」。全螢幕時一次一頁，用方向鍵、空白鍵、簡報筆、滾輪或手指滑動換頁；段落下方的影片會自成一頁。橫式螢幕上每段剛好一頁（16:9），字和圖會跟著螢幕大小縮放；直拿手機時改成上下捲動。加在段落下方的影片會讓該段變長。

## 未發表的研究結果

最後一段「課後更省力，半年後有沒有改變？」是未發表資料。不想公開時，**上傳前**刪掉這三個檔案，該段會自動消失：

- `js/preliminary-results.js`
- `img/result-day.webp`
- `img/result-followup.webp`

上傳後才刪，舊版仍會留在 GitHub 的歷史紀錄裡。
