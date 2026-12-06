/* 오늘도득템 — 결과 공유 공통 모듈 (2026-12-03 제작 · 2026-12-04 '카톡 비교 훅' 개편)
   /tarot/ · /spending-test/ · /refund-check/ 세 페이지가 이 모듈 하나를 같이 씁니다.

   ① 공유 버튼
      · 휴대폰(navigator.share): 카톡·쓰레드가 뜨는 공유 창을 먼저 엽니다.
      · 데스크톱·미지원·공유 실패: '내 결과 한 줄 + 비교를 부르는 한 줄 + 시작 주소'를
        클립보드에 복사하고 토스트로 안내합니다.
      · 공유 주소 규격(세 페이지 공통):
        https://naongnabi.github.io/<페이지>/?utm_source=kakao_share&utm_medium=viral
          &utm_campaign=<캠페인>&utm_content=<결과 id>&ref=<결과 라벨>
        ref 에는 유형명·카드명·개수처럼 화면에 그대로 보이는 짧은 라벨만 담습니다.
        (이름·연락처 같은 개인정보는 넣지 않습니다)

   ② 착지 '비교 배너'
      공유 링크로 들어오면 [data-sl-kind] 자리에
      "친구는 '○○' 나왔대요 · 너는 뭐 나올까?" 배너가 떠서 바로 시작을 부릅니다.
      버튼을 누르면 그 페이지의 시작 지점(카드 뽑기·첫 문항·첫 점검)으로 이동하고,
      한 번 닫으면 그 탭에서는 다시 뜨지 않습니다(sessionStorage). */
(function () {
  "use strict";

  var SITE = "https://naongnabi.github.io";
  var TOAST_MS = 2600;
  var toastEl = null, timer = null;

  /* ── 공유 문구 마지막 한 줄 (2026-12-06 추가) ──
     결과 한 줄 + 비교를 부르는 한 줄 + 시작 주소 아래에 선봄 AI 부업 박람회 출품작 부스를 한 줄 붙입니다.
     (세 페이지가 같은 모듈을 쓰므로 여기 한 곳만 고치면 타로·숨은 돈·소비 성향 모두 반영됩니다) */
  var SEONBOM_URL = "https://seonbom.com/b/ondo-deukteem-year-end-tax-ele-8721p";
  var SEONBOM_LINE = "🏆 선봄 AI 박람회 출품작 구경하기 → " + SEONBOM_URL;

  function withBooth(text) {
    var body = String(text || "");
    if (body.indexOf(SEONBOM_URL) >= 0) return body;
    return body ? body + "\n" + SEONBOM_LINE : SEONBOM_LINE;
  }

  /* ── 공유 주소 만들기 (세 페이지 공통 규격) ── */
  function shareUrl(page, opts) {
    opts = opts || {};
    var q = [
      "utm_source=" + encodeURIComponent(opts.source || "kakao_share"),
      "utm_medium=" + encodeURIComponent(opts.medium || "viral"),
      "utm_campaign=" + encodeURIComponent(opts.campaign || page)
    ];
    if (opts.content) q.push("utm_content=" + encodeURIComponent(opts.content));
    if (opts.ref) q.push("ref=" + encodeURIComponent(String(opts.ref).slice(0, 40)));
    return SITE + "/" + page + "/?" + q.join("&");
  }

  function ensureToast() {
    if (toastEl && document.body.contains(toastEl)) return toastEl;
    toastEl = document.createElement("div");
    toastEl.className = "share-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function toast(msg) {
    var el = ensureToast();
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(timer);
    timer = setTimeout(function () { el.classList.remove("is-on"); }, TOAST_MS);
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; })
        .catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function track(p, method) {
    try {
      if (window.gtag) window.gtag("event", "share_result", { page: p.page || "", method: method });
    } catch (e) { /* 통계 실패는 공유에 영향 없음 */ }
  }

  function done(p, ok, method) {
    track(p, method);
    if (typeof p.onDone === "function") {
      try { p.onDone(ok, method); } catch (e) { /* noop */ }
    }
  }

  function fallback(p, body, url) {
    return copy(body + "\n" + url).then(function (ok) {
      toast(ok
        ? "결과가 복사됐어요! 카톡에 붙여넣기 해보세요"
        : "복사가 막힌 브라우저예요. 결과를 길게 눌러 직접 복사해 주세요.");
      done(p, ok, "clipboard");
      return ok;
    });
  }

  /* p = { page, title, text, url, onDone(ok, method) } */
  function shareResult(p) {
    p = p || {};
    var url = p.url || location.href;
    var body = withBooth(p.text || "");

    if (navigator.share) {
      return navigator.share({ title: p.title || document.title, text: body, url: url })
        .then(function () { done(p, true, "web_share"); return true; })
        .catch(function (err) {
          /* 사용자가 공유 창을 그냥 닫은 경우 — 복사·토스트를 띄우지 않습니다 */
          if (err && (err.name === "AbortError" || err.code === 20)) { done(p, false, "cancel"); return false; }
          return fallback(p, body, url);
        });
    }
    return fallback(p, body, url);
  }

  /* ───────── ② 착지 비교 배너 ───────── */

  var LANDING = {
    tarot: {
      noRef: "친구가 오늘의 금전운 타로를 뽑았어요",
      story: function (ref) { return ["친구는 오늘 '", ref, "' 카드가 나왔대요"]; },
      ask: "너는 오늘 어떤 카드가 나올까? 16장 중 한 장만 고르면 돼요",
      cta: "나도 카드 뽑아보기",
      start: ".t-stage"
    },
    "spending-test": {
      noRef: "친구가 소비 성향 테스트를 해봤어요",
      story: function (ref) { return ["친구는 '", ref, "' 유형이 나왔대요"]; },
      ask: "너는 어떤 유형일까? 5문항이면 1분 만에 비교돼요",
      cta: "나도 5문항 해보기",
      start: "#spStage"
    },
    "refund-check": {
      noRef: "친구가 숨은 돈 체크리스트를 시작했어요",
      story: function (ref) { return ["친구는 숨은 돈 ", ref, " 챙겼대요"]; },
      ask: "너도 놓친 환급금이 있는지 항목당 1분이면 확인돼요",
      cta: "나도 숨은 돈 체크하기",
      start: ".rf-prog"
    }
  };

  /* ───────── 상단 고정 헤더(약 206px) 뒤로 가려지지 않는 스크롤 (2026-12-04 P0) ─────────
     .sticky-top 은 스크롤해도 화면 위에 붙어 있으므로, 목표 요소를 그 높이만큼 아래로 내려
     "헤더 바로 아래"에 놓이게 합니다. 헤더 높이는 화면 폭·글자 크기에 따라 달라질 수 있어
     매번 실측합니다(요소에 걸어 둔 scroll-margin-top 은 JS 없이 scrollIntoView 될 때의 안전판). */
  var SCROLL_PAD = 10;

  function headerHeight() {
    var hdr = document.querySelector(".sticky-top") || document.querySelector(".hdr");
    if (!hdr) return 0;
    var r = hdr.getBoundingClientRect();
    // sticky 로 위에 붙어 있으면 bottom 이 실제 가리는 높이입니다
    return Math.max(0, Math.min(r.height, r.bottom));
  }

  function scrollBelow(el, pad) {
    if (!el || !el.getBoundingClientRect) return false;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var top = el.getBoundingClientRect().top + y - headerHeight() - (pad == null ? SCROLL_PAD : pad);
    if (top < 0) top = 0;
    try { window.scrollTo({ top: top, behavior: "smooth" }); }
    catch (e) { window.scrollTo(0, top); }
    return true;
  }

  function queryParams() {
    var out = {};
    var qs = String(location.search || "").replace(/^\?/, "");
    if (!qs) return out;
    qs.split("&").forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf("=");
      var k = i < 0 ? pair : pair.slice(0, i);
      var v = i < 0 ? "" : pair.slice(i + 1);
      try { out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, " ")); } catch (e) { /* noop */ }
    });
    return out;
  }

  /* 공유 링크로 들어왔는지 — 2026-12-04 새 규격(kakao_share/viral)과 예전 규격(share) 모두 인식.
     UTM 이 메신저·축약 과정에서 지워져도 ref(친구 결과 라벨)만 남아 있으면 배너를 띄웁니다.
     단, 다른 코너 링크가 잘못 섞이지 않도록 utm_campaign 이 있으면 이 페이지 캠페인과 일치해야 합니다. */
  function landingInfo(kind) {
    var q = queryParams();
    var src = String(q.utm_source || "");
    var med = String(q.utm_medium || "");
    var camp = String(q.utm_campaign || "");
    var ref = String(q.ref || "").replace(/\s+/g, " ").trim().slice(0, 28);
    var byUtm = src === "kakao_share" || src === "share" || med === "viral";
    var byRef = !!ref && (!camp || camp === kind);
    if (!byUtm && !byRef) return null;
    return {
      ref: String(q.ref || "").replace(/\s+/g, " ").trim().slice(0, 28),
      campaign: String(q.utm_campaign || "")
    };
  }

  function scrollToStart(sel) {
    var target = null;
    try { target = sel ? document.querySelector(sel) : null; } catch (e) { target = null; }
    if (target) {
      scrollBelow(target, SCROLL_PAD);
      return;
    }
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { window.scrollTo(0, 0); }
  }

  function buildLanding(box, kind, info) {
    var cfg = LANDING[kind];
    if (!cfg) return false;

    var card = document.createElement("div");
    card.className = "sl-card";

    var head = document.createElement("div");
    head.className = "sl-head";
    var kicker = document.createElement("p");
    kicker.className = "sl-kicker";
    var em = document.createElement("span");
    em.className = "sl-emoji";
    em.setAttribute("aria-hidden", "true");
    em.textContent = "👀";
    kicker.appendChild(em);
    kicker.appendChild(document.createTextNode("친구가 보낸 결과"));
    box.setAttribute("role", "region");
    box.setAttribute("aria-label", "친구가 보낸 결과");

    var x = document.createElement("button");
    x.type = "button";
    x.className = "sl-x";
    x.setAttribute("aria-label", "비교 배너 닫기");
    x.textContent = "✕";

    head.appendChild(kicker);
    head.appendChild(x);

    var story = document.createElement("p");
    story.className = "sl-story";
    if (info.ref) {
      var parts = cfg.story(info.ref);
      story.appendChild(document.createTextNode(parts[0]));
      var b = document.createElement("b");
      b.textContent = parts[1];
      story.appendChild(b);
      story.appendChild(document.createTextNode(parts[2]));
    } else {
      story.textContent = cfg.noRef;
    }

    var ask = document.createElement("p");
    ask.className = "sl-ask";
    ask.textContent = cfg.ask;

    var cta = document.createElement("button");
    cta.type = "button";
    cta.className = "sl-cta";
    cta.textContent = cfg.cta;

    card.appendChild(head);
    card.appendChild(story);
    card.appendChild(ask);
    card.appendChild(cta);

    box.innerHTML = "";
    box.appendChild(card);
    box.hidden = false;

    x.addEventListener("click", function () {
      box.hidden = true;
      box.innerHTML = "";
      try { sessionStorage.setItem("deuktem-sl-" + kind, "1"); } catch (e) { /* noop */ }
    });

    cta.addEventListener("click", function () {
      scrollToStart(box.getAttribute("data-sl-start") || cfg.start);
      try {
        if (window.gtag) window.gtag("event", "share_landing_cta", { page: kind, has_ref: !!info.ref });
      } catch (e) { /* noop */ }
    });

    try {
      if (window.gtag) window.gtag("event", "share_landing", { page: kind, has_ref: !!info.ref });
    } catch (e) { /* noop */ }
    return true;
  }

  function initLanding() {
    var box = document.querySelector("[data-sl-kind]");
    if (!box) return;
    var kind = box.getAttribute("data-sl-kind") || "";
    if (!LANDING[kind]) return;
    try { if (sessionStorage.getItem("deuktem-sl-" + kind)) return; } catch (e) { /* noop */ }
    var info = landingInfo(kind);
    if (!info) return;
    buildLanding(box, kind, info);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initLanding);
  else initLanding();

  window.DeuktemShare = {
    shareResult: shareResult,
    shareUrl: shareUrl,
    copy: copy,
    toast: toast,
    scrollBelow: scrollBelow,
    headerHeight: headerHeight
  };
})();
