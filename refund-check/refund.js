/* 오늘도득템 — 💸 숨은 돈·환급금 체크리스트 (/refund-check/)
   체크 상태(localStorage) + 진행률 + "안 챙긴 항목만" 필터 + 연말정산 마감 D-day.
   항목 내용은 index.html 에 직접 적혀 있어요(검색·애드센스용) — 여기서는 동작만 담당합니다. */
(function () {
  "use strict";

  var LS_KEY = "deuktem.refund.v1";
  var WEEK = ["일", "월", "화", "수", "목", "금", "토"];
  var YEAREND_DEADLINE = "2026-12-18";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ── 서울 기준 오늘 ── */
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
    var k = ymd();
    var p = k.split("-");
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return p[0] + "년 " + (+p[1]) + "월 " + (+p[2]) + "일 " + WEEK[d.getDay()] + "요일";
  }
  function daysUntil(iso) {
    var a = new Date(ymd() + "T00:00:00+09:00");
    var b = new Date(iso + "T00:00:00+09:00");
    return Math.round((b - a) / 86400000);
  }

  /* ── 저장된 체크 상태 ── */
  var boxes = $$("input[data-rf]");
  var TOTAL = boxes.length;

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return {};
      var s = JSON.parse(raw);
      return s && typeof s === "object" && !Array.isArray(s) ? s : {};
    } catch (e) { return {}; }
  }
  function save() {
    var s = {};
    boxes.forEach(function (b) { if (b.checked) s[b.getAttribute("data-rf")] = 1; });
    try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch (e) { /* 저장이 막힌 브라우저는 그냥 넘어감 */ }
  }

  /* ── 화면 갱신 ── */
  var doneEl = $("#rfDone");
  var pctEl = $("#rfPct");
  var barEl = $("#rfBar");
  var fillEl = $("#rfBarFill");
  var noteEl = $("#rfNote");
  var emptyEl = $("#rfEmpty");
  var filterEl = $("#rfFilter");
  var cards = $$(".rf-card");

  function refresh() {
    var done = boxes.filter(function (b) { return b.checked; }).length;
    var pct = TOTAL ? Math.round((done / TOTAL) * 100) : 0;

    if (doneEl) doneEl.textContent = String(done);
    if (pctEl) pctEl.textContent = pct + "%";
    if (fillEl) fillEl.style.width = pct + "%";
    if (barEl) barEl.setAttribute("aria-valuenow", String(done));

    cards.forEach(function (card) {
      var box = $("input[data-rf]", card);
      var on = !!(box && box.checked);
      card.classList.toggle("is-done", on);
      // 필터가 켜져 있으면 챙긴 카드는 접어서 숨깁니다
      var hide = !!(filterEl && filterEl.checked && on);
      card.hidden = hide;
    });

    var shown = cards.filter(function (c) { return !c.hidden; }).length;
    if (emptyEl) emptyEl.hidden = !(filterEl && filterEl.checked && shown === 0);

    if (noteEl) {
      if (done === TOTAL) {
        noteEl.innerHTML = "🎉 <b>12개를 모두 챙겼어요.</b> 6개월 뒤에 다시 보면 새로 생긴 환급금을 놓치지 않아요.";
      } else if (done === 0) {
        noteEl.textContent = "체크한 항목은 이 브라우저에만 저장돼요. 다음에 들어와도 그대로 남아 있습니다.";
      } else {
        noteEl.textContent = "좋아요. " + done + "개 챙겼고 " + (TOTAL - done) + "개 남았어요. 체크는 이 브라우저에 저장됩니다.";
      }
    }
  }

  /* ── 💬 결과 공유 (2026-12-03) ──
     이 체크리스트의 '결과'는 몇 개 챙겼는지입니다. 누를 때마다 그 숫자로 문장을 새로 만듭니다.
     링크를 받은 사람은 결과가 아니라 첫 점검(시작) 화면으로 들어옵니다. */
  var SHARE_URL = "https://naongnabi.github.io/refund-check/?utm_source=share&utm_medium=social&utm_campaign=refund-check";

  function sharePayload() {
    var done = boxes.filter(function (b) { return b.checked; }).length;
    var left = Math.max(TOTAL - done, 0);
    var pct = TOTAL ? Math.round((done / TOTAL) * 100) : 0;
    var head;
    if (done === 0) {
      head = "💸 숨은 돈 체크리스트 — 12개 중 아직 0개\n카드포인트·통신비 미환급금부터 1분이면 확인돼요. 나는 몇 개나 챙겼을까?";
    } else if (left === 0) {
      head = "💸 숨은 돈 체크리스트 — 12개 전부 챙겼어요 🎉\n카드포인트·통신비·휴면예금처럼 놓치기 쉬운 돈을 1분씩 확인하는 목록이에요.";
    } else {
      head = "💸 숨은 돈 체크리스트 — 12개 중 " + done + "개 찾았어요 (" + pct + "%)\n" +
        "카드포인트·통신비 미환급금부터 1분이면 돼요. 아직 " + left + "개 남았어요.";
    }
    return {
      page: "refund-check",
      title: "💸 숨은 돈·환급금 체크리스트 12",
      text: head + "\n놓치면 그대로 사라지는 돈, 너도 1분이면 확인할 수 있어요.",
      url: SHARE_URL,
      onDone: function (ok, method) {
        var note = $("#rfShareNote");
        if (!note) return;
        if (method === "web_share") note.textContent = "공유 창에서 카톡이나 쓰레드를 골라 보내면 돼요.";
        else if (method === "clipboard" && ok) note.textContent = "복사했어요. 카톡·쓰레드에 붙여넣기만 하면 돼요.";
        else if (method === "clipboard") note.textContent = "복사가 막힌 브라우저예요. 버튼을 길게 눌러 직접 복사해 주세요.";
      }
    };
  }

  function init() {
    var todayEl = $("#rfToday");
    if (todayEl) todayEl.textContent = prettyToday();
    var footToday = $("#rfFootToday");
    if (footToday) footToday.textContent = prettyToday();

    var shareBtn = $("#rfShare");
    if (shareBtn) shareBtn.addEventListener("click", function () {
      if (!window.DeuktemShare) return;
      window.DeuktemShare.shareResult(sharePayload());
    });

    // 저장된 상태 복원
    var saved = load();
    boxes.forEach(function (b) {
      b.checked = !!saved[b.getAttribute("data-rf")];
    });

    boxes.forEach(function (b) {
      b.addEventListener("change", function () { save(); refresh(); });
    });

    if (filterEl) filterEl.addEventListener("change", refresh);

    var reset = $("#rfReset");
    if (reset) reset.addEventListener("click", function () {
      boxes.forEach(function (b) { b.checked = false; });
      save();
      if (filterEl) filterEl.checked = false;
      refresh();
    });

    // 연말정산 미리보기 마감 D-day — 지난 뒤에는 문구를 바꿉니다
    var dead = $("#rfDeadline");
    if (dead) {
      var left = daysUntil(YEAREND_DEADLINE);
      if (left > 0) dead.textContent = "12월 18일 마감 · D-" + left;
      else if (left === 0) dead.textContent = "오늘 마감";
      else dead.textContent = "2026년분 마감 · 내년에 다시";
    }

    refresh();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
