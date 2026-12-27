/* ───────── 影片設定：要加影片，只改這個檔案 ─────────

   把網址貼進引號裡就會出現，留空就不顯示。
   可以貼：YouTube（一般、Shorts、直播）、Vimeo、Google 雲端硬碟分享連結，
   或放在 videos 資料夾裡的檔案，例如 "videos/demo.mp4"。

   要加說明文字：  { url: "網址", caption: "說明" }
   一段放多支：    ["網址一", { url: "網址二", caption: "說明" }]
   直式影片（非 Shorts）： { url: "網址", ratio: "9/16" }

   想看每一段的影片會出現在哪裡，在網址後面加 ?slots                */

const VIDEOS = {
  "intro":          "",  //  1 封面下方
  "prevalence":     "",  //  2 肌肉骨骼傷病有多常見
  "body-map":       "",  //  3 最常見的部位是下背
  "taiwan":         "",  //  4 台灣救護人員受傷經驗
  "moment":         "",  //  5 為什麼彎腰伸手更費力
  "erector":        "",  //  6 背部肌肉出 183 公斤重的力
  "proprioception": "",  //  7 我以為背很直
  "kim":            "",  //  8 關鍵指標法 KIM
  "kim-tools":      "",  //  9 六種 KIM 工具
  "kim-case":       "",  // 10 KIM-BM 實例（簡報左側留白處）
  "controls":       "",  // 11 風險控制的五個層級
  "principles":     "",  // 12 三大原則
  "team-lift":      "",  // 13 徒手搬抬是最後手段
  "lifting":        "",  // 14 必須垂直搬起重物時
  "hospital":       "",  // 15 醫院裡的動作
  "office":         "",  // 16 坐辦公室也會傷身
  "behaviour":      "",  // 17 為什麼還沒改變
  "video-feedback": "",  // 18 看影片、評動作
  "workshop":       "",  // 19 保背計畫工作坊
  "results":        "",  // 20 課後與半年後
};
