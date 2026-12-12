/* 초대장 편집기 */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const fileUrl = (p) => (!p ? '' : /^(https?:|data:|\/)/.test(p) ? p : '/' + p);
  const API_HEADERS = { 'X-Invite-Editor': '1' };

  const ICON = {
    chevron: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 15l-6-6-6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
  };

  /* ================================================================
     선택지
     ================================================================ */
  const FONT_TITLE = [
    ['Gowun Batang', '고운바탕 · 명조'], ['Nanum Myeongjo', '나눔명조'], ['Noto Serif KR', '본명조'],
    ['Gowun Dodum', '고운돋움 · 둥근 고딕'], ['Noto Sans KR', '본고딕'], ['Jua', '주아 · 귀여운'],
    ['Gaegu', '개구 · 손글씨'], ['Hi Melody', '하이멜로디 · 손글씨'], ['Nanum Pen Script', '나눔펜 · 손글씨'],
  ];
  const FONT_BODY = [
    ['Gowun Dodum', '고운돋움 · 둥근 고딕'], ['Noto Sans KR', '본고딕'], ['Nanum Gothic', '나눔고딕'],
    ['Gowun Batang', '고운바탕 · 명조'], ['Nanum Myeongjo', '나눔명조'],
  ];
  const FONT_EN = [
    ['Fraunces', 'Fraunces · 부드러운 세리프'], ['Cormorant Garamond', 'Cormorant · 우아한 세리프'],
    ['Playfair Display', 'Playfair · 클래식'], ['Dancing Script', 'Dancing Script · 필기체'],
    ['Jost', 'Jost · 깔끔한 고딕'], ['Montserrat', 'Montserrat · 모던 고딕'],
  ];
  // 디자인 스타일마다 어울리는 색 조합
  const THEMES = {
    soft: [
      { name: '피치', accent: '#E0896E', background: '#FFFDF9', text: '#4A3E35' },
      { name: '세이지', accent: '#7E9C74', background: '#FBFCF7', text: '#3E4A3B' },
      { name: '버터', accent: '#D3A13F', background: '#FFFDF6', text: '#4D4130' },
      { name: '스카이', accent: '#6C98BF', background: '#FAFCFE', text: '#36424E' },
      { name: '라벤더', accent: '#9784C0', background: '#FDFCFF', text: '#403A4E' },
      { name: '로즈', accent: '#D58894', background: '#FFFBFB', text: '#4E3B3F' },
    ],
    simple: [
      { name: '화이트', accent: '#8C8C8C', background: '#FFFFFF', text: '#222222' },
      { name: '아이보리', accent: '#A38C70', background: '#FAF8F3', text: '#2D2A26' },
      { name: '그레이지', accent: '#857D73', background: '#F3F1EE', text: '#33302C' },
      { name: '세이지', accent: '#7D9277', background: '#FFFFFF', text: '#2E372D' },
      { name: '네이비', accent: '#5F7591', background: '#FFFFFF', text: '#1F2937' },
      { name: '블랙', accent: '#B9AE9F', background: '#151515', text: '#ECEAE6' },
    ],
  };
  // 디자인 스타일: 고르면 색 · 글꼴 · 인트로 글자 배치가 함께 바뀌어요
  const DESIGNS = [
    {
      id: 'soft', name: '포근한', desc: '명조 글씨 · 크림빛 배경 · 부드러운 장식',
      fonts: { titleFont: 'Gowun Batang', bodyFont: 'Gowun Dodum', englishFont: 'Fraunces' }, layout: 'bottom-light',
      svg: '<svg viewBox="0 0 42 56" aria-hidden="true"><defs><linearGradient id="dgSoft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4C3AE"/><stop offset=".6" stop-color="#F9E0D2"/><stop offset="1" stop-color="#FFFDF9"/></linearGradient></defs><rect width="42" height="56" rx="5" fill="url(#dgSoft)"/><text x="21" y="17" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="11" fill="#fff">1st</text><circle cx="21" cy="36" r="1" fill="#E0896E"/><rect x="11" y="40" width="20" height="2.4" rx="1.2" fill="#4A3E35"/><rect x="14" y="45.5" width="14" height="1.6" rx=".8" fill="#B3A598"/></svg>',
    },
    {
      id: 'simple', name: '심플', desc: '고딕 글씨 · 흰 바탕 · 장식 없이 깔끔하게',
      fonts: { titleFont: 'Noto Sans KR', bodyFont: 'Noto Sans KR', englishFont: 'Jost' }, layout: 'frame',
      svg: '<svg viewBox="0 0 42 56" aria-hidden="true"><rect x=".5" y=".5" width="41" height="55" rx="4.5" fill="#fff" stroke="#E2E2E2"/><rect x="18.5" y="6" width="5" height="1.4" fill="#222"/><rect x="9" y="10.5" width="24" height="28" fill="#D6D6D6"/><rect x="12" y="43" width="18" height="2.2" fill="#222"/><rect x="15" y="48" width="12" height="1.4" fill="#A0A0A0"/></svg>',
    },
  ];
  const designOf = () => (get('style.design') === 'simple' ? 'simple' : 'soft');
  const SECTION_NAMES = { location: '오시는 길', gallery: '갤러리', closing: '마무리 인사' };
  // 섹션별 글자 크기: [키, 이름] — 키는 style.css의 --t-키 변수와 맞춰요
  const SIZE_ROLES = {
    intro: [['num', '상단 큰 문구'], ['kicker', '상단 작은 문구'], ['en', '영문 한 줄'], ['title', '제목'], ['meta', '날짜 · 장소']],
    location: [['eyebrow', '영문 소제목'], ['title', '제목'], ['name', '장소 이름'], ['info', '층 · 일시 · 주소'], ['transport', '교통 안내']],
    gallery: [['eyebrow', '영문 소제목'], ['title', '제목']],
    closing: [['msg', '인사말'], ['sign', '보내는 사람'], ['btn', '버튼 글씨'], ['foot', '맨 아래 글씨']],
  };
  const sizeDefaults = (id) => Object.fromEntries(SIZE_ROLES[id].map(([k]) => [k, 100]));
  const TRANSPORT_TYPES = [['subway', '지하철'], ['bus', '버스'], ['car', '자가용'], ['parking', '주차']];

  const DEFAULTS = {
    style: { design: 'soft', accent: '#E0896E', background: '#FFFDF9', text: '#4A3E35', titleFont: 'Gowun Batang', bodyFont: 'Gowun Dodum', englishFont: 'Fraunces', textSize: 1, spacing: 'normal' },
    sections: [{ id: 'location', show: true }, { id: 'gallery', show: true }, { id: 'closing', show: true }],
    intro: { useGallery: true, layout: 'bottom-light', showTop: true, numeral: '1st', kicker: 'BIRTHDAY', english: '', title: '', topShade: 26, slideSeconds: 5.5, video: '', poster: '', images: [] },
    event: { dateText: '', timeText: '' },
    location: { eyebrow: 'LOCATION', title: '오시는 길', name: '', hall: '', address: '', tel: '', lat: 37.5666, lng: 126.9784, naverWebUrl: '', showMap: true, mapImage: 'images/map.svg', showNav: true, transport: [] },
    gallery: { eyebrow: 'GALLERY', title: '', columns: 3, ratio: 'square', initialCount: 9, photos: [] },
    closing: { message: '', sign: '', showShare: true, shareLabel: '초대장 링크 복사', footer: '' },
    share: { title: '', description: '', image: '' },
    kakaoJsKey: '',
  };
  Object.keys(SIZE_ROLES).forEach((id) => { DEFAULTS[id].sizes = sizeDefaults(id); });
  const fillDefaults = (target, defs) => {
    Object.keys(defs).forEach((k) => {
      if (target[k] === undefined) target[k] = clone(defs[k]);
      else if (defs[k] && typeof defs[k] === 'object' && !Array.isArray(defs[k]) && typeof target[k] === 'object') fillDefaults(target[k], defs[k]);
    });
    return target;
  };

  /* ================================================================
     상태
     ================================================================ */
  let cfg = null;
  let savedJSON = '';
  let previewReady = false;
  let previewTimer = 0;
  const panel = $('#panel');
  const frame = $('#preview');

  const get = (path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), cfg);
  function set(path, value) {
    const keys = path.split('.');
    let o = cfg;
    keys.slice(0, -1).forEach((k) => {
      if (o[k] == null || typeof o[k] !== 'object') o[k] = {};
      o = o[k];
    });
    o[keys[keys.length - 1]] = value;
    onChange();
  }
  const isDirty = () => cfg && JSON.stringify(cfg) !== savedJSON;
  // 인트로 배경에 실제로 쓰이는 사진 수 (main.js의 heroImages와 같은 규칙)
  const introImageCount = () => {
    const own = (get('intro.images') || []).filter(Boolean).length;
    if (get('intro.useGallery') === false) return own;
    const g = (get('gallery.photos') || []).length;
    return g || own;
  };

  function onChange() {
    updateStatus();
    refreshVisibility();
    clearTimeout(previewTimer);
    previewTimer = setTimeout(sendPreview, 80);
  }
  function sendPreview() {
    if (previewReady && cfg) frame.contentWindow.postMessage({ type: 'invite:config', config: cfg }, location.origin);
  }
  function scrollPreview(id) {
    if (previewReady) frame.contentWindow.postMessage({ type: 'invite:scrollTo', id }, location.origin);
  }

  /* ================================================================
     입력 칸 정의
     ================================================================ */
  const GROUPS = [
    {
      id: 'design', title: '전체 디자인', desc: '디자인 스타일 · 색상 · 글꼴 · 글자 크기 · 여백', section: 'intro',
      fields: [
        { type: 'design', path: 'style.design', help: '스타일을 바꾸면 색 · 글꼴 · 인트로 글자 배치가 그 스타일에 맞게 함께 바뀌어요. 바꾼 뒤에 아래에서 다시 고칠 수 있어요.' },
        { type: 'theme', path: 'style.accent' },
        { type: 'select', path: 'style.titleFont', label: '제목 글꼴', options: FONT_TITLE },
        { type: 'select', path: 'style.bodyFont', label: '본문 글꼴', options: FONT_BODY },
        { type: 'select', path: 'style.englishFont', label: '영문 장식 글꼴', options: FONT_EN, help: '1st, LOCATION 같은 영문 장식에 쓰여요' },
        { type: 'seg', path: 'style.textSize', label: '전체 글자 크기', options: [[0.92, '작게'], [1, '보통'], [1.08, '크게'], [1.16, '아주 크게']], help: '어르신 하객이 많다면 크게를 추천해요. 섹션마다 따로 키우고 줄이려면 각 섹션 맨 아래 \'글자 크기\'에서 조절해요.' },
        { type: 'seg', path: 'style.spacing', label: '섹션 위아래 여백', options: [['compact', '좁게'], ['normal', '보통'], ['wide', '넓게']] },
      ],
    },
    {
      id: 'sections', title: '섹션 순서 · 보이기', desc: '인트로 아래 섹션의 순서를 바꾸거나 숨겨요',
      fields: [{ type: 'sections', path: 'sections' }],
    },
    {
      id: 'intro', title: '인트로', desc: '첫 화면의 문구와 배경 사진·영상', section: 'intro',
      fields: [
        { type: 'seg', path: 'intro.layout', label: '글자 배치', options: [['frame', '액자형'], ['bottom-light', '아래 · 밝은 바탕'], ['bottom-photo', '아래 · 사진 위'], ['center-photo', '가운데 · 사진 위']], help: '액자형은 사진을 액자처럼 가운데 두고, 글자는 사진 위아래에 놓아요' },
        { type: 'toggle', path: 'intro.showTop', label: '상단 큰 문구 보이기' },
        { type: 'text', path: 'intro.numeral', label: '상단 큰 문구', help: '숫자 뒤 글자는 작게 올라가요 (예: 1st)', showIf: () => get('intro.showTop') !== false },
        { type: 'text', path: 'intro.kicker', label: '상단 작은 문구', showIf: () => get('intro.showTop') !== false },
        { type: 'text', path: 'intro.english', label: '영문 한 줄', placeholder: "Haru's First Birthday" },
        { type: 'text', path: 'intro.title', label: '제목' },
        { type: 'range', path: 'intro.topShade', label: '사진 위쪽 어둡게', min: 0, max: 60, step: 1, unit: '%', help: '상단 흰 글씨가 잘 안 보이면 올려 주세요', showIf: () => get('intro.layout') !== 'frame' },
        { type: 'toggle', path: 'intro.useGallery', label: '갤러리 사진으로 배경 채우기', help: '켜 두면 갤러리에 올린 사진이 순서대로 배경에 나와요. 인트로 사진을 따로 올릴 필요가 없어요.' },
        { type: 'media', path: 'intro.images', label: '배경 사진' },
        { type: 'range', path: 'intro.slideSeconds', label: '사진 바뀌는 간격', min: 3, max: 10, step: 0.5, unit: '초', showIf: () => !get('intro.video') && introImageCount() > 1 },
        { type: 'sizes', section: 'intro' },
      ],
    },
    {
      id: 'event', title: '일시', desc: '인트로와 오시는 길에 함께 표시돼요', section: 'intro',
      fields: [
        { type: 'text', path: 'event.dateText', label: '날짜', placeholder: '2027년 1월 16일 토요일' },
        { type: 'text', path: 'event.timeText', label: '시간', placeholder: '낮 12시' },
      ],
    },
    {
      id: 'location', title: '오시는 길', desc: '장소 · 약도 · 내비 버튼 · 교통 안내', section: 'location',
      fields: [
        { type: 'pair', fields: [{ path: 'location.eyebrow', label: '영문 소제목' }, { path: 'location.title', label: '제목' }] },
        { type: 'pair', fields: [{ path: 'location.name', label: '장소 이름' }, { path: 'location.hall', label: '층 · 홀' }] },
        { type: 'text', path: 'location.address', label: '주소', help: '주소 옆 복사 버튼으로 하객이 복사할 수 있어요' },
        { type: 'text', path: 'location.tel', label: '전화번호', placeholder: '비워두면 숨겨져요' },
        { type: 'coords', path: 'location.lat' },
        { type: 'text', path: 'location.naverWebUrl', label: '네이버 지도 공유 링크 (선택)', placeholder: 'https://naver.me/...', help: 'PC나 네이버지도 앱이 없는 휴대폰에서 이 링크가 열려요' },
        { type: 'toggle', path: 'location.showMap', label: '약도 보이기' },
        { type: 'image', path: 'location.mapImage', label: '약도 이미지', kind: 'map', defaultValue: 'images/map.svg', defaultLabel: '기본 약도로', showIf: () => get('location.showMap') !== false },
        { type: 'toggle', path: 'location.showNav', label: '내비 바로가기 버튼 보이기' },
        { type: 'transport', path: 'location.transport', label: '교통 안내' },
        { type: 'sizes', section: 'location' },
      ],
    },
    {
      id: 'gallery', title: '갤러리', desc: '사진 목록 · 칸 수 · 썸네일 모양', section: 'gallery',
      fields: [
        { type: 'pair', fields: [{ path: 'gallery.eyebrow', label: '영문 소제목' }, { path: 'gallery.title', label: '제목' }] },
        { type: 'photos', path: 'gallery.photos', label: '사진', help: '여러 장을 한 번에 고르거나 끌어다 놓을 수 있어요. 끌어서 순서를 바꿔요.' },
        { type: 'seg', path: 'gallery.columns', label: '한 줄에 몇 장', options: [[2, '2장'], [3, '3장'], [4, '4장']] },
        { type: 'seg', path: 'gallery.ratio', label: '썸네일 모양', options: [['square', '정사각형'], ['portrait', '세로형']] },
        { type: 'number', path: 'gallery.initialCount', label: '처음에 보여줄 사진 수', min: 1, max: 60, help: '나머지는 \'사진 더보기\' 버튼으로 펼쳐져요' },
        { type: 'sizes', section: 'gallery' },
      ],
    },
    {
      id: 'closing', title: '마무리 인사', desc: '감사 인사 · 링크 복사 버튼', section: 'closing',
      fields: [
        { type: 'textarea', path: 'closing.message', label: '인사말', rows: 3 },
        { type: 'text', path: 'closing.sign', label: '보내는 사람', placeholder: '김민준 · 이서연 드림' },
        { type: 'toggle', path: 'closing.showShare', label: '링크 복사 버튼 보이기' },
        { type: 'text', path: 'closing.shareLabel', label: '버튼 문구', showIf: () => get('closing.showShare') !== false },
        { type: 'text', path: 'closing.footer', label: '맨 아래 작은 글씨', placeholder: '비워두면 숨겨져요' },
        { type: 'sizes', section: 'closing' },
      ],
    },
    {
      id: 'share', title: '카톡 공유 미리보기', desc: '링크를 보냈을 때 보이는 제목 · 설명 · 사진',
      fields: [
        { type: 'text', path: 'share.title', label: '제목' },
        { type: 'textarea', path: 'share.description', label: '설명', rows: 2 },
        { type: 'image', path: 'share.image', label: '대표 사진', kind: 'share', help: '가로 사진이 잘 보여요. 초대장을 올린 뒤부터 카톡에 반영돼요.' },
      ],
    },
    {
      id: 'advanced', title: '고급 설정', desc: '카카오내비 연결',
      fields: [
        { type: 'text', path: 'kakaoJsKey', label: '카카오 JavaScript 키', placeholder: '비워두면 카카오맵으로 연결돼요', help: 'developers.kakao.com → 앱 만들기 → 앱 키의 "JavaScript 키"를 붙여넣고, 플랫폼 > Web에 초대장 주소를 등록하면 버튼이 카카오내비로 바뀌어요.' },
      ],
    },
  ];

  /* ================================================================
     입력 칸 그리기
     ================================================================ */
  const labelEl = (text) => el('div', 'field-label', text);
  const textInput = (path, placeholder) => {
    const inp = el('input');
    inp.type = 'text';
    inp.value = get(path) ?? '';
    inp.placeholder = placeholder || '';
    inp.addEventListener('input', () => set(path, inp.value));
    return inp;
  };
  const switchEl = (checked, onToggle) => {
    const sw = el('span', 'switch');
    const inp = el('input');
    inp.type = 'checkbox';
    inp.checked = checked;
    inp.addEventListener('change', () => onToggle(inp.checked));
    sw.append(inp, el('i'));
    return sw;
  };
  const iconBtn = (svg, title, onClick, extra = '') => {
    const b = el('button', 'icon-btn ' + extra);
    b.type = 'button';
    b.title = title;
    b.setAttribute('aria-label', title);
    b.innerHTML = svg;
    b.addEventListener('click', onClick);
    return b;
  };

  async function uploadFile(kind, file) {
    let r;
    try {
      r = await fetch(`/api/upload?kind=${encodeURIComponent(kind)}`, {
        method: 'POST',
        headers: { ...API_HEADERS, 'X-File-Name': encodeURIComponent(file.name), 'Content-Type': 'application/octet-stream' },
        body: file,
      });
    } catch (e) { throw new Error('편집기 서버에 연결할 수 없어요'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || '올리기에 실패했어요');
    return j;
  }

  // 사진 목록 (끌어서 순서 바꾸기 · 여러 장 올리기 · 삭제)
  function imageList(wrap, opt) {
    const box = el('div', 'thumbs');
    wrap.appendChild(box);
    let dragFrom = -1;
    let pending = 0;

    const draw = () => {
      box.textContent = '';
      opt.getList().forEach((item, i) => {
        const t = el('div', 'tile');
        t.draggable = true;
        const img = el('img');
        img.src = fileUrl(opt.srcOf(item));
        img.alt = '';
        img.loading = 'lazy';
        const x = el('button', 'tile-x', '×');
        x.type = 'button';
        x.title = '삭제';
        x.addEventListener('click', () => {
          const l = opt.getList().slice();
          l.splice(i, 1);
          opt.setList(l);
          draw();
        });
        t.addEventListener('dragstart', (e) => {
          dragFrom = i;
          t.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(i));
        });
        t.addEventListener('dragend', () => {
          dragFrom = -1;
          $$('.tile', box).forEach((n) => n.classList.remove('dragging', 'over'));
        });
        t.addEventListener('dragover', (e) => { if (dragFrom < 0) return; e.preventDefault(); t.classList.add('over'); });
        t.addEventListener('dragleave', () => t.classList.remove('over'));
        t.addEventListener('drop', (e) => {
          if (dragFrom < 0) return;
          e.preventDefault();
          e.stopPropagation();
          const l = opt.getList().slice();
          const [moved] = l.splice(dragFrom, 1);
          l.splice(i, 0, moved);
          opt.setList(l);
          draw();
        });
        t.append(img, el('span', 'tile-n', String(i + 1)), x);
        box.appendChild(t);
      });
      for (let k = 0; k < pending; k += 1) {
        const t = el('div', 'tile tile--loading');
        t.appendChild(el('span', 'spin'));
        box.appendChild(t);
      }
      const add = el('label', 'tile tile--add');
      add.append(el('span', null, '+'), el('small', null, '사진 추가'));
      const inp = el('input');
      inp.type = 'file';
      inp.accept = 'image/*,.heic,.heif';
      inp.multiple = true;
      inp.hidden = true;
      inp.addEventListener('change', () => { upload(Array.from(inp.files)); inp.value = ''; });
      add.appendChild(inp);
      box.appendChild(add);
    };

    async function upload(files) {
      files = files.filter((f) => /^image\//.test(f.type) || /\.(heic|heif)$/i.test(f.name));
      if (!files.length) return;
      pending += files.length;
      draw();
      for (const file of files) {
        try {
          const res = await uploadFile(opt.kind, file);
          opt.setList([...opt.getList(), opt.makeItem(res)]);
        } catch (e) {
          toast(`${file.name} — ${e.message}`, true);
        }
        pending -= 1;
        draw();
      }
    }

    box.addEventListener('dragover', (e) => {
      if (dragFrom >= 0 || !Array.from(e.dataTransfer.types).includes('Files')) return;
      e.preventDefault();
      box.classList.add('drop');
    });
    box.addEventListener('dragleave', (e) => { if (!box.contains(e.relatedTarget)) box.classList.remove('drop'); });
    box.addEventListener('drop', (e) => {
      box.classList.remove('drop');
      if (dragFrom >= 0 || !e.dataTransfer.files.length) return;
      e.preventDefault();
      upload(Array.from(e.dataTransfer.files));
    });
    draw();
  }

  const RENDER = {
    text(w, f) {
      w.append(labelEl(f.label), textInput(f.path, f.placeholder));
    },
    textarea(w, f) {
      const ta = el('textarea');
      ta.rows = f.rows || 3;
      ta.value = get(f.path) ?? '';
      ta.addEventListener('input', () => set(f.path, ta.value));
      w.append(labelEl(f.label), ta);
    },
    number(w, f) {
      const inp = el('input');
      inp.type = 'number';
      inp.min = f.min; inp.max = f.max;
      inp.value = get(f.path) ?? '';
      inp.addEventListener('input', () => { const n = parseInt(inp.value, 10); if (!Number.isNaN(n)) set(f.path, n); });
      w.append(labelEl(f.label), inp);
    },
    pair(w, f) {
      const row = el('div', 'row2');
      f.fields.forEach((sub) => {
        const cell = el('div', 'field');
        cell.dataset.path = sub.path;
        cell.append(labelEl(sub.label), textInput(sub.path, sub.placeholder));
        row.appendChild(cell);
      });
      w.appendChild(row);
    },
    select(w, f) {
      const s = el('select');
      f.options.forEach(([v, t]) => { const o = el('option', null, t); o.value = v; s.appendChild(o); });
      s.value = get(f.path);
      s.addEventListener('change', () => set(f.path, s.value));
      w.append(labelEl(f.label), s);
    },
    seg(w, f) {
      const box = el('div', 'seg');
      const draw = () => $$('button', box).forEach((b) => b.classList.toggle('on', b.dataset.v === String(get(f.path))));
      f.options.forEach(([v, t]) => {
        const b = el('button', null, t);
        b.type = 'button';
        b.dataset.v = String(v);
        b.addEventListener('click', () => { set(f.path, v); draw(); });
        box.appendChild(b);
      });
      draw();
      w.append(labelEl(f.label), box);
    },
    toggle(w, f) {
      const row = el('label', 'toggle');
      row.append(el('span', null, f.label), switchEl(get(f.path) !== false, (on) => set(f.path, on)));
      w.appendChild(row);
    },
    range(w, f) {
      const lab = labelEl(f.label);
      const out = el('output');
      const show = () => { out.textContent = `${get(f.path)}${f.unit || ''}`; };
      lab.appendChild(out);
      const r = el('input');
      r.type = 'range';
      r.min = f.min; r.max = f.max; r.step = f.step || 1;
      r.value = get(f.path);
      r.addEventListener('input', () => { set(f.path, Number(r.value)); show(); });
      show();
      w.append(lab, r);
    },
    sizes(w, f) {
      const roles = SIZE_ROLES[f.section];
      const head = labelEl('글자 크기');
      const reset = el('button', 'link-btn', '모두 100%로');
      reset.type = 'button';
      head.appendChild(reset);
      const box = el('div', 'sizes');
      const draws = roles.map(([key, name]) => {
        const path = `${f.section}.sizes.${key}`;
        const row = el('div', 'size-row');
        const r = el('input');
        r.type = 'range';
        r.min = 50; r.max = 150; r.step = 5;
        r.setAttribute('aria-label', `${name} 글자 크기`);
        // 슬라이더를 잡으면 미리보기를 그 섹션으로 옮겨서 바뀌는 모습이 보이게
        r.addEventListener('pointerdown', () => scrollPreview(f.section));
        r.addEventListener('focus', () => scrollPreview(f.section));
        const out = el('output');
        const draw = () => {
          const v = Number(get(path)) || 100;
          r.value = v;
          out.textContent = `${v}%`;
          row.classList.toggle('changed', v !== 100);
        };
        r.addEventListener('input', () => { set(path, Number(r.value)); draw(); });
        // 숫자를 두 번 누르면 100%로
        out.title = '두 번 누르면 100%로';
        out.addEventListener('dblclick', () => { set(path, 100); draw(); });
        row.append(el('span', null, name), r, out);
        box.appendChild(row);
        draw();
        return draw;
      });
      reset.addEventListener('click', () => { set(`${f.section}.sizes`, sizeDefaults(f.section)); draws.forEach((d) => d()); });
      w.append(head, box);
    },
    design(w) {
      w.appendChild(labelEl('디자인 스타일'));
      const box = el('div', 'designs');
      DESIGNS.forEach((d) => {
        const b = el('button', 'design-card' + (designOf() === d.id ? ' on' : ''));
        b.type = 'button';
        b.insertAdjacentHTML('beforeend', d.svg);
        const t = el('span');
        t.append(el('strong', null, d.name), el('small', null, d.desc));
        b.appendChild(t);
        b.addEventListener('click', () => {
          if (designOf() === d.id) return;
          const theme = THEMES[d.id][0];
          Object.assign(cfg.style, { design: d.id, accent: theme.accent, background: theme.background, text: theme.text }, d.fonts);
          cfg.intro.layout = d.layout;
          onChange();
          buildPanel($$('.group.open', panel).map((g) => g.dataset.group));
          scrollPreview('intro');
          toast(`'${d.name}' 디자인으로 바꿨어요`);
        });
        box.appendChild(b);
      });
      w.appendChild(box);
    },
    theme(w) {
      w.appendChild(labelEl('색상 테마'));
      const presets = el('div', 'presets');
      const rows = el('div', 'colors');
      const themes = THEMES[designOf()];
      const markPreset = () => $$('.preset', presets).forEach((b, i) => {
        const t = themes[i];
        b.classList.toggle('on', [t.accent, t.background, t.text].join() === [get('style.accent'), get('style.background'), get('style.text')].join().toUpperCase());
      });
      themes.forEach((t) => {
        const b = el('button', 'preset');
        b.type = 'button';
        b.style.setProperty('--a', t.accent);
        b.style.setProperty('--b', t.background);
        b.append(el('i'), el('span', null, t.name));
        b.addEventListener('click', () => {
          set('style.accent', t.accent);
          set('style.background', t.background);
          set('style.text', t.text);
          drawColors();
          markPreset();
        });
        presets.appendChild(b);
      });
      const drawColors = () => {
        rows.textContent = '';
        [['style.accent', '포인트 색'], ['style.background', '배경 색'], ['style.text', '글자 색']].forEach(([path, name]) => {
          const row = el('div', 'color-row');
          const pick = el('input');
          pick.type = 'color';
          pick.value = get(path);
          const hex = el('input');
          hex.type = 'text';
          hex.value = String(get(path)).toUpperCase();
          hex.spellcheck = false;
          pick.addEventListener('input', () => { hex.value = pick.value.toUpperCase(); set(path, hex.value); markPreset(); });
          hex.addEventListener('input', () => {
            const v = hex.value.trim();
            const ok = /^#[0-9a-f]{6}$/i.test(v);
            hex.classList.toggle('invalid', !ok);
            if (ok) { pick.value = v; set(path, v.toUpperCase()); markPreset(); }
          });
          row.append(el('span', null, name), pick, hex);
          rows.appendChild(row);
        });
      };
      drawColors();
      markPreset();
      w.append(presets, rows);
    },
    sections(w) {
      const list = el('div');
      w.appendChild(list);
      const draw = () => {
        list.textContent = '';
        const fixed = el('div', 'sec-row fixed');
        const ft = el('strong', null, '인트로');
        ft.appendChild(el('small', null, '맨 위 고정'));
        fixed.appendChild(ft);
        list.appendChild(fixed);
        const arr = get('sections') || [];
        arr.forEach((s, i) => {
          const row = el('div', 'sec-row' + (s.show === false ? ' off' : ''));
          const move = (d) => { const a = clone(get('sections')); const [m] = a.splice(i, 1); a.splice(i + d, 0, m); set('sections', a); draw(); scrollPreview(m.id); };
          const up = iconBtn(ICON.up, '위로', () => move(-1));
          const down = iconBtn(ICON.down, '아래로', () => move(1));
          up.disabled = i === 0;
          down.disabled = i === arr.length - 1;
          row.append(
            el('strong', null, SECTION_NAMES[s.id] || s.id), up, down,
            switchEl(s.show !== false, (on) => { const a = clone(get('sections')); a[i].show = on; set('sections', a); row.classList.toggle('off', !on); }),
          );
          list.appendChild(row);
        });
      };
      draw();
    },
    media(w) {
      // 따로 고른 배경 사진 (갤러리 사진으로 채우기를 끈 경우에만 보여요)
      const own = el('div', 'field');
      own.showIf = () => get('intro.useGallery') === false;
      own.appendChild(labelEl('배경 사진'));
      imageList(own, {
        kind: 'intro',
        getList: () => get('intro.images') || [],
        setList: (l) => set('intro.images', l),
        srcOf: (s) => s,
        makeItem: (res) => res.src,
      });
      own.appendChild(el('p', 'help', '세로 사진을 추천해요. 여러 장이면 천천히 확대되며 번갈아 보여요.'));
      w.appendChild(own);

      const vbox = el('div', 'video-box');
      w.appendChild(vbox);
      const drawVideo = () => {
        vbox.textContent = '';
        const v = get('intro.video');
        if (v) {
          vbox.appendChild(el('p', null, '배경 영상이 있어서 사진 대신 영상이 반복 재생돼요. (소리 없음)'));
          const vid = el('video');
          vid.src = fileUrl(v);
          vid.muted = true; vid.loop = true; vid.autoplay = true; vid.playsInline = true;
          vbox.appendChild(vid);
          const del = el('button', 'mini danger', '영상 빼기');
          del.type = 'button';
          del.addEventListener('click', () => { set('intro.video', ''); set('intro.poster', ''); drawVideo(); });
          vbox.appendChild(del);
        } else {
          vbox.appendChild(el('p', null, '영상을 넣으면 사진 대신 영상이 반복 재생돼요. 소리는 나오지 않아요.'));
          const up = el('label', 'mini wide', '+ 배경 영상 올리기');
          const inp = el('input');
          inp.type = 'file';
          inp.accept = 'video/*';
          inp.addEventListener('change', async () => {
            const file = inp.files[0];
            inp.value = '';
            if (!file) return;
            up.firstChild.textContent = '영상 변환 중… (1분 정도 걸릴 수 있어요)';
            up.style.pointerEvents = 'none';
            try {
              const res = await uploadFile('intro', file);
              set('intro.video', res.src);
              set('intro.poster', res.poster || '');
            } catch (e) { toast(e.message, true); }
            drawVideo();
          });
          up.appendChild(inp);
          vbox.appendChild(up);
        }
      };
      drawVideo();
    },
    photos(w, f) {
      w.appendChild(labelEl(f.label));
      imageList(w, {
        kind: 'gallery',
        getList: () => get('gallery.photos') || [],
        setList: (l) => set('gallery.photos', l),
        srcOf: (p) => (typeof p === 'string' ? p : p.thumb || p.src),
        makeItem: (res) => (res.thumb ? { src: res.src, thumb: res.thumb } : { src: res.src }),
      });
    },
    image(w, f) {
      w.appendChild(labelEl(f.label));
      const box = el('div', 'single');
      w.appendChild(box);
      const draw = () => {
        box.textContent = '';
        const v = get(f.path);
        if (v) { const img = el('img'); img.src = fileUrl(v); img.alt = ''; box.appendChild(img); } else box.appendChild(el('div', 'single-empty', '없음'));
        const actions = el('div', 'single-actions');
        const up = el('label', 'mini', v ? '이미지 바꾸기' : '이미지 올리기');
        const inp = el('input');
        inp.type = 'file';
        inp.accept = 'image/*,.heic,.heif';
        inp.addEventListener('change', async () => {
          const file = inp.files[0];
          inp.value = '';
          if (!file) return;
          up.firstChild.textContent = '올리는 중…';
          try { const res = await uploadFile(f.kind, file); set(f.path, res.src); } catch (e) { toast(e.message, true); }
          draw();
        });
        up.appendChild(inp);
        actions.appendChild(up);
        if (f.defaultValue && v !== f.defaultValue) {
          const b = el('button', 'mini', f.defaultLabel || '기본으로');
          b.type = 'button';
          b.addEventListener('click', () => { set(f.path, f.defaultValue); draw(); });
          actions.appendChild(b);
        } else if (!f.defaultValue && v) {
          const b = el('button', 'mini danger', '빼기');
          b.type = 'button';
          b.addEventListener('click', () => { set(f.path, ''); draw(); });
          actions.appendChild(b);
        }
        box.appendChild(actions);
      };
      draw();
    },
    coords(w) {
      w.dataset.paths = 'location.lat location.lng';
      const inp = el('input');
      inp.type = 'text';
      inp.value = `${get('location.lat')}, ${get('location.lng')}`;
      inp.spellcheck = false;
      const link = el('a', null, '지도에서 위치 확인 ↗');
      link.target = '_blank';
      link.rel = 'noopener';
      const updLink = () => {
        link.href = `https://map.kakao.com/link/map/${encodeURIComponent(get('location.name') || '위치')},${get('location.lat')},${get('location.lng')}`;
      };
      inp.addEventListener('input', () => {
        const m = inp.value.match(/(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)/);
        inp.classList.toggle('invalid', !m);
        if (!m) return;
        let a = Number(m[1]);
        let b = Number(m[2]);
        if (Math.abs(a) > 90) [a, b] = [b, a];
        set('location.lat', a);
        set('location.lng', b);
        updLink();
      });
      updLink();
      const help = el('p', 'help', '구글 지도에서 장소를 오른쪽 클릭하면 나오는 숫자(예: 37.5666, 126.9784)를 그대로 붙여넣으세요. 내비 버튼이 이 위치로 안내해요. ');
      help.appendChild(link);
      w.append(labelEl('위치 좌표 (위도, 경도)'), inp, help);
    },
    transport(w, f) {
      w.appendChild(labelEl(f.label));
      const list = el('div', 'cards');
      w.appendChild(list);
      const items = () => clone(get('location.transport') || []);
      const draw = () => {
        list.textContent = '';
        const arr = items();
        arr.forEach((t, i) => {
          const card = el('div', 'card');
          const row = el('div', 'row2');
          const sel = el('select');
          TRANSPORT_TYPES.forEach(([v, n]) => { const o = el('option', null, n); o.value = v; sel.appendChild(o); });
          sel.value = t.type || 'car';
          sel.addEventListener('change', () => { const a = items(); a[i].type = sel.value; set('location.transport', a); });
          const title = el('input');
          title.type = 'text';
          title.value = t.title || '';
          title.placeholder = '제목';
          title.addEventListener('input', () => { const a = items(); a[i].title = title.value; set('location.transport', a); });
          row.append(sel, title);
          const ta = el('textarea');
          ta.rows = 2;
          ta.placeholder = '안내 문구 (줄바꿈 가능)';
          ta.value = Array.isArray(t.lines) ? t.lines.join('\n') : (t.lines || '');
          ta.addEventListener('input', () => { const a = items(); a[i].lines = ta.value; set('location.transport', a); });
          const ctrl = el('div', 'card-ctrl');
          const move = (d) => { const a = items(); const [m] = a.splice(i, 1); a.splice(i + d, 0, m); set('location.transport', a); draw(); };
          const up = iconBtn(ICON.up, '위로', () => move(-1));
          const down = iconBtn(ICON.down, '아래로', () => move(1));
          up.disabled = i === 0;
          down.disabled = i === arr.length - 1;
          const del = iconBtn(ICON.trash, '삭제', () => { const a = items(); a.splice(i, 1); set('location.transport', a); draw(); }, 'danger');
          ctrl.append(up, down, del);
          card.append(row, ta, ctrl);
          list.appendChild(card);
        });
        const add = el('button', 'mini wide', '+ 교통 안내 추가');
        add.type = 'button';
        add.addEventListener('click', () => { const a = items(); a.push({ type: 'car', title: '자가용', lines: '' }); set('location.transport', a); draw(); });
        list.appendChild(add);
      };
      draw();
    },
  };

  function renderField(f) {
    const w = el('div', 'field field--' + f.type);
    if (f.path) w.dataset.path = f.path;
    if (f.showIf) w.showIf = f.showIf;
    RENDER[f.type](w, f);
    if (f.help) w.appendChild(el('p', 'help', f.help));
    return w;
  }

  function buildPanel(openIds = ['design']) {
    panel.textContent = '';
    GROUPS.forEach((g) => {
      const sec = el('section', 'group' + (openIds.includes(g.id) ? ' open' : ''));
      sec.dataset.group = g.id;
      const head = el('button', 'group-head');
      head.type = 'button';
      const t = el('span');
      t.append(el('strong', null, g.title), el('small', null, g.desc || ''));
      head.append(t);
      head.insertAdjacentHTML('beforeend', ICON.chevron);
      head.addEventListener('click', () => toggleGroup(sec));
      const body = el('div', 'group-body');
      g.fields.forEach((f) => body.appendChild(renderField(f)));
      sec.append(head, body);
      panel.appendChild(sec);
    });
    refreshVisibility();
  }

  function toggleGroup(sec, force) {
    const open = force == null ? !sec.classList.contains('open') : force;
    sec.classList.toggle('open', open);
    if (open) {
      const g = GROUPS.find((x) => x.id === sec.dataset.group);
      if (g && g.section) scrollPreview(g.section);
    }
  }

  function refreshVisibility() {
    $$('.field', panel).forEach((w) => { if (w.showIf) w.hidden = !w.showIf(); });
  }

  // 미리보기에서 누른 곳 → 해당 입력 칸으로
  function focusPath(path) {
    // 배경 사진을 누르면: 갤러리 사진을 쓰는 중이면 그 스위치로
    if (path === 'intro.images' && get('intro.useGallery') !== false) path = 'intro.useGallery';
    const find = (p) => $$('[data-path],[data-paths]', panel).find((n) => n.dataset.path === p || (n.dataset.paths || '').split(' ').includes(p));
    let target = find(path);
    if (!target) {
      const head = path.split('.')[0];
      target = $$('[data-path]', panel).find((n) => n.dataset.path.split('.')[0] === head && !n.hidden);
    }
    if (!target) return;
    const sec = target.closest('.group');
    if (!sec.classList.contains('open')) sec.classList.add('open');
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target.classList.remove('flash');
    void target.offsetWidth;
    target.classList.add('flash');
    setTimeout(() => target.classList.remove('flash'), 60);
    const input = target.querySelector('input:not([type="file"]):not([type="checkbox"]), textarea, select');
    if (input) setTimeout(() => input.focus({ preventScroll: true }), 300);
  }

  /* ================================================================
     저장 · 되돌리기 · 올리기
     ================================================================ */
  const statusEl = $('#status');
  const saveBtn = $('#saveBtn');
  function updateStatus(error) {
    const dirty = isDirty();
    statusEl.classList.toggle('dirty', dirty && !error);
    statusEl.classList.toggle('error', !!error);
    statusEl.lastChild.textContent = error || (dirty ? '저장하지 않은 변경이 있어요' : '모든 변경이 저장됐어요');
    saveBtn.disabled = !dirty;
  }

  async function postJSON(url, data) {
    let r;
    try {
      r = await fetch(url, { method: 'POST', headers: { ...API_HEADERS, 'Content-Type': 'application/json' }, body: data == null ? '' : JSON.stringify(data) });
    } catch (e) {
      updateStatus('편집기 서버가 꺼져 있어요');
      throw new Error('편집기 서버에 연결할 수 없어요. "편집기 열기"를 다시 실행해 주세요.');
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok && !j.error) j.error = `서버 오류 (${r.status})`;
    return j;
  }

  async function save() {
    if (!cfg) return false;
    const snapshot = JSON.stringify(cfg);
    saveBtn.classList.add('busy');
    try {
      const j = await postJSON('/api/config', cfg);
      if (!j.ok) throw new Error(j.error || '저장하지 못했어요');
      savedJSON = snapshot;
      updateStatus();
      toast('저장했어요');
      return true;
    } catch (e) {
      toast(e.message, true);
      return false;
    } finally {
      saveBtn.classList.remove('busy');
    }
  }

  async function load() {
    const r = await fetch('/api/config', { cache: 'no-store' });
    cfg = fillDefaults(await r.json(), DEFAULTS);
    savedJSON = JSON.stringify(cfg);
  }

  async function revert() {
    if (!isDirty()) { toast('되돌릴 변경이 없어요'); return; }
    if (!confirm('저장하지 않은 변경을 모두 버리고 마지막으로 저장한 상태로 되돌릴까요?')) return;
    const open = $$('.group.open', panel).map((g) => g.dataset.group);
    await load();
    buildPanel(open);
    updateStatus();
    sendPreview();
    toast('마지막 저장 상태로 되돌렸어요');
  }

  const publishBtn = $('#publishBtn');
  async function publish() {
    if (isDirty() && !(await save())) return;
    publishBtn.classList.add('busy');
    publishBtn.textContent = '올리는 중…';
    try {
      const j = await postJSON('/api/publish');
      if (j.ok) {
        modal('올렸어요!', '1~2분 뒤에 초대장 주소에 반영돼요.\n카톡 미리보기는 카카오 쪽 저장본 때문에 늦게 바뀔 수 있어요.', j.siteUrl);
        refreshSiteLink();
      } else if (j.reason === 'no-remote') {
        modal('아직 올릴 곳이 없어요', '초대장을 처음 올리는 건 Claude에게 "초대장 올려줘"라고 부탁해 주세요.\n저장소가 만들어진 다음부터는 이 버튼으로 바로 올릴 수 있어요.\n\n지금까지 저장한 내용은 내 컴퓨터에 기록해 두었어요.');
      } else {
        modal('올리지 못했어요', j.error || '알 수 없는 오류가 났어요.');
      }
    } catch (e) {
      modal('올리지 못했어요', e.message);
    } finally {
      publishBtn.classList.remove('busy');
      publishBtn.textContent = '올리기';
    }
  }

  async function refreshSiteLink() {
    try {
      const s = await (await fetch('/api/status', { cache: 'no-store' })).json();
      const a = $('#siteLink');
      if (s.siteUrl) { a.href = s.siteUrl; a.hidden = false; } else a.hidden = true;
    } catch (e) { /* 무시 */ }
  }

  /* ================================================================
     토스트 · 모달
     ================================================================ */
  const toastEl = $('#toast');
  let toastTimer = 0;
  function toast(msg, isError) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('error', !!isError);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), isError ? 4500 : 1800);
  }
  function modal(title, text, link) {
    $('#modalTitle').textContent = title;
    $('#modalText').textContent = text;
    const a = $('#modalLink');
    if (link) { a.href = link; a.textContent = link; a.hidden = false; } else a.hidden = true;
    $('#modal').hidden = false;
    $('#modalClose').focus();
  }
  $('#modalClose').addEventListener('click', () => { $('#modal').hidden = true; });

  /* ================================================================
     미리보기 크기 맞추기
     ================================================================ */
  const phone = $('#phone');
  const phoneWrap = $('#phoneWrap');
  function fitPhone() {
    const stage = $('#stage');
    const W = 414;
    const H = 868;
    const s = Math.min(1, (stage.clientHeight - 70) / H, (stage.clientWidth - 48) / W);
    phone.style.transform = `scale(${s})`;
    phoneWrap.style.width = `${W * s}px`;
    phoneWrap.style.height = `${H * s}px`;
  }
  window.addEventListener('resize', fitPhone);

  /* ================================================================
     시작
     ================================================================ */
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || e.source !== frame.contentWindow) return;
    const d = e.data || {};
    if (d.type === 'invite:ready') { previewReady = true; sendPreview(); }
    if (d.type === 'invite:focus' && d.path) focusPath(d.path);
  });
  saveBtn.addEventListener('click', save);
  $('#revertBtn').addEventListener('click', revert);
  publishBtn.addEventListener('click', publish);
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (isDirty()) save(); }
    if (e.key === 'Escape' && !$('#modal').hidden) $('#modal').hidden = true;
  });
  window.addEventListener('beforeunload', (e) => { if (isDirty()) { e.preventDefault(); e.returnValue = ''; } });

  fitPhone();
  load()
    .then(() => { buildPanel(); updateStatus(); sendPreview(); refreshSiteLink(); })
    .catch(() => updateStatus('설정을 불러오지 못했어요'));
})();
