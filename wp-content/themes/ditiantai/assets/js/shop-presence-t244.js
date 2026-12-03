/**
 * 出海组 t244：商店页体积光场、微尘与顺滑滚动/指针视差。
 * 不改文案，不插入价目，不加第三方图。尊重 prefers-reduced-motion。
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

  function injectFilters() {
    if (document.getElementById("dtt-presence-filters")) {
      return;
    }
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("id", "dtt-presence-filters");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.overflow = "hidden";
    svg.innerHTML =
      '<defs>' +
      '<filter id="dtt-presence-spec" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="blur"/>' +
      '<feSpecularLighting in="blur" surfaceScale="3.2" specularConstant="0.7" specularExponent="20" lighting-color="#efe6d2" result="spec">' +
      '<fePointLight x="-40" y="-60" z="80"/>' +
      "</feSpecularLighting>" +
      '<feComposite in="spec" in2="SourceAlpha" operator="in" result="specCut"/>' +
      '<feComposite in="SourceGraphic" in2="specCut" operator="arithmetic" k1="0" k2="1" k3="0.45" k4="0"/>' +
      "</filter>" +
      "</defs>";
    document.body.appendChild(svg);

    var nodes = document.querySelectorAll(
      ".shop-hero-stage-art svg, .piece-art svg, .pdp-art svg, svg.dtt-shop-draw"
    );
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var current = el.getAttribute("filter");
      if (!current) {
        el.setAttribute("filter", "url(#dtt-presence-spec)");
      }
    }
  }

  function buildSky() {
    var hero = document.querySelector(".shop-hero.shop-hero-stage");
    if (!hero || hero.querySelector(".dtt-presence-sky")) {
      return null;
    }
    var sky = document.createElement("div");
    sky.className = "dtt-presence-sky";
    sky.setAttribute("aria-hidden", "true");

    var bloom = document.createElement("div");
    bloom.className = "dtt-presence-bloom";
    sky.appendChild(bloom);

    var veil = document.createElement("div");
    veil.className = "dtt-presence-veil";
    sky.appendChild(veil);

    var grain = document.createElement("div");
    grain.className = "dtt-presence-grain";
    sky.appendChild(grain);

    var ghost = document.createElement("div");
    ghost.className = "dtt-presence-ghost";
    var langZh = document.body.classList.contains("lang-zh");
    var kicker = hero.querySelector(".kicker");
    var ghostText = kicker && kicker.textContent ? kicker.textContent.trim() : langZh ? "商店" : "SHOP";
    ghost.textContent = ghostText;
    sky.appendChild(ghost);

    if (!reduce) {
      var moteCount = 18;
      for (var i = 0; i < moteCount; i++) {
        var mote = document.createElement("span");
        mote.className = "dtt-presence-mote";
        mote.style.left = (6 + Math.random() * 88).toFixed(2) + "%";
        mote.style.top = (10 + Math.random() * 75).toFixed(2) + "%";
        mote.style.animationDelay = (-Math.random() * 18).toFixed(2) + "s";
        sky.appendChild(mote);
      }
    }

    hero.insertBefore(sky, hero.firstChild);
    return { hero: hero, bloom: bloom, ghost: ghost, art: hero.querySelector(".shop-hero-stage-art") };
  }

  function bindParallax(parts) {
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
      var mid = window.innerHeight * 0.5;
      var shift = (rect.top + rect.height * 0.45 - mid) * -0.12;
      var bx = px * 16;
      var by = py * 10 + shift;
      parts.bloom.style.transform = "translate3d(" + bx.toFixed(2) + "px," + by.toFixed(2) + "px,0)";
      if (parts.ghost) {
        parts.ghost.style.transform =
          "translate3d(" + (px * 10).toFixed(2) + "px," + (shift * 1.4).toFixed(2) + "px,0)";
      }
      if (parts.art) {
        parts.art.style.transform =
          "translate3d(" + (px * -8).toFixed(2) + "px," + (shift * 0.45 + py * -6).toFixed(2) + "px,0)";
      }
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(apply);
      }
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
    request();
  }

  function bindEnters() {
    var nodes = document.querySelectorAll(
      ".shop-block .piece-card, .shop-catalogue .piece-card, .shop-dir .shop-card, .pdp-art, .pdp-info"
    );
    if (!nodes.length) {
      return;
    }
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.add("dtt-presence-enter");
    }
    if (reduce || !("IntersectionObserver" in window)) {
      for (var j = 0; j < nodes.length; j++) {
        nodes[j].classList.add("is-in");
      }
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.16 }
    );
    for (var k = 0; k < nodes.length; k++) {
      io.observe(nodes[k]);
    }
  }

  ready(function () {
    if (!document.body || !(document.body.classList.contains("is-shop") || document.body.classList.contains("shop-template") || document.body.classList.contains("product-template"))) {
      return;
    }
    injectFilters();
    var parts = buildSky();
    bindParallax(parts);
    bindEnters();
  });
})();
