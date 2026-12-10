/* nasa-ui.js — phần JS dùng chung của nasa-ui v2 (giống hệt nhau ở mọi app).
   Nạp trong <head> (không defer) để đặt giao diện sáng/tối trước khi vẽ trang.

   - Giao diện: "auto" (theo hệ điều hành) · "light" · "dark".
     Lưu ở khóa localStorage "nasa-ui:theme", DÙNG CHUNG cho mọi công cụ trên
     cùng origin: đổi ở một app thì các app khác cũng theo.
   - Nút chọn: phần tử có data-theme-set="auto|light|dark" (thường nằm trong menu ⋯).
     Mục đang chọn được gắn aria-checked="true".
   - Cập nhật <meta name="theme-color"> theo nền thanh trên.
   - Tab PC gương thanh dưới: <button class="ui-tab" data-ui-mirror="navQuote"> tự sáng
     theo aria-current của nút thanh dưới có id đó. Tab KHÔNG có id thì bấm vào sẽ bấm hộ
     nút thanh dưới (tab có id là nút cũ, app đã tự gắn sự kiện). <span data-ui-mirror-label>
     trong tab lấy chữ từ nhãn (span cuối) của nút thanh dưới. App không cần thêm JS.
   - Nhãn menu: phần tử có data-ui-t="themeAuto|themeLight|themeDark|menuTheme|menuTools|install"
     tự đổi chữ theo <html lang> (vi/en).
   - Nút cài app: phần tử có data-ui-install (chỉ dùng ở app CHƯA tự xử lý beforeinstallprompt).
   - Xem báo cáo: NasaUI.showReport(htmlĐầyĐủ, {print:true}) hiện báo cáo trong lớp phủ NGAY TRONG app
     (không mở tab mới) với thanh "Quay lại ứng dụng" + "In / Lưu PDF". Mặc định tự mở hộp thoại in
     trên máy tính, không tự in trên điện thoại. Nút Back của điện thoại
     cũng đóng lớp phủ. Dùng thay window.open("") + document.write — trên trình duyệt điện thoại
     tab mới đó không có đường quay lại app. */
(function () {
  "use strict";
  var KEY = "nasa-ui:theme";
  var BAR = { light: "#ffffff", dark: "#171b20" };
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function read() {
    try { var v = localStorage.getItem(KEY); return v === "light" || v === "dark" ? v : "auto"; }
    catch (e) { return "auto"; }
  }
  function effective(t) { return t === "auto" ? (mq && mq.matches ? "dark" : "light") : t; }

  function syncMeta(t) {
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].removeAttribute("media");
      metas[i].setAttribute("content", BAR[effective(t)]);
    }
  }
  function mark(t) {
    var items = document.querySelectorAll("[data-theme-set]");
    for (var i = 0; i < items.length; i++) {
      items[i].setAttribute("role", "menuitemradio");
      items[i].setAttribute("aria-checked", items[i].getAttribute("data-theme-set") === t ? "true" : "false");
    }
  }
  function apply(t) {
    if (t === "light" || t === "dark") root.setAttribute("data-theme", t);
    else root.removeAttribute("data-theme");
    syncMeta(t);
    mark(t);
  }

  apply(read());
  if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (read() === "auto") syncMeta("auto"); });

  document.addEventListener("DOMContentLoaded", function () {
    apply(read());
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest("[data-theme-set]") : null;
      if (!btn) return;
      var t = btn.getAttribute("data-theme-set");
      try { if (t === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {}
      apply(t);
    });
  });

  // ---- Nhãn menu song ngữ ----
  var T = {
    vi: { menuTheme: "Giao diện", themeAuto: "Theo máy", themeLight: "Sáng", themeDark: "Tối", menuTools: "Các công cụ khác", install: "Cài đặt app" },
    en: { menuTheme: "Appearance", themeAuto: "System", themeLight: "Light", themeDark: "Dark", menuTools: "More tools", install: "Install app" }
  };
  function relabel() {
    var d = T[(root.getAttribute("lang") || "vi").slice(0, 2)] || T.vi;
    var els = document.querySelectorAll("[data-ui-t]");
    for (var i = 0; i < els.length; i++) { var k = els[i].getAttribute("data-ui-t"); if (d[k]) els[i].textContent = d[k]; }
  }

  // ---- Tab PC gương thanh dưới ----
  function syncTabs() {
    var tabs = document.querySelectorAll("[data-ui-mirror]");
    for (var i = 0; i < tabs.length; i++) {
      var src = document.getElementById(tabs[i].getAttribute("data-ui-mirror"));
      if (!src) continue;
      if (src.getAttribute("aria-current") === "page") tabs[i].setAttribute("aria-current", "page");
      else tabs[i].removeAttribute("aria-current");
      var lbl = tabs[i].querySelector("[data-ui-mirror-label]");
      var srcLbl = src.querySelector(":scope > span:last-child");
      if (lbl && srcLbl && lbl.textContent !== srcLbl.textContent) lbl.textContent = srcLbl.textContent;
    }
  }

  // ---- Cài app (PWA) ----
  var deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    var btns = document.querySelectorAll("[data-ui-install]");
    if (!btns.length) return;
    e.preventDefault();
    deferredPrompt = e;
    for (var i = 0; i < btns.length; i++) btns[i].hidden = false;
  });
  window.addEventListener("appinstalled", function () {
    var btns = document.querySelectorAll("[data-ui-install]");
    for (var i = 0; i < btns.length; i++) btns[i].hidden = true;
  });

  document.addEventListener("DOMContentLoaded", function () {
    relabel();
    syncTabs();
    if (window.MutationObserver) {
      new MutationObserver(relabel).observe(root, { attributes: true, attributeFilter: ["lang"] });
      var srcs = document.querySelectorAll("[data-ui-mirror]");
      var mo = new MutationObserver(syncTabs);
      for (var i = 0; i < srcs.length; i++) {
        var src = document.getElementById(srcs[i].getAttribute("data-ui-mirror"));
        if (src) mo.observe(src, { attributes: true, attributeFilter: ["aria-current"], subtree: true, childList: true, characterData: true });
      }
    }
    document.addEventListener("click", function (ev) {
      if (!ev.target.closest) return;
      var tab = ev.target.closest("[data-ui-mirror]");
      if (tab) {
        var src = document.getElementById(tab.getAttribute("data-ui-mirror"));
        if (src && !tab.id) src.click();
        return;
      }
      var inst = ev.target.closest("[data-ui-install]");
      if (inst && deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () { deferredPrompt = null; inst.hidden = true; });
      }
    });
  });


  // ---- Xem báo cáo trong lớp phủ ----
  var RPT_CSS =
    ".nasa-rpt{position:fixed;inset:0;z-index:2147483000;overflow:auto;-webkit-overflow-scrolling:touch;background:#e9eaec;color:#111;color-scheme:light}" +
    "body.nasa-rpt-open{overflow:hidden!important}" +
    "body.nasa-rpt-open>:not(.nasa-rpt):not(script):not(style){display:none!important}" +
    ".nasa-rpt-bar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 12px 8px;background:#f6f6f6;border-bottom:1px solid #ccc;font:14px/1.2 BVP,'Segoe UI',system-ui,sans-serif}" +
    ".nasa-rpt-bar button{display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:0 14px;border-radius:10px;border:1px solid #aaa;background:#fff;color:#111;font:inherit;font-weight:600;cursor:pointer}" +
    ".nasa-rpt-bar button.p{margin-left:auto;background:#0a6ebd;border-color:#0a6ebd;color:#fff}" +
    ".nasa-rpt-bar svg{width:18px;height:18px;flex:none}" +
    /* Kiểu chữ cơ bản cho báo cáo (app dùng Tailwind preflight xóa cỡ chữ tiêu đề, lề đoạn văn) */
    ".nasa-rpt-body{font-size:14px;line-height:1.5}" +
    ".nasa-rpt-body h1{font-size:1.6em;font-weight:700;margin:.6em 0}.nasa-rpt-body h2{font-size:1.3em;font-weight:700;margin:.8em 0 .5em}" +
    ".nasa-rpt-body h3{font-size:1.12em;font-weight:700;margin:.8em 0 .4em}.nasa-rpt-body p{margin:.5em 0}" +
    ".nasa-rpt-body table{border-collapse:collapse}.nasa-rpt-body th{font-weight:700}" +
    ".nasa-rpt-body ul,.nasa-rpt-body ol{padding-left:1.4em;margin:.5em 0}.nasa-rpt-body ul{list-style:disc}.nasa-rpt-body ol{list-style:decimal}" +
    ".nasa-rpt-body{background:#fff;color:#111;box-sizing:border-box;width:210mm;max-width:100%;min-height:297mm;margin:16px auto;padding:20mm 15mm;box-shadow:0 1px 4px rgba(0,0,0,.15);overflow-x:auto}" +
    "@media (max-width:820px){.nasa-rpt-body{margin:0;padding:16px;min-height:0;width:100%}}" +
    ".nasa-rpt-body.bare{width:auto;max-width:none;min-height:0;margin:0;padding:0;box-shadow:none;overflow:visible}" +
    "@media print{body.nasa-rpt-open{overflow:visible!important;background:#fff!important}.nasa-rpt{position:static;overflow:visible;background:#fff}.nasa-rpt-bar{display:none!important}.nasa-rpt-body{width:auto;min-height:0;margin:0;padding:0;box-shadow:none;overflow:visible}}";
  var RPT_TXT = {
    vi: { back: "Quay lại ứng dụng", print: "In / Lưu PDF" },
    en: { back: "Back to app", print: "Print / Save PDF" }
  };
  var SVG_BACK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>';
  var SVG_PRINT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/></svg>';
  var rptEl = null, rptPushed = false;
  function closeReport(fromPop) {
    if (!rptEl) return;
    rptEl.remove(); rptEl = null;
    document.body.classList.remove("nasa-rpt-open");
    if (rptPushed && !fromPop) { rptPushed = false; try { history.back(); } catch (e) {} }
    rptPushed = false;
  }
  window.addEventListener("popstate", function () { if (rptEl) closeReport(true); });
  function showReport(html, opts) {
    opts = opts || {};
    closeReport();
    var doc = new DOMParser().parseFromString(String(html), "text/html");
    var drop = doc.querySelectorAll("script,.doc-toolbar,.no-print-toolbar");
    for (var i = 0; i < drop.length; i++) drop[i].remove();
    var css = "";
    var st = doc.querySelectorAll("style");
    for (var j = 0; j < st.length; j++) { css += st[j].textContent + "\n"; st[j].remove(); }
    // Quy tắc html/body của báo cáo chỉ áp cho lớp phủ, không làm vỡ trang app phía sau
    css = css.replace(/(^|[}\s,])(html|body)(?=\s*[,{])/g, "$1.nasa-rpt-body");
    var t = RPT_TXT[(root.getAttribute("lang") || "vi").slice(0, 2)] || RPT_TXT.vi;
    var el = document.createElement("div");
    el.className = "nasa-rpt";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = "<style>" + RPT_CSS + "</style><style>" + css + "</style>" +
      '<div class="nasa-rpt-bar"><button type="button" data-rpt="back">' + SVG_BACK + "<span>" + t.back + "</span></button>" +
      '<button type="button" class="p" data-rpt="print">' + SVG_PRINT + "<span>" + t.print + "</span></button></div>" +
      '<div class="nasa-rpt-body"></div>';
    var body = el.querySelector(".nasa-rpt-body");
    var kids = doc.body ? doc.body.childNodes : [];
    while (kids.length) body.appendChild(document.adoptNode(kids[0]));
    if (body.querySelector(".doc-body")) body.classList.add("bare"); // báo cáo đã tự có khung trang A4
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest("[data-rpt]");
      if (!b) return;
      if (b.getAttribute("data-rpt") === "back") closeReport();
      else window.print();
    });
    document.body.appendChild(el);
    document.body.classList.add("nasa-rpt-open");
    rptEl = el;
    try { history.pushState({ nasaReport: 1 }, ""); rptPushed = true; } catch (e) {}
    el.querySelector("[data-rpt=back]").focus();
    // Tự mở hộp thoại in trên máy tính; trên điện thoại để người dùng xem trước rồi bấm In
    var autoPrint = opts.print != null ? opts.print : !(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    if (autoPrint) setTimeout(function () { if (rptEl === el) window.print(); }, 350);
    return el;
  }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && rptEl) closeReport(); });

  window.NasaUI = { theme: { get: read, set: function (t) { try { if (t === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {} apply(t); } }, showReport: showReport, closeReport: function () { closeReport(); } };
})();
