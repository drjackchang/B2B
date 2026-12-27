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
    if (key === 'intro' && items.length) { box.dataset.stop = ''; }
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
  const root = document.documentElement;
  const go = i => stops[Math.max(0, Math.min(stops.length - 1, i))].scrollIntoView();

  /* 照片與 QR code 空格：videos.js 的 PHOTOS 填了檔名就換成圖片 */
  const photos = typeof PHOTOS === 'undefined' ? {} : PHOTOS;
  document.querySelectorAll('[data-photo]').forEach(box => {
    const file = photos[box.dataset.photo];
    if (!file) return;
    const img = document.createElement('img');
    img.src = file; img.alt = box.textContent; img.loading = 'lazy';
    box.replaceChildren(img); box.classList.remove('slot');
  });

  /* 3D 姿勢示範：看得到才播放，跟著「暫停動畫」一起停 */
  const loops = [...document.querySelectorAll('video.loop')], seen = new Set();
  const playLoops = () => loops.forEach(v => {
    if (seen.has(v) && (!window.__art || window.__art.isRunning())) v.play().catch(() => {}); else v.pause();
  });
  if (loops.length) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); playLoops();
    }, { threshold: .3 });
    loops.forEach(v => io.observe(v));
    document.getElementById('motion')?.addEventListener('click', () => setTimeout(playLoops));
  }

  /* 全螢幕：一次一頁。段落下方有影片時，影片自成一頁 */
  const pages = stops.flatMap(sec => sec.querySelector(':scope > .wrap.has-video')
    ? [{ sec }, { sec, video: true }] : [{ sec }]);
  let page = -1;
  const paged = () => root.classList.contains('fs');
  function show(i) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    if (i === page) return;
    if (page >= 0) {
      const { sec } = pages[page];
      sec.querySelectorAll('video').forEach(v => v.pause());
      sec.querySelectorAll('iframe').forEach(f => { f.src = f.src; });   /* 離開該頁時停止播放 */
      sec.classList.remove('on', 'vid');
    }
    page = i;
    const { sec, video } = pages[i];
    sec.classList.add('on');
    sec.classList.toggle('vid', !!video);
    sec.scrollTop = 0;
    update();
  }
  const step = d => paged() ? show(page + d) : go(current() + d);
  const links = [...document.querySelectorAll('.chapters a')];
  const starts = links.map(a => stops.findIndex(s => '#' + s.id === a.hash));
  function update() {
    if (paged()) {
      if (page < 0) return;
      count.textContent = `${page + 1} / ${pages.length}`;
      prev.disabled = page === 0;
      next.disabled = page === pages.length - 1;
      return;
    }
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
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('video, input, textarea')) return;
    const k = e.key, fsKey = paged();
    if (fsKey && (k === ' ' || k === 'Enter') && e.target.closest('button, a')) return;
    if (k === 'ArrowRight' || k === 'PageDown' || (fsKey && (k === 'ArrowDown' || k === ' '))) { e.preventDefault(); step(1); }
    if (k === 'ArrowLeft' || k === 'PageUp' || (fsKey && k === 'ArrowUp')) { e.preventDefault(); step(-1); }
    if (fsKey && k === 'Home') { e.preventDefault(); show(0); }
    if (fsKey && k === 'End') { e.preventDefault(); show(pages.length - 1); }
  });
  update();

  /* 全螢幕：按鈕、F 鍵，或瀏覽器的 F11。不支援的瀏覽器（iPhone）只切換成簡潔畫面 */
  const fs = document.getElementById('fs');
  const f11 = matchMedia('(display-mode: fullscreen)');
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  let stay = 0, timer;
  addEventListener('scroll', () => { clearTimeout(timer); if (!paged()) timer = setTimeout(() => { if (!paged()) stay = current(); }, 200); }, { passive: true });
  stay = current();
  function setMode(on) {
    fs.setAttribute('aria-label', on ? '離開全螢幕' : '全螢幕');
    fs.title = on ? '離開全螢幕' : '全螢幕（F）';
    if (root.classList.contains('fs') === on) return;
    clearTimeout(timer);
    fs.blur();                                      /* 避免空白鍵又按到這顆鈕 */
    if (on) {
      document.querySelectorAll('main img').forEach(i => { i.loading = 'eager'; });   /* 先載入，翻頁不閃 */
      root.classList.add('fs');
      show(pages.findIndex(p => p.sec === stops[stay]));
      return;
    }
    const sec = page < 0 ? stops[stay] : pages[page].sec;
    root.classList.remove('fs');
    if (page >= 0) pages[page].sec.classList.remove('on', 'vid');
    page = -1;
    stay = stops.indexOf(sec);                      /* 離開後停在同一頁 */
    const back = () => { if (!paged()) { sec.scrollIntoView({ behavior: 'instant' }); update(); } };
    back();
    [120, 400].forEach(ms => setTimeout(back, ms));
  }

  /* 全螢幕翻頁手勢：左右滑、上下滑、滾輪。內容比畫面長時，先捲到底才換頁 */
  const main = document.querySelector('main');
  const room = d => {
    const el = pages[page].sec, max = el.scrollHeight - el.clientHeight;
    return max > 4 && (d > 0 ? el.scrollTop < max - 4 : el.scrollTop > 4);
  };
  let t0 = null, wheelAt = 0;
  main.addEventListener('touchstart', e => {
    const t = e.touches[0];
    t0 = paged() && e.touches.length === 1 ? { x: t.clientX, y: t.clientY, up: room(-1), down: room(1) } : null;
  }, { passive: true });
  main.addEventListener('touchend', e => {
    if (!t0 || !paged()) return;
    const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, s = t0;
    t0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    else if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.3 && !(dy < 0 ? s.down : s.up)) step(dy < 0 ? 1 : -1);
  }, { passive: true });
  main.addEventListener('touchcancel', () => { t0 = null; });
  main.addEventListener('wheel', e => {
    if (!paged() || e.ctrlKey || Math.abs(e.deltaY) < 8 || room(e.deltaY)) return;
    const quiet = e.timeStamp - wheelAt > 450;      /* 一次滾動只換一頁 */
    if (quiet) { wheelAt = e.timeStamp; step(e.deltaY > 0 ? 1 : -1); }
  }, { passive: true });

  const sync = () => {
    const el = fsEl();
    if (el && el !== root) return;                  /* 影片自己放大時不動版面 */
    setMode(!!el || f11.matches);
  };
  async function toggleFs() {
    if (fsEl()) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    if (!request) return setMode(!root.classList.contains('fs'));
    try {
      await request.call(root);
      if (matchMedia('(pointer: coarse)').matches) await screen.orientation.lock('landscape');
    } catch { if (!fsEl() && !f11.matches) setMode(!root.classList.contains('fs')); }
  }
  fs.onclick = toggleFs;
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('webkitfullscreenchange', sync);
  f11.addEventListener('change', sync);
  addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('video, input, textarea')) toggleFs();
  });
  setMode(f11.matches);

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
