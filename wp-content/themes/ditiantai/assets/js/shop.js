(function () {
  "use strict";
  var KEY = "dtt-shop-list";
  var cfg = window.dttShopUi || {};
  var lang = cfg.lang === "en" ? "en" : "zh";

  function readList() {
    try {
      var raw = localStorage.getItem(KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function writeList(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function sameItem(a, b) {
    if (a.kind === "custom" || b.kind === "custom") {
      return a.kind === "custom" && b.kind === "custom" && a.id && a.id === b.id;
    }
    return a.slug === b.slug && a.cat === b.cat;
  }

  function hasItem(list, item) {
    return list.some(function (row) { return sameItem(row, item); });
  }

  function addItem(item) {
    var list = readList();
    if (!hasItem(list, item)) {
      list.unshift({
        slug: item.slug || "",
        cat: item.cat || "",
        name: item.name || "",
        kind: item.kind || "product",
        note: item.note || "",
        id: item.id || "",
        t: Date.now()
      });
      writeList(list);
    }
    return list;
  }

  function removeItem(item) {
    var list = readList().filter(function (row) { return !sameItem(row, item); });
    writeList(list);
    return list;
  }

  function bindIntend() {
    document.querySelectorAll(".js-intend").forEach(function (btn) {
      var item = {
        slug: btn.getAttribute("data-slug") || "",
        cat: btn.getAttribute("data-cat") || "",
        name: btn.getAttribute("data-name") || ""
      };
      syncIntendButton(btn, item, readList());
      btn.addEventListener("click", function () {
        var list = readList();
        if (hasItem(list, item)) {
          list = removeItem(item);
          flash(btn, cfg.removed || (lang === "en" ? "Removed from this device." : "已從這部裝置上拿掉。"));
        } else {
          list = addItem(item);
          flash(btn, cfg.added || (lang === "en" ? "Noted on this device." : "已記在這部裝置上。"));
        }
        syncIntendButton(btn, item, list);
      });
    });
  }

  function syncIntendButton(btn, item, list) {
    var on = hasItem(list, item);
    btn.classList.toggle("is-on", on);
    btn.textContent = on
      ? (lang === "en" ? "Noted on this device" : "已記在這部裝置上")
      : (lang === "en" ? "Add to the intention list" : "先記入意向清單");
  }

  function flash(btn, text) {
    var box = document.querySelector(".pdp-save-msg");
    if (!box) return;
    box.hidden = false;
    box.textContent = text;
  }

  function applyFiltersFromQuery() {
    var bar = document.querySelector(".shop-filters");
    if (!bar) return;
    var params = new URLSearchParams(window.location.search);
    ["phase", "treat", "form", "material"].forEach(function (key) {
      var value = params.get(key);
      if (!value) return;
      var chip = bar.querySelector('.filter-chip[data-filter="' + key + '"][data-value="' + CSS.escape(value) + '"]');
      if (!chip) return;
      bar.querySelectorAll('.filter-chip[data-filter="' + key + '"]').forEach(function (el) {
        el.classList.toggle("on", el === chip);
        el.setAttribute("aria-pressed", el === chip ? "true" : "false");
      });
    });
    filterCards();
  }

  function currentFilters() {
    var out = { phase: "", treat: "", form: "", material: "" };
    document.querySelectorAll(".filter-chip.on").forEach(function (chip) {
      out[chip.getAttribute("data-filter")] = chip.getAttribute("data-value") || "";
    });
    return out;
  }

  function filterCards() {
    var bar = document.querySelector(".shop-filters");
    if (!bar) return;
    var f = currentFilters();
    var cards = document.querySelectorAll(".shop-catalogue .piece-card");
    var shown = 0;
    cards.forEach(function (card) {
      var ok = true;
      if (f.phase && card.getAttribute("data-phase") !== f.phase) ok = false;
      if (f.treat && card.getAttribute("data-treat") !== f.treat) ok = false;
      if (f.form && card.getAttribute("data-form") !== f.form) ok = false;
      if (f.material && card.getAttribute("data-material") !== f.material) ok = false;
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    var empty = bar.querySelector(".filter-empty");
    if (empty) empty.hidden = shown !== 0;
    var params = new URLSearchParams();
    Object.keys(f).forEach(function (key) {
      if (f[key]) params.set(key, f[key]);
    });
    var next = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
    if (next !== window.location.pathname + window.location.search + window.location.hash) {
      history.replaceState(null, "", next);
    }
  }

  function bindFilters() {
    var bar = document.querySelector(".shop-filters");
    if (!bar) return;
    bar.addEventListener("click", function (e) {
      var chip = e.target.closest(".filter-chip");
      if (!chip) return;
      var key = chip.getAttribute("data-filter");
      bar.querySelectorAll('.filter-chip[data-filter="' + key + '"]').forEach(function (el) {
        var on = el === chip;
        el.classList.toggle("on", on);
        el.setAttribute("aria-pressed", on ? "true" : "false");
      });
      filterCards();
    });
    applyFiltersFromQuery();
  }

  function renderListPage() {
    var root = document.getElementById("intend-list");
    if (!root) return;
    var actions = document.querySelector(".intend-actions");
    var clearBtn = document.getElementById("intend-clear");
    var emptyText = root.getAttribute("data-empty") || "";

    function draw() {
      var list = readList();
      if (!list.length) {
        root.innerHTML = '<p class="intend-empty">' + emptyText + "</p>";
        if (actions) actions.hidden = true;
        return;
      }
      if (actions) actions.hidden = false;
      root.innerHTML = list.map(function (row) {
        var href = row.kind === "custom"
          ? (lang === "en" ? "/k8q27f3c9a2e6b/en/shop/bracelets/custom/" : "/k8q27f3c9a2e6b/zh-hant/shop/bracelets/custom/")
          : ((lang === "en" ? "/k8q27f3c9a2e6b/en/shop/" : "/k8q27f3c9a2e6b/zh-hant/shop/") + row.cat + "/" + row.slug + "/");
        var title = row.name || (lang === "en" ? "A custom strand" : "自選的一串");
        var note = row.note ? '<p class="intend-note">' + escapeHtml(row.note) + "</p>" : "";
        return '<article class="intend-row">' +
          '<div><a href="' + href + '">' + escapeHtml(title) + "</a>" + note + "</div>" +
          '<button type="button" class="guide-link intend-remove" data-slug="' + escapeAttr(row.slug) + '" data-cat="' + escapeAttr(row.cat) + '" data-kind="' + escapeAttr(row.kind || "product") + '" data-id="' + escapeAttr(row.id || "") + '">' +
          (lang === "en" ? "Remove" : "拿掉") + "</button></article>";
      }).join("");
    }

    root.addEventListener("click", function (e) {
      var btn = e.target.closest(".intend-remove");
      if (!btn) return;
      removeItem({
        slug: btn.getAttribute("data-slug") || "",
        cat: btn.getAttribute("data-cat") || "",
        kind: btn.getAttribute("data-kind") || "product",
        id: btn.getAttribute("data-id") || ""
      });
      draw();
    });
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        writeList([]);
        draw();
      });
    }
    draw();
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch];
    });
  }
  function escapeAttr(s) {
    return escapeHtml(s);
  }

  window.dttShopList = { read: readList, add: addItem, remove: removeItem, key: KEY };

  bindIntend();
  bindFilters();
  renderListPage();
})();
