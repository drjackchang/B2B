(() => {
  /* 影片 */
  const cfg = typeof VIDEOS === 'undefined' ? {} : VIDEOS;
  const showSlots = new URLSearchParams(location.search).has('slots');

  function embed(url) {
    let u;
    try { u = new URL(url, location.href); } catch { return null; }
    const host = u.hostname.replace(/^(www|m)\./, '');
    const path = u.pathname.split('/').filter(Boolean);
    if (/^(youtube\.com|youtube-nocookie\.com|youtu\.be)$/.test(host)) {
      const id = host === 'youtu.be' ? path[0]
        : u.searchParams.get('v') || (/^(shorts|live|embed)$/.test(path[0]) ? path[1] : null);
      if (!id) return null;
      const t = (u.searchParams.get('t') || u.searchParams.get('start') || '')
        .match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
      const s = t ? (+t[1] || 0) * 3600 + (+t[2] || 0) * 60 + (+t[3] || 0) : 0;
      return { frame: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0${s ? '&start=' + s : ''}`,
               ratio: path[0] === 'shorts' ? '9/16' : null };
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const i = path.findIndex(p => /^\d+$/.test(p));
      if (i < 0) return null;
      const h = u.searchParams.get('h') || (/^[0-9a-f]{6,}$/.test(path[i + 1] || '') ? path[i + 1] : '');
      return { frame: `https://player.vimeo.com/video/${path[i]}${h ? '?h=' + h : ''}` };
    }
    if (host === 'drive.google.com') {
      const id = u.searchParams.get('id') || path[path.indexOf('d') + 1];
      return id ? { frame: `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview` } : null;
    }
    if (/\.(mp4|webm|mov|m4v)$/i.test(u.pathname)) return { file: u.href };
    return null;
  }

  function note(text) {
    const d = document.createElement('div');
    d.className = 'slot';
    d.textContent = text;
    return d;
  }

  document.querySelectorAll('[data-video]').forEach(box => {
    const key = box.dataset.video;
    const items = [].concat(cfg[key] || []).map(v => typeof v === 'string' ? { url: v } : v).filter(v => v && v.url);
    const heading = box.closest('section')?.querySelector('h2')?.textContent || document.title;
    items.forEach((v, i) => {
      const e = embed(v.url.trim());
      if (!e) { box.append(note(`無法辨識這個影片網址，請檢查 videos.js 的 "${key}"`)); return; }
      const fig = document.createElement('figure');
      fig.className = 'video';
      const ratio = v.ratio || e.ratio || '16/9';
      const [w, h] = ratio.split('/').map(Number);
      if (h > w) fig.classList.add('portrait');
      let m;
      if (e.file) {
        m = document.createElement('video');
        m.src = e.file; m.controls = true; m.preload = 'metadata'; m.playsInline = true;
      } else {
        m = document.createElement('iframe');
        m.src = e.frame; m.loading = 'lazy'; m.allowFullscreen = true;
        m.allow = 'accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
        m.referrerPolicy = 'strict-origin-when-cross-origin';
      }
      m.title = v.caption || `影片：${heading}${items.length > 1 ? ` ${i + 1}` : ''}`;
      m.style.aspectRatio = ratio;
      fig.append(m);
      if (v.caption) {
        const c = document.createElement('figcaption');
        c.textContent = v.caption;
        fig.append(c);
      }
      box.append(fig);
    });
    if (!items.length && (showSlots || 'always' in box.dataset))
      box.append(note(showSlots ? `影片位置："${key}"` : '影片準備中'));
    box.classList.toggle('has-video', box.childElementCount > 0);
  });

  /* 逐段瀏覽：按鈕、方向鍵、簡報筆（PageUp / PageDown） */
  const stops = [...document.querySelectorAll('[data-stop]')];
  const count = document.getElementById('count');
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const bar = document.querySelector('.bar');
  const offset = () => bar.offsetHeight + 8;
  const current = () => {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) return stops.length - 1;
    let n = 0;
    stops.forEach((s, i) => { if (s.getBoundingClientRect().top <= offset() + 8) n = i; });
    return n;
  };
  const go = i => stops[Math.max(0, Math.min(stops.length - 1, i))].scrollIntoView();
  const links = [...document.querySelectorAll('.chapters a')];
  const starts = links.map(a => stops.findIndex(s => '#' + s.id === a.hash));
  function update() {
    const i = current();
    count.textContent = `${i + 1} / ${stops.length}`;
    prev.disabled = i === 0;
    next.disabled = i === stops.length - 1;
    let ch = -1;
    starts.forEach((s, k) => { if (s <= i) ch = k; });
    links.forEach((a, k) => k === ch ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  addEventListener('resize', update);
  prev.onclick = () => go(current() - 1);
  next.onclick = () => go(current() + 1);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('video, input, textarea')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(current() - 1); }
  });
  update();

  /* 手機章節選單 */
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('chapters');
  const toggle = open => { btn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  btn.onclick = () => toggle(btn.getAttribute('aria-expanded') !== 'true');
  menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.bar')) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); btn.focus(); }
  });
})();
