/* 오늘도득템 — 결과 공유 공통 모듈 (2026-12-03)
   /tarot/ · /spending-test/ · /refund-check/ 의 결과 화면 아래
   '카톡·쓰레드에 결과 공유하기' 버튼이 이 모듈 하나를 같이 씁니다.

   동작
   · 휴대폰(navigator.share 지원): 카톡·쓰레드가 뜨는 공유 창을 먼저 엽니다.
   · 데스크톱·미지원·공유 실패: '결과 한 줄 + 호기심 한 줄 + 시작 주소'를 클립보드에 복사하고
     "결과가 복사됐어요! 카톡이나 쓰레드에 붙여넣기 해보세요" 토스트로 안내합니다.

   공유 주소에는 utm_source=share 가 붙습니다. 받은 사람은 결과 화면이 아니라
   각 페이지의 '시작 화면'(카드 뽑기·첫 문항·첫 점검)으로 들어옵니다. */
(function () {
  "use strict";

  var TOAST_MS = 2600;
  var toastEl = null, timer = null;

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
        ? "결과가 복사됐어요! 카톡이나 쓰레드에 붙여넣기 해보세요"
        : "복사가 막힌 브라우저예요. 결과를 길게 눌러 직접 복사해 주세요.");
      done(p, ok, "clipboard");
      return ok;
    });
  }

  /* p = { page, title, text, url, onDone(ok, method) } */
  function shareResult(p) {
    p = p || {};
    var url = p.url || location.href;
    var body = p.text || "";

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

  window.DeuktemShare = {
    shareResult: shareResult,
    copy: copy,
    toast: toast
  };
})();
