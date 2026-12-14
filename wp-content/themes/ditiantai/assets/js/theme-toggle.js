(function () {
  var KEY = "dtt-theme";

  function current() {
    var t = document.documentElement.getAttribute("data-theme");
    return t === "light" ? "light" : "dark";
  }

  function apply(theme, persist) {
    var next = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.style.colorScheme = next;
    try {
      if (persist) localStorage.setItem(KEY, next);
    } catch (e) {}
    syncButton(next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", next === "light" ? "#fcfcfc" : "#0b0b0b");
    }
  }

  function syncButton(theme) {
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    var i;
    for (i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var light = btn.getAttribute("data-label-light") || "Light mode";
      var dark = btn.getAttribute("data-label-dark") || "Dark mode";
      var label = theme === "light" ? dark : light;
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
  }

  function boot() {
    var saved = null;
    try {
      saved = localStorage.getItem(KEY);
    } catch (e) {}
    apply("dark", false); /* light mode dropped (cloud style) */
    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-theme-toggle]");
      if (!btn) return;
      e.preventDefault();
      apply(current() === "light" ? "dark" : "light", true);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

/* 2026-12-14: load the site-wide random gold-edge glints (site-glint.js) on every page. */
(function () {
  try {
    if (document.getElementById("dtt-site-glint-js")) return;
    var me = document.getElementById("dtt-theme-toggle-js") || document.currentScript;
    if (!me || !me.src) return;
    var s = document.createElement("script");
    s.id = "dtt-site-glint-js";
    s.src = me.src.replace(/theme-toggle\.js.*$/, "site-glint.js?ver=0.1.25");
    s.defer = true;
    (document.body || document.head).appendChild(s);
  } catch (e) {}
})();
