(function () {
  "use strict";

  /* t252 motion hook. Enter/reveal is already armed by t244; this
     layer only marks the document so CSS can use a silkier easing and
     a short card stagger. Capture and reduced-motion stay static. */
  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var capture = /(?:\?|&)capture=1(?:&|$)/.test(location.search);
  if (reduce || capture) {
    document.documentElement.classList.add("dtt-motion-static", "dtt252-static");
    return;
  }
  document.documentElement.classList.add("dtt252-ready");
})();
