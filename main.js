/* 초대장 동작 스크립트 — 내용 수정은 config.js 에서 해주세요. */
(() => {
  'use strict';

  const C = window.INVITE || {};
  const V = C.venue || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), C);

  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 글자 채우기 ---------- */
  $$('[data-text]').forEach((el) => {
    const v = get(el.dataset.text);
    if (v != null && v !== '') el.textContent = v;
  });

  // 줄바꿈(\n)이 있는 문장을 <br>로 바꿔 넣기
  const setLines = (el, text) => {
    el.textContent = '';
    String(text || '').split('\n').forEach((line, i) => {
      if (i) el.appendChild(document.createElement('br'));
      el.appendChild(document.createTextNode(line));
    });
  };

  const msg = $('#message');
  ((C.greeting && C.greeting.message) || []).forEach((para) => {
    const p = document.createElement('p');
    setLines(p, para);
    msg.appendChild(p);
  });
  setLines($('#closingMsg'), C.closing && C.closing.message);
  $('#foot').textContent = `${(C.baby && C.baby.englishName) || ''}'s First Birthday`;

  const tel = $('#venueTel');
  if (V.tel) tel.href = 'tel:' + V.tel.replace(/[^0-9+]/g, '');
  else tel.remove();

  /* ---------- 교통 안내 ---------- */
  const ICONS = {
    subway: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l-1.5-4M15 21l1.5-4"/><circle cx="8.5" cy="14" r=".7" fill="currentColor"/><circle cx="15.5" cy="14" r=".7" fill="currentColor"/>',
    bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 10h16M7 21v-3M17 21v-3"/><circle cx="8" cy="14.5" r=".7" fill="currentColor"/><circle cx="16" cy="14.5" r=".7" fill="currentColor"/>',
    car: '<path d="M5 17h14M5 17v2M19 17v2M4 13l2-6h12l2 6v4H4z"/><circle cx="8" cy="14.5" r=".7" fill="currentColor"/><circle cx="16" cy="14.5" r=".7" fill="currentColor"/>',
    parking: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5"/>',
  };
  const tr = $('#transport');
  (C.transport || []).forEach((t) => {
    const row = document.createElement('div');
    row.className = 'tr-row';
    row.innerHTML = `<span class="tr-ico"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[t.type] || ICONS.car}</svg></span><div><p class="tr-title"></p><p class="tr-lines"></p></div>`;
    $('.tr-title', row).textContent = t.title || '';
    setLines($('.tr-lines', row), (t.lines || []).join('\n'));
    tr.appendChild(row);
  });
  if (!tr.children.length) tr.remove();

  /* ---------- 인트로 배경 (영상 또는 사진 루프) ---------- */
  const media = $('#heroMedia');
  const intro = C.intro || {};
  if (intro.video) {
    const v = document.createElement('video');
    v.src = intro.video;
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    if (intro.images && intro.images[0]) v.poster = intro.images[0];
    media.appendChild(v);
    const p = v.play && v.play();
    if (p && p.catch) p.catch(() => {});
  } else {
    const slides = (intro.images || []).map((src) => {
      const im = new Image();
      im.src = src; im.alt = ''; im.decoding = 'async';
      im.className = 'hero-slide';
      media.appendChild(im);
      return im;
    });
    if (slides.length) {
      let cur = 0;
      requestAnimationFrame(() => requestAnimationFrame(() => slides[0].classList.add('is-active')));
      if (slides.length > 1) {
        setInterval(() => {
          if (document.hidden) return;
          slides[cur].classList.remove('is-active');
          cur = (cur + 1) % slides.length;
          slides[cur].classList.add('is-active');
        }, 5500);
      }
    }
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
      document.documentElement.classList.add('lb-open');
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
      document.documentElement.classList.remove('lb-open');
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
    window.addEventListener('resize', () => {
      if (isOpen) track.scrollLeft = idx * width();
    });

    return { open };
  })();

  /* ---------- 갤러리 ---------- */
  const photos = (C.gallery || []).map((g) => (typeof g === 'string' ? { src: g } : g));
  const grid = $('#grid');
  const initial = C.galleryInitialCount || 9;
  photos.forEach((ph, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'thumb' + (i >= initial ? ' is-hidden' : '');
    b.setAttribute('aria-label', `사진 ${i + 1} 크게 보기`);
    const im = document.createElement('img');
    im.src = ph.thumb || ph.src;
    im.alt = ph.alt || '';
    im.loading = 'lazy';
    im.decoding = 'async';
    b.appendChild(im);
    b.addEventListener('click', () => LB.open(photos, i));
    grid.appendChild(b);
  });
  const more = $('#moreBtn');
  if (photos.length > initial) {
    more.hidden = false;
    more.addEventListener('click', () => {
      $$('.thumb.is-hidden', grid).forEach((t, k) => {
        t.classList.remove('is-hidden');
        t.style.animationDelay = `${k * 50}ms`;
        t.classList.add('pop');
      });
      more.remove();
    });
  }

  /* ---------- 약도 ---------- */
  const mapImg = $('#mapImg');
  if (C.mapImage) {
    mapImg.src = C.mapImage;
    $('#mapCard').addEventListener('click', () => LB.open([{ src: C.mapImage, alt: '약도' }], 0));
  } else {
    $('#mapCard').remove();
  }

  /* ---------- 내비 바로가기 ---------- */
  const STORE = {
    tmap: { ios: 'https://apps.apple.com/kr/app/id431589174', android: 'https://play.google.com/store/apps/details?id=com.skt.tmap.ku' },
    naver: { ios: 'https://apps.apple.com/kr/app/id311867728', android: 'https://play.google.com/store/apps/details?id=com.nhn.android.nmap' },
  };
  const storeUrl = (key) => (isIOS ? STORE[key].ios : STORE[key].android);
  const placeName = V.name || '목적지';
  const naverWeb = V.naverWebUrl || `https://map.naver.com/p/search/${encodeURIComponent(placeName)}`;
  const kakaoMapUrl = `https://map.kakao.com/link/to/${encodeURIComponent(placeName.replace(/,/g, ' '))},${V.lat},${V.lng}`;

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
    kakao() {
      if (C.kakaoJsKey && isMobile && window.Kakao && window.Kakao.Navi) {
        window.Kakao.Navi.start({ name: placeName, x: Number(V.lng), y: Number(V.lat), coordType: 'wgs84' });
      } else {
        openUrl(kakaoMapUrl);
      }
    },
    tmap() {
      if (!isMobile) { toast('티맵은 휴대폰에서 열 수 있어요'); return; }
      launchApp(`tmap://route?rGoName=${encodeURIComponent(placeName)}&rGoX=${V.lng}&rGoY=${V.lat}`, '티맵', storeUrl('tmap'));
    },
    naver() {
      if (!isMobile) { openUrl(naverWeb); return; }
      const appname = encodeURIComponent(location.origin + location.pathname);
      launchApp(`nmap://route/car?dlat=${V.lat}&dlng=${V.lng}&dname=${encodeURIComponent(placeName)}&appname=${appname}`, '네이버 지도', storeUrl('naver'));
    },
  };
  $$('[data-nav]').forEach((b) => b.addEventListener('click', () => NAV[b.dataset.nav]()));

  // 카카오내비는 카카오 JavaScript 키가 있을 때만 연결 (없으면 카카오맵 길찾기)
  if (C.kakaoJsKey) {
    const s = document.createElement('script');
    s.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.1/kakao.min.js';
    s.crossOrigin = 'anonymous';
    s.onload = () => { try { if (!window.Kakao.isInitialized()) window.Kakao.init(C.kakaoJsKey); } catch (e) { /* 키 오류 시 카카오맵으로 대체 */ } };
    document.head.appendChild(s);
  } else {
    $('#kakaoLabel').textContent = '카카오맵';
  }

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
    if (b.dataset.copy === 'address') copy(V.address || '', '주소를 복사했어요');
    else copy(location.href.split('#')[0], '초대장 링크를 복사했어요');
  }));

  /* ---------- 스크롤 등장 효과 ---------- */
  const reveals = $$('.reveal');
  $$('section').forEach((sec) => {
    $$('.reveal', sec).forEach((el, i) => { el.style.transitionDelay = `${Math.min(i, 5) * 90}ms`; });
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }
})();
