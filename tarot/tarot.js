/* 오늘도득템 — 🔮 오늘의 금전운·득템 타로 (/tarot/)
   16장 카드 데이터 + 카드 뽑기/기억(localStorage) + 실제 특가·초대권 매칭.
   카드 데이터는 아래 CARDS_START ~ CARDS_END 표시 사이가 JSON 그대로라서
   index.html 의 '카드 도감'도 같은 내용으로 만들 수 있습니다. */
(function () {
  "use strict";

  /*CARDS_START*/
  var CARDS = [
    {
      "id": "sun",
      "name": "태양",
      "num": "XIX",
      "emoji": "☀️",
      "c1": "#F0B23C",
      "c2": "#C9701F",
      "key": ["기회", "확실한 이득", "기분 좋은 소비"],
      "money": [
        "오늘은 숨어 있던 이득이 눈에 잘 띄는 날이에요. 미뤄 둔 포인트·쿠폰·캐시백을 한 번에 확인해 보세요.",
        "장바구니에만 담아 둔 물건이 있다면 가격이 다시 내려갔는지 보기 좋은 타이밍이에요.",
        "기분이 좋아질수록 결제도 가벼워지니, 목록에 없던 물건은 하루만 더 두고 보세요.",
        "이미 내 몫인 환급금·적립금을 찾아 챙기면 오늘 기분이 두 배가 돼요."
      ],
      "save": "오늘 쓴 돈을 한 줄로 적어 두고, 그중 1,000원을 저축 통장으로 옮겨 보세요. 남는 돈이 눈에 보이기 시작해요.",
      "lucky": { "n": 19, "color": "골드", "hex": "#E2B857" },
      "tags": ["식품", "크리스마스", "커피", "선물세트", "음료"],
      "mood": "먹거리·기분 좋은 소비",
      "one": "오늘 바로 챙길 이득을 찾는 날"
    },
    {
      "id": "pent-ace",
      "name": "금화 에이스",
      "num": "A",
      "emoji": "🪙",
      "c1": "#4B8A6B",
      "c2": "#20433A",
      "key": ["새 수입", "시작", "씨앗"],
      "money": [
        "새 수입의 씨앗이 보이는 날이에요. 작은 부업·앱테크·리뷰 하나가 시작점이 될 수 있어요.",
        "큰돈보다 매달 들어오는 작은 돈을 먼저 만드는 게 오늘의 핵심이에요.",
        "생활용품처럼 자주 사는 것 하나를 정해 최저가를 비교해 보세요. 그게 절약의 첫 단추예요.",
        "돈을 쓰기 전에 '이걸 사면 나에게 남는 게 뭘까'를 한 번만 물어보세요."
      ],
      "save": "오늘 처음 모은 돈은 따로 통을 만들어 넣어 보세요. 금액보다 '새 통장'이 오래가요.",
      "lucky": { "n": 1, "color": "세이지 그린", "hex": "#7C9A6D" },
      "tags": ["살림템", "주방용품", "생필품", "생활용품"],
      "mood": "살림·생활용품",
      "one": "작은 수입의 씨앗을 심는 날"
    },
    {
      "id": "pent-10",
      "name": "금화 10",
      "num": "X",
      "emoji": "🏡",
      "c1": "#9A6440",
      "c2": "#4A2F20",
      "key": ["안정", "큰 지출", "집안 살림"],
      "money": [
        "집·가족과 관련된 지출을 판단하기 좋은 날이에요. 큰 지출은 하루만 미루고 다시 보세요.",
        "겨울 살림용품처럼 매년 쓰는 물건은 싼 것보다 오래 쓰는 것이 남는 장사예요.",
        "가족과 함께 쓰는 돈이라면 누가 얼마를 내는지 먼저 정해 두면 다툴 일이 줄어요.",
        "지금 쓰는 고정지출을 훑어보면 줄일 수 있는 항목이 반드시 하나는 보여요."
      ],
      "save": "이번 달 고정지출 3개만 적어 보세요. 하나는 분명 줄일 수 있어요.",
      "lucky": { "n": 10, "color": "브라운", "hex": "#A87C4F" },
      "tags": ["생활가전", "계절가전", "침구", "겨울살림"],
      "mood": "집안 살림·겨울 준비",
      "one": "큰 지출은 하루 미루고 비교하는 날"
    },
    {
      "id": "pent-3",
      "name": "금화 3",
      "num": "III",
      "emoji": "🔨",
      "c1": "#C08A3E",
      "c2": "#6B4413",
      "key": ["협업", "리뷰", "손품"],
      "money": [
        "혼자 아끼는 것보다 같이 아끼는 게 큰 날이에요. 가족·친구와 공동구매를 꺼내 보세요.",
        "초대권은 응모할 때 회차와 매수를 먼저 읽어야 당첨 뒤 헛걸음이 없어요. 관람 날짜·시간까지 확인하세요.",
        "기술이나 손재주를 파는 일이 돈이 되는 날이에요. 작은 외주·클래스부터 시작해 보세요.",
        "남의 후기를 볼 때는 별점보다 내 용도와 같은지를 먼저 보세요."
      ],
      "save": "초대권 응모는 마감일과 발표일을 달력에 옮겨 두면 놓치지 않아요.",
      "lucky": { "n": 3, "color": "오커", "hex": "#C08A3E" },
      "tags": ["연극·뮤지컬", "체험·클래스", "가전·디지털", "도서", "생활용품"],
      "mood": "공연·초대권",
      "one": "함께 아끼고 손품을 파는 날"
    },
    {
      "id": "emperor",
      "name": "황제",
      "num": "IV",
      "emoji": "🏛️",
      "c1": "#44557A",
      "c2": "#1C2740",
      "key": ["예산", "규칙", "통제"],
      "money": [
        "오늘은 기분보다 숫자가 이기는 날이에요. 쓸 수 있는 금액의 상한을 먼저 정하세요.",
        "정기결제·구독을 확인하기 좋아요. 안 쓰는 서비스 하나만 끊어도 1년에 몇만 원이 남아요.",
        "충동구매를 막는 규칙을 하나 정해 두세요. 예를 들어 3만 원 이상은 하루 뒤에 결제하기.",
        "가계부가 없다면 오늘부터 딱 세 항목(밥·교통·쇼핑)만 적어도 충분해요."
      ],
      "save": "오늘 카드 명세서에서 반복 결제 1개를 찾아 끊어 보세요. 가장 확실한 절약이에요.",
      "lucky": { "n": 4, "color": "네이비", "hex": "#2F3E5C" },
      "tags": ["생필품", "가전·디지털", "생활가전"],
      "mood": "구독·고정지출 점검",
      "one": "예산 상한과 규칙으로 지키는 날"
    },
    {
      "id": "empress",
      "name": "여황제",
      "num": "III",
      "emoji": "🌷",
      "c1": "#C2708A",
      "c2": "#6E3450",
      "key": ["풍요", "돌봄", "집밥"],
      "money": [
        "먹고 돌보는 데 쓰는 돈은 아까워도, 제대로 사면 오래 가는 날이에요.",
        "대용량·묶음 상품은 1회 사용량으로 나눠 단가를 비교해 보세요. 싸 보여도 비싼 경우가 많아요.",
        "집밥 재료를 미리 정해 두면 배달비와 식비가 함께 줄어요.",
        "나를 돌보는 작은 지출(보습·찜질)은 다음 지출을 줄여 주는 씨앗이에요."
      ],
      "save": "이번 주 장보기 목록은 냉장고 안을 보고 쓰세요. 중복 구매가 사라져요.",
      "lucky": { "n": 3, "color": "로즈", "hex": "#C97B8B" },
      "tags": ["뷰티", "건강·위생", "식품", "주방용품"],
      "mood": "보습·집밥·돌봄",
      "one": "돌봄과 집밥으로 새는 돈을 막는 날"
    },
    {
      "id": "star",
      "name": "별",
      "num": "XVII",
      "emoji": "⭐",
      "c1": "#4E7BC4",
      "c2": "#223A66",
      "key": ["회복", "희망", "소액 적립"],
      "money": [
        "한 번에 크게 버는 날이 아니라, 조금씩 쌓이는 걸 확인하는 날이에요.",
        "출석·걷기·퀴즈 같은 앱테크를 3개만 골라 매일 해 보세요. 쌓이면 꽤 커져요.",
        "작은 목표(이번 달 3만 원)를 정하면 지출을 줄이는 동기가 생겨요.",
        "힘든 달이었다면 오늘은 줄인 것을 세어 보세요. 그것도 성과예요."
      ],
      "save": "매일 1분이면 되는 앱테크부터 시작해 보세요. 습관이 돈이 돼요.",
      "lucky": { "n": 17, "color": "스카이", "hex": "#6E9BD6" },
      "tags": ["클래식·공연", "도서", "체험·클래스", "건강·위생", "생활용품"],
      "mood": "소액 적립·자기계발",
      "one": "조금씩 쌓아 회복하는 날"
    },
    {
      "id": "moon",
      "name": "달",
      "num": "XVIII",
      "emoji": "🌙",
      "c1": "#55588F",
      "c2": "#20213F",
      "key": ["헷갈림", "충동", "야간 결제"],
      "money": [
        "오늘은 확신이 흐려지기 쉬워요. 특히 밤늦게 하는 결제는 아침에 후회하기 쉬워요.",
        "SNS에서 본 정보 하나로 큰 지출을 결정하지 마세요. 가격과 조건을 직접 확인하세요.",
        "무료로 시작한 구독이 자동결제로 넘어가는 경우가 많아요. 해지일을 적어 두세요.",
        "애매하다 싶으면 오늘은 사지 않는 게 가장 좋은 선택이에요."
      ],
      "save": "자기 전 장바구니는 닫아 두세요. 아침에 다시 보면 절반은 필요 없어져 있어요.",
      "lucky": { "n": 18, "color": "인디고", "hex": "#4B4E8C" },
      "tags": ["간편식", "음료", "커피"],
      "mood": "야식·늦은 소비",
      "one": "밤 결제를 참는 게 이기는 날"
    },
    {
      "id": "fool",
      "name": "바보",
      "num": "0",
      "emoji": "🃏",
      "c1": "#C6A63F",
      "c2": "#7E6416",
      "key": ["가벼운 시작", "소액 도전", "새 취미"],
      "money": [
        "큰 결심보다 작은 시도가 잘 통하는 날이에요. 1,000원짜리 실험부터 해 보세요.",
        "무료 체험·첫 구매 할인은 조건만 확인하면 정말 이득이에요. 대신 해지 조건을 꼭 보세요.",
        "새로 배우는 데 쓰는 돈은 아깝지 않아요. 다만 한 번에 큰 강의를 사지는 마세요.",
        "가볍게 시작했는데 재미가 없으면 바로 접어도 괜찮아요. 그게 손해를 줄이는 방법이에요."
      ],
      "save": "무료 체험을 시작했다면 해지 예정일을 오늘 캘린더에 먼저 넣어 두세요.",
      "lucky": { "n": 0, "color": "라이트 옐로", "hex": "#E8D06A" },
      "tags": ["영화", "체험·클래스", "가전·디지털", "도서"],
      "mood": "새 취미·무료 체험",
      "one": "작게 시도하고 빨리 접는 날"
    },
    {
      "id": "magician",
      "name": "마법사",
      "num": "I",
      "emoji": "✨",
      "c1": "#7B5EA7",
      "c2": "#392659",
      "key": ["재능", "정보", "도구"],
      "money": [
        "내가 가진 재능이나 경험이 돈이 되는 날이에요. 가르치기·정리하기·만들기가 모두 재료가 돼요.",
        "일을 도와줄 도구 하나를 사는 건 투자예요. 다만 지금 바로 쓰는 것만 사세요.",
        "가격 비교는 도구보다 정보가 중요해요. 같은 물건의 최저가를 세 곳만 봐도 달라요.",
        "이미 가진 앱·구독으로 대신할 수 있는 일이 있는지 먼저 확인해 보세요."
      ],
      "save": "유료 앱을 결제하기 전에 무료 기능으로 이번 주를 버텨 보세요. 버티면 필요 없어져요.",
      "lucky": { "n": 1, "color": "퍼플", "hex": "#7B5EA7" },
      "tags": ["가전·디지털", "주방용품", "살림템"],
      "mood": "도구·재능 수익화",
      "one": "재능과 정보를 돈으로 바꾸는 날"
    },
    {
      "id": "strength",
      "name": "힘",
      "num": "VIII",
      "emoji": "🦁",
      "c1": "#D0822E",
      "c2": "#7C4611",
      "key": ["절제", "참기", "건강"],
      "money": [
        "오늘의 절약은 사는 것보다 참는 것에서 나와요. 세일 문구가 유혹해도 하루만 버텨 보세요.",
        "멤버십·쿠폰이 아까워서 쓰는 돈이 진짜 새는 돈이에요.",
        "건강에 쓰는 돈은 아끼지 마세요. 대신 필요 없는 영양제는 정리해도 좋아요.",
        "오늘 하나만 참으면 이번 주 예산이 지켜져요."
      ],
      "save": "'3일 규칙' — 위시리스트에 넣고 3일 뒤에도 사고 싶으면 그때 사세요.",
      "lucky": { "n": 8, "color": "오렌지", "hex": "#D9822B" },
      "tags": ["건강·위생", "뷰티", "식품"],
      "mood": "건강·자기관리",
      "one": "하루만 참아 예산을 지키는 날"
    },
    {
      "id": "wheel",
      "name": "수레바퀴",
      "num": "X",
      "emoji": "🎡",
      "c1": "#3E8E8A",
      "c2": "#19423F",
      "key": ["타이밍", "순환", "운"],
      "money": [
        "오늘은 타이밍이 돈이 되는 날이에요. 마감이 가까운 특가는 조건을 확인하고 바로 판단하세요.",
        "가격은 오르내려요. 오늘 싸다고 무조건 사기보다 필요한 것인지 먼저 보세요.",
        "미뤄 둔 환급·포인트 정리도 좋은 타이밍이에요.",
        "운이 좋은 날일수록 기록을 남기세요. 다음에 같은 기회를 알아볼 수 있어요."
      ],
      "save": "오늘 본 특가는 가격과 마감일을 캡처해 두세요. 다음 주에 비교 기준이 돼요.",
      "lucky": { "n": 10, "color": "틸", "hex": "#3E8E8A" },
      "tags": ["가전·디지털", "식품", "생활용품", "음료"],
      "mood": "타이밍·특가",
      "one": "타이밍을 잡으면 이득이 커지는 날"
    },
    {
      "id": "justice",
      "name": "정의",
      "num": "XI",
      "emoji": "⚖️",
      "c1": "#5E7B9A",
      "c2": "#283C50",
      "key": ["비교", "계약", "균형"],
      "money": [
        "오늘은 조건을 꼼꼼히 보는 사람이 이겨요. 배송비·반품비·설치비까지 확인하세요.",
        "약관·자동갱신 조항을 읽지 않고 결제하면 나중에 더 큰돈이 나가요.",
        "가족·지인과 돈 문제가 있다면 오늘은 감정보다 사실로 이야기하세요.",
        "가격이 싸 보이는 이유를 한 번만 생각해 보면 대부분 답이 나와요."
      ],
      "save": "결제 전 총 결제 금액 화면을 꼭 확인하세요. 배송비가 붙으면 순위가 바뀌어요.",
      "lucky": { "n": 11, "color": "그레이 블루", "hex": "#5E7B9A" },
      "tags": ["생필품", "생활가전", "가전·디지털"],
      "mood": "조건 비교·계약",
      "one": "조건을 비교해 손해를 막는 날"
    },
    {
      "id": "hermit",
      "name": "은둔자",
      "num": "IX",
      "emoji": "🕯️",
      "c1": "#4A6350",
      "c2": "#233529",
      "key": ["집콕", "정리", "절약"],
      "money": [
        "오늘은 밖에 나가는 대신 집에서 아끼는 게 잘 맞아요. 배달 한 번을 집밥으로 바꿔 보세요.",
        "냉장고·찬장을 정리하면 안 사도 되는 것이 보여요. 그게 가장 빠른 절약이에요.",
        "안 쓰는 물건을 정리해 팔면 작은 수입이 돼요. 다만 거래는 안전하게 하세요.",
        "조용히 혼자 계산해 보는 시간이 오늘의 재산이에요."
      ],
      "save": "냉장고 한 칸만 비워 보세요. 이번 주 장보기 목록이 절반으로 줄어요.",
      "lucky": { "n": 9, "color": "딥 그린", "hex": "#46604F" },
      "tags": ["살림템", "주방", "주방용품", "생필품", "생활용품", "생활"],
      "mood": "집콕·살림 정리",
      "one": "집콕 정리로 새는 돈을 찾는 날"
    },
    {
      "id": "lovers",
      "name": "연인",
      "num": "VI",
      "emoji": "💞",
      "c1": "#C96A85",
      "c2": "#722F47",
      "key": ["선택", "함께", "선물"],
      "money": [
        "오늘은 무엇을 살까보다 누구와 어떻게 쓸까가 중요한 날이에요.",
        "선물은 예산을 먼저 정하고 그 안에서 고르세요. 마음이 앞서면 금액이 커져요.",
        "함께 쓰는 지출은 나눠 내는 기준을 미리 정하면 오해가 없어요.",
        "포장·배송까지 생각하면 온라인 선물이 더 저렴한 경우가 많아요."
      ],
      "save": "선물 예산을 2만 원으로 정하고, 그 안에서 가장 오래 기억될 것을 고르세요.",
      "lucky": { "n": 6, "color": "핑크", "hex": "#D6738E" },
      "tags": ["크리스마스", "전시·기타", "선물세트", "상품권", "뷰티"],
      "mood": "선물·함께 쓰는 돈",
      "one": "예산 안에서 고르는 선물의 날"
    },
    {
      "id": "tower",
      "name": "탑",
      "num": "XVI",
      "emoji": "🗼",
      "c1": "#B34A3C",
      "c2": "#56201A",
      "key": ["변수", "고장", "갑작스런 지출"],
      "money": [
        "예상하지 못한 지출이 생기기 쉬운 날이에요. 집안 가전·배관 상태를 한 번 확인해 보세요.",
        "고장 난 물건은 새로 사기 전에 AS 기간과 보증서를 먼저 확인하세요. 무상 수리가 많은데 놓치기 쉬워요.",
        "비상금이 없다면 오늘부터 조금씩이라도 만들어 두세요. 사고는 날짜를 알려주지 않아요.",
        "큰 결정은 오늘 하지 마세요. 하루 지나면 판단이 달라져요."
      ],
      "save": "비상금 5만 원을 따로 두세요. 오늘 1만 원부터 시작해도 충분해요.",
      "lucky": { "n": 16, "color": "레드", "hex": "#B34A3C" },
      "tags": ["생활가전", "계절가전", "가전·디지털"],
      "mood": "가전·수리 대비",
      "one": "변수에 대비해 비상금을 만드는 날"
    }
  ];
  /*CARDS_END*/

  var LS_KEY = "deuktem.tarot.v1";
  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
  var TAG_EMOJI = {
    "식품": "🍊", "간편식": "🍲", "음료": "🥤", "커피": "☕", "뷰티": "🧴",
    "건강·위생": "🧼", "생활가전": "🏠", "계절가전": "❄️", "가전·디지털": "📱",
    "침구": "🛏️", "겨울살림": "🧣", "살림템": "🧽", "주방": "🍳", "주방용품": "🍳",
    "생필품": "🧻", "생활용품": "🧺", "생활": "🧺", "반려동물": "🐾", "고양이": "🐱",
    "고양이용품": "🐱", "크리스마스": "🎄", "선물세트": "🎁", "상품권": "🎟️",
    "도서": "📚", "체험·클래스": "🎨",
    "연극·뮤지컬": "🎭", "클래식·공연": "🎵", "영화": "🎬", "전시·기타": "🖼️"
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* 고정 헤더(약 206px) 뒤로 가리지 않는 이동 (2026-12-04 P0) — 공통 모듈이 없을 때만 기본 동작 */
  function goTo(el) {
    if (!el) return;
    if (window.DeuktemShare && window.DeuktemShare.scrollBelow) { window.DeuktemShare.scrollBelow(el, 10); return; }
    try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { /* noop */ }
  }

  /* ── 서울 기준 오늘 날짜 ── */
  function ymd(d) {
    d = d || new Date();
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
      }).format(d);
    } catch (e) {
      var p = function (n) { return (n < 10 ? "0" : "") + n; };
      return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    }
  }
  function todayObj() {
    var k = ymd();
    var parts = k.split("-");
    var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
    return { key: k, y: +parts[0], m: +parts[1], d: +parts[2], w: WEEK[d.getDay()] };
  }
  function prettyToday() {
    var t = todayObj();
    return t.y + "년 " + t.m + "월 " + t.d + "일 " + t.w + "요일";
  }

  function cardById(id) {
    for (var i = 0; i < CARDS.length; i++) if (CARDS[i].id === id) return CARDS[i];
    return null;
  }
  function shuffled(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pickCards(n, exclude) {
    var ex = exclude || [];
    var pool = CARDS.filter(function (c) { return ex.indexOf(c.id) < 0; });
    return shuffled(pool).slice(0, n);
  }

  /* ── 오늘의 카드 기억 (이 브라우저에만) ── */
  function loadState() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || s.date !== ymd() || !cardById(s.card)) return null;
      return s;
    } catch (e) { return null; }
  }
  function saveState(cardId) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({ date: ymd(), card: cardId, at: new Date().toISOString() }));
    } catch (e) { /* 시크릿 모드 등 저장이 막힌 경우 — 그냥 넘어갑니다 */ }
  }

  /* ── 카드 마크업 ── */
  var uid = 0;
  function backSVG() {
    uid += 1;
    var mid = "tm" + uid;
    return '' +
      '<svg class="t-back-art" viewBox="0 0 80 120" aria-hidden="true" focusable="false">' +
        '<defs><mask id="' + mid + '">' +
          '<rect width="80" height="120" fill="#fff"/>' +
          '<circle cx="47" cy="40" r="12" fill="#000"/>' +
        '</mask></defs>' +
        '<circle cx="40" cy="45" r="14" fill="#E6C77E" opacity=".92" mask="url(#' + mid + ')"/>' +
        '<path d="M40 12.5l1.5 4.1 4.1 1.5-4.1 1.5-1.5 4.1-1.5-4.1L34.4 18l4.1-1.5z" fill="#F4E7C6" opacity=".95"/>' +
        '<circle cx="24" cy="26" r="1.1" fill="#F4E7C6" opacity=".8"/>' +
        '<circle cx="58" cy="66" r="1.2" fill="#F4E7C6" opacity=".75"/>' +
        '<circle cx="27" cy="72" r="1" fill="#F4E7C6" opacity=".6"/>' +
        '<circle cx="40" cy="60" r="24" fill="none" stroke="#E6C77E" stroke-opacity=".22"/>' +
        '<path d="M30 96h20M34 100h12" stroke="#E6C77E" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>' +
      '</svg>';
  }

  function cardHTML(card, label) {
    return '' +
      '<button class="t-card" type="button" data-card="' + esc(card.id) + '" aria-label="' + esc(label || "카드 한 장 고르기") + '">' +
        '<span class="t-flip">' +
          '<span class="t-face t-back">' + backSVG() + '</span>' +
          '<span class="t-face t-front" style="--c1:' + card.c1 + ';--c2:' + card.c2 + '" aria-hidden="true">' +
            '<span class="t-num">' + esc(card.num) + '</span>' +
            '<span class="t-emblem" aria-hidden="true">' + card.emoji + '</span>' +
            '<span class="t-name">' + esc(card.name) + '</span>' +
          '</span>' +
        '</span>' +
      '</button>';
  }

  function renderSpread(container, cards) {
    container.innerHTML = cards.map(function (c) { return cardHTML(c); }).join("");
    $$(".t-card", container).forEach(function (btn) {
      btn.addEventListener("click", function () { onPick(btn, container); });
    });
  }

  /* ── 뽑기 ── */
  var busy = false;
  function onPick(btn, container) {
    if (busy || btn.classList.contains("is-open") || btn.classList.contains("is-dim")) return;
    var card = cardById(btn.getAttribute("data-card"));
    if (!card) return;
    busy = true;

    btn.classList.add("is-open");
    var nameEl = $(".t-name", btn);
    if (nameEl) nameEl.removeAttribute("aria-hidden");
    var front = $(".t-front", btn);
    if (front) front.removeAttribute("aria-hidden");
    btn.setAttribute("aria-label", card.name + " 카드 — " + card.key.join(", "));

    var mates = $$(".t-card", container).filter(function (b) { return b !== btn; });
    mates.forEach(function (b) { b.classList.add("is-dim"); });

    var isExtra = container.getAttribute("data-mode") === "extra";
    if (!isExtra) {
      saveState(card.id);
      setHint("오늘의 카드는 <b>" + esc(card.name) + "</b> — 결과를 아래에서 확인하세요", container);
      window.setTimeout(function () { showToday(card); }, 520);
      window.setTimeout(function () { busy = false; }, 900);
    } else {
      window.setTimeout(function () { showExtraResult(card); busy = false; }, 520);
    }
  }

  function setHint(html, container) {
    var hint = container.parentNode ? $(".t-hint", container.parentNode) : null;
    if (hint) hint.innerHTML = html;
  }

  /* ── 결과: 오늘의 카드 ── */
  var usedItems = [];

  function showToday(card, opts) {
    opts = opts || {};
    var sec = $("#todaySection");
    state.card = card.id;          /* 공유 버튼이 '오늘의 카드'를 읽을 수 있게 */
    $("#todayName").innerHTML = esc(card.name) + ' <em>' + esc(card.num) + '</em>';
    $("#todayKw").innerHTML = card.key.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("");
    $("#todayRead").innerHTML = card.money.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("");
    $("#todaySave").textContent = card.save;
    var lucky = $("#todayLucky");
    lucky.innerHTML = '' +
      '<div class="t-lucky-item"><span aria-hidden="true">🔢</span><div><em>행운의 숫자</em><strong>' + esc(card.lucky.n) + '</strong></div></div>' +
      '<div class="t-lucky-item"><span aria-hidden="true">🎨</span><div><em>행운의 색</em><strong><i class="t-dot" style="background:' + esc(card.lucky.hex) + '"></i>' + esc(card.lucky.color) + '</strong></div></div>';

    renderItems(card, $("#todayItems"), 2);
    sec.hidden = false;
    sec.classList.add("is-in");
    $("#tWhen").textContent = "오늘의 카드 · " + ymd().slice(5).replace("-", ".");

    // 화면 밖이면 부드럽게 결과로 이동 (저장된 카드를 처음 열 때는 이동하지 않음)
    if (opts.scroll === false) return;
    try {
      var r = sec.getBoundingClientRect();
      if (r.top > window.innerHeight - 120) {
        window.setTimeout(function () { goTo(sec); }, 160);
      }
    } catch (e) { /* 구형 브라우저 */ }
  }

  /* ── 결과: 한 장 더 뽑은 카드 ── */
  function showExtraResult(card) {
    var box = $("#extraCard");
    box.innerHTML = '' +
      '<h3>' + card.emoji + " " + esc(card.name) + ' <em>참고용</em></h3>' +
      '<div class="t-kw">' + card.key.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + '</div>' +
      '<ul class="t-read">' + card.money.slice(0, 3).map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + '</ul>' +
      '<div class="t-save"><strong>🧾 오늘의 짠테크</strong><p>' + esc(card.save) + '</p></div>' +
      '<div class="t-lucky">' +
        '<div class="t-lucky-item"><span aria-hidden="true">🔢</span><div><em>행운의 숫자</em><strong>' + esc(card.lucky.n) + '</strong></div></div>' +
        '<div class="t-lucky-item"><span aria-hidden="true">🎨</span><div><em>행운의 색</em><strong><i class="t-dot" style="background:' + esc(card.lucky.hex) + '"></i>' + esc(card.lucky.color) + '</strong></div></div>' +
      '</div>' +
      '<div class="t-items" id="extraItems"></div>';
    renderItems(card, $("#extraItems", box), 1);
    box.hidden = false;
  }

  /* ── 실제 특가·초대권에서 고르기 ── */
  function allItems() {
    var d = window.DEUKTEM_DATA;
    if (!d || !d.items) return [];
    var today = ymd();
    return d.items.filter(function (it) {
      if (it.cat !== "deal" && it.cat !== "invite") return false;
      if (it.deadline && it.deadline < today) return false;   // 마감 지난 것 제외
      return !!it.url;
    });
  }

  function daysAgo(iso) {
    if (!iso) return 99;
    var a = new Date(iso + "T00:00:00+09:00");
    var b = new Date(ymd() + "T00:00:00+09:00");
    return Math.round((b - a) / 86400000);
  }

  function pickItems(card, n, exclude) {
    var pool = allItems().filter(function (it) { return (exclude || []).indexOf(it.id) < 0; });
    var scored = [];
    pool.forEach(function (it) {
      var idx = (card.tags || []).indexOf(it.tag);
      if (idx < 0) return;
      var score = 100 - idx * 12;
      if (it.cat === "invite") score += 4;              // 무료 초대권을 살짝 우대
      var d = daysAgo(it.verifiedAt);
      if (d === 0) score += 10;
      else if (d <= 2) score += 5;
      else if (d > 6) score -= 8;
      scored.push({ it: it, s: score });
    });
    scored.sort(function (a, b) { return b.s - a.s; });

    var out = [], usedTags = {};
    scored.forEach(function (x) {
      if (out.length >= n) return;
      if (usedTags[x.it.tag]) return;                    // 같은 태그는 한 번만
      out.push(x.it); usedTags[x.it.tag] = 1;
    });
    if (out.length < n) {                                // 부족하면 최근 확인한 특가로
      pool.slice().sort(function (a, b) { return (b.verifiedAt || "").localeCompare(a.verifiedAt || ""); })
        .forEach(function (it) {
          if (out.length >= n) return;
          if (out.some(function (o) { return o.id === it.id; })) return;
          out.push(it);
        });
    }
    return out.slice(0, n);
  }

  function itemHTML(it) {
    var img = "";
    if (it.image && /^https?:\/\//.test(it.image)) img = it.image;
    else if (it.image) img = "../" + it.image;
    var thumb = img
      ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async" onerror="this.parentNode.textContent=\'' + (TAG_EMOJI[it.tag] || "🛍️") + '\';">'
      : (TAG_EMOJI[it.tag] || "🛍️");
    var price = it.highlight || "";
    return '' +
      '<a class="t-item" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer sponsored">' +
        '<span class="t-item-thumb" aria-hidden="true">' + thumb + '</span>' +
        '<span class="t-item-body">' +
          '<span class="t-item-badges">' +
            '<span class="pbadge pb-' + esc(it.pkey || "etc") + '">' + esc(it.platform) + '</span>' +
            '<span class="t-item-tag">' + esc(it.tag || "") + '</span>' +
          '</span>' +
          '<strong>' + esc(it.title) + '</strong>' +
          '<span class="t-item-price">' + esc(price) + (it.cat === "invite" ? '<em>초대권</em>' : '') + '</span>' +
        '</span>' +
        '<span class="t-item-go">보기<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg></span>' +
      '</a>';
  }

  function renderItems(card, box, n) {
    if (!box) return;
    var items = pickItems(card, n, usedItems);
    items.forEach(function (it) { usedItems.push(it.id); });
    if (!items.length) {
      box.innerHTML = '<p class="t-note">지금은 카드 분위기에 맞는 특가·초대권이 없어요. <a href="../deal/">오늘의 특가</a>에서 직접 골라 보세요.</p>';
      return;
    }
    box.innerHTML = items.map(itemHTML).join("") +
      '<p class="t-note">' + esc(card.mood) + ' 무드에 맞춰 <b>오늘 확인된 특가·초대권</b>에서 골랐어요. 가격·마감은 바뀔 수 있으니 결제 전에 확인해 주세요. (제휴 링크)</p>';
  }

  /* ── 상태 ── */
  var state = { card: null };

  function openSaved(saved) {
    var card = cardById(saved.card);
    if (!card) return false;
    var mates = pickCards(2, [card.id]);
    var cards = [mates[0], card, mates[1]];
    var spread = $("#tSpread");
    renderSpread(spread, cards);
    var btn = $('.t-card[data-card="' + card.id + '"]', spread);
    if (btn) {
      btn.classList.add("is-open");
      btn.setAttribute("aria-label", card.name + " 카드 — 오늘의 카드");
      var f = $(".t-front", btn);
      if (f) f.removeAttribute("aria-hidden");
      var nEl = $(".t-name", btn);
      if (nEl) nEl.removeAttribute("aria-hidden");
    }
    $$(".t-card", spread).forEach(function (b) { if (b !== btn) b.classList.add("is-dim"); });
    setHint("오늘의 카드는 <b>" + esc(card.name) + "</b> — 내일 새 카드를 뽑을 수 있어요", spread);
    state.card = card.id;
    showToday(card, { scroll: false });
    return true;
  }

  /* ── 한 장 더 뽑기 ── */
  function openExtra() {
    var sec = $("#extraSection");
    if (!sec.hidden) { goTo(sec); return; }
    var pool = pickCards(3, [state.card]);
    renderSpread($("#extraSpread"), pool);
    $("#extraSpread").setAttribute("data-mode", "extra");
    $("#extraCard").hidden = true;
    $("#extraCard").innerHTML = "";
    sec.hidden = false;
    goTo(sec);
  }

  /* ── 💬 결과 공유 (2026-12-04 '카톡 비교 훅' 개편) ──
     내 카드 한 줄 + '너도 뽑아봐' 비교를 부르는 한 줄을 카톡·쓰레드로 보내고,
     링크는 '카드 뽑기' 화면으로 갑니다. 받은 사람은 비교 배너를 먼저 보고 자기 카드를 뽑아요.
     주소 규격(utm_source=kakao_share·utm_medium=viral·ref=카드명)은 assets/share-result.js shareUrl() 이 만듭니다. */

  function sharePayload(card) {
    return {
      page: "tarot",
      title: "🔮 오늘의 금전운·득템 타로",
      text: "🔮 오늘 내 금전운 타로 뽑았는데 '" + card.name + "' 떴어 ✨\n" +
        card.one + " · 행운의 숫자 " + card.lucky.n + " · " + card.lucky.color + "\n" +
        "너도 오늘 운세 뭐 나오는지 뽑아봐! 👀 16장 중 한 장만 고르면 돼",
      url: window.DeuktemShare.shareUrl("tarot", { campaign: "tarot", content: card.id, ref: card.name }),
      onDone: function (ok, method) {
        var note = $("#tShareNote");
        if (!note) return;
        if (method === "web_share") note.textContent = "공유 창에서 카톡을 고르면 돼요. 받은 친구는 비교 배너부터 봐요.";
        else if (method === "clipboard" && ok) note.textContent = "복사했어요. 카톡에 붙여넣으면 친구가 비교 배너를 보고 바로 뽑아요.";
        else if (method === "clipboard") note.textContent = "복사가 막힌 브라우저예요. 버튼을 길게 눌러 직접 복사해 주세요.";
      }
    };
  }

  function bindShare() {
    var btn = $("#tShare");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var card = state.card ? cardById(state.card) : null;
      if (!card) return;
      if (!window.DeuktemShare) return;
      window.DeuktemShare.shareResult(sharePayload(card));
    });
  }

  /* ── 시작 ── */
  function init() {
    var dateEl = $("#tDate");
    if (dateEl) dateEl.textContent = prettyToday();
    var topDate = $("#tTopDate");
    if (topDate) topDate.textContent = prettyToday();

    var saved = loadState();
    if (saved && openSaved(saved)) {
      // 오늘 이미 뽑은 카드 — 그대로 보여 줍니다
    } else {
      var spread = $("#tSpread");
      renderSpread(spread, pickCards(3));
      setHint("마음이 가는 카드를 <b>한 장</b> 눌러 주세요", spread);
    }

    var more = $("#moreBtn");
    if (more) more.addEventListener("click", openExtra);
    bindShare();
    var closeExtra = $("#extraClose");
    if (closeExtra) closeExtra.addEventListener("click", function () {
      $("#extraSection").hidden = true;
    });

    // 앱 안 다른 곳에서 넘어온 경우(#extra) 한 장 더 열기
    if (location.hash === "#extra" && state.card) openExtra();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
