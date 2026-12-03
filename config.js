/* ==========================================================
   초대장 내용 설정 파일
   ----------------------------------------------------------
   - 따옴표("...") 안의 글자만 바꾸면 초대장에 그대로 반영돼요.
   - 따옴표, 쉼표(,), 괄호는 지우지 않도록 주의해 주세요.
   - 카톡 미리보기 문구는 index.html 맨 위에서 따로 수정해요.
   ========================================================== */
window.INVITE = {

  // 아이
  baby: {
    name: "하루",           // 초대장에 크게 들어가는 이름
    englishName: "Haru",    // 인트로 영문 문구 → Haru's First Birthday
  },

  // 부모님 (relation 은 "아들" 또는 "딸")
  parents: { dad: "김민준", mom: "이서연", relation: "딸" },

  // 일시
  event: {
    dateText: "2027년 1월 16일 토요일",
    timeText: "낮 12시",
  },

  // 초대 메시지 — 따옴표 하나가 문단 하나, 줄바꿈은 \n
  greeting: {
    title: "소중한 분들을 초대합니다",
    message: [
      "작고 여린 손으로 세상을 만난 지\n어느덧 일 년이 되었습니다.",
      "그동안 따뜻한 사랑으로 지켜봐 주신\n고마운 분들을 모시고\n하루의 첫 생일을 함께 축하하려 합니다.",
      "귀한 걸음 하시어\n자리를 빛내 주시면 감사하겠습니다.",
    ],
  },

  // 장소
  venue: {
    name: "OO호텔",
    hall: "2층 가든홀",
    address: "서울특별시 OO구 OO로 123",
    tel: "02-000-0000",     // 없으면 "" 로 비워두세요

    // 내비 연결용 좌표 (위도 lat / 경도 lng)
    lat: 37.5666,
    lng: 126.9784,

    // 네이버지도 앱이 없거나 PC일 때 열 주소 (네이버 지도의 '공유' 링크). 비우면 장소명으로 검색
    naverWebUrl: "",
  },

  // 교통 안내 — type 은 subway / bus / car / parking 중 하나
  transport: [
    { type: "subway",  title: "지하철", lines: ["O호선 OO역 3번 출구에서 도보 3분"] },
    { type: "bus",     title: "버스",   lines: ["OO정류장 하차", "간선 000 · 지선 0000"] },
    { type: "parking", title: "주차",   lines: ["호텔 지하 주차장 2시간 무료", "안내데스크에서 차량 등록해 주세요"] },
  ],

  // 인트로 배경 — 영상이 있으면 video 에 경로를 넣으세요 (영상이 사진보다 우선)
  intro: {
    video: "",              // 예: "videos/intro.mp4"
    images: [
      "images/intro/intro-1.svg",
      "images/intro/intro-2.svg",
      "images/intro/intro-3.svg",
    ],
  },

  // 약도 이미지
  mapImage: "images/map.svg",

  // 갤러리
  galleryTitle: "하루의 열두 달",
  galleryInitialCount: 9,   // 처음에 보여줄 사진 수 (나머지는 '사진 더보기'로 펼침)
  gallery: [
    "images/gallery/01.svg",
    "images/gallery/02.svg",
    "images/gallery/03.svg",
    "images/gallery/04.svg",
    "images/gallery/05.svg",
    "images/gallery/06.svg",
    "images/gallery/07.svg",
    "images/gallery/08.svg",
    "images/gallery/09.svg",
    "images/gallery/10.svg",
    "images/gallery/11.svg",
    "images/gallery/12.svg",
  ],

  // 마지막 인사
  closing: {
    message: "따뜻한 마음으로 축복해 주시는\n모든 분께 감사드립니다.",
  },

  // 카카오내비 연결용 JavaScript 키 (developers.kakao.com 에서 무료 발급)
  // 비워두면 버튼이 '카카오맵' 길찾기로 연결돼요.
  kakaoJsKey: "",
};
