/**
 * 出海组 t252：商店英雄区摄影级体积光场与更有层次的视差。
 * 不改文案，不插入价目，不加第三方图或纹理贴图。尊重 prefers-reduced-motion。
 * 依赖 t244 已注入的天空层（衬字、微尘），本脚本只补光核与更深的空间位移。
 */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function buildVolume() {
    var hero = document.querySelector(".shop-hero.shop-hero-stage");
    if (!hero || hero.querySelector(".dtt-volume-sky")) {
      return null;
    }
    var sky = document.createElement("div");
    sky.className = "dtt-volume-sky";
    sky.setAttribute("aria-hidden", "true");

    function layer(cls) {
      var el = document.createElement("div");
      el.className = cls;
      sky.appendChild(el);
      return el;
    }

    var far = layer("dtt-vol-far");
    var spill = layer("dtt-vol-spill");
    var mid = layer("dtt-vol-mid");
    var core = layer("dtt-vol-core");

    var t244 = hero.querySelector(".dtt-presence-sky");
    if (t244) {
      hero.insertBefore(sky, t244);
    } else {
      hero.insertBefore(sky, hero.firstChild);
    }

    return {
      hero: hero,
      far: far,
      spill: spill,
      mid: mid,
      core: core,
      bloom: hero.querySelector(".dtt-presence-bloom"),
      ghost: hero.querySelector(".dtt-presence-ghost"),
      art: hero.querySelector(".shop-hero-stage-art")
    };
  }

  function bindVolumeParallax(parts) {
    if (reduce || !parts) {
      return;
    }
    var ticking = false;
    var px = 0;
    var py = 0;
    var pointerOn = window.matchMedia && window.matchMedia("(hover: hover) and (min-width: 901px)").matches;

    function apply() {
      ticking = false;
      var rect = parts.hero.getBoundingClientRect();
      var midY = window.innerHeight * 0.5;
      var shift = (rect.top + rect.height * 0.45 - midY) * -1;
      var t = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
      var dx = Math.sin(t / 7.5) * 22;
      var dy = Math.cos(t / 9.5) * 14;
      var sc = 1 + Math.sin(t / 11) * 0.045;

      if (parts.far) {
        parts.far.style.transform =
          "translate3d(" + (px * 36 + dx * 0.6 + shift * 0.22).toFixed(2) + "px," +
          (py * 22 + dy * 0.5 + shift * 0.18).toFixed(2) + "px,0)";
      }
      if (parts.spill) {
        parts.spill.style.transform =
          "translate3d(" + (px * 28 + dx * 0.45 + shift * 0.14).toFixed(2) + "px," +
          (py * 16 + dy * 0.35 + shift * 0.1).toFixed(2) + "px,0)";
      }
      if (parts.mid) {
        parts.mid.style.transform =
          "translate3d(" + (px * 22 + dx * 0.35).toFixed(2) + "px," +
          (py * 14 + dy * 0.28 + shift * 0.08).toFixed(2) + "px,0)";
      }
      if (parts.core) {
        parts.core.style.transform =
          "translate3d(" + (px * 26 + dx).toFixed(2) + "px," +
          (py * 16 + dy + shift * 0.12).toFixed(2) + "px,0) scale(" + sc.toFixed(3) + ")";
      }
      /* bloom / ghost / art transforms stay with t244 */
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(apply);
      }
    }

    function loop() {
      request();
      window.requestAnimationFrame(loop);
    }

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    if (pointerOn) {
      parts.hero.addEventListener("pointermove", function (e) {
        var r = parts.hero.getBoundingClientRect();
        if (!r.width || !r.height) {
          return;
        }
        px = (e.clientX - r.left) / r.width - 0.5;
        py = (e.clientY - r.top) / r.height - 0.5;
        request();
      });
      parts.hero.addEventListener("pointerleave", function () {
        px = 0;
        py = 0;
        request();
      });
    }
    loop();
  }

  ready(function () {
    if (
      !document.body ||
      !(
        document.body.classList.contains("is-shop") ||
        document.body.classList.contains("shop-template") ||
        document.body.classList.contains("product-template")
      )
    ) {
      return;
    }
    var parts = buildVolume();
    bindVolumeParallax(parts);
  });
})();
