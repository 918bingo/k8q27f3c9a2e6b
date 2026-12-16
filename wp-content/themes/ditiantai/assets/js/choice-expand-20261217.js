/* Choice lists, 2026-12-17.
   Every visible choice control opens like the 每日穿搭旺財推薦 時辰 list,
   and the rectangle grows and shrinks with the homepage corner motion
   (left / top / width / height / border-radius, 0.42s, same easing).
   The native <select> stays in the page so existing logic still reads it.
   Hidden .t266-ctrl selects are not touched. */
(function () {
  "use strict";

  if (!document.body) return;
  if (document.body.classList.contains("sanctum-template")) return;
  if (document.getElementById("hc")) return;

  var STYLE = "/k8q27f3c9a2e6b/wp-content/themes/ditiantai/assets/css/choice-expand-20261217.css?ver=20261217e";
  var openState = null;
  var started = false;

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function place(el, box, radius) {
    el.style.left = box.left + "px";
    el.style.top = box.top + "px";
    el.style.width = box.width + "px";
    el.style.height = box.height + "px";
    el.style.borderRadius = radius;
  }

  function optionText(opt) {
    return String(opt.textContent || "").replace(/\s+/g, " ").trim();
  }

  function readSelect(sel) {
    var items = [];
    Array.prototype.forEach.call(sel.children, function (node) {
      if (node.tagName === "OPTGROUP") {
        items.push({ type: "group", label: node.label || "" });
        Array.prototype.forEach.call(node.children, function (opt) {
          if (opt.hidden || opt.disabled) return;
          items.push({
            type: "option",
            label: optionText(opt),
            index: opt.index,
            selected: opt.selected
          });
        });
      } else if (node.tagName === "OPTION") {
        if (node.hidden || node.disabled) return;
        items.push({
          type: "option",
          label: optionText(node),
          index: node.index,
          selected: node.selected
        });
      }
    });
    return items;
  }

  function readWidget(wrap) {
    var items = [];
    var nodes = wrap.querySelectorAll(".dtt-option, .palm-option");
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.hidden || node.disabled) return;
      items.push({
        type: "option",
        label: optionText(node),
        node: node,
        selected: node.classList.contains("is-selected") || node.getAttribute("aria-selected") === "true"
      });
    });
    return items;
  }

  function itemsFor(btn) {
    var wrap = btn.closest(".dtt-select, .palm-select");
    var sel = wrap && wrap.querySelector("select");
    if (sel) return { select: sel, items: readSelect(sel) };
    if (wrap) return { select: null, items: readWidget(wrap) };
    return { select: null, items: [] };
  }

  function faceOf(btn) {
    return btn.querySelector(".dtt-choice-face") || btn;
  }

  function syncButton(btn, sel) {
    if (!sel) return;
    var cur = sel.options[sel.selectedIndex];
    faceOf(btn).textContent = cur ? optionText(cur) : "";
    var label = sel.getAttribute("aria-label");
    if (!label) {
      var lab = sel.closest("label");
      var span = lab && lab.querySelector("span");
      if (span) label = String(span.textContent || "").replace(/\s+/g, " ").trim();
    }
    if (label) btn.setAttribute("aria-label", label);
  }

  function watchSelect(sel, btn) {
    function sync() { syncButton(btn, sel); }
    sel.addEventListener("change", sync);
    sel.addEventListener("input", sync);
    if (window.MutationObserver) {
      new MutationObserver(sync).observe(sel, { childList: true, subtree: true, characterData: true });
    }
    try {
      var proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
      if (proto && proto.set && proto.get) {
        Object.defineProperty(sel, "value", {
          configurable: true,
          get: function () { return proto.get.call(this); },
          set: function (v) { proto.set.call(this, v); sync(); }
        });
      }
      var protoIdx = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "selectedIndex");
      if (protoIdx && protoIdx.set && protoIdx.get) {
        Object.defineProperty(sel, "selectedIndex", {
          configurable: true,
          get: function () { return protoIdx.get.call(this); },
          set: function (v) { protoIdx.set.call(this, v); sync(); }
        });
      }
    } catch (err) { /* keep the change listener */ }
    sync();
  }

  function skipSelect(sel) {
    if (!sel || sel.tagName !== "SELECT") return true;
    if (sel.classList.contains("t266-ctrl")) return true;
    if (sel.classList.contains("dtt-native-hidden") || sel.classList.contains("palm-native")) return true;
    if (sel.closest(".dtt-select, .palm-select, .t266-modal, [hidden]")) return true;
    if (sel.closest(".palm-ymd")) return true;
    if (document.body.classList.contains("elements-template") &&
        (sel.id === "branch-select" || sel.id === "exact-hour" || sel.id === "exact-minute")) return true;
    var st = window.getComputedStyle(sel);
    if (st.display === "none" || st.visibility === "hidden") return true;
    var rect = sel.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return true;
    return false;
  }

  function buildProxy(sel) {
    if (skipSelect(sel)) return;
    var wrap = document.createElement("div");
    wrap.className = "dtt-select dtt-native-proxy";
    if (sel.id) wrap.setAttribute("data-for", sel.id);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dtt-select-btn dtt-native-proxy-btn";
    if (sel.id) btn.id = sel.id + "-proxy";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    var face = document.createElement("span");
    face.className = "dtt-choice-face";
    btn.appendChild(face);

    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn);
    wrap.appendChild(sel);
    sel.classList.add("dtt-native-hidden");
    sel.setAttribute("tabindex", "-1");
    sel.setAttribute("aria-hidden", "true");
    watchSelect(sel, btn);
  }

  function scan() {
    var selects = document.querySelectorAll("select");
    Array.prototype.forEach.call(selects, buildProxy);
  }

  function closePanel(opts) {
    if (!openState || openState.closing) return;
    var state = openState;
    state.closing = true;
    var panel = state.panel;
    var from = state.source.getBoundingClientRect();
    panel.classList.remove("is-open");
    panel.classList.add("is-closing");
    place(panel, { left: from.left, top: from.top, width: from.width, height: from.height }, state.radius);
    var headEl = panel.querySelector(".dtt-choice-expand-head");
    if (headEl) {
      headEl.style.marginLeft = "0px";
      headEl.style.width = "100%";
    }
    var done = function () {
      if (panel.parentNode) panel.parentNode.removeChild(panel);
      state.source.classList.remove("dtt-choice-source-hidden");
      state.source.setAttribute("aria-expanded", "false");
      if (opts && opts.focus) {
        try { state.source.focus({ preventScroll: true }); } catch (err) { state.source.focus(); }
      }
      if (openState === state) openState = null;
    };
    if (reduced()) done();
    else window.setTimeout(done, 440);
  }

  function commit(entry, pack, btn) {
    if (entry.node) {
      entry.node.click();
      return;
    }
    var sel = pack.select;
    if (!sel || entry.index == null) return;
    if (sel.selectedIndex !== entry.index) {
      sel.selectedIndex = entry.index;
      sel.dispatchEvent(new Event("input", { bubbles: true }));
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    syncButton(btn, sel);
  }

  function targetBox(from, neededWidth, neededHeight) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var cap = Math.max(from.width, vw - 24);
    var width = Math.min(cap, Math.max(from.width, neededWidth));
    var left = from.left;
    /* Grow to the right out of the control. If that would leave the screen,
       grow to the left instead, still covering the control. */
    if (left + width > vw - 12) left = from.right - width;
    if (left < 12) left = 12;
    if (left > from.left) left = from.left;
    if (left + width < from.right) left = Math.max(12, Math.min(from.left, from.right - width));

    var below = Math.max(0, vh - from.bottom - 8);
    var above = Math.max(0, from.top - 8);
    var height = neededHeight;
    var top = from.top;
    var up = false;
    if (below + from.height >= neededHeight) {
      top = from.top;
      height = neededHeight;
    } else if (below >= 96 || below >= above) {
      /* Stay on the control and scroll the options that do not fit below it. */
      top = from.top;
      height = from.height + below;
    } else {
      /* More room above. Keep the panel's bottom edge on the control. */
      up = true;
      height = Math.min(neededHeight, above + from.height);
      top = from.bottom - height;
      if (top < 8) {
        top = 8;
        height = Math.max(from.height, from.bottom - 8);
      }
    }
    if (height < from.height) height = from.height;
    return { left: left, top: top, width: width, height: height, up: up };
  }

  function openFrom(btn) {
    if (!btn || btn.classList.contains("dtt-choice-source-hidden")) return;
    if (openState && !openState.closing) closePanel();
    var pack = itemsFor(btn);
    var from = btn.getBoundingClientRect();
    if (from.width < 2 || from.height < 2) return;
    var radius = window.getComputedStyle(btn).borderRadius || "2px";
    var label = optionText(btn) || (pack.select ? optionText(pack.select.options[pack.select.selectedIndex] || { textContent: "" }) : "");

    var panel = document.createElement("div");
    panel.className = "dtt-choice-expand";
    panel.setAttribute("role", "presentation");

    var head = document.createElement("button");
    head.type = "button";
    head.className = "dtt-choice-expand-head";
    var labelEl = document.createElement("span");
    labelEl.className = "dtt-choice-expand-label";
    labelEl.textContent = label;
    var chev = document.createElement("span");
    chev.className = "dtt-choice-chevron";
    chev.setAttribute("aria-hidden", "true");
    head.appendChild(labelEl);
    head.appendChild(chev);

    var inner = document.createElement("div");
    inner.className = "dtt-choice-expand-inner";
    var list = document.createElement("div");
    list.className = "dtt-choice-expand-list";
    list.setAttribute("role", "listbox");
    var aria = btn.getAttribute("aria-label");
    if (aria) list.setAttribute("aria-label", aria);

    var optionButtons = [];
    pack.items.forEach(function (entry) {
      if (entry.type === "group") {
        var g = document.createElement("div");
        g.className = "dtt-choice-group";
        g.textContent = entry.label;
        list.appendChild(g);
        return;
      }
      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "dtt-choice-option" + (entry.selected ? " is-selected" : "");
      opt.setAttribute("role", "option");
      opt.setAttribute("aria-selected", entry.selected ? "true" : "false");
      opt.tabIndex = -1;
      opt.textContent = entry.label;
      opt.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        commit(entry, pack, btn);
        closePanel({ focus: true });
      });
      list.appendChild(opt);
      optionButtons.push(opt);
    });
    inner.appendChild(list);
    panel.appendChild(head);
    panel.appendChild(inner);
    document.body.appendChild(panel);

    var btnCs = window.getComputedStyle(btn);
    panel.style.font = btnCs.font;
    head.style.font = btnCs.font;
    head.style.letterSpacing = btnCs.letterSpacing;
    head.style.minHeight = Math.max(44, from.height - 2) + "px";
    panel.style.transition = "none";
    place(panel, { left: from.left, top: from.top, width: from.width, height: from.height }, radius);
    void panel.offsetWidth;

    var cap = Math.max(from.width, window.innerWidth - 24);
    var widest = from.width;
    var lines = panel.querySelectorAll(".dtt-choice-option, .dtt-choice-group, .dtt-choice-expand-label");
    Array.prototype.forEach.call(lines, function (line) {
      var range = document.createRange();
      range.selectNodeContents(line);
      var textW = range.getBoundingClientRect().width;
      widest = Math.max(widest, Math.ceil(textW) + 56);
    });
    /* A very narrow field still opens wide enough for its own header and chevron. */
    if (from.width < 160) widest = Math.max(widest, Math.min(200, cap));
    widest = Math.min(cap, widest);

    panel.style.width = widest + "px";
    panel.style.height = "auto";
    list.style.maxHeight = "256px";
    /* Only a line longer than the screen wraps, and it wraps at the screen edge. */
    if (widest >= cap - 1) {
      Array.prototype.forEach.call(panel.querySelectorAll(".dtt-choice-option, .dtt-choice-expand-label"), function (line) {
        if (line.scrollWidth > line.clientWidth + 1) line.style.whiteSpace = "normal";
      });
    }
    var contentH = panel.offsetHeight;
    var toPreview = targetBox(from, widest, contentH);
    if (toPreview.up) panel.classList.add("is-up");
    if (toPreview.height + 1 < contentH) {
      var headH = head.offsetHeight || from.height;
      list.style.maxHeight = Math.max(44, toPreview.height - headH - 4) + "px";
      contentH = panel.offsetHeight;
    }
    var selected = list.querySelector(".dtt-choice-option.is-selected");
    if (selected) {
      var scroll = selected.offsetTop - (list.clientHeight / 2) + (selected.offsetHeight / 2);
      list.scrollTop = Math.max(0, scroll);
    }
    place(panel, { left: from.left, top: from.top, width: from.width, height: from.height }, radius);
    panel.style.transition = "";

    btn.classList.add("dtt-choice-source-hidden");
    btn.setAttribute("aria-expanded", "true");
    openState = { panel: panel, source: btn, radius: radius, closing: false, options: optionButtons };

    var to = targetBox(from, widest, contentH);
    head.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      closePanel({ focus: true });
    });

    var go = function () {
      /* The label and chevron stay on the closed field. Only the list gets wider. */
      var headX = Math.max(0, from.left - to.left);
      head.style.marginLeft = headX + "px";
      head.style.width = from.width + "px";
      place(panel, to, radius);
      panel.classList.add("is-open");
    };
    if (reduced()) go();
    else requestAnimationFrame(function () { requestAnimationFrame(go); });
  }

  function focusOption(delta) {
    if (!openState || openState.closing) return;
    var items = openState.options || [];
    if (!items.length) return;
    var current = document.activeElement;
    var i = items.indexOf(current);
    if (i < 0) {
      i = 0;
      for (var n = 0; n < items.length; n++) {
        if (items[n].classList.contains("is-selected")) i = n;
      }
    } else {
      i = Math.max(0, Math.min(items.length - 1, i + delta));
    }
    try { items[i].focus({ preventScroll: true }); } catch (err) { items[i].focus(); }
  }

  function onClick(e) {
    var btn = e.target && e.target.closest && e.target.closest(".dtt-select-btn, .palm-select-btn");
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      if (openState && openState.source === btn && !openState.closing) closePanel({ focus: true });
      else openFrom(btn);
      return;
    }
    if (openState && openState.panel.contains(e.target)) return;
    if (openState) closePanel();
  }

  function onKey(e) {
    if (openState && openState.panel.contains(e.target)) {
      if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); focusOption(1); return; }
      if (e.key === "ArrowUp") { e.preventDefault(); e.stopPropagation(); focusOption(-1); return; }
      if (e.key === "Home") { e.preventDefault(); focusOption(-999); return; }
      if (e.key === "End") { e.preventDefault(); focusOption(999); return; }
      if (e.key === "Enter" || e.key === " ") {
        if (e.target && e.target.classList && e.target.classList.contains("dtt-choice-option")) {
          e.preventDefault();
          e.target.click();
        }
        return;
      }
      if (e.key === "Escape") { e.preventDefault(); closePanel({ focus: true }); return; }
      if (e.key === "Tab") closePanel();
      return;
    }
    var btn = e.target && e.target.closest && e.target.closest(".dtt-select-btn, .palm-select-btn");
    if (btn && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      e.stopPropagation();
      openFrom(btn);
      return;
    }
    if (e.key === "Escape") closePanel({ focus: true });
  }

  function boot() {
    if (started) return;
    started = true;
    document.documentElement.classList.add("dtt-choice-motion");
    scan();
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey, true);
    if (window.MutationObserver) {
      var queued = false;
      new MutationObserver(function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          scan();
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener("load", scan);
  }

  function arm() {
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = STYLE;
    link.onload = boot;
    link.onerror = boot;
    document.head.appendChild(link);
    window.setTimeout(boot, 1200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})();
