/* 插圖動畫：人物拆成「腿、軀幹、手臂加重物」等圖層，依關節轉動；背景不動、不變形。
   圖層檔在 img/rig/。想讓某張圖恢復靜態，刪掉 RIG 或 GLOW 裡對應的那一段即可。

   座標都是圖片寬高的百分比。
   RIG   pivot 髖關節、deg 軀幹轉動角度、shoulder 肩膀（手臂跟著它平移）
         layers 由下往上疊："檔名:動作"，動作 r 隨軀幹轉、s 跟著肩膀、d 平移、不寫 = 不動
   GLOW  疼痛或出力部位的脈動 [x, y, 半徑]                                                        */
(() => {
const RIG = {
  'hero':            { pivot: [80, 40], deg: 1.7, layers: ['trunk:r'] },
  'reach-far':       { pad: .07, pivot: [48, 24], deg: -4.5, shoulder: [69, 30], layers: ['arm:s', 'trunk:r', 'legs'] },
  'reach-near':      { pivot: [17, 53], deg: -3, shoulder: [46, 44], layers: ['far', 'arm:s', 'trunk:r', 'legs'] },
  'torque':          { pad: .07, pivot: [23, 29], deg: -8, shoulder: [57.5, 27], layers: ['arm:s', 'trunk:r', 'legs'] },
  'mirror':          { pivot: [85, 41], deg: 2.5, shoulder: [66, 45], layers: ['arm:s', 'trunk:r', 'legs'] },
  'lift-wrong':      { pad: .07, pivot: [40, 25], deg: -4, beat: 'jerk', layers: ['legs', 'up:r', 'arrow'] },
  'lift-right':      { pivot: [38, 44], deg: -4, shoulder: [70, 44], layers: ['legs', 'trunk:r', 'arm:s', 'sleeve:r'] },
  'kim-bm':          { pivot: [31, 54], deg: -4, layers: ['legs', 'up:r'] },
  'principle-slide': { slide: 7, layers: ['arrow', 'move:d'] }
};
const RED = '255,20,20', TEAL = '60,255,240';
const GLOW = {
  'hero': [[82.5, 35, 9]], 'back-pain': [[55, 65, 17]], 'body-map': [[50, 41.3, 4.6]], 'stair-carry': [[88, 48, 11]],
  'reach-far': [[43.5, 18, 9]], 'torque': [[16.5, 22, 13]], 'lift-wrong': [[34.5, 21, 10]], 'mirror': [[86, 31, 8]],
  'lift-right': [[27, 52, 9, TEAL], [45, 56, 10, TEAL], [72, 56, 9, TEAL]],
  'desk': [[43, 19, 6], [27, 46, 7], [56.5, 44.5, 4], [74, 18.5, 5]],
  'hospital-a': [[48.5, 35, 6]], 'hospital-b': [[36, 28, 6]], 'hospital-c': [[13.5, 44, 6], [66, 41, 6]], 'hospital-d': [[36, 50, 6]]
};

const TAU = Math.PI * 2, ease = u => u * u * (3 - 2 * u);
const lift = u => u < .1 ? 0 : u < .42 ? ease((u - .1) / .32) : u < .6 ? 1 : u < .95 ? 1 - ease((u - .6) / .35) : 0;
const BEAT = {
  lift: t => lift((t % 3.8) / 3.8),
  jerk: t => { const u = (t % 2.6) / 2.6; return u < .22 ? ease(u / .22) : u < .4 ? 1 : u < .8 ? 1 - ease((u - .4) / .4) : 0; }
};
const ART_V = 3;   /* 換過 img/rig 的圖層就加 1 */
const file = src => (window.ART_DATA && window.ART_DATA[src]) || src + '?v=' + ART_V;   /* 單檔預覽版會把圖層內嵌在 ART_DATA */
const load = src => { const i = new Image(); i.src = file(src); return i.decode().then(() => i); };
const btn = document.getElementById('motion');

function draw(it, t) {
  const { ctx, canvas: c, rig, img } = it, w = c.width, h = c.height, pad = (rig && rig.pad) || 0;
  const X = x => x / 100 * w, Y = y => (y / 100 + pad) / (1 + pad) * h;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(rig ? it.base : img, 0, 0, w, h);
  if (rig) {
    const k = BEAT[rig.beat || 'lift'](t), a = (rig.deg || 0) * k * Math.PI / 180;
    const about = (p, r) => { ctx.translate(X(p[0]), Y(p[1])); ctx.rotate(r); ctx.translate(-X(p[0]), -Y(p[1])); };
    it.layers.forEach(({ img: l, how }) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      if (how === 'r') about(rig.pivot, a);
      if (how === 's') {
        const dx = X(rig.shoulder[0]) - X(rig.pivot[0]), dy = Y(rig.shoulder[1]) - Y(rig.pivot[1]);
        ctx.translate(dx * Math.cos(a) - dy * Math.sin(a) - dx, dx * Math.sin(a) + dy * Math.cos(a) - dy);
      }
      if (how === 'd') {                       /* 平移：左床到右床，停一下，淡出後從頭來，不倒退 */
        const u = (t % 5) / 5;
        ctx.globalAlpha = u < .06 ? u / .06 : u > .92 ? Math.max(0, (1 - u) / .08) : 1;
        ctx.translate(X(rig.slide) * (2 * ease(Math.min(1, Math.max(0, (u - .14) / .5))) - 1), 0);
      }
      ctx.drawImage(l, 0, 0, w, h);
    });
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  const p = (1 - Math.cos(t * TAU / 1.8)) / 2;
  for (const [x, y, r, col = RED] of GLOW[it.name] || []) {
    const R = X(r) * (.85 + .25 * p), g = ctx.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), R), s = .2 + .5 * p;
    g.addColorStop(0, `rgba(${col},${s})`); g.addColorStop(.45, `rgba(${col},${s * .5})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(X(x) - R, Y(y) - R, 2 * R, 2 * R);
  }
}

const items = [];
let clock = 0, last = 0, running = !matchMedia('(prefers-reduced-motion: reduce)').matches;

async function start(it) {
  const { img, name, rig } = it;
  img.loading = 'eager';
  await img.decode();
  if (rig) {
    [it.base, ...it.layers] = await Promise.all([load(`img/rig/${name}-base.webp`), ...rig.layers.map(l => load(`img/rig/${name}-${l.split(':')[0]}.webp`))]);
    it.layers = it.layers.map((im, i) => ({ img: im, how: rig.layers[i].split(':')[1] }));
  }
  const c = document.createElement('canvas'), z = img.naturalWidth < 900 ? 1.6 : 1;   /* 小圖放大繪製，轉動時邊緣較平滑 */
  c.width = Math.round(img.naturalWidth * z); c.height = Math.round(img.naturalHeight * z);
  c.className = img.className; c.dataset.art = name;
  if (img.alt) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt); } else c.setAttribute('aria-hidden', 'true');
  it.ctx = c.getContext('2d'); it.ctx.imageSmoothingQuality = 'high'; it.canvas = c;
  draw(it, clock);
  img.replaceWith(c);
  io.unobserve(img); io.observe(c);
  btn.hidden = false;
}
const io = new IntersectionObserver(es => es.forEach(e => {
  const it = items.find(i => i.img === e.target || i.canvas === e.target);
  it.seen = e.isIntersecting;
  if (it.seen && !it.started) { it.started = true; start(it).catch(() => {}); }   /* 圖層載入失敗就保留原圖 */
}), { rootMargin: '200px' });
document.querySelectorAll('main img').forEach(img => {
  const name = img.dataset.art || img.getAttribute('src').replace(/^.*\/|\.\w+$/g, '').replace(/-wide$/, '');
  if (RIG[name] || GLOW[name]) { items.push({ img, name, rig: RIG[name] }); io.observe(img); }
});

requestAnimationFrame(function frame(now) {
  if (now - last >= 30) {
    if (running) {
      clock += Math.min(now - last, 100) / 1000;
      for (const it of items) if (it.seen && it.canvas) draw(it, clock);
    }
    last = now;
  }
  requestAnimationFrame(frame);
});

function label() {
  btn.setAttribute('aria-label', running ? '暫停動畫' : '播放動畫');
  btn.title = running ? '暫停動畫' : '播放動畫';
  btn.classList.toggle('paused', !running);
}
btn.onclick = () => { running = !running; label(); };
label();
window.__art = { items, draw, stop() { running = false; }, isRunning: () => running };
})();
