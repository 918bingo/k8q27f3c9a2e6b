/**
 * t266 — 六爻 prelude dialog.
 * Blocks 起卦 (turtle, coins, 蓍草法, alt forms, shake) until the user
 * closes the dialog. Does not replace liuyao-page.js. Capture-phase
 * interceptors only.
 */
(function () {
  "use strict";

  var prelude = document.getElementById("dtt-liuyao-prelude");
  if (!prelude) {
    return;
  }

  var closeBtn = document.getElementById("dtt-liuyao-prelude-close");
  var panel = prelude.querySelector(".dtt-liuyao-prelude-panel");
  var lastFocus = null;
  var open = prelude.classList.contains("is-open");

  function isOpen() {
    return open;
  }

  function isInsidePrelude(el) {
    return !!(el && prelude.contains(el));
  }

  function isCastControl(el) {
    if (!el || !el.closest) {
      return false;
    }
    if (el.closest("#dtt-liuyao-prelude")) {
      return false;
    }
    if (el.closest("#liuyao-turtle, #turtle-stage, .ritual-coin, .alt-form, #form-coin, #form-yarrow, #form-shi")) {
      return true;
    }
    if (el.closest("#liuyao-ritual") && (el.closest("button") || el.closest("form") || el.closest(".turtle-hit"))) {
      return true;
    }
    return false;
  }

  function blockCast(ev) {
    if (!isOpen()) {
      return;
    }
    if (isInsidePrelude(ev.target)) {
      return;
    }
    ev.preventDefault();
    ev.stopPropagation();
    if (typeof ev.stopImmediatePropagation === "function") {
      ev.stopImmediatePropagation();
    }
  }

  function onKeydown(ev) {
    if (!isOpen()) {
      return;
    }
    var key = ev.key || ev.code;
    if (key === "Escape" || key === "Esc") {
      ev.preventDefault();
      ev.stopPropagation();
      closePrelude();
      return;
    }
    if (key === "Tab") {
      trapFocus(ev);
      return;
    }
    /* Do not let Enter / Space activate the turtle button under the dialog. */
    if (key === "Enter" || key === " " || key === "Spacebar" || key === "Space") {
      if (!isInsidePrelude(ev.target)) {
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === "function") {
          ev.stopImmediatePropagation();
        }
      }
    }
  }

  function trapFocus(ev) {
    var nodes = prelude.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].disabled && nodes[i].offsetParent !== null) {
        list.push(nodes[i]);
      }
    }
    if (!list.length) {
      ev.preventDefault();
      if (closeBtn) {
        closeBtn.focus();
      }
      return;
    }
    var first = list[0];
    var last = list[list.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  function guardPageApi() {
    var api = window.dttLiuyaoPage;
    if (!api || api.__dttT266Guarded) {
      return;
    }
    api.__dttT266Guarded = true;
    ["startCast", "playNextLine"].forEach(function (name) {
      var orig = api[name];
      if (typeof orig !== "function") {
        return;
      }
      api[name] = function () {
        if (isOpen()) {
          return;
        }
        return orig.apply(this, arguments);
      };
    });
  }

  function closePrelude() {
    if (!open) {
      return;
    }
    open = false;
    prelude.classList.remove("is-open");
    prelude.setAttribute("hidden", "hidden");
    if (document.body) {
      document.body.classList.remove("is-liuyao-prelude-open");
    }
    if (lastFocus && typeof lastFocus.focus === "function") {
      try {
        lastFocus.focus();
      } catch (e) {}
    }
  }

  /* Capture-phase: stop 起卦 gestures before liuyao-page.js bubble handlers. */
  ["click", "pointerdown", "touchstart", "mousedown"].forEach(function (type) {
    document.addEventListener(
      type,
      function (ev) {
        if (!isOpen()) {
          return;
        }
        if (isInsidePrelude(ev.target)) {
          return;
        }
        if (isCastControl(ev.target) || ev.target === document.getElementById("liuyao-turtle")) {
          blockCast(ev);
        }
      },
      true
    );
  });

  document.addEventListener(
    "submit",
    function (ev) {
      if (!isOpen()) {
        return;
      }
      var form = ev.target;
      if (form && form.classList && form.classList.contains("alt-form")) {
        blockCast(ev);
      }
    },
    true
  );

  /* DeviceMotion is fired on window; capture + stopImmediatePropagation
     keeps the page script's bubble listener from starting a line. */
  window.addEventListener(
    "devicemotion",
    function (ev) {
      if (!isOpen()) {
        return;
      }
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") {
        ev.stopImmediatePropagation();
      }
    },
    true
  );

  document.addEventListener("keydown", onKeydown, true);

  if (closeBtn) {
    closeBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      closePrelude();
    });
  }

  /* Backdrop is not a close control: the user must choose 關閉 / Close
     (or Escape / the focused button). */

  lastFocus = document.activeElement;
  if (closeBtn && open) {
    try {
      closeBtn.focus();
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", guardPageApi);
  } else {
    guardPageApi();
  }
  window.addEventListener("load", guardPageApi);
})();

/* 六爻付費：未勾選虛擬產品／不退款確認時，不得進入演示結帳。 */
(function () {
  "use strict";

  var box = document.getElementById("dtt-liuyao-virtual-confirm");
  var btn = document.getElementById("liuyao-unlock-btn");
  var err = document.getElementById("liuyao-unlock-error");
  if (!box || !btn) {
    return;
  }

  var isEn = !!(document.documentElement.lang && document.documentElement.lang.indexOf("en") === 0)
    || (document.body && document.body.classList.contains("lang-en"));
  var hint = isEn
    ? "Please confirm that this order is for a virtual product and that refunds are not available after purchase."
    : "請先確認本訂單為虛擬產品，完成訂購後不接受退款。";

  function confirmed() {
    return !!box.checked;
  }

  function showHint(on) {
    if (!err) {
      return;
    }
    if (!on) {
      err.hidden = true;
      err.classList.add("is-hidden");
      err.textContent = "";
      return;
    }
    err.hidden = false;
    err.classList.remove("is-hidden");
    err.textContent = hint;
  }

  function syncButton() {
    var ok = confirmed();
    btn.classList.toggle("is-awaiting-confirm", !ok);
    if (ok) {
      btn.removeAttribute("aria-disabled");
      showHint(false);
    } else {
      btn.setAttribute("aria-disabled", "true");
    }
  }

  /* Do not restore a previous tick; the user must confirm each time. */
  box.checked = false;
  box.autocomplete = "off";
  syncButton();

  box.addEventListener("change", function () {
    syncButton();
  });

  document.addEventListener(
    "click",
    function (ev) {
      var target = ev.target;
      if (!target || !target.closest) {
        return;
      }
      var hit = target.closest("#liuyao-unlock-btn");
      if (!hit) {
        return;
      }
      if (confirmed()) {
        return;
      }
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") {
        ev.stopImmediatePropagation();
      }
      showHint(true);
      try {
        box.focus();
      } catch (e) {}
    },
    true
  );

  document.addEventListener(
    "click",
    function (ev) {
      var target = ev.target;
      if (!target || !target.closest) {
        return;
      }
      if (!target.closest("#liuyao-confirm-pay")) {
        return;
      }
      if (confirmed()) {
        return;
      }
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") {
        ev.stopImmediatePropagation();
      }
    },
    true
  );
})();
