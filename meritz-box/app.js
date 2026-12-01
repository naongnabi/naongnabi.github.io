(function () {
  "use strict";

  var DATA_URL = "data/items.json";
  var state = {
    data: null,
    cat: "all",
    q: "",
    items: [],
    cats: [],
    catLabel: {},
    blobCache: {}
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function norm(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, "");
  }
  function startOfToday() {
    var n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }
  function daysAgo(dateStr) {
    var p = String(dateStr || "").split("-");
    if (p.length !== 3) return 999;
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return Math.round((startOfToday() - d) / 86400000);
  }
  function isNew(it) {
    return daysAgo(it.date) === 0;
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ---------- load ---------- */
  function load() {
    fetch(DATA_URL + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        state.data = data;
        state.cats = data.categories || [];
        state.items = (data.items || []).slice();
        state.catLabel = {};
        state.cats.forEach(function (c) { state.catLabel[c.id] = c; });
        var label = data.updatedLabel ? data.updatedLabel : state.items.length + "장";
        $("#updatedLabel").textContent = "마지막 정리 · " + (data.updated || "");
        $("#hint").innerHTML = "카드를 누르면 크게 보고 · <b>카톡 보내기</b>로 단톡방에 바로";
        buildChips();
        var want = (location.hash || "").replace("#", "");
        if (want && state.catLabel[want]) {
          state.cat = want;
          Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
            c.setAttribute("aria-selected", c.dataset.cat === want ? "true" : "false");
          });
        }
        render();
        var deep = new URLSearchParams(location.search).get("item");
        if (deep) {
          var found = state.items.filter(function (x) { return x.id === deep; })[0];
          if (found) openLightbox(found);
        }
      })
      .catch(function (e) {
        $("#grid").innerHTML = "";
        var box = el("div", "empty");
        box.appendChild(el("div", "empty-emoji", "😢"));
        box.appendChild(el("div", "empty-title", "이미지를 불러오지 못했어"));
        box.appendChild(el("div", "empty-sub", "잠시 뒤 다시 열어줘"));
        var b = el("button", "btn ghost", "다시 불러오기");
        b.type = "button";
        b.onclick = load;
        box.appendChild(b);
        $("#grid").appendChild(box);
        console.warn(e);
      });
  }

  /* ---------- chips ---------- */
  function countOf(catId) {
    if (catId === "all") return state.items.length;
    return state.items.filter(function (i) { return i.cat === catId; }).length;
  }

  function buildChips() {
    var box = $("#chips");
    box.innerHTML = "";
    state.cats.forEach(function (c) {
      var b = el("button", "chip");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", c.id === state.cat ? "true" : "false");
      b.dataset.cat = c.id;
      if (c.emoji) b.appendChild(el("span", "c-emoji", c.emoji));
      b.appendChild(el("span", "", c.label));
      b.appendChild(el("span", "c-count", String(countOf(c.id))));
      b.onclick = function () { selectCat(c.id, true); };
      box.appendChild(b);
    });
  }

  function selectCat(id, scroll) {
    state.cat = id;
    Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
      c.setAttribute("aria-selected", c.dataset.cat === id ? "true" : "false");
    });
    if (history.replaceState) history.replaceState(null, "", id === "all" ? location.pathname + location.search : "#" + id);
    render();
    if (scroll) {
      var top = $(".topbar").offsetHeight;
      var y = $(".wrap").getBoundingClientRect().top + window.pageYOffset - top - 8;
      if (window.pageYOffset > y) window.scrollTo({ top: Math.max(y, 0), behavior: "smooth" });
    }
  }

  /* ---------- filter + grid ---------- */
  function matches(it) {
    if (state.cat !== "all" && it.cat !== state.cat) return false;
    var q = norm(state.q);
    if (!q) return true;
    var hay = norm([it.title, it.desc, (it.tags || []).join(" "), (state.catLabel[it.cat] || {}).label].join(" "));
    var words = String(state.q).toLowerCase().split(/\s+/).filter(Boolean);
    return words.every(function (w) { return hay.indexOf(norm(w)) >= 0; });
  }

  function render() {
    var grid = $("#grid");
    var list = state.items.filter(matches);
    grid.innerHTML = "";
    var frag = document.createDocumentFragment();
    list.forEach(function (it, i) {
      frag.appendChild(card(it, i));
    });
    grid.appendChild(frag);
    $("#empty").hidden = list.length > 0;
    var total = state.items.length;
    var label = state.data && state.data.updatedLabel ? state.data.updatedLabel : total + "장";
    $("#countLabel").textContent = list.length === total ? label : list.length + "장 · 전체 " + total + "장";
  }

  function card(it, i) {
    var art = el("article", "card");

    var thumbBtn = el("button", "thumb-btn");
    thumbBtn.type = "button";
    thumbBtn.setAttribute("aria-label", (it.title || "") + " 크게 보기");
    var img = el("img", "thumb" + (it.fit === "wide" ? " wide" : ""));
    img.src = it.thumb || it.full;
    img.alt = it.title || "";
    img.loading = i < 4 ? "eager" : "lazy";
    img.decoding = "async";
    thumbBtn.appendChild(img);
    thumbBtn.onclick = function () { openLightbox(it); };
    art.appendChild(thumbBtn);

    var body = el("div", "card-body");
    var cat = state.catLabel[it.cat] || {};
    var meta = el("div", "card-meta");
    meta.appendChild(el("span", "badge", (cat.emoji ? cat.emoji + " " : "") + (cat.label || "")));
    if (isNew(it)) meta.appendChild(el("span", "badge new", "NEW"));
    body.appendChild(meta);
    body.appendChild(el("h3", "card-title", it.title || ""));
    if (it.desc) body.appendChild(el("p", "card-desc", it.desc));

    var save = el("a", "save-btn", "⬇ 저장");
    save.href = it.full;
    save.setAttribute("download", it.file || fileName(it));
    save.addEventListener("click", function () { toast("저장을 시작했어 · 필요할 때 또 받으면 돼"); });
    body.appendChild(save);

    art.appendChild(body);
    return art;
  }

  function fileName(it) {
    var base = String((it.full || "").split("/").pop() || "image.png");
    return base;
  }

  /* ---------- lightbox ---------- */
  var lbOpenEl = null;

  function itemPath(it) {
    return "?item=" + encodeURIComponent(it.id);
  }

  function itemUrl(it) {
    return location.origin + location.pathname + itemPath(it);
  }

  function openLightbox(it) {
    var lb = $("#lightbox");
    lbOpenEl = it;
    var cat = state.catLabel[it.cat] || {};
    $("#lbBadge").textContent = (cat.emoji ? cat.emoji + " " : "") + (cat.label || "");
    $("#lbTitle").textContent = it.title || "";
    $("#lbDesc").textContent = it.desc || "";
    var img = $("#lbImg");
    img.alt = it.title || "";
    img.src = it.full;
    var save = $("#lbSave");
    save.href = it.full;
    save.setAttribute("download", it.file || fileName(it));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    if (history.replaceState) history.replaceState(null, "", itemPath(it));
    prefetch(it.full);
  }

  function closeLightbox() {
    var lb = $("#lightbox");
    lb.hidden = true;
    $("#lbImg").removeAttribute("src");
    document.body.style.overflow = "";
    lbOpenEl = null;
    if (history.replaceState) {
      history.replaceState(null, "", state.cat === "all" ? location.pathname : "#" + state.cat);
    }
  }

  function prefetch(url) {
    if (state.blobCache[url]) return;
    state.blobCache[url] = fetch(url)
      .then(function (r) { return r.ok ? r.blob() : null; })
      .catch(function () { return null; });
  }

  function shareItem(it) {
    var url = it.full;
    var name = it.file || fileName(it);
    var title = it.title || "메리츠 이미지";
    var cached = state.blobCache[url];
    var getBlob = cached || fetch(url).then(function (r) { return r.blob(); });
    getBlob
      .then(function (blob) {
        if (blob && window.File && navigator.canShare) {
          var file = new File([blob], name, { type: blob.type || "image/png" });
          if (navigator.canShare({ files: [file] })) {
            return navigator.share({ files: [file], text: title }).then(function () {
              toast("공유 창에서 카톡을 골라줘");
            });
          }
        }
        if (navigator.share) {
          return navigator.share({
            title: title,
            text: title + " · 메리츠 이미지 보관함",
            url: itemUrl(it)
          }).then(function () { toast("공유 창에서 카톡을 골라줘"); });
        }
        throw new Error("no-share");
      })
      .catch(function (e) {
        if (e && e.name === "AbortError") return;
        toast("이 브라우저는 바로 보내기가 안 돼. 원본 저장 → 카톡에서 사진 골라 보내줘");
      });
  }

  /* ---------- events ---------- */
  var input = $("#q");
  var clearBtn = $("#qClear");
  var tmr = null;

  input.addEventListener("input", function () {
    clearBtn.hidden = !input.value;
    clearTimeout(tmr);
    tmr = setTimeout(function () {
      state.q = input.value;
      render();
    }, 90);
  });
  clearBtn.addEventListener("click", function () {
    input.value = "";
    clearBtn.hidden = true;
    state.q = "";
    render();
    input.focus();
  });
  $("#emptyReset").addEventListener("click", function () {
    input.value = "";
    clearBtn.hidden = true;
    state.q = "";
    selectCat("all", false);
  });

  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbShare").addEventListener("click", function () {
    if (lbOpenEl) shareItem(lbOpenEl);
  });
  $("#lbStage").addEventListener("click", function (e) {
    if (e.target.id === "lbStage") closeLightbox();
  });
  $("#lightbox").addEventListener("click", function (e) {
    if (e.target.id === "lightbox") closeLightbox();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !$("#lightbox").hidden) closeLightbox();
  });
  window.addEventListener("hashchange", function () {
    var id = (location.hash || "").replace("#", "");
    if (id && state.catLabel[id] && state.cat !== id) selectCat(id, false);
  });

  load();
})();
