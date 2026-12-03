/* t300: clear per-line kind labels so they are not left in the DOM
   beside 六爻 drawings. Visual hide is in liuyao-yao-annot-t300.css.
   Does not change the casting engine or 蓍草法. */
(function () {
  "use strict";

  function clearYaoNames(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var nodes = scope.querySelectorAll
      ? scope.querySelectorAll(".yao-name")
      : [];
    var i;
    for (i = 0; i < nodes.length; i++) {
      if (nodes[i].textContent) {
        nodes[i].textContent = "";
      }
    }
  }

  function bind() {
    clearYaoNames(document);
    var boards = [];
    var ritual = document.getElementById("ritual-yao");
    var list = document.getElementById("yao-list");
    if (ritual) boards.push(ritual);
    if (list) boards.push(list);
    if (!boards.length || typeof MutationObserver !== "function") {
      return;
    }
    var obs = new MutationObserver(function () {
      clearYaoNames(document);
    });
    boards.forEach(function (el) {
      obs.observe(el, { childList: true, subtree: true, characterData: true });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();
