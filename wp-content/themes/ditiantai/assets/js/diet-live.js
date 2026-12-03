// Refresh free diet copy from /k8q27f3c9a2e6b/dtt-api/diet so a just-saved founder note appears immediately.
(function () {
  "use strict";

  function bootLang() {
    var html = document.documentElement;
    var lang = (html.getAttribute("lang") || "").toLowerCase();
    if (lang.indexOf("en") === 0) return "en";
    if (document.body && document.body.className.indexOf("lang-en") >= 0) return "en";
    return "zh";
  }

  var en = bootLang() === "en";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function field(row, key) {
    if (!row) return "";
    var k = key + (en ? "_en" : "_zh");
    return row[k] || "";
  }

  function uiWhy() { return en ? "Why" : "為什麼"; }
  function uiNotes() { return en ? "Notes" : "注意事項"; }
  function uiMenu() { return en ? "Menu for the day" : "當日菜單"; }
  function uiFor(isTomorrow) {
    if (isTomorrow) return en ? "For tomorrow" : "明日建議";
    return en ? "For this day" : "當日建議";
  }

  function menuHtml(row, heading) {
    var lines = [];
    var raw = field(row, "menu");
    if (raw) {
      String(raw).split(/\r\n|\n|\r/).forEach(function (line) {
        line = line.trim();
        if (line) lines.push(esc(line));
      });
    } else if (row && row.menu && Array.isArray(row.menu)) {
      row.menu.forEach(function (group) {
        if (!Array.isArray(group)) return;
        var names = [];
        group.forEach(function (item) {
          if (Array.isArray(item)) names.push(esc(en ? (item[1] || "") : (item[0] || "")));
        });
        names = names.filter(Boolean);
        if (names.length) lines.push(names.join(' <span class="diet-menu-sep">/</span> '));
      });
    }
    if (!lines.length) return "";
    var tag = heading;
    var html = '<div class="diet-menu"><' + tag + ' class="diet-menu-title">' + esc(uiMenu()) + "</" + tag + ">";
    lines.forEach(function (line) { html += '<p class="diet-menu-line">' + line + "</p>"; });
    html += "</div>";
    return html;
  }

  function copyHtml(row, heading, isTomorrow) {
    var lead = field(row, "lead");
    var body = field(row, "body");
    var why = field(row, "why");
    var note = field(row, "note");
    var sub = heading === "h2" ? "h3" : "h4";
    var html = "";
    if (lead) html += '<p class="diet-lead">' + esc(lead) + "</p>";
    html += menuHtml(row, sub);
    if (body) html += '<div class="diet-body"><' + sub + ">" + esc(uiFor(isTomorrow)) + "</" + sub + "><p>" + esc(body) + "</p></div>";
    if (why) html += '<div class="diet-why"><' + sub + ">" + esc(uiWhy()) + "</" + sub + "><p>" + esc(why) + "</p></div>";
    if (note) html += '<div class="diet-note"><' + sub + ">" + esc(uiNotes()) + "</" + sub + "><p>" + esc(note) + "</p></div>";
    return html;
  }

  function dateLine(row) {
    if (en) return (row.display_en || "") + " · " + (row.weekday_en || "") + " · Beijing time";
    return (row.display_zh || "") + " · " + (row.weekday_zh || "") + " · 北京時間";
  }

  function metaLine(row) {
    if (en) return (row.term_en || "") + " · day stem " + (row.stem_en || "") + " · " + (row.phase_en || "");
    return (row.term_zh || "") + " · 日干" + (row.stem_zh || "") + " · " + (row.phase_zh || "");
  }

  function fillFeature(article, row) {
    if (!article || !row) return;
    article.setAttribute("data-date", row.ymd || "");
    var dateEl = article.querySelector(".diet-date");
    var metaEl = article.querySelector(".diet-meta");
    var title = article.querySelector("h2");
    if (dateEl) dateEl.textContent = dateLine(row);
    if (metaEl) metaEl.textContent = metaLine(row);
    if (title) title.textContent = field(row, "title");
    var keep = [];
    article.querySelectorAll(":scope > .diet-kicker, :scope > .diet-date, :scope > .diet-meta, :scope > h2").forEach(function (n) {
      keep.push(n);
    });
    article.querySelectorAll(":scope > .diet-lead, :scope > .diet-menu, :scope > .diet-body, :scope > .diet-why, :scope > .diet-note").forEach(function (n) {
      n.remove();
    });
    var tmp = document.createElement("div");
    tmp.innerHTML = copyHtml(row, "h2", true);
    while (tmp.firstChild) article.appendChild(tmp.firstChild);
  }

  function fillHistory(data) {
    var grid = document.getElementById("diet-hist-grid");
    if (!grid) return;
    var items = data.history || [];
    var wrap = grid.parentNode;
    items.forEach(function (row, i) {
      var card = grid.querySelector('.diet-hist-card[data-date="' + (row.ymd || "") + '"]');
      if (!card && grid.children[i]) card = grid.children[i];
      if (card) {
        card.setAttribute("data-date", row.ymd || "");
        var day = card.querySelector(".diet-hist-day");
        var date = card.querySelector(".diet-hist-date");
        var title = card.querySelector(".diet-hist-title");
        var phase = card.querySelector(".diet-hist-phase");
        if (day) day.textContent = en ? (row.weekday_en || "") : (row.weekday_zh || "");
        if (date) date.textContent = en ? (row.display_en || "") : (row.display_zh || "");
        if (title) title.textContent = field(row, "title");
        if (phase) phase.textContent = en ? (row.phase_en || "") : (row.phase_zh || "");
        if (i === 0) card.classList.add("is-today");
      }
      var panel = document.getElementById("diet-panel-" + (row.ymd || ""));
      if (!panel) {
        panel = wrap.querySelectorAll(".diet-hist-panel")[i];
      }
      if (panel) {
        panel.id = "diet-panel-" + (row.ymd || "");
        panel.setAttribute("data-date", row.ymd || "");
        var dateEl = panel.querySelector(".diet-date");
        var metaEl = panel.querySelector(".diet-meta");
        var h3 = panel.querySelector("h3");
        if (dateEl) dateEl.textContent = dateLine(row);
        if (metaEl) metaEl.textContent = metaLine(row);
        if (h3) h3.textContent = field(row, "title");
        panel.querySelectorAll(":scope > .diet-lead, :scope > .diet-menu, :scope > .diet-body, :scope > .diet-why, :scope > .diet-note").forEach(function (n) {
          n.remove();
        });
        var tmp = document.createElement("div");
        tmp.innerHTML = copyHtml(row, "h3", false);
        while (tmp.firstChild) panel.appendChild(tmp.firstChild);
      }
    });
  }

  function apply(data) {
    if (!data) return;
    var feature = document.querySelector(".diet-feature");
    if (feature && data.tomorrow_entry) fillFeature(feature, data.tomorrow_entry);
    fillHistory(data);
  }

  fetch("/k8q27f3c9a2e6b/dtt-api/diet", { credentials: "same-origin", headers: { "Accept": "application/json" } })
    .then(function (res) { if (!res.ok) throw new Error("http"); return res.json(); })
    .then(function (json) {
      var data = json && json.success ? json.data : json;
      apply(data);
    })
    .catch(function () { /* keep server-rendered copy */ });
})();
