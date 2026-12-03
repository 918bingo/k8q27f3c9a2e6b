(function () {
  "use strict";

  /* Unified public-shell motion: smooth rise-in for blocks already in
     the page, no bounce. Capture mode and reduced-motion stay static
     so first-screen shots are not mid-fade. Shop shelf / temple / 六爻
     are not targeted. */
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var capture = /(?:\?|&)capture=1(?:&|$)/.test(location.search);
  if (reduce || capture) {
    document.documentElement.classList.add("dtt-motion-static");
    return;
  }

  document.documentElement.classList.add("dtt-motion-ready");

  var SELECTOR = [
    "body.home-template .hero-copy",
    "body.home-template .entries .card",
    "body.practice-template .practice-hero .hero-copy, body.practice-template .practice-hero h1, body.practice-template .practice-hero .lede",
    "body.practice-template .practice-grid .card",
    "body.tools-template .tools-hero h1, body.tools-template .tools-hero .lede, body.tools-template .tools-hero",
    "body.tools-template .tool-card",
    "body.elements-template .sc-hero h1, body.elements-template .inquiry .panel",
    "body.bazi-template .bazi-hero h1, body.bazi-template .bazi-panel",
    "body.consult-template .consult-hero h1"
  ].join(",");

  function reveal(el) {
    el.classList.add("dtt-in");
  }

  function boot() {
    var nodes = document.querySelectorAll(SELECTOR);
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, reveal);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          reveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(nodes, function (el) {
      var rect = el.getBoundingClientRect();
      /* First-screen items start almost immediately so they are settled
         well before a typical first paint hold, without a pop. */
      if (rect.top < (window.innerHeight * 0.92) && rect.bottom > 0) {
        window.requestAnimationFrame(function () { reveal(el); });
      } else {
        io.observe(el);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
