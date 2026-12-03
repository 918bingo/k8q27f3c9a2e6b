(function () {
  "use strict";

  var TZ = "Asia/Shanghai";
  var MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var STEMS_ZH = ["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
  var STEMS_EN = ["Jia","Yi","Bing","Ding","Wu (stem, Yang Earth)","Ji","Geng","Xin","Ren","Gui"];
  var STEMS_EN_SHORT = ["Jia","Yi","Bing","Ding","Wu","Ji","Geng","Xin","Ren","Gui"];
  var PHASES = [
    ["木","Wood"],["木","Wood"],["火","Fire"],["火","Fire"],["土","Earth"],
    ["土","Earth"],["金","Metal"],["金","Metal"],["水","Water"],["水","Water"]
  ];
  var COLORS = [
    ["青（綠）","green"],["青（綠）","green"],["赤","red"],["赤","red"],["黃","yellow"],
    ["黃","yellow"],["白","white"],["白","white"],["黑","black"],["黑","black"]
  ];
  var WEEKS = {
    1: ["星期一","Monday"],
    2: ["星期二","Tuesday"],
    3: ["星期三","Wednesday"],
    4: ["星期四","Thursday"],
    5: ["星期五","Friday"],
    6: ["星期六","Saturday"],
    7: ["星期日","Sunday"]
  };

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function shanghaiYmd(date) {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(date || new Date());
    var y = "", m = "", d = "";
    parts.forEach(function (p) {
      if (p.type === "year") y = p.value;
      if (p.type === "month") m = p.value;
      if (p.type === "day") d = p.value;
    });
    return y + "-" + m + "-" + d;
  }

  function parseYmd(ymd) {
    var bits = String(ymd).split("-");
    return { y: parseInt(bits[0], 10), m: parseInt(bits[1], 10), d: parseInt(bits[2], 10) };
  }

  function addDays(ymd, n) {
    var p = parseYmd(ymd);
    var dt = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
    return dt.getUTCFullYear() + "-" + pad2(dt.getUTCMonth() + 1) + "-" + pad2(dt.getUTCDate());
  }

  function weekdayN(ymd) {
    var p = parseYmd(ymd);
    var dow = new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay(); // 0 Sun
    return dow === 0 ? 7 : dow;
  }

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var y2 = y + 4800 - a;
    var m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }

  function pillar(ymd) {
    var p = parseYmd(ymd);
    var n = jdn(p.y, p.m, p.d);
    var delta = n - 2451545;
    var si = (4 + delta) % 10;
    if (si < 0) si += 10;
    return {
      stem_i: si,
      stem_zh: STEMS_ZH[si],
      stem_en: STEMS_EN[si],
      stem_en_short: STEMS_EN_SHORT[si],
      phase_zh: PHASES[si][0],
      phase_en: PHASES[si][1],
      color_zh: COLORS[si][0],
      color_en: COLORS[si][1],
      jdn: n
    };
  }

  function solarTerm(ymd, terms) {
    var p = parseYmd(ymd);
    var md = p.m * 100 + p.d;
    var cur = terms[terms.length - 1];
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      var tmd = t.month * 100 + t.day;
      if (md >= tmd) cur = t;
    }
    return cur;
  }

  function displayZh(ymd) {
    var p = parseYmd(ymd);
    return p.y + "年" + p.m + "月" + p.d + "日";
  }

  function displayEn(ymd) {
    var p = parseYmd(ymd);
    return p.d + " " + MONTHS_EN[p.m - 1] + " " + p.y;
  }

  function nonempty(v) {
    return typeof v === "string" && v.trim() !== "";
  }

  function flattenMenu(menu) {
    var zhLines = [];
    var enLines = [];
    if (!Array.isArray(menu)) return { zh: "", en: "" };
    menu.forEach(function (group) {
      if (!Array.isArray(group)) return;
      var zh = [];
      var en = [];
      group.forEach(function (item) {
        if (Array.isArray(item)) {
          if (item[0]) zh.push(String(item[0]));
          if (item[1]) en.push(String(item[1]));
        }
      });
      if (zh.length) zhLines.push(zh.join(" / "));
      if (en.length) enLines.push(en.join(" / "));
    });
    return { zh: zhLines.join("\n"), en: enLines.join("\n") };
  }

  function applyOverride(entry, overrides, section) {
    var found = null;
    (overrides || []).forEach(function (row) {
      if (row && row.date === entry.ymd && (!row.section || row.section === section || row.section === "diet" || row.section === "outfit")) {
        if (row.section === section) found = row;
      }
    });
    if (!found) {
      entry.overridden = false;
      entry.override_fields = [];
      return entry;
    }
    var fields = ["title_zh","title_en","body_zh","body_en","why_zh","why_en","note_zh","note_en","lead_zh","lead_en","menu_zh","menu_en"];
    var applied = [];
    fields.forEach(function (field) {
      if (nonempty(found[field])) {
        entry[field] = found[field];
        applied.push(field);
      }
    });
    entry.overridden = applied.length > 0;
    entry.override_fields = applied;
    return entry;
  }

  function dietEntry(ymd, data) {
    var pil = pillar(ymd);
    var term = solarTerm(ymd, data.terms || []);
    var w = weekdayN(ymd);
    var bank = data.bank || [];
    var count = bank.length;
    var idx = 0;
    var row = {};
    if (count > 0) {
      idx = pil.jdn % count;
      if (idx < 0) idx += count;
      row = bank[idx] || {};
    }
    var menus = data.menus || {};
    var flat = flattenMenu(menus[ymd] || []);
    var weeks = WEEKS[w];
    var entry = {
      ymd: ymd,
      cycle: row.cycle ? Number(row.cycle) : (count ? idx + 1 : 0),
      display_zh: displayZh(ymd),
      display_en: displayEn(ymd),
      weekday_zh: weeks[0],
      weekday_en: weeks[1],
      stem_zh: pil.stem_zh,
      stem_en: pil.stem_en,
      phase_zh: pil.phase_zh,
      phase_en: pil.phase_en,
      term_zh: term.zh,
      term_en: term.en,
      title_zh: row.title_zh || "",
      title_en: row.title_en || "",
      body_zh: row.body_zh || "",
      body_en: row.body_en || "",
      why_zh: row.why_zh || "",
      why_en: row.why_en || "",
      note_zh: row.note_zh || "",
      note_en: row.note_en || "",
      lead_zh: "",
      lead_en: "",
      menu_zh: flat.zh,
      menu_en: flat.en,
      disclaimer_zh: data.disclaimer_zh || "",
      disclaimer_en: data.disclaimer_en || ""
    };
    return applyOverride(entry, data.overrides, "diet");
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function textBlock(title, text, cls, tag) {
    if (!nonempty(text)) return "";
    var html = '<div class="' + cls + '">';
    if (title) html += "<" + tag + ">" + escapeHtml(title) + "</" + tag + ">";
    html += "<p>" + escapeHtml(text) + "</p></div>";
    return html;
  }

  function menuBlock(day, en, labels, tag) {
    var text = en ? day.menu_en : day.menu_zh;
    if (!nonempty(text)) return "";
    var html = '<div class="diet-menu"><' + tag + ' class="diet-menu-title">' + escapeHtml(labels.menu) + "</" + tag + ">";
    String(text).split(/\r\n|\n|\r/).forEach(function (line) {
      line = line.trim();
      if (line) html += '<p class="diet-menu-line">' + escapeHtml(line) + "</p>";
    });
    html += "</div>";
    return html;
  }

  function renderArticle(day, en, labels, isFeature) {
    var titleTag = isFeature ? "h2" : "h3";
    var subTag = isFeature ? "h3" : "h4";
    var html = "";
    if (isFeature) {
      html += '<p class="diet-kicker">' + escapeHtml(labels.tomorrow_kicker) + "</p>";
    }
    html += '<p class="diet-date">' + escapeHtml(en ? (day.display_en + " · " + day.weekday_en) : (day.display_zh + " · " + day.weekday_zh)) + "</p>";
    html += '<p class="diet-meta">' + escapeHtml(en
      ? (day.term_en + " · day stem " + day.stem_en + " · " + day.phase_en)
      : (day.term_zh + " · 日干" + day.stem_zh + " · " + day.phase_zh)) + "</p>";
    html += "<" + titleTag + ">" + escapeHtml(en ? day.title_en : day.title_zh) + "</" + titleTag + ">";
    var lead = en ? day.lead_en : day.lead_zh;
    if (nonempty(lead)) html += '<p class="diet-lead">' + escapeHtml(lead) + "</p>";
    html += menuBlock(day, en, labels, subTag);
    html += textBlock(labels.for_tomorrow, en ? day.body_en : day.body_zh, "diet-body", subTag);
    html += textBlock(labels.why, en ? day.why_en : day.why_zh, "diet-why", subTag);
    html += textBlock(labels.notes, en ? day.note_en : day.note_zh, "diet-note", subTag);
    return html;
  }

  function bindHistory(grid) {
    if (!grid || grid.getAttribute("data-dtt-bound") === "1") return;
    grid.setAttribute("data-dtt-bound", "1");
    var KEY = "dtt-diet-opened-v1";
    var opened = [];
    try {
      opened = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(opened)) opened = [];
    } catch (e) {
      opened = [];
    }
    function markOpened(ymd) {
      if (opened.indexOf(ymd) === -1) {
        opened.push(ymd);
        try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch (e2) {}
      }
      var card = grid.querySelector('[data-date="' + ymd + '"]');
      if (card) card.classList.add("was-opened");
    }
    opened.forEach(function (ymd) {
      var card = grid.querySelector('[data-date="' + ymd + '"]');
      if (card) card.classList.add("was-opened");
    });
    function show(ymd) {
      grid.querySelectorAll(".diet-hist-card").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.getAttribute("data-date") === ymd ? "true" : "false");
        btn.classList.toggle("is-on", btn.getAttribute("data-date") === ymd);
      });
      document.querySelectorAll(".diet-hist-panel").forEach(function (panel) {
        var on = panel.getAttribute("data-date") === ymd;
        panel.hidden = !on;
        panel.classList.toggle("is-hidden", !on);
      });
      if (ymd) markOpened(ymd);
    }
    grid.addEventListener("click", function (ev) {
      var btn = ev.target.closest(".diet-hist-card");
      if (!btn) return;
      var ymd = btn.getAttribute("data-date");
      if (btn.getAttribute("aria-pressed") === "true") {
        show(null);
        return;
      }
      show(ymd);
    });
  }

  function renderDietPage(data) {
    var feature = document.getElementById("diet-feature");
    var grid = document.getElementById("diet-hist-grid");
    var panels = document.getElementById("diet-hist-panels");
    if (!feature || !grid || !data) return;
    var lang = data.lang === "en" ? "en" : "zh";
    var en = lang === "en";
    var uiAll = data.ui || {};
    var labels = uiAll[lang] || (en ? uiAll.en : uiAll.zh) || {};
    var today = shanghaiYmd(new Date());
    var tomorrowYmd = addDays(today, 1);
    var tomorrow = dietEntry(tomorrowYmd, data);
    feature.setAttribute("data-date", tomorrow.ymd);
    feature.innerHTML = renderArticle(tomorrow, en, labels, true);

    var cards = "";
    var panelHtml = "";
    for (var i = 0; i < 7; i++) {
      var day = dietEntry(addDays(today, -i), data);
      cards += '<button type="button" class="diet-hist-card' + (i === 0 ? " is-today" : "") + '" data-date="' + escapeHtml(day.ymd) + '" aria-pressed="false">';
      cards += '<span class="diet-hist-day">' + escapeHtml(en ? day.weekday_en : day.weekday_zh) + "</span>";
      cards += '<span class="diet-hist-date">' + escapeHtml(en ? day.display_en : day.display_zh) + "</span>";
      cards += '<span class="diet-hist-title">' + escapeHtml(en ? day.title_en : day.title_zh) + "</span>";
      cards += '<span class="diet-hist-phase">' + escapeHtml(en ? day.phase_en : day.phase_zh) + "</span>";
      cards += "</button>";
      panelHtml += '<article class="diet-hist-panel is-hidden" id="diet-panel-' + escapeHtml(day.ymd) + '" data-date="' + escapeHtml(day.ymd) + '" hidden>';
      panelHtml += renderArticle(day, en, labels, false);
      panelHtml += "</article>";
    }
    grid.innerHTML = cards;
    grid.removeAttribute("data-dtt-bound");
    if (panels) panels.innerHTML = panelHtml;
    bindHistory(grid);

    var disc = document.getElementById("diet-disclaimer");
    if (disc) disc.textContent = en ? (tomorrow.disclaimer_en || "") : (tomorrow.disclaimer_zh || "");
  }

  function outfitAuto(ymd, which) {
    var pil = pillar(ymd);
    var w = weekdayN(ymd);
    var weeks = WEEKS[w];
    var dZh = displayZh(ymd);
    var dEn = displayEn(ymd);
    var entry;
    if (which === "tomorrow") {
      entry = {
        title_zh: "明日日干（北京時間）",
        title_en: "Tomorrow’s day stem (Beijing time)",
        body_zh: "明天是" + dZh + "，" + weeks[0] + "。日干為" + pil.stem_zh + "，屬" + pil.phase_zh + "。正色為" + pil.color_zh + "。這是日曆上的一般提示，並不取代下方依你出生日期算出的個人正色。只作文化參考，不是穿衣規定，也不保證改運。",
        body_en: "Tomorrow is " + weeks[1] + ", " + dEn + ", in Beijing time. The heavenly stem is " + pil.stem_en_short + ", of the " + pil.phase_en + " phase. The regular color is " + pil.color_en + ". This is a general calendar note; it does not replace the personal color calculated below from your date of birth. It is a cultural reference, not a dressing rule, and it does not promise a change of fortune."
      };
    } else {
      entry = {
        title_zh: "今日日干（北京時間）",
        title_en: "Today’s day stem (Beijing time)",
        body_zh: "今天是" + dZh + "，" + weeks[0] + "。日干為" + pil.stem_zh + "，屬" + pil.phase_zh + "。正色為" + pil.color_zh + "。這是日曆上的一般提示，並不取代下方依你出生日期算出的個人正色。只作文化參考，不是穿衣規定，也不保證改運。",
        body_en: "Today is " + weeks[1] + ", " + dEn + ", in Beijing time. The heavenly stem is " + pil.stem_en_short + ", of the " + pil.phase_en + " phase. The regular color is " + pil.color_en + ". This is a general calendar note; it does not replace the personal color calculated below from your date of birth. It is a cultural reference, not a dressing rule, and it does not promise a change of fortune."
      };
    }
    entry.ymd = ymd;
    entry.which = which;
    entry.display_zh = dZh;
    entry.display_en = dEn;
    entry.weekday_zh = weeks[0];
    entry.weekday_en = weeks[1];
    entry.stem_zh = pil.stem_zh;
    entry.stem_en = pil.stem_en_short;
    entry.phase_zh = pil.phase_zh;
    entry.phase_en = pil.phase_en;
    entry.color_zh = pil.color_zh;
    entry.color_en = pil.color_en;
    entry.why_zh = "";
    entry.why_en = "";
    entry.note_zh = "";
    entry.note_en = "";
    entry.lead_zh = "";
    entry.lead_en = "";
    entry.menu_zh = "";
    entry.menu_en = "";
    return entry;
  }

  function renderOutfitNote(data) {
    var root = document.getElementById("civil-day-note");
    if (!root || !data) return;
    var lang = data.lang === "en" ? "en" : "zh";
    var en = lang === "en";
    var todayYmd = shanghaiYmd(new Date());
    var tomorrowYmd = addDays(todayYmd, 1);
    var today = applyOverride(outfitAuto(todayYmd, "today"), data.overrides, "outfit");
    var tomorrow = applyOverride(outfitAuto(tomorrowYmd, "tomorrow"), data.overrides, "outfit");
    function block(entry, cls) {
      var html = '<article class="civil-day-card ' + cls + '" data-date="' + escapeHtml(entry.ymd) + '">';
      html += "<h3>" + escapeHtml(en ? entry.title_en : entry.title_zh) + "</h3>";
      var lead = en ? entry.lead_en : entry.lead_zh;
      if (nonempty(lead)) html += '<p class="civil-day-lead">' + escapeHtml(lead) + "</p>";
      html += "<p>" + escapeHtml(en ? entry.body_en : entry.body_zh) + "</p>";
      var note = en ? entry.note_en : entry.note_zh;
      if (nonempty(note)) html += '<p class="civil-day-note-extra">' + escapeHtml(note) + "</p>";
      html += "</article>";
      return html;
    }
    root.setAttribute("data-today", todayYmd);
    var inner = root.querySelector(".civil-day-inner");
    if (!inner) {
      inner = document.createElement("div");
      inner.className = "civil-day-inner wrap";
      root.innerHTML = "";
      root.appendChild(inner);
    }
    inner.innerHTML = block(today, "is-today") + block(tomorrow, "is-tomorrow");
  }

  function parseJsonScript(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    try {
      return JSON.parse(el.textContent);
    } catch (e) {
      return null;
    }
  }

  function msUntilNextShanghaiMidnight() {
    var now = new Date();
    var today = shanghaiYmd(now);
    var tomorrow = addDays(today, 1);
    var p = parseYmd(tomorrow);
    // Shanghai is UTC+8 with no DST
    var next = Date.UTC(p.y, p.m - 1, p.d, -8, 0, 1);
    var diff = next - now.getTime();
    return diff > 1000 ? diff : 60 * 1000;
  }

  function init() {
    var dietData = parseJsonScript("dtt-diet-data");
    if (dietData && document.getElementById("diet-feature")) {
      renderDietPage(dietData);
    } else {
      var grid = document.getElementById("diet-hist-grid");
      if (grid) bindHistory(grid);
    }
    var outfitData = parseJsonScript("dtt-civil-day-data");
    if (outfitData && document.getElementById("civil-day-note")) {
      renderOutfitNote(outfitData);
    }
    var wait = msUntilNextShanghaiMidnight();
    if (wait > 0 && wait < 2147483647) {
      setTimeout(init, wait);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") init();
  });
})();
