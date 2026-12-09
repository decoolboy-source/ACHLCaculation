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
   - Nút cài app: phần tử có data-ui-install (chỉ dùng ở app CHƯA tự xử lý beforeinstallprompt). */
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

  window.NasaUI = { theme: { get: read, set: function (t) { try { if (t === "auto") localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {} apply(t); } } };
})();
