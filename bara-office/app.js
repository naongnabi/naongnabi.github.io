(function () {
  "use strict";

  var DATA_URL = "data/dashboard.json";
  var state = { data: null, tab: null };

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
    var url = DATA_URL + "?v=" + Date.now();
    fetch(url, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) {
        state.data = data;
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
      case "list": return cardList(c);
      case "timeline": return cardTimeline(c);
      default: return cardNote(c);
    }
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
