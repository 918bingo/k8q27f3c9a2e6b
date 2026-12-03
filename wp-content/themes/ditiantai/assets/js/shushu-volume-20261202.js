(function () {
  "use strict";
  /* Motion helpers for 术数 tool pages. Date lists already ease via CSS.
     This only marks result surfaces so the rise animation can replay
     when a later reading replaces an earlier one. */
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function bump(el) {
    if (!el || window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    el.classList.remove("is-shushu-rise");
    void el.offsetWidth;
    el.classList.add("is-shushu-rise");
  }

  function isHidden(el) {
    return el.classList.contains("is-hidden") || el.classList.contains("is-empty");
  }

  ready(function () {
    var targets = [
      document.getElementById("result-main"),
      document.getElementById("palm-result"),
      document.getElementById("result-card"),
      document.getElementById("liuyao-reading")
    ];
    if (!window.MutationObserver) return;
    targets.forEach(function (el) {
      if (!el) return;
      var wasHidden = isHidden(el);
      var ticking = false;
      var obs = new MutationObserver(function () {
        var hidden = isHidden(el);
        /* Only replay the rise when a result surface actually appears.
           Ignore our own is-shushu-rise toggle, and do not observe a
           always-visible panel into an infinite class loop (八字 #result-card
           is visible on first paint and also receives dtt-in from the
           site-wide motion layer). */
        if (!hidden && wasHidden && !ticking) {
          ticking = true;
          bump(el);
          ticking = false;
        }
        wasHidden = hidden;
      });
      obs.observe(el, { attributes: true, attributeFilter: ["class"] });
    });
  });
})();
