(function () {
  "use strict";

  var DATA_URL = "data/items.json";

  /* Supabase (공개 키만 사용 — 삭제는 바라님이 요청할 때 서버 키로 따로) */
  var SB = {
    url: "https://ijztppjbqluklmkptaga.supabase.co",
    key: "sb_publishable_peNePAqMUOa4ImJ45VLblg_BqUF7WjL",
    bucket: "meritz-images",
    table: "meritz_images"
  };
  var REMOTE_SELECT = "id,title,category,note,tags,image_url,storage_path,uploader,created_at";

  /* 올릴 때 고르는 카테고리 (DB에는 items.json과 같은 id로 저장) */
  var UPLOAD_CATS = [
    { id: "exam", label: "시험장·응시 안내", emoji: "📍" },
    { id: "dday", label: "D-Day·독려·합격", emoji: "⏳" },
    { id: "tips", label: "학습 Tip·용어정리", emoji: "🔥" },
    { id: "guide", label: "앱 가이드", emoji: "🧭" },
    { id: "quiz", label: "매일 1분 퀴즈", emoji: "🎯" },
    { id: "notice", label: "리워드·공지", emoji: "🎁" },
    { id: "morning", label: "아침응원·캐릭터", emoji: "🌅" }
  ];
  /* DB에 cheer로 들어간 이미지도 아침응원 카테고리로 보이게 */
  var CAT_ALIAS = { cheer: "morning" };

  var FALLBACK_CATS = [
    { id: "all", label: "전체", emoji: "🗂️" }
  ].concat(UPLOAD_CATS);

  var state = {
    data: null,
    cat: "all",
    q: "",
    local: [],
    remote: [],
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
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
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
  function catOf(cat) {
    var id = CAT_ALIAS[cat] || cat;
    return state.catLabel[id] || { id: id, label: "공유", emoji: "🤝" };
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2800);
  }

  /* ---------- Supabase ---------- */
  function sbHeaders(extra) {
    var h = { apikey: SB.key, Authorization: "Bearer " + SB.key };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  function fetchRemote() {
    var url = SB.url + "/rest/v1/" + SB.table + "?select=" + REMOTE_SELECT +
      "&order=created_at.desc&limit=300";
    return fetch(url, { headers: sbHeaders(), cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("supabase " + r.status);
        return r.json();
      })
      .then(function (rows) {
        return (rows || []).map(toRemoteItem).filter(Boolean);
      })
      .catch(function (e) {
        console.warn("[meritz] supabase 목록 실패", e);
        return [];
      });
  }

  /* 파일 주소가 .pdf로 끝나는지 (PDF는 별도 스키마 없이 이것으로 판별) */
  function isPdfUrl(u) {
    var s = String(u || "").split("?")[0].split("#")[0];
    return /\.pdf$/i.test(s);
  }

  function isPdfFile(f) {
    if (!f) return false;
    return /application\/pdf/i.test(f.type || "") || isPdfUrl(f.name || "");
  }

  function fmtSize(n) {
    n = Number(n) || 0;
    if (!n) return "";
    if (n < 1024) return n + "B";
    if (n < 1024 * 1024) return Math.round(n / 1024) + "KB";
    return (Math.round(n / 1048576 * 10) / 10) + "MB";
  }

  function toRemoteItem(row) {
    if (!row || !row.image_url) return null;
    var d = row.created_at ? new Date(row.created_at) : null;
    var path = row.storage_path || row.image_url.split("/").pop() || "";
    var pdf = isPdfUrl(path) || isPdfUrl(row.image_url);
    var ext = pdf ? "pdf" : (String(path).split(".").pop() || "webp").toLowerCase();
    return {
      id: "sb-" + row.id,
      remote: true,
      pdf: pdf,
      cat: CAT_ALIAS[row.category] || row.category || "tips",
      title: row.title || (pdf ? "공유 PDF" : "공유 이미지"),
      desc: row.note || "",
      tags: String(row.tags || "").split(/[,·\s]+/).filter(Boolean),
      thumb: pdf ? "" : row.image_url,
      full: row.image_url,
      file: pdf ? safeFile(row.title || "메리츠-PDF", "pdf") : safeFile(row.title, ext),
      date: d ? ymd(d) : "",
      uploader: row.uploader || "",
      created: d ? d.getTime() : 0
    };
  }

  function safeFile(title, ext) {
    var base = String(title || "메리츠-이미지").replace(/[\\/:*?"<>|#%]+/g, " ").replace(/\s+/g, "-").replace(/^-|-$/g, "");
    if (!base) base = "메리츠-이미지";
    return base + "." + (ext || "webp");
  }

  function rebuild() {
    state.items = state.remote.concat(state.local);
  }

  /* ---------- load ---------- */
  function loadLocal() {
    return fetch(DATA_URL + "?v=" + Date.now(), { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .catch(function (e) {
        console.warn("[meritz] items.json 실패", e);
        return null;
      });
  }

  function load() {
    Promise.all([loadLocal(), fetchRemote()]).then(function (res) {
      var data = res[0];
      state.remote = res[1] || [];
      if (data) {
        state.data = data;
        state.cats = data.categories && data.categories.length ? data.categories : FALLBACK_CATS;
        state.local = (data.items || []).slice();
        $("#updatedLabel").textContent = "마지막 정리 · " + (data.updated || "");
      } else {
        state.data = { title: "메리츠 이미지 보관함", updated: "", updatedLabel: "", items: [] };
        state.cats = FALLBACK_CATS;
        state.local = [];
        $("#updatedLabel").textContent = "";
        toast("일부 목록을 못 불러왔어 · 공유 이미지는 보여");
      }
      state.catLabel = {};
      state.cats.forEach(function (c) { state.catLabel[c.id] = c; });
      rebuild();
      buildChips();
      var want = (location.hash || "").replace("#", "");
      if (want && state.catLabel[want]) {
        state.cat = want;
        syncChips();
      }
      render();
      var deep = new URLSearchParams(location.search).get("item");
      if (deep) {
        var found = state.items.filter(function (x) { return x.id === deep; })[0];
        if (found) openLightbox(found);
      }
    });
  }

  function refreshRemote() {
    if (document.hidden) return;
    fetchRemote().then(function (rows) {
      var prev = state.remote;
      var same = rows.length === prev.length && rows.every(function (r, i) {
        return prev[i] && prev[i].id === r.id;
      });
      if (same) return;
      state.remote = rows;
      rebuild();
      buildChips();
      render();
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

  function syncChips() {
    Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
      c.setAttribute("aria-selected", c.dataset.cat === state.cat ? "true" : "false");
    });
  }

  function selectCat(id, scroll) {
    state.cat = id;
    syncChips();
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
    var q = norm(state.q);
    if (!q) return state.cat === "all" || it.cat === state.cat;
    var hay = norm([it.title, it.desc, it.answer, (it.tags || []).join(" "), it.uploader, catOf(it.cat).label].join(" "));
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
    var curated = state.data && state.data.updatedLabel ? state.data.updatedLabel : "";
    var label = (curated && total === state.local.length) ? curated : total + "장";
    $("#countLabel").textContent = list.length === total ? label : list.length + "장 · 전체 " + total + "장";
  }

  /* PDF는 <img> 대신 메리츠 톤의 문서 카드로 (깨진 이미지 방지) */
  function pdfCard(it) {
    var art = el("article", "card card-pdf");

    var thumbBtn = el("button", "thumb-btn pdf-btn");
    thumbBtn.type = "button";
    thumbBtn.setAttribute("aria-label", (it.title || "PDF") + " 열어 보기");
    var box = el("div", "pdf-thumb");
    box.appendChild(el("span", "pdf-tag", "PDF"));
    box.appendChild(el("span", "pdf-ico", "📄"));
    box.appendChild(el("span", "pdf-name", it.title || "PDF 문서"));
    box.appendChild(el("span", "pdf-meta", [it.uploader || "공유", it.date ? it.date.slice(5).replace("-", ".") : ""].filter(Boolean).join(" · ")));
    thumbBtn.appendChild(box);
    thumbBtn.onclick = function () { openLightbox(it); };
    art.appendChild(thumbBtn);

    var body = el("div", "card-body");
    var cat = catOf(it.cat);
    var meta = el("div", "card-meta");
    meta.appendChild(el("span", "badge", (cat.emoji ? cat.emoji + " " : "") + (cat.label || "")));
    if (isNew(it)) meta.appendChild(el("span", "badge new", "NEW"));
    body.appendChild(meta);
    body.appendChild(el("h3", "card-title", it.title || "PDF 문서"));
    if (it.desc) body.appendChild(el("p", "card-desc", it.desc));
    if (it.uploader) body.appendChild(el("p", "card-by", "🤝 " + it.uploader));

    var open = el("button", "save-btn", "📖 PDF 열기");
    open.type = "button";
    open.onclick = function () { openLightbox(it); };
    body.appendChild(open);

    art.appendChild(body);
    return art;
  }

  function card(it, i) {
    if (it.pdf) return pdfCard(it);
    var art = el("article", "card");

    var thumbBtn = el("button", "thumb-btn");
    thumbBtn.type = "button";
    thumbBtn.setAttribute("aria-label", (it.title || "") + " 크게 보기");
    var img = el("img", "thumb" + (it.fit ? " " + it.fit : ""));
    img.src = it.thumb || it.full;
    img.alt = it.title || "";
    img.loading = i < 4 ? "eager" : "lazy";
    img.decoding = "async";
    thumbBtn.appendChild(img);
    thumbBtn.onclick = function () { openLightbox(it); };
    art.appendChild(thumbBtn);

    var body = el("div", "card-body");
    var cat = catOf(it.cat);
    var meta = el("div", "card-meta");
    meta.appendChild(el("span", "badge", (cat.emoji ? cat.emoji + " " : "") + (cat.label || "")));
    if (it.answer) meta.appendChild(el("span", "badge ans", "📝 해설"));
    if (isNew(it)) meta.appendChild(el("span", "badge new", "NEW"));
    body.appendChild(meta);
    body.appendChild(el("h3", "card-title", it.title || ""));
    if (it.desc) body.appendChild(el("p", "card-desc", it.desc));
    if (it.uploader) body.appendChild(el("p", "card-by", "🤝 " + it.uploader));

    var save = el("a", "save-btn", "⬇ 저장");
    save.href = it.full;
    save.setAttribute("download", it.file || fileName(it));
    save.addEventListener("click", function (e) {
      if (isRemoteUrl(it.full)) e.preventDefault();
      saveAs(it, save);
    });
    body.appendChild(save);

    art.appendChild(body);
    return art;
  }

  function fileName(it) {
    var base = String((it.full || "").split("/").pop() || "image.png");
    return base;
  }

  function isRemoteUrl(url) {
    try { return new URL(url, location.href).origin !== location.origin; }
    catch (e) { return false; }
  }

  /* 공유 서버(Supabase) 이미지는 blob으로 받아 저장 — 크로스 도메인 download 속성 회피 */
  function saveAs(it, anchor) {
    if (!isRemoteUrl(it.full)) { toast("저장을 시작했어 · 필요할 때 또 받으면 돼"); return; }
    toast("저장 준비 중…");
    fetch(it.full)
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = it.file || fileName(it);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast("저장을 시작했어 · 필요할 때 또 받으면 돼");
      })
      .catch(function () {
        if (anchor) { window.open(it.full, "_blank"); }
        toast(it.pdf ? "PDF는 ‘바로 열기’로 열어서 저장해 줘" : "이미지를 길게 눌러 저장해 줘");
      });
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
    var pdf = !!it.pdf;
    lb.classList.toggle("is-pdf", pdf);
    var cat = catOf(it.cat);
    $("#lbBadge").textContent = (pdf ? "📄 PDF · " : "") + (cat.emoji && !pdf ? cat.emoji + " " : "") + (cat.label || "");
    $("#lbTitle").textContent = it.title || "";
    $("#lbDesc").textContent = [it.desc, it.uploader ? "🤝 " + it.uploader : "", it.date].filter(Boolean).join(" · ");

    renderAnswer(it);

    var img = $("#lbImg");
    var pdfView = $("#lbPdf");
    var open = $("#lbOpen");
    var share = $("#lbShare");
    var link = $("#lbLink");
    var save = $("#lbSave");

    if (pdf) {
      img.hidden = true;
      img.removeAttribute("src");
      pdfView.hidden = false;
      $("#lbPdfName").textContent = it.file || fileName(it);
      $("#lbPdfSize").textContent = it.size ? "PDF · " + fmtSize(it.size) : "PDF 문서";
      if (!it.size && it.full) probePdfSize(it);
      open.hidden = false;
      open.href = it.full;
      share.hidden = true;
      link.hidden = false;
      save.textContent = "⬇ PDF 저장하기";
      $("#lbHint").textContent = "‘PDF 바로 열기’를 누르면 크롬·카톡 PDF 뷰어로 열려 · 저장한 파일은 단톡방에 파일로 보낼 수 있어";
    } else {
      img.hidden = false;
      pdfView.hidden = true;
      img.alt = it.title || "";
      img.src = it.full;
      open.hidden = true;
      open.removeAttribute("href");
      share.hidden = false;
      link.hidden = true;
      save.textContent = "⬇ 원본 저장";
      $("#lbHint").textContent = "버튼이 안 되면 이미지를 길게 눌러 저장해도 돼";
    }

    save.href = it.full;
    save.setAttribute("download", it.file || fileName(it));
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    if (history.replaceState) history.replaceState(null, "", itemPath(it));
    if (!pdf) prefetch(it.full);
  }

  /* 정답·해설 박스 — item.answer 가 있는 항목만 보여 줍니다 */
  var ansTimer = null;

  function renderAnswer(it) {
    var box = $("#lbAnswer");
    var body = $("#lbAnswerBody");
    var btn = $("#lbAnswerCopy");
    var toggle = $("#lbAnswerToggle");
    clearTimeout(ansTimer);
    btn.classList.remove("done");
    btn.textContent = "📋 해설 복사";
    var text = it && it.answer ? String(it.answer) : "";
    if (!text) {
      box.hidden = true;
      box.classList.remove("folded");
      body.textContent = "";
      return;
    }
    body.textContent = text;
    body.scrollTop = 0;
    box.hidden = false;
    box.classList.remove("folded");
    toggle.setAttribute("aria-expanded", "true");
    requestAnimationFrame(refreshAnswerFade);
  }

  /* 해설이 더 있으면 아래쪽을 살짝 흐리게 (스크롤 힌트) */
  function refreshAnswerFade() {
    var body = $("#lbAnswerBody");
    var more = body.scrollHeight - body.scrollTop - body.clientHeight > 4;
    body.classList.toggle("more", more);
  }

  function probePdfSize(it) {
    fetch(it.full, { method: "HEAD", cache: "no-store" })
      .then(function (r) {
        var n = +(r.headers.get("content-length") || 0);
        if (n) { it.size = n; if (lbOpenEl === it) $("#lbPdfSize").textContent = "PDF · " + fmtSize(n); }
      })
      .catch(function () {});
  }

  function closeLightbox() {
    var lb = $("#lightbox");
    lb.hidden = true;
    lb.classList.remove("is-pdf");
    $("#lbImg").hidden = false;
    $("#lbImg").removeAttribute("src");
    $("#lbPdf").hidden = true;
    renderAnswer(null);
    document.body.style.overflow = document.body.classList.contains("sheet-open") ? "hidden" : "";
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

  /* 링크·해설 복사 — 클립보드가 막히면 예전 방식으로 한 번 더 */
  function copyText(text, okMsg, failMsg) {
    return new Promise(function (resolve) {
      function done() { toast(okMsg || "링크를 복사했어 · 단톡방에 붙여줘"); resolve(true); }
      function fail() { toast(failMsg || ("링크를 길게 눌러 복사해 줘 · " + text)); resolve(false); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(fallback);
        return;
      }
      fallback();
      function fallback() {
        try {
          var t = document.createElement("textarea");
          t.value = text;
          t.setAttribute("readonly", "");
          t.style.position = "fixed";
          t.style.opacity = "0";
          document.body.appendChild(t);
          t.select();
          var ok = document.execCommand("copy");
          document.body.removeChild(t);
          if (ok) done(); else fail();
        } catch (e) {
          fail();
        }
      }
    });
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
          var file = new File([blob], name, { type: blob.type || (it.pdf ? "application/pdf" : "image/webp") });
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

  /* ---------- 업로드 ---------- */
  var picked = { file: null, cat: "", preview: "", pdf: false, autoTitle: "" };

  function buildCatPicks() {
    var box = $("#catPicks");
    box.innerHTML = "";
    UPLOAD_CATS.forEach(function (c) {
      var b = el("button", "cat-pick");
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", picked.cat === c.id ? "true" : "false");
      b.dataset.cat = c.id;
      b.appendChild(el("span", "cp-emoji", c.emoji));
      b.appendChild(document.createTextNode(c.label));
      b.onclick = function () {
        picked.cat = c.id;
        Array.prototype.forEach.call(box.querySelectorAll(".cat-pick"), function (x) {
          x.setAttribute("aria-checked", x.dataset.cat === c.id ? "true" : "false");
        });
        hideErr();
      };
      box.appendChild(b);
    });
  }

  function openUpload() {
    $("#uploadModal").hidden = false;
    document.body.classList.add("sheet-open");
    document.body.style.overflow = "hidden";
    hideErr();
    buildCatPicks();
    setTimeout(function () { if (picked.file) $("#upTitle").focus(); }, 120);
  }

  function closeUpload() {
    $("#uploadModal").hidden = true;
    document.body.classList.remove("sheet-open");
    document.body.style.overflow = $("#lightbox").hidden ? "" : "hidden";
  }

  function resetUpload() {
    picked = { file: null, cat: "", preview: "", pdf: false, autoTitle: "" };
    $("#fileInput").value = "";
    $("#pickBox").classList.remove("has");
    $("#pickBox").classList.remove("is-pdf");
    $("#pickPrev").hidden = true;
    $("#pickPrev").removeAttribute("src");
    $("#pickFile").hidden = true;
    $("#pfName").textContent = "";
    $("#pfSize").textContent = "";
    $("#pickPh").hidden = false;
    $("#pickChange").hidden = true;
    $("#pickChange").textContent = "다른 파일로 바꾸기";
    $("#upTitle").value = "";
    $("#upNote").value = "";
    $("#upPerson").value = "";
    buildCatPicks();
    hideErr();
    setBusy(false);
  }

  function showErr(msg) {
    var e = $("#upErr");
    e.textContent = msg;
    e.hidden = false;
  }
  function hideErr() { $("#upErr").hidden = true; }

  function setBusy(on, label) {
    var btn = $("#upSubmit");
    btn.disabled = !!on;
    btn.textContent = on ? (label || "올리는 중…") : "올리기";
    $("#upCancel").disabled = !!on;
  }

  function pickFile(file) {
    if (!file) return;
    var pdf = isPdfFile(file);
    if (!pdf && !/^image\//.test(file.type || "")) { showErr("사진 또는 PDF 파일만 올릴 수 있어"); return; }
    if (file.size > 52428800) { showErr("50MB까지 올릴 수 있어 · 조금 작은 파일로 해줘"); return; }
    picked.file = file;
    picked.pdf = pdf;
    if (picked.preview) URL.revokeObjectURL(picked.preview);
    var prev = $("#pickPrev");
    if (pdf) {
      /* PDF는 미리보기 대신 파일명·용량 배지 */
      picked.preview = "";
      prev.hidden = true;
      prev.removeAttribute("src");
      $("#pfName").textContent = file.name || "PDF 문서";
      $("#pfSize").textContent = "PDF · " + fmtSize(file.size) + " · 원본 그대로 올라가";
      $("#pickFile").hidden = false;
      $("#pickBox").classList.add("has", "is-pdf");
      $("#pickChange").textContent = "다른 파일로 바꾸기";
    } else {
      picked.preview = URL.createObjectURL(file);
      prev.src = picked.preview;
      prev.hidden = false;
      $("#pickFile").hidden = true;
      $("#pickBox").classList.add("has");
      $("#pickBox").classList.remove("is-pdf");
      $("#pickChange").textContent = "다른 사진으로 바꾸기";
    }
    $("#pickPh").hidden = true;
    $("#pickChange").hidden = false;
    hideErr();
    /* 제목은 파일에서 자동으로만 채우고, 직접 고친 제목은 건드리지 않는다 */
    var cur = $("#upTitle").value || "";
    if (!cur || cur === (picked.autoTitle || "")) {
      $("#upTitle").value = baseName(file.name);
      picked.autoTitle = $("#upTitle").value;
    }
  }

  function baseName(name) {
    return String(name || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 60);
  }

  function canvasBlob(canvas, type, quality) {
    return new Promise(function (resolve) {
      if (canvas.toBlob) {
        canvas.toBlob(function (b) { resolve(b); }, type, quality);
      } else {
        try {
          var data = canvas.toDataURL(type, quality);
          var bin = atob(data.split(",")[1]);
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          resolve(new Blob([arr], { type: type }));
        } catch (e) { resolve(null); }
      }
    });
  }

  /* 최대 폭 1440px · WebP 0.85 (안 되면 JPEG) */
  function compress(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var src = URL.createObjectURL(file);
      var done = function (out) { URL.revokeObjectURL(src); resolve(out); };
      img.onload = function () {
        try {
          var maxW = 1440;
          var w = img.naturalWidth || img.width;
          var h = img.naturalHeight || img.height;
          if (!w || !h) throw new Error("이미지 크기를 못 읽었어");
          if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
          var c = document.createElement("canvas");
          c.width = w; c.height = h;
          var ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          canvasBlob(c, "image/webp", 0.85).then(function (b) {
            if (b && b.type === "image/webp") { done({ blob: b, ext: "webp" }); return; }
            var ctx2 = c.getContext("2d");
            ctx2.fillStyle = "#FFFFFF";
            ctx2.fillRect(0, 0, w, h);
            ctx2.drawImage(img, 0, 0, w, h);
            canvasBlob(c, "image/jpeg", 0.85).then(function (b2) {
              if (!b2) { URL.revokeObjectURL(src); reject(new Error("사진을 변환하지 못했어")); return; }
              done({ blob: b2, ext: "jpg" });
            });
          });
        } catch (err) {
          URL.revokeObjectURL(src);
          reject(err);
        }
      };
      img.onerror = function () { URL.revokeObjectURL(src); reject(new Error("이미지를 읽지 못했어 · 다른 사진으로 해줘")); };
      img.src = src;
    });
  }

  function newKey(ext) {
    var d = new Date();
    var stamp = "" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds());
    var rand = Math.random().toString(36).slice(2, 8);
    return stamp + "-" + rand + "." + ext;
  }

  function uploadBlob(blob, key, ctype) {
    var url = SB.url + "/storage/v1/object/" + SB.bucket + "/" + key;
    return fetch(url, {
      method: "POST",
      headers: sbHeaders({ "Content-Type": ctype || blob.type || "application/octet-stream", "x-upsert": "false", "cache-control": "max-age=31536000" }),
      body: blob
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error("storage " + r.status + " " + t.slice(0, 120));
        });
      }
      return SB.url + "/storage/v1/object/public/" + SB.bucket + "/" + key;
    });
  }

  function insertRow(payload) {
    return fetch(SB.url + "/rest/v1/" + SB.table, {
      method: "POST",
      headers: sbHeaders({ "Content-Type": "application/json", Prefer: "return=representation" }),
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) {
        return r.text().then(function (t) {
          throw new Error("rest " + r.status + " " + t.slice(0, 120));
        });
      }
      return r.json();
    });
  }

  function friendly(e) {
    var m = String((e && e.message) || e || "");
    if (/storage 401|storage 403|rest 401|rest 403|permission|row-level/i.test(m)) return "지금은 올리기가 잠시 막혔어 · 잠시 뒤 다시 해줘";
    if (/storage 413|too large|exceeded/i.test(m)) return "파일이 너무 커 · 50MB보다 작은 파일로 해줘";
    if (/Failed to fetch|NetworkError|network/i.test(m)) return "인터넷 연결을 확인하고 다시 해줘";
    return "올리지 못했어 · 잠시 뒤 다시 해줘";
  }

  function submitUpload() {
    if ($("#upSubmit").disabled) return;
    hideErr();
    var file = picked.file;
    var isPdf = !!picked.pdf;
    if (!file) { showErr("사진 또는 PDF를 먼저 골라 주세요"); return; }
    if (!picked.cat) { showErr("카테고리를 골라 주세요"); return; }
    var title = ($("#upTitle").value || "").trim();
    if (!title) title = baseName(file.name) || (isPdf ? "공유 PDF" : "공유 이미지");
    var note = ($("#upNote").value || "").trim();
    var uploader = ($("#upPerson").value || "").trim().slice(0, 20);
    var cat = picked.cat;
    var fileSize = file.size || 0;

    setBusy(true, isPdf ? "PDF 올리는 중…" : "압축하는 중…");
    var t0 = Date.now();
    /* PDF는 압축 없이 원본 그대로 */
    var job = isPdf ? Promise.resolve({ blob: file, ext: "pdf" }) : compress(file);
    job
      .then(function (out) {
        setBusy(true, "올리는 중…");
        var key = newKey(out.ext);
        var ctype = out.ext === "pdf" ? "application/pdf" : (out.blob.type || "image/webp");
        return uploadBlob(out.blob, key, ctype).then(function (publicUrl) {
          setBusy(true, "목록에 추가하는 중…");
          var tagList = String(title).split(/[\s,·]+/).filter(Boolean).slice(0, 8);
          if (out.ext === "pdf" && !/^pdf$/i.test(tagList[0] || "")) tagList = ["PDF"].concat(tagList).slice(0, 8);
          var payload = {
            title: title.slice(0, 60),
            category: cat,
            note: note.slice(0, 120),
            tags: tagList.join(","),
            image_url: publicUrl,
            storage_path: key,
            uploader: uploader || "공유"
          };
          return insertRow(payload).then(function (rows) {
            return { row: rows && rows[0], publicUrl: publicUrl, key: key, ext: out.ext };
          });
        });
      })
      .then(function (res) {
        var item = res.row ? toRemoteItem(res.row) : null;
        if (!item) {
          item = toRemoteItem({
            id: String(Date.now()),
            title: title,
            category: cat,
            note: note,
            tags: "",
            image_url: res.publicUrl,
            storage_path: res.key,
            uploader: uploader || "공유",
            created_at: new Date().toISOString()
          });
        }
        if (isPdf) { item.pdf = true; item.size = fileSize; if (!item.file) item.file = safeFile(title, "pdf"); }
        state.remote = [item].concat(state.remote.filter(function (x) { return x.id !== item.id; }));
        rebuild();
        buildChips();
        closeUpload();
        resetUpload();
        state.q = "";
        var input = $("#q");
        if (input) { input.value = ""; $("#qClear").hidden = true; }
        selectCat(item.cat, false);
        toast((isPdf ? "PDF 올렸어!" : "올렸어!") + " 맨 위에 바로 보여 👍 (" + Math.round((Date.now() - t0) / 100) / 10 + "초)");
      })
      .catch(function (e) {
        console.warn("[meritz] 업로드 실패", e);
        setBusy(false);
        showErr(friendly(e));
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
  $("#lbLink").addEventListener("click", function () {
    if (!lbOpenEl) return;
    copyText(itemUrl(lbOpenEl));
  });
  $("#lbShare").addEventListener("click", function () {
    if (lbOpenEl) shareItem(lbOpenEl);
  });
  $("#lbAnswerToggle").addEventListener("click", function () {
    var box = $("#lbAnswer");
    var folded = box.classList.toggle("folded");
    this.setAttribute("aria-expanded", folded ? "false" : "true");
    if (!folded) requestAnimationFrame(refreshAnswerFade);
  });
  $("#lbAnswerBody").addEventListener("scroll", refreshAnswerFade);
  $("#lbAnswerCopy").addEventListener("click", function () {
    if (!lbOpenEl || !lbOpenEl.answer) return;
    var btn = this;
    copyText(
      lbOpenEl.answer,
      "해설을 복사했어 · 단톡방에 붙여넣어 줘",
      "복사가 막혔어 · 해설을 길게 눌러 복사해 줘"
    ).then(function (ok) {
      if (!ok) return;
      btn.classList.add("done");
      btn.textContent = "복사됨 ✓";
      clearTimeout(ansTimer);
      ansTimer = setTimeout(function () {
        btn.classList.remove("done");
        btn.textContent = "📋 해설 복사";
      }, 2200);
    });
  });
  $("#lbSave").addEventListener("click", function (e) {
    if (lbOpenEl) {
      if (isRemoteUrl(lbOpenEl.full)) e.preventDefault();
      saveAs(lbOpenEl, this);
    }
  });
  $("#lbStage").addEventListener("click", function (e) {
    if (e.target.id === "lbStage") closeLightbox();
  });
  $("#lightbox").addEventListener("click", function (e) {
    if (e.target.id === "lightbox") closeLightbox();
  });

  /* 업로드 모달 */
  $("#uploadOpen").addEventListener("click", openUpload);
  $("#sheetClose").addEventListener("click", closeUpload);
  $("#upCancel").addEventListener("click", closeUpload);
  $("#sheetBack").addEventListener("click", closeUpload);
  $("#upSubmit").addEventListener("click", submitUpload);
  $("#fileInput").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    pickFile(f);
  });
  $("#pickBox").addEventListener("dragover", function (e) { e.preventDefault(); });
  $("#pickBox").addEventListener("drop", function (e) {
    e.preventDefault();
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    pickFile(f);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") {
      if (e.key === "Enter" && !$("#uploadModal").hidden && (e.target.id === "upTitle" || e.target.id === "upNote" || e.target.id === "upPerson")) {
        e.preventDefault();
        submitUpload();
      }
      return;
    }
    if (!$("#uploadModal").hidden) closeUpload();
    else if (!$("#lightbox").hidden) closeLightbox();
  });

  window.addEventListener("hashchange", function () {
    var id = (location.hash || "").replace("#", "");
    if (id && state.catLabel[id] && state.cat !== id) selectCat(id, false);
  });
  document.addEventListener("visibilitychange", refreshRemote);
  window.addEventListener("focus", refreshRemote);

  load();
})();
