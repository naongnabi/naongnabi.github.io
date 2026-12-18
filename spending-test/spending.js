/* 오늘도득템 — 🧠 내 소비 성향 5문항 테스트 (/spending-test/)
   5문항 × 6유형 점수 → 결과 카드 + 유형 무드에 맞는 실제 특가·초대권 2건 + 결과 복사.
   추천은 window.DEUKTEM_DATA(data/items.js)의 마감 지나지 않은 deal·invite 만 씁니다(하드코딩 없음). */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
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
  function prettyToday() {
    var k = ymd(), p = k.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return p[0] + "년 " + (+p[1]) + "월 " + (+p[2]) + "일 " + WEEK[d.getDay()] + "요일";
  }

  /* ── 6가지 유형 (순서 = 동점일 때 우선순위) ── */
  var TYPES = [
    {
      id: "planner", name: "계획형 짠테크 마스터", emoji: "🧮",
      c1: "#2F7F6B", c2: "#124A3C", mood: "예산 안에서 움직이는 사람",
      kw: ["예산표", "고정지출", "자동저축"],
      read: [
        "쓸 돈을 먼저 정해 두고 그 안에서 해결하는 타입이에요. 카드값이 나오면 감정보다 숫자를 먼저 봅니다.",
        "새는 돈이 가장 적은 유형이지만, 예산에 없던 지출이 생기면 스트레스를 크게 받아요. 계획이 깨졌다고 하루를 포기하지 마세요.",
        "이미 잘하고 있으니, 아낀 돈이 '보이게' 만드는 것만 더하면 됩니다."
      ],
      leak: "예산에 없는 지출이 한 번 생기면 '이번 달은 글렀다'가 되어 남은 기간 지출이 풀리는 것.",
      fix: [
        "예산에 '예비비 3만 원' 칸을 따로 두기 — 깨지는 대신 쓰게 만드세요.",
        "아낀 돈은 그날 바로 저축 통장으로 옮기기(금액보다 즉시성이 중요해요).",
        "분기마다 고정지출 3개만 다시 점검하기. 안 쓰는 구독 하나가 1년에 몇만 원이에요."
      ],
      tags: ["생필품", "생활용품", "주방", "주방용품"],
      galleryMood: "살림·생필품"
    },
    {
      id: "hunter", name: "가성비 헌터", emoji: "🔍",
      c1: "#3F7CA8", c2: "#173E58", mood: "100원도 비교하는 사람",
      kw: ["단가 비교", "최저가", "리퍼"],
      read: [
        "같은 물건이면 100원이라도 싼 쪽을 찾아내는 타입이에요. 비교하는 실력이 있어서 실제 결제 금액은 늘 남들보다 낮습니다.",
        "다만 비교에 쓰는 시간이 길고, '싸서' 산 물건이 집에 쌓이면 아낀 돈보다 많이 나가요.",
        "비교 실력을 물건이 아니라 '구매 목록'에 쓰면 이 유형이 가장 강합니다."
      ],
      leak: "싸다는 이유로 산 물건이 집에 쌓이는 것. 필요해서 산 게 아니면 100% 할인해도 손해예요.",
      fix: [
        "사기 전에 '오늘 안 사도 다음 주에 생각날까' 3초만 물어보기.",
        "장바구니에 3일 두기 — 3일 뒤에도 필요하면 그때 최저가를 다시 비교하세요.",
        "배송비·반품비까지 넣은 총액으로 비교하기. 단가가 싸도 총액이 비싼 경우가 많아요."
      ],
      tags: ["생활가전", "가전·디지털", "계절가전"],
      galleryMood: "가전·디지털"
    },
    {
      id: "impulse", name: "충동형 득템러", emoji: "🎁",
      c1: "#D0703C", c2: "#7A3413", mood: "기분 따라 결제가 빨라지는 사람",
      kw: ["세일 문구", "장바구니", "야식"],
      read: [
        "기분이 좋거나 피곤할 때 결제가 빨라지는 타입이에요. 대신 새로운 걸 빨리 찾아내는 감각이 있어요.",
        "문제는 그 감각이 '지출'로만 쓰인다는 것. 같은 감각을 정보로 바꾸면 남보다 먼저 득템을 알리는 사람이 됩니다.",
        "결제를 참는 게 아니라, 결제 전에 한 칸을 더 두는 것만으로 달라져요."
      ],
      leak: "밤늦게·기분이 상했을 때 하는 결제. 아침에 보면 절반은 필요 없어져 있어요.",
      fix: [
        "3만 원이 넘는 물건은 장바구니에 넣고 하루 뒤에 결제하기.",
        "자기 전 30분은 쇼핑 앱을 닫아 두기 — 이 시간대 결제가 제일 많아요.",
        "월말에 '후회한 결제' 3개만 적어 보기. 다음 달에 같은 패턴이 보여요."
      ],
      tags: ["식품", "간편식", "음료", "커피"],
      galleryMood: "먹거리·간편식"
    },
    {
      id: "keeper", name: "집사·살림 올인러", emoji: "🐾",
      c1: "#A2663F", c2: "#4F2B18", mood: "가족과 집에 먼저 쓰는 사람",
      kw: ["반려동물", "집안 살림", "계절 준비"],
      read: [
        "나보다 가족과 집에 먼저 쓰는 타입이에요. 물건을 고를 때 '오래 쓸 수 있나'를 먼저 봅니다.",
        "그래서 큰 지출은 잘 견디는데, '혹시 몰라서' 사 두는 예비템이 쌓이기 쉬워요.",
        "집에 쓰는 돈은 아깝지 않지만, 이미 있는 걸 또 사는지는 한 번 더 확인해 보세요."
      ],
      leak: "'혹시 몰라서' 사 둔 예비템. 안 쓰고 남은 게 결국 가장 비싼 물건이 돼요.",
      fix: [
        "사기 전에 집에 있는지부터 확인하기(수납장 사진 한 장이면 충분해요).",
        "계절 물건은 시즌 끝에 사지 말고, 필요해지는 주에 사기.",
        "반려동물 간식·모래는 대용량 단가로 비교하되, 유통기한 안에 먹는 양만 사기."
      ],
      tags: ["고양이", "고양이용품", "반려동물", "침구", "겨울살림"],
      galleryMood: "집사·살림"
    },
    {
      id: "gift", name: "감성 선물 플래너", emoji: "💝",
      c1: "#C25A7C", c2: "#6C2745", mood: "마음을 먼저 사는 사람",
      kw: ["선물", "기념일", "포장"],
      read: [
        "받는 사람을 떠올리며 고르는 시간을 아끼지 않는 타입이에요. 그래서 선물 만족도가 높습니다.",
        "마음이 앞서면 예산을 넘기고, 포장·배송비를 빼먹어 총액이 확 올라요.",
        "예산을 먼저 정하고 그 안에서 '가장 오래 기억될 것'을 고르면 마음도 돈도 지켜져요."
      ],
      leak: "포장·배송비를 빼고 예산을 잡는 것. 2만 원 선물이 3만 원이 되는 이유예요.",
      fix: [
        "선물 예산은 '물건값 + 포장 + 배송'으로 나눠서 잡기.",
        "기념일은 한 달 전에 달력에 넣고, 미리 사서 배송비를 아끼기.",
        "비싼 것보다 쓰는 사람의 생활에 맞는 것 — 현금영수증·교환 조건도 함께 확인하세요."
      ],
      tags: ["크리스마스", "영화", "전시·기타", "선물세트", "뷰티"],
      galleryMood: "선물·크리스마스"
    },
    {
      id: "minimal", name: "무지출 실천러", emoji: "🌱",
      c1: "#4F7B4A", c2: "#223D20", mood: "안 사는 걸로 버는 사람",
      kw: ["안 사기", "무료 체험", "집콕"],
      read: [
        "안 사는 걸로 버는 타입이에요. 충동이 와도 '다음에'라고 말할 수 있는 게 가장 큰 강점입니다.",
        "다만 아끼는 데만 익숙해져서, 정작 써야 할 곳(건강·배움)에서도 미루는 경우가 있어요.",
        "무료 초대권이나 무료 강의처럼 '안 쓰고 얻는' 방법을 쓰면 이 유형이 제일 유리합니다."
      ],
      leak: "아끼는 습관이 건강·배움까지 미루게 하는 것. 나중에 더 큰 지출로 돌아와요.",
      fix: [
        "한 달에 '나를 위한 1만 원'은 반드시 쓰기 — 지출이 아니라 유지비예요.",
        "무료 초대권·공모전처럼 0원으로 얻는 기회를 먼저 찾기.",
        "아낀 돈의 용도를 정해 두기. 목적이 없으면 결국 한 번에 나가요."
      ],
      tags: ["연극·뮤지컬", "클래식·공연", "체험·클래스", "도서", "생활"],
      galleryMood: "배움·체험"
    }
  ];

  /* ── 5문항 ── */
  var QUESTIONS = [
    {
      tag: "카드값 나온 날",
      q: "카드값이 나온 날, 제일 먼저 하는 일은?",
      opts: [
        { t: "명세서 항목을 예산표에 옮겨 적는다", w: { planner: 3 } },
        { t: "어디서 제일 싸게 산 건지부터 본다", w: { hunter: 3 } },
        { t: "'이거 왜 샀지' 싶은 결제가 떠오른다", w: { impulse: 3 } },
        { t: "고양이·집에 쓴 돈을 먼저 센다", w: { keeper: 3 } }
      ]
    },
    {
      tag: "장바구니 앞에서",
      q: "장바구니에 담고 결제하기까지, 보통은?",
      opts: [
        { t: "받는 사람 얼굴을 떠올리며 포장까지 고른다", w: { gift: 3 } },
        { t: "필요한 것만 담고, 나머지는 지운다", w: { minimalist: 3 } },
        { t: "가격 비교 사이트를 세 개는 연다", w: { hunter: 2, planner: 1 } },
        { t: "세일 문구가 보이면 일단 담고 본다", w: { impulse: 3 } }
      ]
    },
    {
      tag: "주말 오후",
      q: "주말에 시간이 비면 돈은 어디로 향하나요?",
      opts: [
        { t: "집 안을 정리하고 냉장고부터 훑는다", w: { keeper: 2, planner: 1 } },
        { t: "새로 나온 가전·기기 소식을 찾아본다", w: { hunter: 3 } },
        { t: "기념일·생일 선물을 미리 찾아본다", w: { gift: 3 } },
        { t: "집에서 안 사고 버틴다", w: { minimalist: 3 } }
      ]
    },
    {
      tag: "10만 원 앞에서",
      q: "10만 원짜리 지출 앞에서 나는?",
      opts: [
        { t: "예산에서 어디를 줄일지 먼저 계산한다", w: { planner: 3 } },
        { t: "일단 지르고 나중에 생각한다", w: { impulse: 3, hunter: 1 } },
        { t: "가족·반려동물에게 필요한지부터 본다", w: { keeper: 3 } },
        { t: "누구에게 줄 선물인지, 대신 뭘 살지 고민한다", w: { gift: 3 } }
      ]
    },
    {
      tag: "아낀 돈",
      q: "이번 달에 돈을 아꼈다면, 그 돈은?",
      opts: [
        { t: "더 싸게 사서 아낀 차액이다", w: { hunter: 3 } },
        { t: "안 사서 아낀 돈이다", w: { minimalist: 3 } },
        { t: "아끼긴 했는데 어디 갔는지 모르겠다", w: { impulse: 3 } },
        { t: "이미 저축 통장으로 옮겼다", w: { planner: 3 } }
      ]
    }
  ];

  var TAG_EMOJI = {
    "식품": "🍊", "간편식": "🍲", "음료": "🥤", "커피": "☕", "뷰티": "🧴",
    "건강·위생": "🧼", "생활가전": "🏠", "계절가전": "❄️", "가전·디지털": "📱",
    "침구": "🛏️", "겨울살림": "🧣", "살림템": "🧽", "주방": "🍳", "주방용품": "🍳",
    "생필품": "🧻", "생활용품": "🧺", "생활": "🧺", "반려동물": "🐾", "고양이": "🐱",
    "고양이용품": "🐱", "크리스마스": "🎄", "선물세트": "🎁", "상품권": "🎟️",
    "도서": "📚", "체험·클래스": "🎨", "캠핑·레저": "⛺"
  };

  /* ── 상태 ── */
  var answers = [];                    // 고른 옵션의 weights 배열
  var stage = $("#spStage");
  var quiz = $("#spQuiz");
  var barEl = $("#spBar");
  var fillEl = $("#spBarFill");
  var numEl = $("#spQNum");
  var tagEl = $("#spQTag");
  var hintEl = $("#spHint");
  var backBtn = $("#spBack");
  var resultSec = $("#spResult");
  var busy = false;

  function scoresNow() {
    var s = {};
    TYPES.forEach(function (t) { s[t.id] = 0; });
    answers.forEach(function (w) {
      Object.keys(w).forEach(function (k) { if (k in s) s[k] += w[k]; });
    });
    return s;
  }

  function renderQuestion(idx) {
    var q = QUESTIONS[idx];
    quiz.innerHTML = '' +
      '<div class="sp-q" id="spQ">' +
        '<h2 class="sp-q-title" id="spQTitle">' + esc(q.q) + '</h2>' +
        '<div class="sp-opts" role="group" aria-labelledby="spQTitle">' +
          q.opts.map(function (o, i) {
            return '<button class="sp-opt" type="button" data-opt="' + i + '">' +
              '<span class="sp-opt-n" aria-hidden="true">' + "ABCD".charAt(i) + '</span>' +
              '<span class="sp-opt-t">' + esc(o.t) + '</span>' +
            '</button>';
          }).join("") +
        '</div>' +
      '</div>';
    quiz.setAttribute("aria-live", "polite");

    if (numEl) numEl.textContent = (idx + 1) + " / " + QUESTIONS.length;
    if (tagEl) tagEl.textContent = q.tag;
    if (barEl) barEl.setAttribute("aria-valuenow", String(idx));
    if (fillEl) fillEl.style.width = Math.round((idx / QUESTIONS.length) * 100) + "%";
    if (backBtn) backBtn.hidden = idx === 0;
    if (hintEl) hintEl.textContent = idx === QUESTIONS.length - 1
      ? "마지막 문항이에요. 고르면 결과가 바로 열려요."
      : "정답은 없어요. 지금에 가까운 쪽을 골라 주세요.";

    $$(".sp-opt", quiz).forEach(function (btn) {
      btn.addEventListener("click", function () { choose(btn); });
    });
  }

  function choose(btn) {
    if (busy) return;
    busy = true;
    var idx = answers.length;
    var opt = QUESTIONS[idx].opts[+btn.getAttribute("data-opt")];
    if (!opt) { busy = false; return; }

    btn.classList.add("is-pick");
    $$(".sp-opt", quiz).forEach(function (b) { if (b !== btn) b.classList.add("is-dim"); });

    answers.push(opt.w);
    window.setTimeout(function () {
      busy = false;
      if (answers.length >= QUESTIONS.length) showResult();
      else {
        quiz.classList.add("is-out");
        window.setTimeout(function () {
          quiz.classList.remove("is-out");
          renderQuestion(answers.length);
          quiz.classList.add("is-in");
          window.setTimeout(function () { quiz.classList.remove("is-in"); }, 260);
        }, 140);
      }
    }, 230);
  }

  /* ── 실제 특가·초대권 추천 ── */
  function allItems() {
    var d = window.DEUKTEM_DATA;
    if (!d || !d.items) return [];
    var today = ymd();
    return d.items.filter(function (it) {
      if (it.cat !== "deal" && it.cat !== "invite") return false;
      if (it.deadline && it.deadline < today) return false;
      return typeof it.url === "string" && /^https?:\/\//.test(it.url);
    });
  }
  function daysAgo(iso) {
    if (!iso) return 99;
    var a = new Date(iso + "T00:00:00+09:00");
    var b = new Date(ymd() + "T00:00:00+09:00");
    return Math.round((b - a) / 86400000);
  }
  function pickItems(type, n) {
    var pool = allItems();
    var scored = [];
    pool.forEach(function (it) {
      var idx = (type.tags || []).indexOf(it.tag);
      if (idx < 0) return;
      var score = 100 - idx * 10;
      if (it.cat === "invite") score += 4;               // 무료 초대권 살짝 우대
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
    if (out.length < n) {                                // 부족하면 최근 확인한 특가로 채움
      pool.slice().sort(function (a, b) {
        return String(b.verifiedAt || "").localeCompare(String(a.verifiedAt || ""));
      }).forEach(function (it) {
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
    return '' +
      '<a class="sp-item" href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer sponsored">' +
        '<span class="sp-item-thumb" aria-hidden="true">' + thumb + '</span>' +
        '<span class="sp-item-body">' +
          '<span class="sp-item-badges">' +
            '<span class="pbadge pb-' + esc(it.pkey || "etc") + '">' + esc(it.platform) + '</span>' +
            '<span class="sp-item-tag">' + esc(it.tag || "") + '</span>' +
          '</span>' +
          '<strong>' + esc(it.title) + '</strong>' +
          '<span class="sp-item-price">' + esc(it.highlight || "") + (it.cat === "invite" ? "<em>초대권</em>" : "") + '</span>' +
        '</span>' +
        '<span class="sp-item-go">보기<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg></span>' +
      '</a>';
  }

  function renderItems(type) {
    var box = $("#spItems");
    if (!box) return;
    var items = pickItems(type, 2);
    if (!items.length) {
      box.innerHTML = '<p class="sp-note">지금은 이 취향에 맞는 특가·초대권이 없어요. <a href="../deal/">오늘의 특가</a>에서 직접 골라 보세요.</p>';
      return;
    }
    box.innerHTML = items.map(itemHTML).join("") +
      '<p class="sp-note">' + esc(type.galleryMood) + ' 무드에 맞춰 <b>오늘 확인된 특가·초대권</b>에서 골랐어요. 광고비를 받고 순서를 정하지 않았고, 가격·마감은 바뀔 수 있으니 결제 전에 확인해 주세요. (제휴 링크)</p>';
  }

  /* ── 결과 ── */
  var currentType = null;

  function pickType() {
    var s = scoresNow();
    var best = TYPES[0];
    TYPES.forEach(function (t) { if (s[t.id] > s[best.id]) best = t; });
    return best;
  }

  /* ── 💬 결과 공유 (2026-12-04 '카톡 비교 훅' 개편) ──
     내 유형 한 줄 + '너는 무슨 유형 나와?' 비교를 부르는 한 줄.
     '돈 새는 구멍' 문장은 길어서 잘리면 말이 끊기므로, 키워드·무드로 짧고 실제 값만 담습니다.
     링크를 받은 사람은 5문항 첫 문항부터 시작하고, 비교 배너가 먼저 뜹니다. */

  function sharePayload(type) {
    return {
      page: "spending-test",
      title: "🧠 내 소비 성향 5문항 테스트",
      text: "🧠 내 소비 유형은 '" + type.name + "' 나왔는데 " + type.emoji + "\n" +
        "너는 무슨 유형 나와? " + type.kw.join(" · ") + " — " + type.mood + "\n" +
        "5문항 1분이면 비교 끝",
      url: window.DeuktemShare.shareUrl("spending-test", {
        campaign: "spending-test", content: type.id, ref: type.name
      }),
      onDone: function (ok, method) {
        if (method === "web_share") setShareNote("공유 창에서 카톡을 고르면 돼요. 받은 친구는 비교 배너부터 봐요.");
        else if (method === "clipboard" && ok) setShareNote("✅ 복사했어요. 카톡에 붙여 넣으면 친구가 비교 배너를 보고 5문항을 시작해요.");
        else if (method === "clipboard") setShareNote("복사가 막힌 브라우저예요. 버튼을 길게 눌러 직접 복사해 주세요.");
      }
    };
  }

  function showResult() {
    var type = pickType();
    currentType = type;

    var card = $("#spCard");
    if (card) {
      card.style.setProperty("--t1", type.c1);
      card.style.setProperty("--t2", type.c2);
      card.classList.add("is-in");
    }
    if ($("#spEmoji")) $("#spEmoji").textContent = type.emoji;
    if ($("#spName")) $("#spName").textContent = type.name;
    if ($("#spMood")) $("#spMood").textContent = type.mood;
    if ($("#spKw")) $("#spKw").innerHTML = type.kw.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("");
    if ($("#spRead")) $("#spRead").innerHTML = type.read.map(function (r) { return "<p>" + esc(r) + "</p>"; }).join("");
    if ($("#spLeak")) $("#spLeak").textContent = type.leak;
    if ($("#spFix")) $("#spFix").innerHTML = type.fix.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("");

    if (barEl) barEl.setAttribute("aria-valuenow", String(QUESTIONS.length));
    if (fillEl) fillEl.style.width = "100%";
    if (numEl) numEl.textContent = QUESTIONS.length + " / " + QUESTIONS.length;
    if (tagEl) tagEl.textContent = "결과";

    stage.hidden = true;
    resultSec.hidden = false;
    renderItems(type);
    setShareNote("내 유형 한 줄이 복사돼요. 받은 친구는 비교 배너를 보고 5문항을 시작해요.");

    try {
      // 고정 헤더(약 206px) 뒤로 유형명이 가리지 않도록 헤더 높이를 재어 이동 (2026-12-04 P0-2)
      var go = function () {
        if (window.DeuktemShare && window.DeuktemShare.scrollBelow) window.DeuktemShare.scrollBelow(resultSec, 10);
        else resultSec.scrollIntoView({ behavior: "smooth", block: "start" });
      };
      if (window.requestAnimationFrame) window.requestAnimationFrame(go); else go();
    } catch (e) { /* 구형 브라우저 */ }
  }

  function setShareNote(msg) {
    var n = $("#spShareNote");
    if (n) n.textContent = msg;
  }

  function restart() {
    answers = [];
    currentType = null;
    resultSec.hidden = true;
    stage.hidden = false;
    if (fillEl) fillEl.style.width = "0%";
    if (barEl) barEl.setAttribute("aria-valuenow", "0");
    renderQuestion(0);
    try {
      if (window.DeuktemShare && window.DeuktemShare.scrollBelow) window.DeuktemShare.scrollBelow(stage, 10);
      else stage.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e) { /* noop */ }
  }

  function init() {
    var footToday = $("#spFootToday");
    if (footToday) footToday.textContent = prettyToday();

    renderQuestion(0);

    if (backBtn) backBtn.addEventListener("click", function () {
      if (busy || answers.length === 0) return;
      answers.pop();
      quiz.classList.remove("is-out", "is-in");
      renderQuestion(answers.length);
    });

    var again = $("#spAgain");
    if (again) again.addEventListener("click", restart);

    var share = $("#spShare");
    if (share) share.addEventListener("click", function () {
      if (!currentType || !window.DeuktemShare) return;
      window.DeuktemShare.shareResult(sharePayload(currentType));
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
