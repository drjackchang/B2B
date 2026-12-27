/* 保背計畫初步結果（未發表）。
   不想公開：刪掉這個檔案，以及 img/result-day.webp、img/result-followup.webp。 */
document.getElementById('results-slot').innerHTML = `
<section id="results" class="s" data-stop><div class="wrap">
  <h2>課後更省力，<wbr>半年後有沒有改變？</h2>
  <div class="pair results">
    <div>
      <img class="pic" src="img/result-day.webp" width="763" height="332" alt="學員協助病人移位，教官在旁評分" loading="lazy">
      <h3>課程當天｜前測與後測</h3>
      <p>團隊操作平均分數（26 組）</p>
      <p><b class="num xl g">6.08 → 15.04 分</b> <small>滿分 18 分</small></p>
      <p>自覺用力中位數（38 人）</p>
      <p><b class="num xl g">4 → 1 分</b> <small>量表 0 至 10 分</small></p>
    </div>
    <div>
      <img class="pic" src="img/result-followup.webp" width="758" height="344" alt="救護人員在救護車旁用手機填寫追蹤問卷" loading="lazy">
      <h3>約半年後｜行為改變階段</h3>
      <p>58 人中有 21 人完成追蹤</p>
      <p>五項行為的平均階段分數</p>
      <p><b class="num xl g">較課前提高 0.42 分</b></p>
      <p><small>95% 信賴區間 0.09 至 0.74</small></p>
      <p>其中 8 人自述已在現場採用安全移位，進入<b class="r">行動期</b>或<b class="r">維持期</b>。</p>
    </div>
  </div>
  <p class="src">保背計畫初步結果（未發表）。單組前後測，追蹤率 36.2%，半年後未重測操作技能。</p>
</div><div class="wrap" data-video="results"></div></section>`;
