(function () {
  "use strict";

  var DATA_URL = "data/dashboard.json";
  var ACCOUNTS_URL = "data/accounts.json";
  var WORKS_URL = "data/works.json";
  var state = { data: null, tab: null, accounts: null, works: null };

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function parseDate(s) {
    var p = String(s || "").split("-");
    if (p.length !== 3) return null;
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function startOfToday() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  function daysUntil(dateStr) {
    var d = parseDate(dateStr);
    if (!d) return null;
    return Math.round((d - startOfToday()) / 86400000);
  }
  function ddayText(dateStr) {
    var n = daysUntil(dateStr);
    if (n === null) return "";
    if (n === 0) return "D-DAY";
    if (n > 0) return "D-" + n;
    return "D+" + Math.abs(n);
  }
  function fmtKoreanDate(dateStr) {
    var d = parseDate(dateStr) || new Date();
    var wd = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
    return (d.getMonth() + 1) + "월 " + d.getDate() + "일 " + wd + "요일";
  }

  /* ---------- boot ---------- */
  function load() {
    var panels = $("#panels");
    panels.innerHTML = '<div class="loading">브리핑 불러오는 중…</div>';
    var stamp = "?v=" + Date.now();
    Promise.all([
      fetch(DATA_URL + stamp, { cache: "no-store" }).then(function (r) {
        /* 일일 브리핑(data/dashboard.json)은 2026-12-23부터 공개 저장소에서 제외 — 404면 에러 대신 비공개 안내를 띄운다. */
        if (r.status === 404) return null;
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }),
      fetch(ACCOUNTS_URL + stamp, { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; }),
      fetch(WORKS_URL + stamp, { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ])
      .then(function (res) {
        var data = res[0];
        var accounts = res[1];
        var works = res[2];
        if (!data) data = briefingPrivateData();
        state.data = data;
        state.accounts = accounts;
        state.works = works;
        var sections = data.sections || [];
        if (works && works.items && works.items.length) {
          sections = sections.concat([worksSection(works)]);
        }
        if (accounts && accounts.groups) {
          sections = sections.concat([accountsSection(accounts)]);
        } else {
          sections = sections.concat([accountsPrivateSection()]);
        }
        data.sections = sections;
        render(data);
      })
      .catch(function (e) {
        panels.innerHTML = "";
        var box = el("div", "err");
        box.appendChild(el("div", "", "브리핑을 불러오지 못했어 😢"));
        box.appendChild(el("div", "", "잠시 뒤 다시 시도해줘."));
        var b = el("button", "btn", "다시 불러오기");
        b.onclick = load;
        box.appendChild(b);
        panels.appendChild(box);
        console.warn(e);
      });
  }

  /* ---------- render ---------- */
  function render(data) {
    var now = new Date();
    var todayStr = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
    var labelDate = parseDate(data.today) && daysUntil(data.today) === 0 ? data.today : todayStr;
    $("#todayLabel").textContent = fmtKoreanDate(labelDate);
    $("#updatedLabel").textContent = data.updatedLabel ? "마지막 갱신 · " + data.updatedLabel : "";
    if (data.bubble) $("#bubble").textContent = data.bubble;

    /* badges */
    var badges = $("#badges");
    badges.innerHTML = "";
    badges.style.display = (data.badges && data.badges.length) ? "" : "none";
    (data.badges || []).forEach(function (b) {
      var card = el("div", "badge " + (b.tone || ""));
      card.appendChild(el("div", "b-emoji", b.emoji || ""));
      card.appendChild(el("div", "b-value", b.date ? ddayText(b.date) : (b.value || "")));
      card.appendChild(el("div", "b-label", b.label || ""));
      badges.appendChild(card);
    });

    /* tabs + panels */
    var tabs = $("#tabs");
    var panels = $("#panels");
    tabs.innerHTML = "";
    panels.innerHTML = "";
    tabs.classList.toggle("many", (data.sections || []).length > 3);

    (data.sections || []).forEach(function (sec, i) {
      var tab = el("button", "tab");
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.dataset.id = sec.id;
      tab.appendChild(el("span", "", sec.emoji || ""));
      tab.appendChild(el("span", "", sec.tabLabel || sec.title || ""));
      tab.setAttribute("aria-selected", "false");
      tab.onclick = function () { selectTab(sec.id, true); };
      tabs.appendChild(tab);

      var panel = el("section", "panel");
      panel.id = "panel-" + sec.id;
      panel.dataset.id = sec.id;

      if (sec.custom === "works") {
        panels.appendChild(worksPanel(sec));
        return;
      }

      var head = el("div", "section-head");
      head.appendChild(el("div", "section-title", (sec.emoji ? sec.emoji + " " : "") + (sec.title || "")));
      if (sec.sub) head.appendChild(el("div", "section-sub", sec.sub));
      panel.appendChild(head);

      (sec.cards || []).forEach(function (c) { panel.appendChild(renderCard(c)); });
      panels.appendChild(panel);
    });

    var want = (location.hash || "").replace("#", "");
    var ids = (data.sections || []).map(function (s) { return s.id; });
    selectTab(ids.indexOf(want) >= 0 ? want : ids[0], false);
  }

  function selectTab(id, scrollTop) {
    if (!id) return;
    state.tab = id;
    document.body.classList.toggle("works-mode", id === "works");
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (t) {
      t.setAttribute("aria-selected", t.dataset.id === id ? "true" : "false");
    });
    Array.prototype.forEach.call(document.querySelectorAll(".panel"), function (p) {
      p.classList.toggle("on", p.dataset.id === id);
    });
    if (history.replaceState) history.replaceState(null, "", "#" + id);
    if (scrollTop) {
      var top = $(".topbar").offsetHeight;
      var y = $(".hero").getBoundingClientRect().top + window.pageYOffset - top - 6;
      if (window.pageYOffset > y) window.scrollTo({ top: Math.max(y, 0), behavior: "smooth" });
    }
  }

  function renderCard(c) {
    switch (c.type) {
      case "dday": return cardDday(c);
      case "kpis": return cardKpis(c);
      case "gallery": return cardGallery(c);
      case "linkcard": return cardLinkCard(c);
      case "list": return cardList(c);
      case "timeline": return cardTimeline(c);
      case "sheet": return cardSheet(c);
      case "search": return cardSearch(c);
      case "accounts": return cardAccounts(c);
      default: return cardNote(c);
    }
  }

  /* ---------- 🔒 비공개 전환된 일일 브리핑 ---------- */
  /* 일일 브리핑(data/dashboard.json)은 2026-12-23부터 공개 저장소에서 제외 — 서버에 없으면(404) 에러 대신 비공개 안내만 보여준다.
     작업물(data/works.json)과 아이디·시트 안내는 그대로 아래 탭에 붙는다. */
  function briefingPrivateSection() {
    return {
      id: "briefing",
      emoji: "🔒",
      title: "오늘의 브리핑",
      tabLabel: "브리핑",
      sub: "🔒 브리핑은 보안을 위해 비공개 전환됨 (로컬 보관)",
      cards: [{
        type: "note",
        title: "🔒 브리핑은 보안을 위해 비공개 전환됨 (로컬 보관)",
        text: "일일 브리핑(오늘 일정·응모 현황·개인 메모)은 공개 페이지에 올리지 않고 내 컴퓨터(로컬)에만 보관하고 있어. 오늘 브리핑이 필요하면 나나난나에게 물어봐!"
      }]
    };
  }

  function briefingPrivateData() {
    return {
      today: null,
      updatedLabel: "",
      bubble: "오늘 브리핑은 🔒 비공개 전환됐어. 아래 탭에서 작업물 보관함과 아이디·시트 안내는 그대로 볼 수 있어!",
      badges: [],
      sections: [briefingPrivateSection()]
    };
  }

  /* ---------- 아이디 · 구글 시트 ---------- */
  /* 개인 계정 목록(data/accounts.json)은 2026-12-23부터 공개 저장소에서 제외 — 서버에 없으면 비공개 안내만 보여준다. */
  function accountsPrivateSection() {
    return {
      id: "accounts",
      emoji: "🔒",
      title: "아이디 · 구글 시트",
      tabLabel: "아이디·시트",
      sub: "🔒 보안을 위해 비공개 전환됨 (로컬 보관)",
      cards: [{
        type: "note",
        title: "🔒 보안을 위해 비공개 전환됨 (로컬 보관)",
        text: "개인 계정 아이디·이메일·로그인 방식 목록은 공개 페이지에 올리지 않고 내 컴퓨터(로컬)에만 보관하고 있어. 필요하면 나나난나에게 불러달라고 해!"
      }]
    };
  }

  function accountsSection(acc) {
    var cards = [{ type: "sheet", sheet: acc.sheet || {} }];
    cards.push({ type: "search" });
    (acc.groups || []).forEach(function (g) { cards.push({ type: "accounts", group: g }); });
    cards.push({
      type: "note",
      title: "🔒 여기엔 비밀번호가 없어",
      text: acc.notice || "아이디와 연결 방식만 정리했어."
    });
    var n = acc.count || 0;
    return {
      id: "accounts",
      emoji: "🔑",
      title: "아이디 · 구글 시트",
      tabLabel: "아이디·시트",
      sub: (n ? "사이트 " + n + "곳 · " : "") + "수익화 시트",
      cards: cards
    };
  }

  function cardSheet(c) {
    var s = c.sheet || {};
    var card = el("div", "card sheet");
    var h = el("div", "card-head");
    var left = el("div");
    left.appendChild(el("div", "card-title", "📊 " + (s.title || "수익화 시트")));
    left.appendChild(el("div", "card-sub", "Google Sheets · " + (s.account || "")));
    h.appendChild(left);
    card.appendChild(h);
    if (s.tabs && s.tabs.length) {
      var chips = el("div", "sheet-tabs");
      s.tabs.forEach(function (t) { chips.appendChild(el("span", "sheet-tab", t)); });
      card.appendChild(chips);
    }
    if (s.auto) card.appendChild(el("div", "sheet-auto", "⏰ " + s.auto));
    if (s.note) card.appendChild(el("div", "sheet-note", s.note));
    if (s.url) {
      var a = el("a", "card-link", "시트 바로 열기  →");
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener";
      card.appendChild(a);
    }
    return card;
  }

  function cardSearch() {
    var card = el("div", "card searchcard");
    var wrapEl = el("div", "acct-search");
    wrapEl.appendChild(el("span", "acct-search-ico", "🔍"));
    var inp = el("input", "acct-input");
    inp.type = "search";
    inp.placeholder = "사이트 · 아이디로 찾기 (예: 크몽)";
    inp.setAttribute("aria-label", "사이트 검색");
    inp.oninput = function () { filterAccounts(inp.value); };
    wrapEl.appendChild(inp);
    card.appendChild(wrapEl);
    return card;
  }

  function filterAccounts(q) {
    q = String(q || "").trim().toLowerCase();
    Array.prototype.forEach.call(document.querySelectorAll(".acct-row"), function (r) {
      r.classList.toggle("hide", !!q && (r.dataset.search || "").indexOf(q) < 0);
    });
    Array.prototype.forEach.call(document.querySelectorAll(".acctgroup"), function (g) {
      g.classList.toggle("hide", !g.querySelector(".acct-row:not(.hide)"));
    });
  }

  function cardAccounts(c) {
    var g = c.group || {};
    var card = el("div", "card acctgroup");
    var h = el("div", "card-head");
    var left = el("div");
    left.appendChild(el("div", "card-title", (g.emoji ? g.emoji + " " : "") + (g.title || "")));
    left.appendChild(el("div", "card-sub", ((g.items || []).length) + "곳 · 사이트명을 누르면 새 탭으로 열려"));
    h.appendChild(left);
    card.appendChild(h);
    var list = el("div", "acct-list");
    (g.items || []).forEach(function (it) { list.appendChild(acctRow(it)); });
    card.appendChild(list);
    return card;
  }

  function acctRow(it) {
    var copyValue = it.copy || it.id || "";
    var url = it.url || "";
    var row = el("div", "acct-row");
    row.dataset.search = [it.name, it.host, url, it.id, copyValue, it.note].join(" ").toLowerCase();

    var top = el("div", "acct-top");
    if (url) {
      var nameLink = el("a", "acct-name acct-namelink");
      nameLink.appendChild(el("span", "", it.name || ""));
      nameLink.appendChild(el("span", "acct-go", "↗"));
      nameLink.href = url;
      nameLink.target = "_blank";
      nameLink.rel = "noopener noreferrer";
      nameLink.title = (it.name || "") + " 사이트 새 탭에서 열기";
      top.appendChild(nameLink);
    } else {
      top.appendChild(el("div", "acct-name", it.name || ""));
    }
    if (it.host) top.appendChild(el("div", "acct-host", it.host));
    row.appendChild(top);

    var bot = el("div", "acct-bot");
    var idBtn = el("button", "acct-id" + (it.method ? " method" : ""), it.id || "");
    idBtn.type = "button";
    idBtn.title = "누르면 복사";
    idBtn.onclick = function () { copyText(copyValue); };
    bot.appendChild(idBtn);

    var cb = el("button", "copy-btn");
    cb.type = "button";
    cb.setAttribute("aria-label", (it.name || "") + " 아이디 복사");
    cb.appendChild(el("span", "copy-ico", "⧉"));
    cb.appendChild(el("span", "", "복사"));
    cb.onclick = function () { copyText(copyValue); };
    bot.appendChild(cb);

    if (url) {
      var ob = el("a", "open-btn");
      ob.href = url;
      ob.target = "_blank";
      ob.rel = "noopener noreferrer";
      ob.setAttribute("aria-label", (it.name || "") + " 사이트 새 탭에서 열기");
      ob.appendChild(el("span", "open-ico", "🔗"));
      ob.appendChild(el("span", "", "열기"));
      bot.appendChild(ob);
    }
    row.appendChild(bot);

    if (it.note) row.appendChild(el("div", "acct-note", it.note));
    return row;
  }

  function copyText(text) {
    if (!text) return;
    var ok = function () { toast("복사했어! " + text); };
    var fallback = function () {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      try { if (document.execCommand("copy")) ok(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(fallback);
    } else {
      fallback();
    }
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    if (!t) {
      t = el("div", "toast");
      t.id = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 1700);
  }

  function head(title, sub) {
    var h = el("div", "card-head");
    var left = el("div");
    left.appendChild(el("div", "card-title", title || ""));
    if (sub) left.appendChild(el("div", "card-sub", sub));
    h.appendChild(left);
    return h;
  }

  function cardDday(c) {
    var card = el("div", "card dday");
    card.appendChild(head(c.title || "D-Day", null));
    var main = el("div", "dday-main");
    main.appendChild(el("div", "dday-num", ddayText(c.date)));
    main.appendChild(el("div", "dday-label", c.label || ""));
    card.appendChild(main);
    if (c.goals && c.goals.length) {
      var g = el("div", "dday-goals");
      c.goals.forEach(function (x) {
        var box = el("div", "goal");
        box.appendChild(el("div", "g-label", x.label || ""));
        box.appendChild(el("div", "g-value", x.value || ""));
        g.appendChild(box);
      });
      card.appendChild(g);
    }
    if (c.caption) card.appendChild(el("div", "dday-caption", c.caption));
    return card;
  }

  function cardKpis(c) {
    var card = el("div", "card");
    card.appendChild(head(c.title || "", c.sub));
    var g = el("div", "kpis");
    (c.items || []).forEach(function (x) {
      var k = el("div", "kpi");
      k.appendChild(el("div", "k-label", x.label || ""));
      k.appendChild(el("div", "k-value", x.value || ""));
      if (x.sub) k.appendChild(el("div", "k-sub", x.sub));
      g.appendChild(k);
    });
    card.appendChild(g);
    if (c.link) {
      var a = el("a", "card-link", (c.link.label || "열기") + "  →");
      a.href = c.link.url;
      a.target = "_blank";
      a.rel = "noopener";
      card.appendChild(a);
    }
    return card;
  }

  /* 메리츠 이미지 보관함처럼 다른 앱으로 넘기는 바로가기 카드 */
  function cardLinkCard(c) {
    var a = el("a", "card lc");
    a.href = c.url || "#";
    a.target = "_blank";
    a.rel = "noopener";
    if (c.emoji) a.appendChild(el("span", "lc-ico", c.emoji));
    var body = el("div", "lc-body");
    body.appendChild(el("div", "lc-title", c.title || ""));
    if (c.sub) body.appendChild(el("div", "lc-sub", c.sub));
    if (c.note) body.appendChild(el("div", "lc-note", c.note));
    if (c.cta) body.appendChild(el("div", "lc-cta", c.cta + "  →"));
    a.appendChild(body);
    a.appendChild(el("span", "lc-arrow", "›"));
    return a;
  }

  function cardGallery(c) {
    var card = el("div", "card");
    card.appendChild(head(c.title || "", c.sub));
    var g = el("div", "gal" + ((c.items || []).length > 1 ? " two" : ""));
    (c.items || []).forEach(function (it) {
      var gi = el("div", "gi");
      gi.setAttribute("role", "button");
      gi.setAttribute("tabindex", "0");
      var img = el("img");
      img.src = it.thumb || it.full;
      img.alt = it.title || "";
      img.loading = "lazy";
      img.decoding = "async";
      gi.appendChild(img);
      var cap = el("div", "gi-cap");
      cap.appendChild(el("span", "", it.caption || it.title || ""));
      cap.appendChild(el("span", "gi-zoom", "🔍"));
      gi.appendChild(cap);
      gi.onclick = function () { openLightbox(it); };
      gi.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(it); } };
      g.appendChild(gi);
    });
    card.appendChild(g);
    return card;
  }

  function cardList(c) {
    var card = el("div", "card");
    card.appendChild(head(c.title || "", c.sub));
    var list = el("div", "list");
    (c.items || []).forEach(function (x) {
      var li = el("div", "li");
      if (x.icon) li.appendChild(el("div", "li-ico", x.icon));
      var body = el("div", "li-body");
      body.appendChild(el("div", "li-title", x.title || ""));
      if (x.value) body.appendChild(el("div", "li-value", x.value));
      li.appendChild(body);
      if (x.state) {
        var label = { run: "진행", win: "완료", wait: "대기", done: "접수" }[x.state] || "";
        li.appendChild(el("span", "state " + x.state, label));
      }
      list.appendChild(li);
    });
    card.appendChild(list);
    return card;
  }

  function cardTimeline(c) {
    var card = el("div", "card");
    card.appendChild(head(c.title || "", c.sub));
    var tl = el("div", "tl");
    (c.items || []).forEach(function (x) {
      var item = el("div", "tl-item " + (x.state || ""));
      var line = el("div", "tl-line");
      line.appendChild(el("div", "tl-dot"));
      line.appendChild(el("div", "tl-bar"));
      item.appendChild(line);

      var body = el("div", "tl-body");
      var top = el("div", "tl-top");
      top.appendChild(el("div", "tl-title", x.title || ""));
      var dateText = x.dateLabel || (x.date ? ddayText(x.date) : "");
      if (x.date && x.state === "wait") dateText = ddayText(x.date) + " · " + (x.dateLabel || "");
      if (dateText) top.appendChild(el("div", "tl-date", dateText));
      body.appendChild(top);
      if (x.sub) body.appendChild(el("div", "tl-sub", x.sub));
      item.appendChild(body);
      tl.appendChild(item);
    });
    card.appendChild(tl);
    return card;
  }

  function cardNote(c) {
    var card = el("div", "card");
    card.appendChild(head(c.title || "", c.sub));
    if (c.text) card.appendChild(el("div", "card-note", c.text));
    return card;
  }

  /* ---------- 🎨 작업물 보관함 ---------- */
  var worksState = { cat: "all", q: "", list: [], cats: {}, cur: null, idx: 0 };

  function worksSection(w) {
    return {
      id: "works",
      emoji: "🎨",
      title: "작업물 보관함",
      tabLabel: "작업물",
      sub: (w.items || []).length + "개 · 이모티콘·인스타툰·책·스톡",
      custom: "works",
      works: w
    };
  }

  function worksPanel(sec) {
    var w = sec.works || {};
    var panel = el("section", "panel");
    panel.id = "panel-works";
    panel.dataset.id = "works";

    worksState.list = w.items || [];
    worksState.cats = {};
    (w.categories || []).forEach(function (c) { worksState.cats[c.id] = c; });

    var head = el("div", "section-head");
    head.appendChild(el("div", "section-title", "🎨 작업물 보관함"));
    head.appendChild(el("div", "section-sub", "카테고리로 골라보고 눌러서 크게 보기"));
    panel.appendChild(head);

    if (w.intro) panel.appendChild(el("div", "works-intro", w.intro));

    var bar = el("div", "works-search");
    bar.appendChild(el("span", "ws-ico", "🔍"));
    var inp = el("input", "ws-input");
    inp.type = "search";
    inp.placeholder = "제목 · 플랫폼 · 태그로 찾기";
    inp.setAttribute("aria-label", "작업물 검색");
    inp.oninput = function () { worksState.q = inp.value; renderWorksGrid(); };
    bar.appendChild(inp);
    panel.appendChild(bar);

    var chips = el("div", "wchips");
    (w.categories || [{ id: "all", label: "전체" }]).forEach(function (c) {
      var n = c.id === "all" ? worksState.list.length : countCat(c.id);
      var b = el("button", "wchip" + (c.id === worksState.cat ? " on" : ""));
      b.type = "button";
      b.dataset.cat = c.id;
      b.appendChild(el("span", "wc-label", (c.emoji ? c.emoji + " " : "") + c.label));
      b.appendChild(el("span", "wc-n", String(n)));
      b.onclick = function () {
        worksState.cat = c.id;
        Array.prototype.forEach.call(chips.querySelectorAll(".wchip"), function (x) {
          x.classList.toggle("on", x === b);
        });
        renderWorksGrid(grid, count, empty);
      };
      chips.appendChild(b);
    });
    panel.appendChild(chips);

    var count = el("div", "works-count");
    count.id = "worksCount";
    panel.appendChild(count);

    var grid = el("div", "wgrid");
    grid.id = "wgrid";
    panel.appendChild(grid);

    var empty = el("div", "wempty", "찾는 작업물이 없어. 다른 말로 찾아봐!");
    empty.id = "wempty";
    empty.hidden = true;
    panel.appendChild(empty);

    renderWorksGrid(grid, count, empty);
    return panel;
  }

  function countCat(id) {
    return worksState.list.filter(function (i) { return i.cat === id; }).length;
  }

  function catLabel(id) {
    var c = worksState.cats[id];
    return c ? c.label : "";
  }

  function catEmoji(id) {
    var c = worksState.cats[id];
    return c && c.emoji ? c.emoji : "🎨";
  }

  function renderWorksGrid(gridEl, countEl, emptyEl) {
    var grid = gridEl || $("#wgrid");
    if (!grid) return;
    var q = String(worksState.q || "").trim().toLowerCase();
    var list = worksState.list.filter(function (it) {
      if (worksState.cat !== "all" && it.cat !== worksState.cat) return false;
      if (!q) return true;
      var hay = [it.title, it.desc, it.platform, it.status, (it.tags || []).join(" "), catLabel(it.cat)].join(" ").toLowerCase();
      return hay.indexOf(q) >= 0;
    });

    var count = countEl || $("#worksCount");
    if (count) count.textContent = list.length + "개 작업물" + (worksState.cat !== "all" || q ? " (전체 " + worksState.list.length + "개)" : "");

    grid.innerHTML = "";
    list.forEach(function (it) {
      var card = el("button", "wcard");
      card.type = "button";
      card.dataset.id = it.id;
      card.onclick = function () { openWork(it); };

      var th = el("div", "wthumb");
      var img = el("img");
      img.src = it.thumb;
      img.alt = it.title;
      img.loading = "lazy";
      img.decoding = "async";
      th.appendChild(img);
      if ((it.images || []).length > 1) th.appendChild(el("span", "wcount", String(it.images.length)));
      card.appendChild(th);

      var body = el("div", "wbody");
      body.appendChild(el("div", "wtitle", it.title));
      var badges = el("div", "wbadges");
      badges.appendChild(el("span", "wbadge cat", catLabel(it.cat)));
      if (it.status) badges.appendChild(el("span", "wbadge " + (it.tone || ""), it.status));
      body.appendChild(badges);
      if (it.desc) body.appendChild(el("div", "wdesc", it.desc));
      var meta = it.platform || "";
      if (meta) body.appendChild(el("div", "wmeta", meta));
      card.appendChild(body);
      grid.appendChild(card);
    });

    var empty = emptyEl || $("#wempty");
    if (empty) empty.hidden = list.length > 0;
  }

  /* ---------- 작업물 상세 모달 ---------- */
  function openWork(it) {
    var m = $("#wmodal");
    if (!m) return;
    worksState.cur = it;
    worksState.idx = 0;
    $("#wmTitle").textContent = it.title;
    $("#wmCat").textContent = catEmoji(it.cat) + " " + catLabel(it.cat);

    var body = $("#wmBody");
    body.innerHTML = "";

    var badges = el("div", "wm-badges");
    if (it.platform) badges.appendChild(el("span", "wbadge plat", it.platform));
    if (it.status) badges.appendChild(el("span", "wbadge " + (it.tone || ""), it.status));
    if (it.date) badges.appendChild(el("span", "wbadge date", it.date));
    body.appendChild(badges);

    if (it.desc) body.appendChild(el("p", "wm-desc", it.desc));

    var images = it.images || [];
    if (images.length) {
      var stage = el("div", "wm-stage");
      stage.id = "wmStage";
      var im = el("img");
      im.id = "wmImg";
      im.alt = it.title;
      stage.appendChild(im);
      var prev = el("button", "wm-nav prev", "‹");
      prev.type = "button"; prev.setAttribute("aria-label", "이전 이미지");
      prev.onclick = function (e) { e.stopPropagation(); stepWork(-1); };
      var next = el("button", "wm-nav next", "›");
      next.type = "button"; next.setAttribute("aria-label", "다음 이미지");
      next.onclick = function (e) { e.stopPropagation(); stepWork(1); };
      stage.appendChild(prev);
      stage.appendChild(next);
      stage.appendChild(el("div", "wm-num"));
      body.appendChild(stage);

      if (images.length > 1) {
        var strip = el("div", "wm-strip");
        images.forEach(function (x, i) {
          var b = el("button", "wm-thumb");
          b.type = "button";
          b.setAttribute("aria-label", (x.caption || "") + " " + (i + 1) + "번째 이미지");
          var tim = el("img");
          tim.src = x.thumb;
          tim.alt = "";
          tim.loading = "lazy";
          b.appendChild(tim);
          b.onclick = function () { setWorkImage(i); };
          strip.appendChild(b);
        });
        body.appendChild(strip);
      }

      var cap = el("div", "wm-cap");
      cap.id = "wmCap";
      body.appendChild(cap);

      var acts = el("div", "wm-imgacts");
      var open = el("a", "btn ghost dark", "새 탭에서 원본 보기");
      open.target = "_blank"; open.rel = "noopener";
      open.id = "wmOpen";
      var dl = el("a", "btn ghost dark", "이미지 저장");
      dl.id = "wmSave";
      acts.appendChild(open);
      acts.appendChild(dl);
      body.appendChild(acts);

      var swipeX = null;
      stage.addEventListener("touchstart", function (e) {
        swipeX = e.touches[0].clientX;
      }, { passive: true });
      stage.addEventListener("touchend", function (e) {
        if (swipeX === null) return;
        var dx = e.changedTouches[0].clientX - swipeX;
        swipeX = null;
        if (Math.abs(dx) > 40) stepWork(dx < 0 ? 1 : -1);
      });

      setWorkImage(0);
    }

    if (it.pdfs && it.pdfs.length) {
      var pb = el("div", "wm-section");
      pb.appendChild(el("div", "wm-sec-title", "📄 PDF"));
      it.pdfs.forEach(function (p) {
        var row = el("div", "wm-pdf");
        var a = el("a", "wm-pdf-link");
        a.href = p.href;
        a.target = "_blank";
        a.rel = "noopener";
        a.appendChild(el("span", "wm-pdf-name", p.label));
        a.appendChild(el("span", "wm-pdf-size", p.size || ""));
        row.appendChild(a);
        var d = el("a", "wm-pdf-dl", "저장");
        d.href = p.href;
        d.setAttribute("download", "");
        row.appendChild(d);
        pb.appendChild(row);
      });
      body.appendChild(pb);
    }

    if (it.link) {
      var b = el("a", "card-link", it.link.label + "  →");
      b.href = it.link.href;
      b.target = "_blank";
      b.rel = "noopener";
      body.appendChild(b);
    }

    if (it.note) body.appendChild(el("div", "wm-note", "ℹ️ " + it.note));

    m.hidden = false;
    document.body.style.overflow = "hidden";
    var sheet = $(".wm-sheet");
    if (sheet) sheet.scrollTop = 0;
  }

  function setWorkImage(i) {
    var it = worksState.cur;
    if (!it || !it.images || !it.images.length) return;
    var n = it.images.length;
    i = (i + n) % n;
    worksState.idx = i;
    var x = it.images[i];
    var im = $("#wmImg");
    if (im) { im.src = x.src; im.alt = it.title + " " + (i + 1); }
    var num = $(".wm-num");
    if (num) num.textContent = (i + 1) + " / " + n;
    var cap = $("#wmCap");
    if (cap) cap.textContent = x.caption || "";
    var op = $("#wmOpen");
    if (op) op.href = x.src;
    var sv = $("#wmSave");
    if (sv) {
      sv.href = x.src;
      sv.setAttribute("download", x.src.split("/").pop());
    }
    Array.prototype.forEach.call(document.querySelectorAll(".wm-thumb"), function (t, ti) {
      t.classList.toggle("on", ti === i);
    });
  }

  function stepWork(d) { setWorkImage(worksState.idx + d); }

  function closeWork() {
    var m = $("#wmodal");
    if (!m) return;
    m.hidden = true;
    document.body.style.overflow = "";
    var im = $("#wmImg");
    if (im) im.removeAttribute("src");
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.id === "wmClose") { closeWork(); return; }
    if (t.id === "wmodal") { closeWork(); }
  });

  document.addEventListener("keydown", function (e) {
    var m = $("#wmodal");
    if (!m || m.hidden) return;
    if (e.key === "Escape") closeWork();
    if (e.key === "ArrowLeft") stepWork(-1);
    if (e.key === "ArrowRight") stepWork(1);
  });

  /* ---------- lightbox ---------- */
  var lb, lbImg, lbStage, lbSave, lbOpen, lbTitle;

  function openLightbox(it) {
    lb = $("#lightbox"); lbImg = $("#lbImg"); lbStage = $("#lbStage");
    lbSave = $("#lbSave"); lbOpen = $("#lbOpen"); lbTitle = $("#lbTitle");
    var full = it.full || it.thumb;
    lbTitle.textContent = it.title || "";
    lbImg.src = full;
    lbImg.alt = it.title || "";
    lbSave.href = full;
    lbSave.setAttribute("download", full.split("/").pop());
    lbOpen.href = full;
    lbStage.classList.remove("zoomed");
    lb.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    var lb = $("#lightbox");
    lb.hidden = true;
    $("#lbImg").removeAttribute("src");
    $("#lbStage").classList.remove("zoomed");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (t.id === "lbClose") { closeLightbox(); return; }
    if (t.id === "lbStage") { closeLightbox(); return; }
    if (t.id === "lbImg") { $("#lbStage").classList.toggle("zoomed"); return; }
    if (t.id === "lightbox") { closeLightbox(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("#lightbox").hidden) closeLightbox();
  });

  window.addEventListener("hashchange", function () {
    var id = (location.hash || "").replace("#", "");
    if (id && state.tab !== id) selectTab(id, false);
  });

  load();
})();
