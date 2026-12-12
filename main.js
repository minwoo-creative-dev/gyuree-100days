/* 초대장 동작 스크립트 — 내용은 편집기(또는 config.js)에서 수정해요. */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);

  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rootEl = document.documentElement;
  if (PREVIEW) rootEl.classList.add('is-preview');

  let C = {};
  const memo = {};
  const changed = (key, val) => {
    const s = JSON.stringify(val === undefined ? null : val);
    if (memo[key] === s) return false;
    memo[key] = s;
    return true;
  };

  /* ---------- 색상 ---------- */
  const toRgb = (hex) => {
    let h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.replace(/./g, (c) => c + c);
    const n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const toHex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = toRgb(a); const B = toRgb(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
  const rgba = (hex, a) => `rgba(${toRgb(hex).join(', ')}, ${a})`;

  /* ---------- 글꼴 (Google Fonts) ---------- */
  const FONTS = {
    'Gowun Batang': { css: "'Gowun Batang', 'AppleMyungjo', serif", q: 'Gowun+Batang:wght@400;700' },
    'Nanum Myeongjo': { css: "'Nanum Myeongjo', 'AppleMyungjo', serif", q: 'Nanum+Myeongjo:wght@400;700;800' },
    'Noto Serif KR': { css: "'Noto Serif KR', 'AppleMyungjo', serif", q: 'Noto+Serif+KR:wght@400;700' },
    'Gowun Dodum': { css: "'Gowun Dodum', 'Apple SD Gothic Neo', sans-serif", q: 'Gowun+Dodum' },
    'Noto Sans KR': { css: "'Noto Sans KR', 'Apple SD Gothic Neo', sans-serif", q: 'Noto+Sans+KR:wght@300;400;500;700' },
    'Nanum Gothic': { css: "'Nanum Gothic', 'Apple SD Gothic Neo', sans-serif", q: 'Nanum+Gothic:wght@400;700' },
    'Jua': { css: "'Jua', 'Apple SD Gothic Neo', sans-serif", q: 'Jua' },
    'Gaegu': { css: "'Gaegu', 'Apple SD Gothic Neo', sans-serif", q: 'Gaegu:wght@400;700' },
    'Hi Melody': { css: "'Hi Melody', 'Apple SD Gothic Neo', sans-serif", q: 'Hi+Melody' },
    'Nanum Pen Script': { css: "'Nanum Pen Script', 'Apple SD Gothic Neo', sans-serif", q: 'Nanum+Pen+Script' },
    'Fraunces': { css: "'Fraunces', Georgia, serif", q: 'Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,300..600' },
    'Cormorant Garamond': { css: "'Cormorant Garamond', Georgia, serif", q: 'Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500' },
    'Playfair Display': { css: "'Playfair Display', Georgia, serif", q: 'Playfair+Display:ital,wght@0,400..700;1,400..700' },
    'Dancing Script': { css: "'Dancing Script', cursive", q: 'Dancing+Script:wght@400..700' },
    'Jost': { css: "'Jost', 'Futura', 'Helvetica Neue', sans-serif", q: 'Jost:ital,wght@0,300..600;1,300..600' },
    'Montserrat': { css: "'Montserrat', 'Helvetica Neue', sans-serif", q: 'Montserrat:ital,wght@0,300..600;1,300..600' },
  };
  const DEFAULT_FONTS = ['Gowun Batang', 'Gowun Dodum', 'Fraunces'];

  function applyStyle(st) {
    // 디자인 스타일: soft(포근한) · simple(심플) — style.css에서 [data-design]으로 갈라져요
    rootEl.dataset.design = st.design === 'simple' ? 'simple' : 'soft';
    const r = rootEl.style;
    const accent = st.accent || '#E0896E';
    const bg = st.background || '#FFFDF9';
    const ink = st.text || '#4A3E35';
    r.setProperty('--accent', accent);
    r.setProperty('--accent-deep', mix(accent, '#000000', 0.14));
    r.setProperty('--accent-soft', mix(accent, bg, 0.8));
    r.setProperty('--paper', bg);
    r.setProperty('--paper-a94', rgba(bg, 0.94));
    r.setProperty('--paper-a0', rgba(bg, 0));
    r.setProperty('--cream', mix(mix(bg, ink, 0.025), accent, 0.035));
    r.setProperty('--sand', mix(mix(bg, ink, 0.06), accent, 0.05));
    r.setProperty('--line', mix(mix(bg, ink, 0.1), accent, 0.07));
    r.setProperty('--outside', mix(mix(bg, ink, 0.07), accent, 0.04));
    r.setProperty('--ink', ink);
    r.setProperty('--ink-soft', mix(ink, bg, 0.32));
    r.setProperty('--ink-faint', mix(ink, bg, 0.56));
    r.setProperty('--fs', String(Number(st.textSize) || 1));
    r.setProperty('--section-pad', ({ compact: '64px', normal: '88px', wide: '116px' })[st.spacing] || '88px');

    const names = [st.titleFont, st.bodyFont, st.englishFont].map((n, i) => (FONTS[n] ? n : DEFAULT_FONTS[i]));
    r.setProperty('--serif-ko', FONTS[names[0]].css);
    r.setProperty('--sans-ko', FONTS[names[1]].css);
    r.setProperty('--serif-en', FONTS[names[2]].css);
    const href = 'https://fonts.googleapis.com/css2?' + [...new Set(names)].map((n) => 'family=' + FONTS[n].q).join('&') + '&display=swap';
    const link = $('#fontLink');
    if (link && link.getAttribute('href') !== href) link.setAttribute('href', href);
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bg);
  }

  /* ---------- 섹션별 글자 크기 (편집기에서 % 단위로 저장, style.css의 --t-* 변수) ---------- */
  const sizeKeys = {};
  function applySizes() {
    ['intro', 'location', 'gallery', 'closing'].forEach((id) => {
      const sec = document.getElementById(id);
      const sizes = (C[id] && C[id].sizes) || {};
      (sizeKeys[id] || []).forEach((k) => { if (!(k in sizes)) sec.style.removeProperty('--t-' + k); });
      Object.keys(sizes).forEach((k) => {
        if (!/^[a-z]+$/.test(k)) return;
        const v = Number(sizes[k]);
        if (v > 0) sec.style.setProperty('--t-' + k, String(v / 100));
        else sec.style.removeProperty('--t-' + k);
      });
      sizeKeys[id] = Object.keys(sizes);
    });
  }

  /* ---------- 글자 채우기 ---------- */
  const setLines = (el, text) => {
    el.textContent = '';
    String(text || '').split('\n').forEach((line, i) => {
      if (i) el.appendChild(document.createElement('br'));
      el.appendChild(document.createTextNode(line));
    });
  };

  function bindTexts() {
    $$('[data-text]').forEach((el) => {
      const v = getPath(C, el.dataset.text);
      const s = v == null ? '' : String(v);
      if (el.hasAttribute('data-lines')) setLines(el, s);
      else el.textContent = s;
      if (el.hasAttribute('data-hide-empty')) (el.closest('[data-hide-wrap]') || el).hidden = !s.trim();
    });
  }

  /* ---------- 섹션 순서 · 표시 ---------- */
  function applySections() {
    const page = $('.page');
    (Array.isArray(C.sections) ? C.sections : []).forEach((s) => {
      const el = document.getElementById(s.id);
      if (!el || !el.classList.contains('section')) return;
      page.appendChild(el);
      el.hidden = s.show === false;
    });
    const visible = $$('.page > section.section').filter((el) => !el.hidden);
    visible.forEach((el, i) => el.classList.toggle('section--cream', i % 2 === 1));
    const cue = $('.hero-cue');
    if (visible[0]) { cue.href = '#' + visible[0].id; cue.hidden = false; } else { cue.hidden = true; }
  }

  /* ---------- 인트로 ---------- */
  let heroTimer = 0;
  // 인트로 배경 사진: 기본은 갤러리 사진을 차례로 (갤러리가 비어 있으면 인트로에 따로 올린 사진)
  const galleryImages = () => ((C.gallery || {}).photos || []).map((p) => (typeof p === 'string' ? p : p && p.src)).filter(Boolean);
  function heroImages(intro) {
    const own = (intro.images || []).filter(Boolean);
    if (intro.useGallery === false) return own;
    const g = galleryImages();
    return g.length ? g : own;
  }
  function renderHeroMedia(intro, images) {
    clearInterval(heroTimer);
    const media = $('#heroMedia');
    media.textContent = '';
    if (intro.video) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
      const poster = intro.poster || images[0];
      if (poster) v.poster = poster;
      v.src = intro.video;
      media.appendChild(v);
      const p = v.play && v.play();
      if (p && p.catch) p.catch(() => {});
      return;
    }
    // 사진이 많아도 첫 화면이 무겁지 않게: 지금 사진과 다음 사진만 미리 불러와요
    const slides = images.map((src) => {
      const im = new Image();
      im.alt = ''; im.decoding = 'async';
      im.className = 'hero-slide';
      im.dataset.src = src;
      media.appendChild(im);
      return im;
    });
    if (!slides.length) return;
    const load = (i) => { const im = slides[i % slides.length]; if (!im.getAttribute('src')) im.src = im.dataset.src; };
    let cur = 0;
    load(0);
    if (slides.length > 1) load(1);
    requestAnimationFrame(() => requestAnimationFrame(() => slides[0].classList.add('is-active')));
    if (slides.length > 1) {
      const ms = Math.max(2, Number(intro.slideSeconds) || 5.5) * 1000;
      heroTimer = setInterval(() => {
        if (document.hidden) return;
        const next = (cur + 1) % slides.length;
        // 다음 사진이 아직 다 안 받아졌으면 이번 차례는 건너뛰어요 (빈 화면 방지)
        if (!slides[next].getAttribute('src') || !slides[next].complete) { load(next); return; }
        slides[cur].classList.remove('is-active');
        cur = next;
        slides[cur].classList.add('is-active');
        load(cur + 1);
      }, ms);
    }
  }

  function renderHero(intro) {
    const hero = $('#intro');
    hero.dataset.layout = intro.layout || 'bottom-light';
    hero.style.setProperty('--hero-shade', String((intro.topShade == null ? 26 : Number(intro.topShade)) / 100));
    $('.hero-top').hidden = intro.showTop === false;
    // "1st" → 숫자는 크게, 뒤 글자는 위첨자
    const num = $('#heroNum');
    num.textContent = '';
    const m = String(intro.numeral || '').match(/^(\d+)(.*)$/);
    if (m) {
      num.appendChild(document.createTextNode(m[1]));
      if (m[2]) { const sup = document.createElement('sup'); sup.textContent = m[2]; num.appendChild(sup); }
    } else {
      num.textContent = intro.numeral || '';
    }
    const images = heroImages(intro);
    if (changed('heroMedia', [intro.video, intro.poster, images, intro.slideSeconds])) renderHeroMedia(intro, images);
  }

  /* ---------- 오시는 길 ---------- */
  const ICONS = {
    subway: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-1.5-4M15 21l1.5-4"/><circle cx="8.5" cy="14" r=".7" fill="currentColor"/><circle cx="15.5" cy="14" r=".7" fill="currentColor"/>',
    bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 10h16M7 21v-3M17 21v-3"/><circle cx="8" cy="14.5" r=".7" fill="currentColor"/><circle cx="16" cy="14.5" r=".7" fill="currentColor"/>',
    car: '<path d="M5 17h14M5 17v2M19 17v2M4 13l2-6h12l2 6v4H4z"/><circle cx="8" cy="14.5" r=".7" fill="currentColor"/><circle cx="16" cy="14.5" r=".7" fill="currentColor"/>',
    parking: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5"/>',
  };

  function renderTransport(list) {
    const tr = $('#transport');
    tr.textContent = '';
    (list || []).forEach((t) => {
      const row = document.createElement('div');
      row.className = 'tr-row';
      row.innerHTML = `<span class="tr-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[t.type] || ICONS.car}</svg></span><div><p class="tr-title"></p><p class="tr-lines"></p></div>`;
      $('.tr-title', row).textContent = t.title || '';
      setLines($('.tr-lines', row), Array.isArray(t.lines) ? t.lines.join('\n') : t.lines);
      tr.appendChild(row);
    });
    tr.hidden = !tr.children.length;
  }

  function renderLocation(L) {
    const tel = $('#venueTel');
    if (L.tel) tel.href = 'tel:' + String(L.tel).replace(/[^0-9+]/g, '');
    $('#mapCard').hidden = L.showMap === false || !L.mapImage;
    const mapImg = $('#mapImg');
    if (L.mapImage && mapImg.getAttribute('src') !== L.mapImage) mapImg.src = L.mapImage;
    $('#navs').hidden = L.showNav === false;
    $('#kakaoLabel').textContent = C.kakaoJsKey ? '카카오내비' : '카카오맵';
    const kakaoIcon = 'images/apps/' + (C.kakaoJsKey ? 'kakaonavi' : 'kakaomap') + '.png';
    if ($('#kakaoIcon').getAttribute('src') !== kakaoIcon) $('#kakaoIcon').setAttribute('src', kakaoIcon);
    if (changed('transport', L.transport)) renderTransport(L.transport);
  }

  /* ---------- 갤러리 ---------- */
  let photos = [];
  let galleryOpen = false;
  function renderGallery(g) {
    const grid = $('#grid');
    grid.style.setProperty('--gal-cols', String(Number(g.columns) || 3));
    grid.style.setProperty('--thumb-ratio', g.ratio === 'portrait' ? '3 / 4' : '1');
    const initial = Math.max(1, Number(g.initialCount) || 9);
    if (changed('gallery', g.photos)) {
      photos = (g.photos || []).map((p) => (typeof p === 'string' ? { src: p } : p)).filter((p) => p && p.src);
      grid.textContent = '';
      photos.forEach((ph, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'thumb';
        b.dataset.index = String(i);
        b.setAttribute('aria-label', `사진 ${i + 1} 크게 보기`);
        const im = document.createElement('img');
        im.src = ph.thumb || ph.src;
        im.alt = ph.alt || '';
        im.loading = 'lazy';
        im.decoding = 'async';
        b.appendChild(im);
        grid.appendChild(b);
      });
    }
    $$('.thumb', grid).forEach((t, i) => t.classList.toggle('is-hidden', !galleryOpen && i >= initial));
    $('#moreBtn').hidden = galleryOpen || photos.length <= initial;
  }

  /* ---------- 카카오 SDK (키가 있을 때만) ---------- */
  let kakaoLoaded = false;
  function loadKakao() {
    if (!C.kakaoJsKey || kakaoLoaded || PREVIEW) return;
    kakaoLoaded = true;
    const s = document.createElement('script');
    s.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.1/kakao.min.js';
    s.crossOrigin = 'anonymous';
    s.onload = () => { try { if (!window.Kakao.isInitialized()) window.Kakao.init(C.kakaoJsKey); } catch (e) { /* 키 오류 시 카카오맵으로 대체 */ } };
    document.head.appendChild(s);
  }

  /* ---------- 전체 그리기 ---------- */
  function render(cfg) {
    C = cfg || {};
    applyStyle(C.style || {});
    applySizes();
    bindTexts();
    renderHero(C.intro || {});
    renderLocation(C.location || {});
    renderGallery(C.gallery || {});
    $('#shareBtn').hidden = (C.closing || {}).showShare === false;
    applySections();
    loadKakao();
  }

  /* ---------- 안내 토스트 ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(text, action) {
    toastEl.textContent = '';
    const s = document.createElement('span');
    s.textContent = text;
    toastEl.appendChild(s);
    if (action) {
      const a = document.createElement('a');
      a.href = action.href; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = action.label;
      toastEl.appendChild(a);
    }
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), action ? 5000 : 2200);
  }

  /* ---------- 사진 팝업 (좌우 슬라이드) ---------- */
  const LB = (() => {
    const root = $('#lb');
    const track = $('#lbTrack');
    const count = $('#lbCount');
    const prev = $('#lbPrev');
    const next = $('#lbNext');
    const closeBtn = $('#lbClose');
    let list = [];
    let idx = 0;
    let isOpen = false;
    let raf = 0;
    let lastFocus = null;

    const width = () => track.clientWidth || window.innerWidth;
    const update = () => {
      count.textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : '';
      prev.disabled = idx <= 0;
      next.disabled = idx >= list.length - 1;
    };
    const go = (i) => {
      if (i < 0 || i >= list.length) return;
      track.scrollTo({ left: i * width(), behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    track.addEventListener('scroll', () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const i = Math.max(0, Math.min(list.length - 1, Math.round(track.scrollLeft / width())));
        if (i !== idx) { idx = i; update(); }
      });
    }, { passive: true });

    prev.addEventListener('click', () => go(idx - 1));
    next.addEventListener('click', () => go(idx + 1));
    // 사진 바깥 빈 곳을 누르면 닫기
    track.addEventListener('click', (e) => { if (e.target.classList.contains('lb-slide')) close(); });

    function open(items, start) {
      list = items;
      idx = start;
      lastFocus = document.activeElement;
      track.textContent = '';
      items.forEach((it, k) => {
        const slide = document.createElement('div');
        slide.className = 'lb-slide';
        const im = document.createElement('img');
        im.src = it.src;
        im.alt = it.alt || `사진 ${k + 1}`;
        im.decoding = 'async';
        im.draggable = false;
        if (Math.abs(k - start) > 1) im.loading = 'lazy';
        slide.appendChild(im);
        track.appendChild(slide);
      });
      root.classList.toggle('is-single', items.length < 2);
      root.hidden = false;
      rootEl.classList.add('lb-open');
      track.scrollLeft = start * width();
      requestAnimationFrame(() => {
        track.scrollLeft = start * width();
        root.classList.add('is-open');
      });
      update();
      isOpen = true;
      // 휴대폰 '뒤로가기'를 누르면 페이지를 떠나지 않고 팝업만 닫히도록
      history.pushState({ lb: true }, '');
      closeBtn.focus({ preventScroll: true });
    }

    function hide() {
      if (!isOpen) return;
      isOpen = false;
      root.classList.remove('is-open');
      rootEl.classList.remove('lb-open');
      setTimeout(() => {
        if (isOpen) return;
        root.hidden = true;
        track.textContent = '';
      }, 260);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }

    function close() {
      if (history.state && history.state.lb) history.back();
      else hide();
    }

    window.addEventListener('popstate', hide);
    closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(idx - 1);
      else if (e.key === 'ArrowRight') go(idx + 1);
    });
    window.addEventListener('resize', () => { if (isOpen) track.scrollLeft = idx * width(); });

    return { open };
  })();

  $('#grid').addEventListener('click', (e) => {
    const b = e.target.closest('.thumb');
    if (b) LB.open(photos, Number(b.dataset.index));
  });
  $('#moreBtn').addEventListener('click', () => {
    galleryOpen = true;
    $$('.thumb.is-hidden', $('#grid')).forEach((t, k) => {
      t.classList.remove('is-hidden');
      t.style.animationDelay = `${k * 50}ms`;
      t.classList.add('pop');
    });
    $('#moreBtn').hidden = true;
  });
  $('#mapCard').addEventListener('click', () => {
    const src = (C.location || {}).mapImage;
    if (src) LB.open([{ src, alt: '약도' }], 0);
  });

  /* ---------- 내비 바로가기 ---------- */
  const STORE = {
    tmap: { ios: 'https://apps.apple.com/kr/app/id431589174', android: 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku' },
    naver: { ios: 'https://apps.apple.com/kr/app/id311867728', android: 'https://play.google.com/store/apps/details?id=com.nhn.android.nmap' },
  };
  const storeUrl = (key) => (isIOS ? STORE[key].ios : STORE[key].android);

  // 앱을 열어 보고, 2초가 지나도 화면이 그대로면(앱 미설치) 설치 안내를 띄움
  function launchApp(scheme, appName, fallbackUrl) {
    let left = false;
    const onVis = () => { if (document.hidden) left = true; };
    const onHide = () => { left = true; };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    window.location.href = scheme;
    setTimeout(() => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onHide);
      if (!left && !document.hidden) toast(`${appName} 앱이 열리지 않나요?`, { label: '앱 설치하기', href: fallbackUrl });
    }, 2200);
  }
  const openUrl = (url) => (isMobile ? (window.location.href = url) : window.open(url, '_blank', 'noopener'));

  const NAV = {
    kakao(L, name) {
      if (C.kakaoJsKey && isMobile && window.Kakao && window.Kakao.Navi) {
        window.Kakao.Navi.start({ name, x: Number(L.lng), y: Number(L.lat), coordType: 'wgs84' });
      } else {
        openUrl(`https://map.kakao.com/link/to/${encodeURIComponent(name.replace(/,/g, ' '))},${L.lat},${L.lng}`);
      }
    },
    tmap(L, name) {
      if (!isMobile) { toast('티맵은 휴대폰에서 열 수 있어요'); return; }
      launchApp(`tmap://route?rGoName=${encodeURIComponent(name)}&rGoX=${L.lng}&rGoY=${L.lat}`, '티맵', storeUrl('tmap'));
    },
    naver(L, name) {
      if (!isMobile) { openUrl(L.naverWebUrl || `https://map.naver.com/p/search/${encodeURIComponent(name)}`); return; }
      const appname = encodeURIComponent(location.origin + location.pathname);
      launchApp(`nmap://route/car?dlat=${L.lat}&dlng=${L.lng}&dname=${encodeURIComponent(name)}&appname=${appname}`, '네이버 지도', storeUrl('naver'));
    },
  };
  $$('[data-nav]').forEach((b) => b.addEventListener('click', () => {
    if (PREVIEW) { toast('미리보기에서는 앱이 열리지 않아요'); return; }
    const L = C.location || {};
    NAV[b.dataset.nav](L, L.name || '목적지');
  }));

  /* ---------- 복사 버튼 ---------- */
  async function copy(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    toast(okMsg);
  }
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.copy === 'address') copy((C.location || {}).address || '', '주소를 복사했어요');
    else copy(location.href.split(/[?#]/)[0], '초대장 링크를 복사했어요');
  }));

  /* ---------- 처음 그리기 ---------- */
  render(window.INVITE || {});

  /* ---------- 스크롤 등장 효과 ---------- */
  const reveals = $$('.reveal');
  $$('section').forEach((sec) => {
    $$('.reveal', sec).forEach((el, i) => { el.style.transitionDelay = `${Math.min(i, 5) * 90}ms`; });
  });
  if ('IntersectionObserver' in window && !reduceMotion && !PREVIEW) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 편집기 미리보기 연결 ---------- */
  if (PREVIEW && window.parent !== window) {
    window.addEventListener('message', (e) => {
      if (e.source !== window.parent || e.origin !== location.origin) return;
      const d = e.data || {};
      if (d.type === 'invite:config') render(d.config);
      if (d.type === 'invite:scrollTo') {
        const el = document.getElementById(d.id);
        if (d.id === 'intro' || !el) window.scrollTo({ top: 0, behavior: 'smooth' });
        else if (!el.hidden) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-edit],[data-text]');
      if (t) window.parent.postMessage({ type: 'invite:focus', path: t.dataset.edit || t.dataset.text }, location.origin);
    }, true);
    window.parent.postMessage({ type: 'invite:ready' }, location.origin);
  }
})();
