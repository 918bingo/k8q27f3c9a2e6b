(function () {
  "use strict";
  /* Depth-layer motion helpers for 术数 tool pages.
     Result rise plays only when a surface goes from hidden to visible.
     Do not observe the always-visible 八字 #result-card, and do not
     toggle site-wide dtt-in or volume's is-shushu-rise — that pairing
     can stall the main thread. */

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function isHidden(el) {
    if (!el) return true;
    if (el.classList.contains("is-hidden") || el.classList.contains("is-empty") || el.hasAttribute("hidden")) {
      return true;
    }
    return false;
  }

  function bump(el) {
    if (!el || reduced()) return;
    el.classList.remove("is-shushu-depth-rise");
    void el.offsetWidth;
    el.classList.add("is-shushu-depth-rise");
  }

  function watchRise(el) {
    if (!el || !window.MutationObserver) return;
    /* Attach only if the surface can appear later. Skip already-visible
       panels (八字 #result-card is painted on first load). */
    if (!isHidden(el)) return;
    var wasHidden = true;
    var ticking = false;
    var obs = new MutationObserver(function () {
      var hidden = isHidden(el);
      if (!hidden && wasHidden && !ticking) {
        ticking = true;
        bump(el);
        ticking = false;
      }
      wasHidden = hidden;
    });
    obs.observe(el, { attributes: true, attributeFilter: ["class", "hidden"] });
  }

  function fitHourSelect() {
    var sel = document.getElementById("branch-select");
    if (!sel || !document.body.classList.contains("bazi-template")) return;
    var wrap = sel.parentElement;
    if (!wrap) return;
    wrap.classList.add("is-shushu-hour-wrap");
    var face = wrap.querySelector(".shushu-hour-face");
    if (!face) {
      face = document.createElement("span");
      face.className = "shushu-hour-face";
      face.setAttribute("aria-hidden", "true");
      wrap.appendChild(face);
    }

    function paint() {
      var opt = sel.options[sel.selectedIndex];
      var text = opt ? String(opt.text || "").trim() : "";
      face.textContent = text;
      var clipped = sel.scrollWidth > sel.clientWidth + 1;
      var narrow = window.matchMedia && window.matchMedia("(max-width: 420px)").matches;
      var longEn = document.body.classList.contains("lang-en") && text.length > 36;
      var on = clipped || (narrow && longEn);
      wrap.classList.toggle("is-hour-face-on", on);
      sel.classList.toggle("is-hour-face-on", on);
      if (!on) {
        face.removeAttribute("style");
        sel.style.minHeight = "";
        return;
      }
      var top = sel.offsetTop;
      var left = sel.offsetLeft;
      var width = sel.offsetWidth;
      face.style.top = top + "px";
      face.style.left = left + "px";
      face.style.width = width + "px";
      var need = Math.max(44, face.scrollHeight);
      sel.style.minHeight = need + "px";
      face.style.height = sel.offsetHeight + "px";
    }

    sel.addEventListener("change", paint);
    window.addEventListener("resize", paint);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(paint).catch(function () { paint(); });
    }
    paint();
  }

  ready(function () {
    watchRise(document.getElementById("result-main"));
    watchRise(document.getElementById("palm-result"));
    watchRise(document.getElementById("liuyao-reading"));
    var sx = document.getElementById("result-card");
    if (sx && sx.classList.contains("sx-result")) {
      watchRise(sx);
    }
    fitHourSelect();
  });
})();
