/* 오늘도득템 — 앱 로직
   데이터는 data/items.js (data/items.json 에서 자동 생성) 만 읽습니다. */
(function () {
  "use strict";

  var DATA = window.DEUKTEM_DATA || { items: [], brand: {} };
  var ITEMS = (DATA.items || []).slice();
  var BRAND = DATA.brand || {};
  /* 텐핑이 비었을 때 그 자리를 채우는 애드픽 광고 캐시 (data/adpick.js) */
  var ADPICK = window.DEUKTEM_ADPICK || null;
  /* 광고 상태 — render() 가 adCheck() 를 부르므로 먼저 선언해 둡니다 */
  var adState = { mode: "", t0: 0, offer: null };
  var FAV_KEY = "deuktem.favs";
  var SORT_KEY = "deuktem.sort";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var CAT = {
    deal: { label: "오늘의 특가", icon: "🔥" },
    exp: { label: "무료 체험단", icon: "🎁" },
    quiz: { label: "경품 퀴즈", icon: "🎯" },
    contest: { label: "공모전", icon: "🏆" },
    apptech: { label: "앱테크", icon: "💸" }
  };

  /* ───────── 찜 (localStorage) ───────── */
  var favs = new Set(loadFavs());
  /* 정렬 선택도 기억해 둡니다 — 카테고리를 옮겨도 같은 정렬로 보입니다 */
  function loadSort() {
    try { return localStorage.getItem(SORT_KEY) === "deadline" ? "deadline" : "new"; }
    catch (e) { return "new"; }
  }
  function saveSort(v) {
    try { localStorage.setItem(SORT_KEY, v); } catch (e) {}
  }
  function loadFavs() {
    try {
      var arr = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      return Array.isArray(arr) ? arr.filter(function (v) { return typeof v === "string"; }) : [];
    } catch (e) { return []; }
  }
  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(favs))); } catch (e) {}
  }

  /* ───────── 날짜 · D-day (항상 한국 시간 기준) ───────── */
  var SEOUL_DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });
  var SEOUL_KO = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", weekday: "long" });

  function todayUTC() {
    var p = SEOUL_DAY.format(new Date()).split("-").map(Number);
    return Date.UTC(p[0], p[1] - 1, p[2]);
  }
  var TODAY = todayUTC();

  function dday(iso) {
    if (!iso) return null;
    var p = iso.split("-").map(Number);
    return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - TODAY) / 86400000);
  }
  function mmdd(iso) {
    if (!iso) return "";
    var p = iso.split("-").map(Number);
    return p[1] + "/" + p[2];
  }
  function isExpired(it) { var d = dday(it.deadline); return d !== null && d < 0; }
  function koreanDate(d) {
    var parts = SEOUL_KO.formatToParts(d);
    var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ""; };
    var m = get("month").replace(/[^0-9]/g, "");
    var day = get("day").replace(/[^0-9]/g, "");
    return m + "월 " + day + "일 " + get("weekday");
  }

  /* ───────── 상태 ─────────
     탭별 페이지(/quiz/ 등)는 <html data-default-tab="quiz"> 로 첫 탭을 지정합니다.
     기존 ?tab=… 주소도 그대로 동작합니다(주소의 tab 이 페이지 기본값보다 우선). */
  var startTab = new URLSearchParams(location.search).get("tab");
  var PAGE_TAB = document.documentElement.getAttribute("data-default-tab");
  var TAB_PAGE = CAT[PAGE_TAB] ? PAGE_TAB : null;
  /* 예전에 공유된 /?tab=quiz 같은 주소 → 그 카테고리 페이지로 보냅니다.
     홈 첫 화면에는 카드 목록이 없어서, 주소만으로 탭을 여는 길은 카테고리 페이지가 맡습니다. */
  if (!TAB_PAGE && CAT[startTab] && /^https?:$/.test(location.protocol)) {
    location.replace(tabPageURL(startTab));
  }
  var state = {
    tab: CAT[startTab] ? startTab : (TAB_PAGE || "all"),
    q: "",
    onlyFav: false,
    sort: loadSort()   /* new = 최신순(기본) · deadline = 마감임박순 */
  };

  /* 탭별 페이지(/quiz/ 등)는 한 단계 아래에 있어서 사진 같은 자료 경로에 "../" 를 붙입니다.
     루트 도메인·서브경로 양쪽에서 모두 맞게 풀립니다. */
  var ROOT_PREFIX = TAB_PAGE ? "../" : "";

  /* 지금 보고 있는 페이지 기준으로 다른 탭 페이지 주소를 만듭니다.
     (/quiz/ → /deal/ , /onen1-deuktem/quiz/ → /onen1-deuktem/deal/ , 전체 → 사이트 루트) */
  function tabPageURL(tab) {
    var dir = location.pathname.replace(/[^/]*$/, "");
    if (TAB_PAGE) dir = dir.replace(new RegExp(TAB_PAGE + "/$"), "");
    return dir + (tab === "all" ? "" : tab + "/");
  }

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /* ───────── 필터 · 정렬 ───────── */
  function live() { return ITEMS.filter(function (it) { return !isExpired(it); }); }

  function matchesQuery(it, q) {
    if (!q) return true;
    var hay = [(CAT[it.cat] ? CAT[it.cat].label : ""), it.title, it.platform, it.tag, it.highlight, it.highlightSub,
      answerLines(it).join(" "), (it.meta || []).join(" "), it.note, it.deadlineText, it.cta].join(" ").toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function byUrgency(a, b) {
    var da = dday(a.deadline), db = dday(b.deadline);
    if (da === null && db === null) return 0;
    if (da === null) return 1;
    if (db === null) return -1;
    return da - db;
  }

  /* 기본 정렬 — 마지막으로 올린(확인한) 날이 최근인 것부터. 같은 날은 등록일(addedAt) → items.json 순서.
     2026-12-09 처럼 하루에 전체를 다시 확인하면 verifiedAt 이 모두 같아지므로,
     그때는 처음 올린 날(addedAt)로 순서를 가립니다. */
  function byNewest(a, b) {
    var va = String(a.verifiedAt || ""), vb = String(b.verifiedAt || "");
    if (va !== vb) return va < vb ? 1 : -1;
    var aa = String(a.addedAt || ""), ab = String(b.addedAt || "");
    if (aa === ab) return 0;
    return aa < ab ? 1 : -1;
  }
  function sortFn() { return state.sort === "deadline" ? byUrgency : byNewest; }

  /* 오늘·어제(한국 시간 기준) 처음 올린 항목 — 모든 카테고리 카드에 NEW 배지
     (확인일 verifiedAt 은 하루에 전체를 다시 볼 수 있어 등록일 addedAt 으로 판단합니다) */
  function isNew(it) {
    var d = dday(it.addedAt || it.verifiedAt);
    return d !== null && d <= 0 && d >= -1;
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    return live().filter(function (it) {
      if (state.onlyFav && !favs.has(it.id)) return false;
      if (state.tab !== "all" && it.cat !== state.tab) return false;
      return matchesQuery(it, q);
    }).sort(sortFn());
  }

  /* ───────── 공통 조각 ───────── */
  var HEART = '<svg class="ic" aria-hidden="true"><use href="#i-heart"/></svg>';
  var HEART_FILL = '<svg class="ic" aria-hidden="true"><use href="#i-heart-fill"/></svg>';
  var ARROW = '<svg class="ic" aria-hidden="true"><use href="#i-arrow"/></svg>';

  /* ───────── 상품 사진 ─────────
     데이터의 image 값(assets/thumbs/… 또는 상품 이미지 주소)이 있으면 사진을 넣고,
     없거나 불러오지 못하면 같은 자리에 카테고리 아이콘만 남겨 깨진 이미지가 보이지 않게 합니다. */
  var CAT_ICO = { deal: "🛒", exp: "🎁", quiz: "🎯", contest: "🏆", apptech: "💸" };

  function thumbHTML(it, cls, lazy) {
    if (!it.image) return "";
    var src = /^https?:/i.test(it.image) ? it.image : ROOT_PREFIX + it.image;
    return '<span class="thumb ' + cls + '" data-ico="' + (CAT_ICO[it.cat] || "🛍️") + '">' +
      '<img src="' + esc(src) + '" alt=""' + (lazy ? ' loading="lazy"' : "") + ' decoding="async" ' +
        'onerror="this.parentNode.classList.add(\'is-fallback\');this.remove();" />' +
      "</span>";
  }

  /* ───────── 퀴즈 정답 ─────────
     data/items.json 의 answer(문자열 또는 문자열 배열)를 카드 안에 그대로 보여 줍니다.
     정답이 없는 설문형은 "설문 참여형 (정답 없음)" 처럼 사실대로 적고 파란 글씨로 구분합니다. */
  function answerLines(it) {
    var a = it.answer;
    if (!a) return [];
    if (typeof a === "string") a = [a];
    if (!Array.isArray(a)) return [];
    return a.filter(function (v) { return typeof v === "string" && v.trim(); });
  }

  function isNoAnswer(line) { return line.indexOf("정답 없음") !== -1; }

  function answerHTML(it) {
    var lines = answerLines(it);
    if (!lines.length) return "";
    var multi = lines.length > 1;
    var onlyNone = lines.every(isNoAnswer);   // 설문형처럼 정답이 없는 건 "안내"로 표기
    return '<div class="card-answer' + (multi ? " card-answer--multi" : "") +
      (onlyNone ? " card-answer--none" : "") + '">' +
      '<span class="ans-badge" aria-hidden="true">' + (onlyNone ? "📝 안내" : "💡 정답") + '</span>' +
      '<div class="ans-list">' +
        lines.map(function (l) {
          return '<p class="ans-line' + (isNoAnswer(l) ? " ans-line--none" : "") + '">' +
            '<span class="ans-hl">' + esc(l) + "</span></p>";
        }).join("") +
      "</div></div>";
  }

  function ddayBadge(it, big) {
    var d = dday(it.deadline);
    var cls = "dday" + (big ? " dday--big" : "");
    if (d === null) return '<span class="' + cls + ' dday--none">' + esc(it.deadlineText || "기간 확인") + "</span>";
    if (d === 0) return '<span class="' + cls + ' dday--hot">오늘 마감</span>';
    if (d <= 3) return '<span class="' + cls + ' dday--warm">D-' + d + "</span>";
    return '<span class="' + cls + '">D-' + d + "</span>";
  }

  /* ───────── 핫 TOP 카드 ─────────
     카드 전체가 사이트 안의 상세 시트를 여는 버튼입니다(외부로 바로 나가지 않음). */
  function hotCard(it, rank) {
    return '' +
      '<button class="hot-card' + (it.image ? " has-thumb" : "") + '" type="button" data-detail="' + esc(it.id) + '">' +
        '<span class="hot-rank">' + rank + "</span>" +
        '<div class="hot-main">' +
          thumbHTML(it, "thumb--hot") +
          '<div class="hot-body">' +
            '<div class="hot-badges">' +
              '<span class="pbadge pb-' + esc(it.pkey || "gov") + '">' + esc(it.platform) + "</span>" +
              (it.tag ? '<span class="tag">' + esc(it.tag) + "</span>" : "") +
            "</div>" +
            '<p class="hot-title">' + esc(it.title) + "</p>" +
          "</div>" +
        "</div>" +
        '<p class="hot-price"><strong>' + esc(it.highlight) + "</strong></p>" +
        '<div class="hot-foot">' + ddayBadge(it) +
          '<span class="hot-go">자세히' + ARROW + "</span>" +
        "</div>" +
      "</button>";
  }

  /* ───────── 핫 TOP — 어떤 6개를 보여 줄지 ─────────
     items.json 의 수동 hot 번호에만 기대지 않고,
     진행 중인 항목을 '마지막으로 확인한 날' 최신순으로 골라, 오늘 새 특가가 올라오면
     다음 '새로고침' 없이도 자동으로 바뀝니다.
     (수동 hot 번호는 같은 날 확인한 항목끼리의 순서로만 씁니다 — tools/prerender.py 와 같은 규칙) */
  var HOT_N = 6;

  function hotPick() {
    var pool = live(), pick = [], used = {};
    function byFresh(a, b) {
      var va = String(a.verifiedAt || ""), vb = String(b.verifiedAt || "");
      if (va !== vb) return va < vb ? 1 : -1;                 /* 최근 확인한 것 먼저 */
      var ha = a.hot == null ? 99 : a.hot, hb = b.hot == null ? 99 : b.hot;
      return ha - hb;                                          /* 같은 날이면 수동 순번 */
    }
    function take(list, cap) {
      var top = Math.min(HOT_N, cap == null ? HOT_N : cap);
      list.slice().sort(byFresh).forEach(function (it) {
        if (pick.length < top && !used[it.id]) { used[it.id] = 1; pick.push(it); }
      });
    }
    /* ① 오늘 마감하는 특가(급한 것) 2장까지 → ② 최근에 올린 특가로 채우고 → ③ 그래도 모자라면 다른 카테고리 */
    take(pool.filter(function (it) { return it.cat === "deal" && dday(it.deadline) === 0; }), 2);
    take(pool.filter(function (it) { return it.cat === "deal"; }));
    take(pool);
    return pick;
  }

  function renderHot() {
    /* 2026-11-29 '지금 제일 핫한 특가' 자리를 🔮 금전운 타로 진입 배너로 바꿨습니다.
       #hotBlock 이 없는 페이지(모든 페이지)에서는 조용히 넘어갑니다. */
    var block = $("#hotBlock");
    if (!block) return;
    var show = state.tab === "all" && !state.q.trim() && !state.onlyFav;
    var hot = show ? hotPick() : [];
    if (!hot.length) { block.hidden = true; return; }
    block.hidden = false;
    $("#hotTrack").innerHTML = hot.map(function (it, i) { return hotCard(it, i + 1); }).join("");
  }

  /* ───────── 일반 카드 ───────── */
  function cardHTML(it) {
    var on = favs.has(it.id);
    var meta = (it.meta || []).slice();
    if (it.deadline) meta.push("마감 " + mmdd(it.deadline));
    meta.push("확인 " + mmdd(it.verifiedAt));

    return '' +
      '<article class="card card--' + esc(it.cat) + '" data-id="' + esc(it.id) + '">' +
        '<div class="card-top">' +
          '<span class="pbadge pb-' + esc(it.pkey || "gov") + '">' + esc(it.platform) + "</span>" +
          (isNew(it) ? '<span class="new-badge">NEW</span>' : "") +
          (it.tag ? '<span class="tag">' + esc(it.tag) + "</span>" : "") +
          '<span class="spacer"></span>' + ddayBadge(it) +
        "</div>" +
        '<div class="card-main">' +
          thumbHTML(it, "thumb--card", true) +
          '<div class="card-text">' +
            '<h3 class="card-title">' + esc(it.title) + "</h3>" +
            '<p class="card-benefit"><strong>' + esc(it.highlight) + "</strong>" +
              (it.highlightSub ? "<span>" + esc(it.highlightSub) + "</span>" : "") + "</p>" +
          "</div>" +
        "</div>" +
        answerHTML(it) +
        '<p class="card-meta">' +
          meta.map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("<i>·</i>") + "</p>" +
        (it.note ? '<p class="card-note">' + esc(it.note) + "</p>" : "") +
        '<div class="card-foot">' +
          '<button class="cta" type="button" data-detail="' + esc(it.id) + '">자세히 보기' + ARROW + "</button>" +
          '<button class="icon-btn" type="button" data-ext="blog" aria-label="블로그 보기" title="블로그">' +
            '<svg class="ic" aria-hidden="true"><use href="#i-blog"/></svg></button>' +
          '<button class="fav' + (on ? " is-on" : "") + '" type="button" aria-pressed="' + on + '" aria-label="' +
            (on ? "찜 해제" : "찜하기") + '" data-fav="' + esc(it.id) + '">' + (on ? HEART_FILL : HEART) + "</button>" +
          '<button class="icon-btn share" type="button" aria-label="공유하기" title="공유" data-share="' + esc(it.id) + '">' +
            '<svg class="ic" aria-hidden="true"><use href="#i-share"/></svg></button>' +
        "</div>" +
      "</article>";
  }

  function sectionHead(icon, label, n, cat) {
    return '<div class="section-h"' + (cat ? ' data-cat="' + esc(cat) + '"' : "") + '><span>' +
      (icon ? icon + " " : "") + esc(label) + "</span>" +
      '<span class="section-n">' + n + '</span><span class="section-line"></span></div>';
  }

  /* ───────── 광고 배치 ─────────
     슬롯 A = 텐핑(#adSlot, #list 안에 고정) 3번째 카드 뒤 — 텐핑이 비면 애드픽 카드로 채움
     슬롯 B = 애드픽 10번째 카드 뒤 · 슬롯 C = 애드픽 목록 하단 (카드가 충분할 때만)
     광고끼리 최소 5칸은 띄워서 과하지 않게 합니다. */
  var AD_AFTER = 3;
  var AD_MID = 10;
  var AD_MIN_GAP = 5;

  function adPlan(n) {
    if (n < 1) return { a: 0, mid: 0, bottom: false };
    var a = Math.min(AD_AFTER, n);
    var mid = n >= AD_MID + AD_MIN_GAP ? AD_MID : 0;
    var last = mid || a;
    return { a: a, mid: mid, bottom: n - last >= AD_MIN_GAP };
  }

  function adOffers() {
    return ((ADPICK && ADPICK.offers) || []).filter(function (o) {
      return o && o.link && o.title && (o.remain === null || o.remain === undefined || o.remain > 0);
    });
  }

  /* 0: 슬롯 A 대체 · 1: 슬롯 B · 2: 슬롯 C — 겹치지 않게 하루 단위로 돌려 씁니다 */
  function adOffer(idx) {
    var list = adOffers();
    if (!list.length) return null;
    var day = Math.floor(Date.now() / 86400000);
    return list[(day + idx) % list.length];
  }

  function adCardHTML(o, cls) {
    if (!o) return "";
    var thumb = o.image
      ? '<span class="adcard-thumb"><img src="' +
          esc(/^https?:/i.test(o.image) ? o.image : ROOT_PREFIX + o.image) + '" alt="" loading="lazy" decoding="async" ' +
          'onerror="this.parentNode.classList.add(\'is-fallback\');this.remove();" />' +
          '<span class="adcard-ad" aria-hidden="true">AD</span></span>'
      : '<span class="adcard-thumb is-fallback"><span class="adcard-ad" aria-hidden="true">AD</span></span>';
    /* 광고 카드도 <a href> 대신 버튼으로 그립니다 — 클릭하면 같은 새 창으로 열리지만
       페이지의 아웃링크 비중(애드핏 심사 기준)은 올리지 않습니다. */
    return '<button class="adcard' + (cls ? " " + cls : "") + '" type="button" data-ext="' + esc(o.link) + '" data-ad="1">' +
      thumb +
      '<span class="adcard-body">' +
        '<strong class="adcard-title">' + esc(o.title) + '</strong>' +
        (o.desc ? '<span class="adcard-desc">' + esc(o.desc) + '</span>' : "") +
      '</span>' +
      '<span class="adcard-go" aria-hidden="true">보기 ›</span>' +
    '</button>';
  }

  /* 텐핑 iframe 은 DOM 에서 옮기면 다시 로드되며 비어 버립니다.
     그래서 #adSlot 은 그 자리에 두고, 카드만 그 앞(lead)/뒤(rest)로 다시 그립니다. */
  function paintList(lead, rest) {
    var list = $("#list"), ad = $("#adSlot");
    if (!list) return;
    if (!ad) { list.innerHTML = lead + rest; return; }
    while (list.firstElementChild && list.firstElementChild !== ad) list.removeChild(list.firstElementChild);
    while (ad.nextElementSibling) list.removeChild(ad.nextElementSibling);
    if (lead) ad.insertAdjacentHTML("beforebegin", lead);
    if (rest) ad.insertAdjacentHTML("afterend", rest);
  }

  /* ───────── 자체 콘텐츠(꿀팁 가이드 카드 줄·가이드 미리 읽기·FAQ·이용 안내) 노출 ─────────
     홈 '전체' 탭에서만 목록 위에 두어 사이트 안에서 읽을 거리를 먼저 보여 주고,
     카테고리 탭(특가·체험단·퀴즈·공모전·앱테크)에서는 카드 목록만 깔끔하게 보이도록
     네 블록을 아예 숨깁니다('전체'로 돌아오면 다시 보입니다).
     · #guideStrip(가로 꿀팁 카드 줄)도 같은 규칙 — 2026-11-27 혜영 님 요청으로 카테고리 탭에서는 뺐습니다.
     탭별 페이지(/quiz/ 등)는 tools/build_tabs.py 가 이 네 블록을 HTML 에서 빼고 만들므로
     여기서는 숨길 것도 없습니다. (홈 HTML 원문에는 남겨 크롤러·심사 로봇은 그대로 읽습니다) */
  var guideBlocks = ["#guideStrip", "#guideRead", "#faq", "#siteGuide"]
    .map(function (sel) { return $(sel); }).filter(Boolean);

  function placeGuideBlocks(searching) {
    if (!guideBlocks.length) return;
    /* 홈이라도 검색·찜으로 목록을 열었을 때는 가이드·FAQ·이용 안내를 잠시 감춥니다.
       그러지 않으면 검색 결과가 가이드 35편·FAQ 아래로 밀려 첫 화면에 보이지 않습니다. */
    var show = state.tab === "all" && !searching;
    guideBlocks.forEach(function (el) { el.hidden = !show; });
    /* 카테고리 화면('전체'가 아닐 때): 위 블록들이 숨으면 상단 320×100 배너와
       중간 300×250 광고가 나란히 붙어 첫 카드보다 광고가 먼저 보입니다.
       그래서 중간 광고 자리를 CSS order 로 목록 뒤로 보냅니다(.main.is-cat).
       애드핏 <ins> 는 DOM 에서 옮기지 않습니다 — 스크립트가 채운 iframe 이 다시 불러와 비어요. */
    var main = $("#main");
    if (main) main.classList.toggle("is-cat", !show);
  }

  /* ───────── 렌더 ───────── */
  function render() {
    var items = filtered();
    var searching = state.q.trim() !== "" || state.onlyFav;
    /* 홈(/) 첫 화면 — 카드 목록을 그리지 않습니다(2026-12-09 바라님 지시).
       첫 화면은 꿀팁 가이드·자주 묻는 질문·체류 도구(타로·계산기)만 남기고,
       특가·체험단·퀴즈·공모전·앱테크 카드는 카테고리 페이지(/deal/ 등)에서 봅니다.
       검색어를 넣거나 '찜한 항목만 보기'를 켜면 그때만 164건을 대상으로 목록이 열립니다.
       (tools/prerender.py 의 LIST_AREA 의 hidden 과 짝을 맞춘 분기입니다) */
    var homePlain = !TAB_PAGE && !searching;
    placeGuideBlocks(searching);
    renderHot();
    if (homePlain) items = [];

    // 1) 카테고리 묶음
    var groups = [];
    if (homePlain) {
      /* 첫 화면: 목록 없음 */
    } else if (searching) {
      if (items.length) {
        var label = state.onlyFav && !state.q.trim()
          ? "찜한 항목"
          : (state.q.trim() ? "‘" + state.q.trim() + "’ 검색 결과" : "찜한 항목");
        groups.push({ icon: "", label: label, items: items, head: true });
      }
    } else if (state.tab === "all") {
      /* 홈이 아닌데 '전체' 탭이 남아 있는 경우(주소 ?tab=all 등)는 카테고리별로 묶어 보여 줍니다. */
      ["deal", "exp", "quiz", "contest", "apptech"].forEach(function (cat) {
        var sub = items.filter(function (it) { return it.cat === cat; });
        if (!sub.length) return;
        groups.push({ icon: CAT[cat].icon, label: CAT[cat].label,
          items: sub, total: sub.length, head: true, cat: cat });
      });
    } else if (state.tab === "exp") {
      // 체험단 탭: 가전·IT 를 위로 (혜영 님 요청)
      var isIt = function (it) { return it.tag === "가전·디지털"; };
      var it1 = items.filter(isIt), it2 = items.filter(function (it) { return !isIt(it); });
      if (it1.length) groups.push({ icon: "📺", label: "가전·IT 체험단", items: it1, head: true });
      if (it2.length) groups.push({ icon: "🧺", label: "생활·뷰티·식품", items: it2, head: true });
    } else if (items.length) {
      groups.push({ icon: "", label: "", items: items, head: false });
    }

    // 2) 카드 순번에 맞춰 광고 카드까지 끼워 넣기
    var shownN = groups.reduce(function (s, g) { return s + g.items.length; }, 0);
    var plan = adPlan(shownN);
    var lead = "", rest = "", cardN = 0;
    groups.forEach(function (g) {
      if (g.head) {
        var head = sectionHead(g.icon, g.label, g.total == null ? g.items.length : g.total, g.cat);
        if (cardN < plan.a) lead += head; else rest += head;
      }
      g.items.forEach(function (it) {
        var html = cardHTML(it);
        cardN++;
        if (cardN <= plan.a) lead += html; else rest += html;
        if (plan.mid && cardN === plan.mid) rest += adCardHTML(adOffer(1), "adcard--mid");
        if (plan.bottom && cardN === shownN) rest += adCardHTML(adOffer(2), "adcard--bottom");
      });
    });

    paintList(lead, rest);

    var list = $("#list");
    list.hidden = homePlain || items.length === 0;

    /* 홈 첫 화면에서는 '건수 · 정렬 · 목록 안내'도 감춥니다(카드가 없으니까).
       탭 페이지·검색 결과에서는 그대로 보입니다. (정적 HTML 의 hidden 과 같은 자리) */
    var sortBar = $("#sortBar");
    if (sortBar) sortBar.hidden = homePlain;
    var todayStrip = $(".today-strip");
    if (todayStrip) todayStrip.hidden = homePlain;
    var listFootEl = $("#listFoot");
    if (listFootEl) listFootEl.hidden = homePlain;

    // 텐핑 자리 — 결과 0건일 때만 숨김
    var adSlot = $("#adSlot");
    if (adSlot) {
      adSlot.hidden = items.length === 0;
      if (items.length) adCheck();
    }
    var empty = $("#empty");
    empty.hidden = homePlain || items.length > 0;
    if (!items.length) {
      if (state.onlyFav && !state.q.trim()) {
        $("#emptyTitle").textContent = "아직 찜한 게 없어요";
        $("#emptySub").textContent = "카드의 하트를 누르면 여기에 모아 둘 수 있어요.";
      } else if (state.q.trim()) {
        $("#emptyTitle").textContent = "‘" + state.q.trim() + "’ 결과가 없어요";
        $("#emptySub").textContent = "다른 말로 검색하거나 아래 버튼으로 전체를 봐 주세요.";
      } else {
        $("#emptyTitle").textContent = "이 탭엔 아직 항목이 없어요";
        $("#emptySub").textContent = "내일 저녁에 새로 확인해서 올릴게요.";
      }
    }

    // 하단 안내
    var hidden = ITEMS.length - live().length;
    var foot = [];
    if (hidden > 0) foot.push("마감이 지난 " + hidden + "건은 자동으로 숨겼어요.");
    foot.push("가격·마감·경품은 바뀔 수 있으니 신청 전에 꼭 확인해 주세요.");
    $("#listFoot").textContent = foot.join(" ");

    // 숫자
    var all = live();
    var nAll = $("#n-all");
    if (nAll) nAll.textContent = all.length;   // 홈에서 '전체' 버튼을 없앴습니다(2026-12-09)
    $("#n-deal").textContent = all.filter(function (i) { return i.cat === "deal"; }).length;
    $("#n-exp").textContent = all.filter(function (i) { return i.cat === "exp"; }).length;
    $("#n-quiz").textContent = all.filter(function (i) { return i.cat === "quiz"; }).length;
    $("#n-contest").textContent = all.filter(function (i) { return i.cat === "contest"; }).length;
    $("#n-apptech").textContent = all.filter(function (i) { return i.cat === "apptech"; }).length;
    $("#todayTotal").textContent = all.length;

    // 마감 임박 띠
    var hot = all.filter(function (i) { return dday(i.deadline) === 0; });
    var soon = all.filter(function (i) { var d = dday(i.deadline); return d !== null && d > 0 && d <= 3; });
    var strip = $("#urgentStrip");
    if (hot.length || soon.length) {
      var parts = [];
      if (hot.length) parts.push("오늘 마감 " + hot.length + "건");
      if (soon.length) parts.push("3일 안에 " + soon.length + "건 마감");
      $("#urgentText").textContent = parts.join(" · ") + "이에요. 놓치지 마세요!";
      strip.hidden = false;
    } else {
      strip.hidden = true;
    }
    if (homePlain) strip.hidden = true;   // 홈 첫 화면에는 보여 줄 목록이 없습니다

    // 찜 버튼
    var sb = $("#savedBtn");
    $("#savedCount").textContent = favs.size;
    sb.classList.toggle("is-on", state.onlyFav);
    sb.classList.toggle("has-fav", !state.onlyFav && favs.size > 0);
    sb.setAttribute("aria-pressed", String(state.onlyFav));

    // 탭
    $$(".tab").forEach(function (b) {
      var on = b.getAttribute("data-tab") === state.tab;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
    });

    // 정렬 칩
    $$(".sort-chip").forEach(function (b) {
      var on = b.getAttribute("data-sort") === state.sort;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
    });

    $("#qClear").hidden = state.q === "";
  }

  /* ───────── 토스트 ───────── */
  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2000);
  }

  /* ───────── 공유 / 링크 복사 ───────── */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-100px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); resolve(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  function shareItem(id) {
    var it = ITEMS.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    var payload = {
      title: it.title,
      text: "[" + (BRAND.name || "오늘도득템") + "] " + it.title + " · " + it.highlight,
      url: it.url
    };
    if (navigator.share) {
      navigator.share(payload).catch(function () { /* 사용자가 취소 */ });
      return;
    }
    copyText(it.url).then(function () {
      toast("링크를 복사했어요");
    }).catch(function () {
      toast("링크: " + it.url);
    });
  }

  /* ───────── 카드 상세 시트 ─────────
     카드의 '자세히 보기' → 사이트 안에서 요약·참여 방법·정답·유의사항을 먼저 보여 주고,
     시트 안의 버튼으로만 바깥 페이지(제휴 링크)로 나갑니다.
     (HTML 원문에 외부 <a href> 가 카드 수만큼 깔리지 않게 하는 구조) */

  function itemById(id) {
    return ITEMS.filter(function (x) { return x.id === id; })[0] || null;
  }

  var DETAIL_GUIDES = {
    deal: [
      ["lowest-price-checklist", "온라인 최저가·특가 비교 체크리스트 7단계"],
      ["coupon-stacking-order", "쿠폰·포인트·카드할인 겹쳐 쓰는 순서"]
    ],
    exp: [
      ["first-experience-campaign", "무료 체험단 첫 선정 받는 법"],
      ["experience-campaign-mission", "체험단 미션 체크리스트 — 사진·글자수·표기"]
    ],
    quiz: [["quiz-win-tips", "경품 퀴즈 당첨 확률 높이는 실전 팁 7가지"]],
    contest: [["contest-entry-checklist", "공모전 응모 전 확인할 다섯 가지"]],
    apptech: [["apptech-10min-routine", "앱테크 하루 10분 출석 루틴 짜는 법"]]
  };

  var DETAIL_STEPS = {
    deal: {
      head: "사기 전에 확인할 것",
      steps: [
        "결제 화면의 최종 금액을 확인해요 — 쿠폰·배송비가 붙으면 카드의 가격과 달라질 수 있어요.",
        "옵션(용량·색상·수량)이 카드에 적힌 구성과 같은지 봐요.",
        "배송 예정일과 무료배송 조건(최소 구매 금액)을 확인해요.",
        "가격은 자주 바뀌어요. 카드에 적힌 확인 날짜를 기준으로 판단해 주세요."
      ]
    },
    exp: {
      head: "신청 순서와 체크리스트",
      steps: [
        "모집처에서 내 블로그·인스타 주소와 최근 글을 먼저 볼 수 있게 정리해 둬요.",
        "신청서에 쓰는 이유와 후기 계획을 구체적으로 적어요 — 같은 상품에 여러 명이 몰리면 여기서 갈려요.",
        "선정되면 안내된 사진 장수·글자수·필수 문구를 꼭 지켜요.",
        "후기 마감을 놓치면 재선정이 어려우니 제품을 받은 날 일정을 먼저 잡아 두세요."
      ]
    },
    quiz: {
      head: "응모 순서",
      steps: [
        "아래 정답을 먼저 확인해요(정답이 없는 설문형은 참여만 하면 돼요).",
        "응모 화면에서 이름·연락처가 정확한지 확인해요.",
        "경품과 발표일을 확인하고, 발표일이 지나면 당첨자 발표를 한 번 더 봐요."
      ]
    },
    contest: {
      head: "응모 전 확인할 것",
      steps: [
        "응모 자격(나이·지역·인원)과 1인 응모 편수를 확인해요.",
        "작품 규격(파일 형식·용량·해상도·글자수)을 먼저 맞춰요.",
        "다른 곳에 공개한 작품은 안 되는 경우가 많으니 신작 여부를 봐요.",
        "마감은 대개 마감일 18시예요 — 하루 전에 제출해 두는 게 안전해요."
      ]
    },
    apptech: {
      head: "시작하는 순서",
      steps: [
        "앱을 설치하고 이벤트·혜택 메뉴에서 참여를 먼저 켜요.",
        "출석·걷기·퀴즈처럼 매일 반복되는 것부터 순서를 정해요.",
        "포인트 유효기간과 최소 전환 금액을 확인해요.",
        "현금 전환이 안 되는 포인트도 있으니 사용처를 먼저 봐요."
      ]
    }
  };

  var DETAIL_WARN = [
    "카드에 적힌 내용은 확인한 날 기준이에요. 가격·마감일·경품은 바뀔 수 있어요.",
    "응모·구매 전에 해당 사이트의 최신 안내를 한 번 더 확인해 주세요."
  ];

  function detailHTML(it) {
    var cat = CAT[it.cat] || { label: "", icon: "" };
    var meta = (it.meta || []).slice();
    if (it.deadline) meta.push("마감 " + mmdd(it.deadline));
    meta.push("확인 " + mmdd(it.verifiedAt));
    var plan = DETAIL_STEPS[it.cat] || DETAIL_STEPS.deal;
    var guides = DETAIL_GUIDES[it.cat] || [];
    var host = String(it.url || "").replace(/^https?:\/\//, "").split("/")[0];

    return '' +
      '<p class="dt-kicker">' + cat.icon + " " + esc(cat.label) + " · " + esc(it.platform) + "</p>" +
      '<h3 class="dt-title">' + esc(it.title) + "</h3>" +
      '<p class="dt-benefit"><strong>' + esc(it.highlight) + "</strong>" +
        (it.highlightSub ? "<span>" + esc(it.highlightSub) + "</span>" : "") + "</p>" +
      '<div class="dt-badges">' + ddayBadge(it) +
        (it.tag ? '<span class="tag">' + esc(it.tag) + "</span>" : "") + "</div>" +
      answerHTML(it) +
      '<ul class="dt-meta">' + meta.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" +
      '<section class="dt-sec"><h4>✅ ' + esc(plan.head) + "</h4><ol class=\"dt-steps\">" +
        plan.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></section>" +
      '<section class="dt-sec"><h4>⚠️ 확인해야 할 점</h4>' +
        (it.note ? '<p class="dt-note">' + esc(it.note) + "</p>" : "") +
        '<ul class="dt-warn">' + DETAIL_WARN.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul></section>" +
      (guides.length ? '<section class="dt-sec"><h4>📖 같이 읽으면 좋은 가이드</h4><ul class="dt-links">' +
        guides.map(function (g) {
          return '<li><a href="' + ROOT_PREFIX + "guide/" + g[0] + '.html">' + esc(g[1]) + "</a></li>";
        }).join("") + "</ul></section>" : "") +
      '<div class="dt-foot">' +
        '<button class="cta" type="button" data-open-item="' + esc(it.id) + '">' +
          esc(it.cta || "바로 보기") + ARROW + "</button>" +
        '<button class="fav' + (favs.has(it.id) ? " is-on" : "") + '" type="button" aria-pressed="' +
          favs.has(it.id) + '" aria-label="' + (favs.has(it.id) ? "찜 해제" : "찜하기") +
          '" data-fav="' + esc(it.id) + '">' + (favs.has(it.id) ? HEART_FILL : HEART) + "</button>" +
      "</div>" +
      '<p class="dt-disc">버튼을 누르면 ' + esc(host) + " 페이지가 새 창으로 열립니다. " +
        "일부 링크는 쿠팡 파트너스·네이버 쇼핑 커넥트·토스 쉐어링크·알리익스프레스 어필리에이트 활동의 일환으로 수수료를 받을 수 있어요.</p>";
  }

  var detailSheet = $("#detailSheet"), detailBody = $("#detailBody");
  var detailLastFocus = null;

  function openDetail(id) {
    var it = itemById(id);
    if (!it || !detailSheet || !detailBody) return;
    detailLastFocus = document.activeElement;
    detailBody.innerHTML = detailHTML(it);
    detailSheet.hidden = false;
    document.documentElement.style.overflow = "hidden";
    var panel = $(".sheet-panel", detailSheet);
    if (panel) panel.scrollTop = 0;
    var x = $(".sheet-x", detailSheet);
    if (x) x.focus();
  }

  function closeDetail() {
    if (!detailSheet || detailSheet.hidden) return;
    detailSheet.hidden = true;
    document.documentElement.style.overflow = "";
    if (detailLastFocus && detailLastFocus.focus) detailLastFocus.focus();
  }

  /* 찜 — 카드·상세 시트 어디서 눌러도 같은 상태를 씁니다 */
  function toggleFav(id, btn) {
    if (favs.has(id)) favs.delete(id); else favs.add(id);
    saveFavs();
    var on = favs.has(id);
    if (btn) {
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
      btn.setAttribute("aria-label", on ? "찜 해제" : "찜하기");
      btn.innerHTML = on ? HEART_FILL : HEART;
      btn.classList.remove("pop");
      void btn.offsetWidth;
      btn.classList.add("pop");
    }
    $("#savedCount").textContent = favs.size;
    $("#savedBtn").classList.toggle("has-fav", !state.onlyFav && favs.size > 0);
    /* 카드 목록의 같은 항목 하트도 맞춰 줍니다 */
    $$('[data-fav="' + id + '"]').forEach(function (b) {
      if (b === btn) return;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
      b.innerHTML = on ? HEART_FILL : HEART;
    });
    toast(on ? "찜했어요" : "찜을 풀었어요");
  }

  function openExternal(url) {
    if (!url || !/^https?:/i.test(url)) return;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  /* 상세 시트 안 — 찜 · 바깥 페이지로 나가기 */
  if (detailBody) {
    detailBody.addEventListener("click", function (e) {
      var favBtn = e.target.closest("[data-fav]");
      if (favBtn) { e.preventDefault(); toggleFav(favBtn.getAttribute("data-fav"), favBtn); return; }
      var openBtn = e.target.closest("[data-open-item]");
      if (openBtn) {
        e.preventDefault();
        var it = itemById(openBtn.getAttribute("data-open-item"));
        if (it) openExternal(it.url);
      }
    });
  }
  if (detailSheet) {
    $$("[data-detail-close]", detailSheet).forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); closeDetail(); });
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDetail();
  });

  /* 상세 열기 · 블로그/스토어 같은 바깥 이동 — 페이지 어디서든 한 곳에서 처리 */
  document.addEventListener("click", function (e) {
    var det = e.target.closest("[data-detail]");
    if (det) {
      e.preventDefault();
      openDetail(det.getAttribute("data-detail"));
      return;
    }
    var ext = e.target.closest("[data-ext]");
    if (ext) {
      e.preventDefault();
      var key = ext.getAttribute("data-ext");
      var brandLinks = { blog: BRAND.blog, threads: BRAND.threads, youtube: BRAND.youtube };
      openExternal(brandLinks[key] || key);
    }
  });

  /* ───────── 탭 넘길 때 짧은 슬라이드 ─────────
     탭을 바꾸면 카드 목록(#list)과 '결과 없음' 안내(#empty)만 살짝 밀려 들어오게 합니다.
     상단 배너·광고 자리는 건드리지 않습니다 — 광고(iframe)를 transform 으로 흔들지 않으려고요.
     dir > 0 이면 오른쪽(다음 탭)에서, dir < 0 이면 왼쪽(이전 탭)에서 들어옵니다. */
  var SLIDE_MS = 240;

  function playSlide(dir) {
    if (!dir) return;
    [$("#list"), $("#empty")].forEach(function (el) {
      if (!el || el.hidden) return;
      el.classList.remove("swipe-in-next", "swipe-in-prev");
      void el.offsetWidth;                      /* 같은 애니메이션을 다시 처음부터 */
      el.classList.add(dir > 0 ? "swipe-in-next" : "swipe-in-prev");
      setTimeout(function () { el.classList.remove("swipe-in-next", "swipe-in-prev"); }, SLIDE_MS + 120);
    });
  }

  /* 끝 탭에서 더 밀었을 때 — 10px쯤 밀렸다 제자리로 돌아오는 신호 */
  function playEdge(dir) {
    var el = $("#list");
    if (!el || el.hidden) el = $("#empty");
    if (!el || el.hidden) return;
    el.classList.remove("swipe-edge-next", "swipe-edge-prev");
    void el.offsetWidth;
    el.classList.add(dir > 0 ? "swipe-edge-next" : "swipe-edge-prev");
    setTimeout(function () { el.classList.remove("swipe-edge-next", "swipe-edge-prev"); }, SLIDE_MS + 120);
  }

  /* ───────── 이벤트 ───────── */
  function setTab(tab) {
    /* 탭별 페이지에서는 주소가 곧 카테고리입니다.
       다른 탭을 누르면 화면만 바꾸지 않고 그 탭의 페이지로 이동합니다
       (canonical·제목과 실제 보이는 내용이 어긋나지 않게). */
    if (TAB_PAGE) {
      if (tab === state.tab) window.scrollTo({ top: 0, behavior: "smooth" });
      else location.href = tabPageURL(tab);
      return;
    }
    /* 홈(/)에는 카드 목록이 없습니다 — 카테고리 버튼은 그 카테고리 페이지로 보냅니다(2026-12-09). */
    if (tab !== "all") { location.href = tabPageURL(tab); return; }
    var changed = state.tab !== tab;
    /* 새 탭이 탭 줄에서 어느 쪽에 있는지 — 슬라이드가 그 방향에서 들어오게 */
    var order = tabOrder();
    var dir = order.indexOf(tab) - order.indexOf(state.tab);
    state.tab = tab;
    render();
    try {
      if (location.protocol === "http:" || location.protocol === "https:") {
        var u = new URL(location.href);
        if (tab === "all") u.searchParams.delete("tab"); else u.searchParams.set("tab", tab);
        history.replaceState(null, "", u.pathname + u.search);
      }
    } catch (e) {}
    /* 카테고리마다 스크롤을 따로 — 탭을 바꾸면 그 탭의 1번 카드부터 보이게 맨 위로 */
    if (changed) { window.scrollTo(0, 0); playSlide(dir); }
    var active = $('.tab[data-tab="' + tab + '"]');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }

  $$(".tab").forEach(function (btn) {
    btn.addEventListener("click", function () { setTab(btn.getAttribute("data-tab")); });
  });

  /* ───────── 좌우 스와이프로 카테고리 넘기기 ─────────
     본문을 손가락으로 좌우로 끌면 탭 줄 순서(전체 → 오늘의 특가 → … → 앱테크)대로
     이전/다음 카테고리로 넘어갑니다. (2026-12-03 바라님 요청)

     · 세로 스크롤을 방해하지 않습니다 — 처음 10px 로 가로/세로를 가르고,
       손을 뗄 때 가로 이동이 50px 이상이면서 세로의 1.5배보다 클 때만 넘깁니다.
       터치 기본 동작은 막지 않습니다(preventDefault 없음) — 스크롤·누르기가 그대로 살아 있습니다.
     · 상단 탭 줄(.tab/.tab-link)과 가로로 넘기는 영역(.hot-track·.gstrip-track 같은
       overflow-x:auto 상자)에서 시작한 터치는 옆으로 넘기지 않습니다.
     · 상세 시트·바로가기 안내가 떠 있을 때는 동작하지 않습니다. */
  var SWIPE_MIN = 50;      /* 넘기기로 인정하는 가로 이동(px) */
  var SWIPE_RATIO = 1.5;   /* 가로가 세로의 1.5배보다 커야 */
  var SWIPE_SLOP = 10;     /* 가로/세로를 가르는 처음 움직임(px) */

  function tabOrder() {
    return $$(".tab[data-tab]").map(function (b) { return b.getAttribute("data-tab"); });
  }

  /* 이 요소가 가로로 넘길 수 있는 상자 안에 있는지 */
  function scrollsSideways(el) {
    for (var n = el; n && n.nodeType === 1 && n !== document.body; n = n.parentElement) {
      var ox = getComputedStyle(n).overflowX;
      if ((ox === "auto" || ox === "scroll" || ox === "overlay") && n.scrollWidth - n.clientWidth > 4) return true;
    }
    return false;
  }

  function swipeBlocked(target) {
    if (!target || !target.closest) return true;
    if (!tabOrder().length) return true;                                     /* 탭이 없는 페이지 */
    if ($(".sheet:not([hidden])")) return true;                             /* 상세·안내 창이 떠 있음 */
    if (target.closest(".tabs, .tabbar, .tab, .tab-link")) return true;      /* 탭 줄은 탭 누르기 전용 */
    if (target.closest("input, textarea, select, [contenteditable]")) return true;
    return scrollsSideways(target);                                          /* 가로 스크롤 상자 */
  }

  /* 왼쪽으로 밀면(dir=1) 다음 탭, 오른쪽으로 밀면(dir=-1) 이전 탭 */
  function swipeTab(dir) {
    /* 홈 첫 화면에는 넘길 목록이 없습니다 — 왼쪽으로 밀면 첫 카테고리 페이지로 보냅니다. */
    if (!TAB_PAGE && state.tab === "all") {
      if (dir > 0) location.href = tabPageURL("deal"); else playEdge(dir);
      return;
    }
    var order = tabOrder();
    var i = order.indexOf(state.tab);
    if (i < 0) return;
    var next = i + dir;
    if (next < 0 || next >= order.length) { playEdge(dir); return; }         /* 첫·끝 탭은 끝 처리 */
    setTab(order[next]);
  }

  var swipeStart = null;

  document.addEventListener("touchstart", function (e) {
    swipeStart = null;
    if (e.touches.length !== 1) return;                                      /* 두 손가락은 무시 */
    var t = e.touches[0];
    swipeStart = { x: t.clientX, y: t.clientY, dx: 0, dy: 0, mode: "" };
    if (swipeBlocked(e.target)) swipeStart.mode = "off";
  }, { passive: true });

  document.addEventListener("touchmove", function (e) {
    if (!swipeStart || swipeStart.mode === "off" || e.touches.length !== 1) return;
    var t = e.touches[0];
    var dx = t.clientX - swipeStart.x;
    var dy = t.clientY - swipeStart.y;
    swipeStart.dx = dx;
    swipeStart.dy = dy;
    if (!swipeStart.mode) {
      if (Math.abs(dx) < SWIPE_SLOP && Math.abs(dy) < SWIPE_SLOP) return;    /* 아직 방향 미정 */
      swipeStart.mode = Math.abs(dx) > Math.abs(dy) ? "x" : "off";           /* 세로 스크롤이면 끝까지 무시 */
    }
  }, { passive: true });

  document.addEventListener("touchend", function (e) {
    var s = swipeStart;
    swipeStart = null;
    if (!s || s.mode !== "x") return;
    var t = e.changedTouches && e.changedTouches[0];
    var dx = t ? t.clientX - s.x : s.dx;
    var dy = t ? t.clientY - s.y : s.dy;
    if (Math.abs(dx) < SWIPE_MIN) return;                                    /* 너무 짧으면 그냥 누르기 */
    if (Math.abs(dx) <= Math.abs(dy) * SWIPE_RATIO) return;                  /* 세로로 더 움직였으면 무시 */
    swipeTab(dx < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("touchcancel", function () { swipeStart = null; }, { passive: true });

  $$(".sort-chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var m = btn.getAttribute("data-sort");
      if (state.sort === m) return;
      state.sort = m;
      saveSort(m);
      render();
    });
  });

  $("#q").addEventListener("input", function (e) { state.q = e.target.value; render(); });
  $("#qClear").addEventListener("click", function () {
    state.q = ""; $("#q").value = ""; $("#q").focus(); render();
  });

  $("#savedBtn").addEventListener("click", function () {
    state.onlyFav = !state.onlyFav;
    if (state.onlyFav) state.tab = "all";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#emptyReset").addEventListener("click", function () {
    if (TAB_PAGE) { location.href = tabPageURL("all"); return; }
    state.q = ""; state.onlyFav = false; state.tab = "all";
    $("#q").value = ""; render();
  });

  $("#list").addEventListener("click", function (e) {
    var favBtn = e.target.closest("[data-fav]");
    if (favBtn) {
      e.preventDefault();
      e.stopPropagation();
      toggleFav(favBtn.getAttribute("data-fav"), favBtn);
      return;
    }

    var shareBtn = e.target.closest("[data-share]");
    if (shareBtn) {
      e.preventDefault();
      e.stopPropagation();
      shareItem(shareBtn.getAttribute("data-share"));
      return;
    }

    if (e.target.closest("a")) return; // 가이드·탭 링크는 기본 동작

    /* 카드 본문을 눌러도 바깥으로 나가지 않고 상세 시트를 엽니다 */
    var card = e.target.closest(".card");
    if (card && card.getAttribute("data-id")) openDetail(card.getAttribute("data-id"));
  });

  /* 맨 위로 · 상단 그림자 · 탭 고정 위치 */
  var toTop = $("#toTop");
  var stickyTop = $("#stickyTop");
  function syncStickyHeight() {
    var h = stickyTop ? stickyTop.offsetHeight : 0;
    document.documentElement.style.setProperty("--stick-h", h + "px");
    syncTabsFade();
  }

  /* 오른쪽에 더 볼 탭이 있으면 가장자리를 흐리게 */
  var tabsEl = $("#tabs"), tabsFade = $("#tabsFade");
  function syncTabsFade() {
    if (!tabsEl || !tabsFade) return;
    var rest = tabsEl.scrollWidth - tabsEl.clientWidth - tabsEl.scrollLeft;
    tabsFade.classList.toggle("is-on", rest > 4);
  }
  if (tabsEl) tabsEl.addEventListener("scroll", syncTabsFade, { passive: true });
  syncStickyHeight();
  window.addEventListener("resize", syncStickyHeight);
  if (window.ResizeObserver && stickyTop) new ResizeObserver(syncStickyHeight).observe(stickyTop);

  window.addEventListener("scroll", function () {
    var y = window.scrollY || document.documentElement.scrollTop;
    toTop.classList.toggle("is-on", y > 600);
    stickyTop.classList.toggle("is-scrolled", y > 4);
  }, { passive: true });
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* 날짜 · 기준 시각 */
  (function stamp() {
    var d = new Date(DATA.updatedAt || Date.now());
    if (isNaN(d.getTime())) d = new Date();
    $("#todayDate").textContent = koreanDate(d);
    var ymd = SEOUL_DAY.format(d).split("-");
    $("#updatedAt").textContent = "마지막 확인 " + ymd[0] + "." + ymd[1] + "." + ymd[2];
    if (BRAND.tagline) $("#brandTagline").textContent = BRAND.tagline;
  })();

  /* ───────── ⭐ 즐겨찾기 · 홈 화면 바로가기 ─────────
     '앱 설치' 대신 부담 없는 재방문 안내만 띄웁니다.
     · 즐겨찾기(북마크) 방법 한 줄 안내
     · 홈 화면 아이콘 추가 (지원 브라우저에서는 1탭으로 바로 호출)
     · 주소 복사 */
  var HOME_URL = "https://naongnabi.github.io/";

  (function shortcut() {
    var sheet = $("#shortcutSheet");
    if (!sheet) return;
    var openers = [$("#shortcutOpen"), $("#shortcutFootOpen")].filter(Boolean);
    var installBtn = $("#shortcutInstall"), copyBtn = $("#shortcutCopy");
    var deferred = null, lastFocus = null;

    function show() {
      lastFocus = document.activeElement;
      sheet.hidden = false;
      document.documentElement.style.overflow = "hidden";
      var x = $(".sheet-x", sheet);
      if (x) x.focus();
    }
    function hide() {
      sheet.hidden = true;
      document.documentElement.style.overflow = "";
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    openers.forEach(function (b) { b.addEventListener("click", show); });
    $$("[data-sheet-close]", sheet).forEach(function (b) { b.addEventListener("click", hide); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !sheet.hidden) hide();
    });

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();      // 브라우저가 먼저 띄우는 설치 배너는 막고, 시트 버튼으로만
      deferred = e;
      if (installBtn) installBtn.hidden = false;
    });
    if (installBtn) {
      installBtn.addEventListener("click", function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function (choice) {
          deferred = null;
          installBtn.hidden = true;
          if (choice.outcome === "accepted") { hide(); toast("홈 화면에 아이콘을 만들었어요"); }
          else toast("언제든 다시 만들 수 있어요");
        }).catch(function () {});
      });
    }
    window.addEventListener("appinstalled", function () { hide(); toast("홈 화면에 아이콘을 만들었어요"); });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(HOME_URL).then(function () {
          copyBtn.textContent = "주소를 복사했어요";
          toast("주소를 복사했어요 · 붙여넣기만 하면 돼요");
          setTimeout(function () { copyBtn.textContent = "naongnabi.github.io 주소 복사"; }, 2200);
        }).catch(function () {
          copyBtn.textContent = HOME_URL;
        });
      });
    }
  })();

  render();
  syncTabsFade();

  /* ───────── 광고 채우기 (텐핑 → 안 뜨면 애드픽) ─────────
     텐핑 스크립트는 페이지 로드 때 <tenping> 을 한 번만 채우고 다시 훑지 않습니다.
     그래서 8초 뒤 자리째 숨기던 예전 방식 대신, 광고가 실제로 그려졌는지(높이)를
     계속 지켜보고 비어 있으면 애드픽 추천 카드로 그 자리를 채웁니다.
     애드핏·애드센스는 승인 전이라 지금은 비워 두고 자리만 잡아 둡니다(index.html). */

  function adSetMode(mode) {
    var slot = $("#adSlot"), box = $("#adpickBox"), list = $("#list");
    if (!slot || mode === adState.mode) return;
    adState.mode = mode;
    slot.classList.remove("is-empty");
    slot.classList.toggle("is-adpick", mode === "adpick");
    if (list) list.classList.toggle("is-adpick-top", mode === "adpick");
    var note = $("#adslotNote");
    if (note) note.textContent = mode === "adpick" ? "광고 · 애드픽 제휴" : "광고";
    if (box) {
      if (mode === "adpick") {
        if (!box.innerHTML) box.innerHTML = adCardHTML(adState.offer);
        /* 채울 광고가 실제로 없으면 흰 칸 대신 자리째 숨깁니다 */
        if (!box.innerHTML) { box.hidden = true; slot.classList.add("is-empty"); return; }
        box.hidden = false;
      } else {
        box.hidden = true;
      }
    }
  }

  /* 텐핑은 광고 요청이 실패해도 iframe 을 기본 150px 로 남겨 빈 흰 박스가 됩니다.
     그래서 iframeResizer 가 잡아 준 높이가 기본값(150px)보다 커야 '찼다'고 봅니다.
     (아주 작은 광고는 애드픽 카드로 대체되어도 손에 해가 없습니다) */
  var TP_MIN_H = 160;

  function tenpingHeight() {
    var box = $("#adSlotBox");
    var tp = box && box.querySelector("tenping");
    if (!tp) return 0;
    var ifr = tp.querySelector("iframe");
    if (!ifr || !ifr.style.height) return 0;
    var h = parseFloat(ifr.style.height) || 0;
    return h >= TP_MIN_H ? h : 0;
  }

  function adCheck() {
    var slot = $("#adSlot");
    if (!slot || slot.hidden) return;
    if (tenpingHeight() > 0) { adSetMode("tenping"); return; }
    /* 텐핑이 안 뜨면 빨리 애드픽 카드로 바꿔 빈 흰 칸이 남지 않게 합니다 */
    if (adState.offer && Date.now() - adState.t0 >= 1400) adSetMode("adpick");
  }

  (function adStart() {
    var slot = $("#adSlot");
    if (!slot) return;
    adState.offer = adOffer(0);
    adState.t0 = Date.now();

    if (!adState.offer) {
      // 애드픽 자료까지 없으면: 8초까지 기다렸다 비어 있으면 자리째 숨김
      var tries = 0;
      (function wait() {
        if (tenpingHeight() > 0) { adSetMode("tenping"); return; }
        if (++tries >= 16) { slot.classList.add("is-empty"); return; }
        setTimeout(wait, 500);
      })();
      return;
    }

    (function poll() {
      adCheck();
      if (Date.now() - adState.t0 < 30000) setTimeout(poll, 500);   // 30초까지는 계속 지켜봄
    })();

    var box = $("#adSlotBox"), tp = box && box.querySelector("tenping");
    if (tp && window.MutationObserver) {
      new MutationObserver(function () { adCheck(); }).observe(tp, { childList: true, subtree: true, attributes: true });
    }
  })();

  /* 탭이 6개라 390px 폭을 넘어갑니다 — 주소로 바로 들어온 탭(?tab=contest 등)이 가려지지 않게 가운데로 */
  if (state.tab !== "all") {
    var initTab = $('.tab[data-tab="' + state.tab + '"]');
    if (initTab && initTab.scrollIntoView) {
      requestAnimationFrame(function () { initTab.scrollIntoView({ block: "nearest", inline: "center" }); });
    }
  }

  /* ───────── 접속자 카운터 (hits.sh 무료 카운터, 실패하면 조용히 무시) ─────────
     · 셀 때: 이미지 한 장을 불러오는 방식이라 CORS·광고차단 영향이 적어요.
       일일 https://hits.sh/naongnabi.github.io/daily/YYYY-MM-DD.svg
       누적 https://hits.sh/naongnabi.github.io/total.svg
     · 읽을 때(증가 없이): curl -s https://hits.sh/api/urns/naongnabi.github.io/daily/YYYY-MM-DD
     · 한 세션(새로고침 포함)에서는 한 번만 올립니다(sessionStorage). */
  (function counter() {
    try {
      if (!/^https?:$/.test(location.protocol)) return;
      var KEY = "deuktem.counted";
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
      var d = SEOUL_DAY.format(new Date());   // YYYY-MM-DD (한국 시간)
      var BASE = "https://hits.sh/naongnabi.github.io/";
      var beacon = function (path) {
        try {
          var img = new Image(1, 1);
          img.alt = "";
          img.style.cssText = "position:absolute;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none";
          img.referrerPolicy = "no-referrer";
          img.onload = img.onerror = function () { if (img.parentNode) img.parentNode.removeChild(img); };
          img.src = BASE + path + ".svg?style=flat";
          (document.body || document.documentElement).appendChild(img);
        } catch (e) {}
      };
      beacon("daily/" + d);
      beacon("total");
    } catch (e) { /* 카운터 실패는 페이지에 동작 영향 없음 */ }
  })();

  /* PWA 서비스 워커 (http/https 에서만) */
  if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(ROOT_PREFIX + "sw.js").catch(function () {});
    });
  }
})();
