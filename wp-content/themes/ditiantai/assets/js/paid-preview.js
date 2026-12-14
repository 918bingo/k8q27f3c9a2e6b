(function () {
  "use strict";

  function boot() {
    var el = document.getElementById("dtt-paid-boot");
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  var CFG = boot();
  if (!CFG) return;
  var UI = CFG.ui || {};
  var lang = CFG.lang === "en" ? "en" : "zh";
  var en = lang === "en";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function formatYmd(ymd) {
    var p = String(ymd || "").split("-");
    if (p.length !== 3) return ymd || "";
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    if (!y || !m || !d) return ymd;
    if (en) {
      var months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
      return d + " " + months[m - 1] + " " + y;
    }
    return y + "年" + m + "月" + d + "日";
  }

  function shiftYmd(ymd, days) {
    var p = String(ymd || "").split("-").map(function (x) { return parseInt(x, 10); });
    if (p.length !== 3 || !p[0]) return ymd;
    var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
    return dt.getUTCFullYear() + "-" + pad(dt.getUTCMonth() + 1) + "-" + pad(dt.getUTCDate());
  }

  function normalizeColor(raw) {
    var s = String(raw || "").trim().toLowerCase();
    var map = {
      metal: "metal", "金": "metal", jin: "metal",
      wood: "wood", "木": "wood", mu: "wood",
      water: "water", "水": "water", shui: "water",
      fire: "fire", "火": "fire", huo: "fire",
      earth: "earth", "土": "earth", tu: "earth"
    };
    return map[s] || map[String(raw || "").trim()] || "";
  }

  function colorLabel(color) {
    var map = {
      metal: ["金", "Metal"],
      wood: ["木", "Wood"],
      water: ["水", "Water"],
      fire: ["火", "Fire"],
      earth: ["土", "Earth"]
    };
    if (!map[color]) return color || "";
    return en ? map[color][1] : map[color][0];
  }

  function field(entry, key) {
    if (!entry) return "";
    var k = key + (en ? "_en" : "_zh");
    return entry[k] || "";
  }

  function publicEntry(row) {
    if (!row) return null;
    var keys = ["date","color","title_zh","title_en","body_zh","body_en","why_zh","why_en","note_zh","note_en","lead_zh","lead_en","menu_zh","menu_en","token"];
    var out = {};
    keys.forEach(function (k) {
      if (typeof row[k] === "string") out[k] = row[k];
    });
    if (row.sample) out.sample = true;
    return out;
  }

  function catalogDiet(ymd) {
    var list = (CFG.catalog && CFG.catalog.diet) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].date === ymd) return publicEntry(list[i]);
    }
    return null;
  }

  function catalogOutfit(ymd, color) {
    var list = (CFG.catalog && CFG.catalog.outfit) || [];
    color = normalizeColor(color);
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].date === ymd && normalizeColor(list[i].color) === color) {
        return publicEntry(list[i]);
      }
    }
    return null;
  }

  function catalogOutfitHistory(ymd, color) {
    var out = [];
    for (var i = 1; i <= 7; i++) {
      var row = catalogOutfit(shiftYmd(ymd, -i), color);
      if (row) out.push(row);
    }
    return out;
  }

  function hasCatalog() {
    var c = CFG.catalog || {};
    if (CFG.kind === "diet") return Array.isArray(c.diet);
    if (CFG.kind === "outfit") return Array.isArray(c.outfit);
    if (CFG.kind === "placement") return true;
    return false;
  }

  function localUnlock(fields) {
    var beijing = UI.beijing || (en ? "Beijing time" : "北京時間");
    if (CFG.kind === "diet") {
      var ymd = fields.date || CFG.tomorrow;
      var entry = catalogDiet(ymd);
      return {
        kind: "diet",
        date: ymd,
        display: formatYmd(ymd),
        beijing: beijing,
        entry: entry,
        empty: !entry,
        empty_text: UI.no_copy
      };
    }
    if (CFG.kind === "outfit") {
      var date = fields.date || CFG.today;
      var color = normalizeColor(fields.color);
      var entry = catalogOutfit(date, color);
      return {
        kind: "outfit",
        date: date,
        color: color,
        color_label: colorLabel(color),
        display: formatYmd(date),
        beijing: beijing,
        entry: entry,
        history: catalogOutfitHistory(date, color),
        empty: !entry,
        empty_text: UI.no_copy
      };
    }
    if (CFG.kind === "placement") {
      return {
        kind: "placement",
        homeDeg: fields.homeDeg,
        placeDeg: fields.placeDeg,
        space: fields.space || ""
      };
    }
    return null;
  }

  function postUnlock(fields, onOk, onErr) {
    if (!CFG.ajax) {
      onErr("no-ajax");
      return;
    }
    var body = new URLSearchParams();
    body.set("action", "dtt_preview_unlock");
    body.set("nonce", CFG.nonce || "");
    body.set("lang", lang);
    Object.keys(fields).forEach(function (k) {
      if (fields[k] != null && fields[k] !== "") body.set(k, String(fields[k]));
    });
    var timer = setTimeout(function () {
      timer = null;
      onErr("timeout");
    }, 10000);
    fetch(CFG.ajax, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
      credentials: "same-origin",
      body: body.toString()
    }).then(function (res) {
      if (!res.ok) throw new Error("http");
      return res.json();
    }).then(function (json) {
      if (!timer) return;
      clearTimeout(timer);
      if (json && json.success) onOk(json.data || {});
      else onErr((json && json.data && json.data.message) || "error");
    }).catch(function () {
      if (!timer) return;
      clearTimeout(timer);
      onErr("error");
    });
  }

  function doUnlock(fields, onOk, onErr) {
    // Paid copy is fetched only after the demo payment, so it is not in view-source.
    postUnlock(fields, onOk, function () {
      onErr(UI.unlock_failed || (en ? "Please refresh and try again." : "請重新整理頁面後再試。"));
    });
  }

  function showError(msg) {
    var box = document.getElementById("dtt-unlock-error");
    if (!box) return;
    box.hidden = !msg;
    box.textContent = msg || "";
  }

  function renderTextBlocks(entry) {
    var html = "";
    if (entry && entry.sample) {
      html += '<p class="dtt-sample-flag">' + esc(UI.sample_flag) + "</p>";
    }
    var title = field(entry, "title");
    var lead = field(entry, "lead");
    var body = field(entry, "body");
    var why = field(entry, "why");
    var note = field(entry, "note");
    var menu = field(entry, "menu");
    if (title) html += "<h2>" + esc(title) + "</h2>";
    if (lead) html += '<p class="diet-lead">' + esc(lead) + "</p>";
    if (menu) {
      html += '<div class="diet-menu"><h3 class="diet-menu-title">' + esc(UI.menu) + "</h3>";
      String(menu).split(/\r\n|\n|\r/).forEach(function (line) {
        line = line.trim();
        if (line) html += '<p class="diet-menu-line">' + esc(line) + "</p>";
      });
      html += "</div>";
    }
    if (body) html += '<div class="diet-body"><h3>' + esc(UI.for_day) + "</h3><p>" + esc(body) + "</p></div>";
    if (why) html += '<div class="diet-why"><h3>' + esc(UI.why) + "</h3><p>" + esc(why) + "</p></div>";
    if (note) html += '<div class="diet-note"><h3>' + esc(UI.notes) + "</h3><p>" + esc(note) + "</p></div>";
    return html;
  }

  function entryToEmail(kind, data) {
    var lines = [];
    if (kind === "diet") {
      lines.push(en
        ? ("Subject: Di Tian Tai / Daily Fortune Meals / " + data.display)
        : ("主題：地天泰／Di Tian Tai　日常催財飲食　" + data.display));
      lines.push("");
      lines.push(en
        ? ("This is the diet guide you purchased for " + data.display + " (" + data.beijing + ").")
        : ("這是你購買的飲食指南（" + data.display + "，" + data.beijing + "）。"));
    } else if (kind === "outfit") {
      lines.push(en
        ? ("Subject: Di Tian Tai / Daily Outfit Recommendation / " + data.color_label + " / " + data.display)
        : ("主題：地天泰／Di Tian Tai　每日穿搭　" + data.color_label + "　" + data.display));
      lines.push("");
      lines.push(en
        ? ("This is the daily outfit note you purchased: " + data.color_label + " for " + data.display + " (" + data.beijing + ").")
        : ("這是你購買的當日穿搭文案（" + data.color_label + "，" + data.display + "，" + data.beijing + "）。"));
    } else if (kind === "placement") {
      lines.push(en
        ? "Subject: Di Tian Tai / Placement of water / your orientation"
        : "主題：地天泰／Di Tian Tai　擺水定位　所選方位");
      lines.push("");
      if (data.emailBody) lines.push(data.emailBody);
    }
    var entry = data.entry;
    if (entry) {
      if (entry.sample) lines.push(en ? "Sample copy — not a note written by the founder." : "示範文案，不是創始人當日撰寫的運勢。");
      var title = field(entry, "title");
      var body = field(entry, "body");
      var why = field(entry, "why");
      var note = field(entry, "note");
      var menu = field(entry, "menu");
      if (title) { lines.push(""); lines.push(title); }
      if (menu) { lines.push(""); lines.push((en ? "Menu: " : "菜單：") + menu.replace(/\n/g, " / ")); }
      if (body) { lines.push(""); lines.push(body); }
      if (why) { lines.push(""); lines.push((en ? "Why: " : "為什麼：") + why); }
      if (note) { lines.push(""); lines.push((en ? "Notes: " : "注意事項：") + note); }
    } else if (kind !== "placement") {
      lines.push("");
      lines.push(UI.no_copy);
    }
    lines.push("");
    lines.push(en
      ? "This is cultural reference, not a medical prescription, and not a guarantee of fortune. This preview will not send the email."
      : "此為文化參考，不是醫療建議，也不保證改運。本預覽不會真正寄出這封信。");
    return lines.join("\n");
  }

  function showEmail(kind, data) {
    var wrap = document.getElementById("dtt-email-draft");
    var pre = document.getElementById("dtt-email-body");
    if (!wrap || !pre) return;
    pre.textContent = entryToEmail(kind, data);
    wrap.hidden = false;
  }

  function unlockDiet() {
    var dateEl = document.getElementById("dtt-offer-date");
    var ymd = (dateEl && dateEl.getAttribute("data-date")) || CFG.tomorrow;
    doUnlock({ kind: "diet", date: ymd }, function (data) {
      var article = document.getElementById("dtt-paid-article");
      var result = document.getElementById("dtt-paid-result");
      if (!article || !result) return;
      result.hidden = false;
      result.classList.remove("is-locked");
      var html = "<p class=\"diet-kicker\">" + esc(UI.diet_offer) + " · " + esc(data.display) + " · " + esc(data.beijing) + "</p>";
      if (data.entry) html += renderTextBlocks(data.entry);
      else html += "<p class=\"dtt-empty\">" + esc(data.empty_text || UI.no_copy) + "</p>";
      article.innerHTML = html;
      showEmail("diet", data);
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }, showError);
  }

  var BRANCH_MID = {
    unknown: [12, 0], zi: [0, 0], chou: [2, 0], yin: [4, 0], mao: [6, 0],
    chen: [8, 0], si: [10, 0], wu: [12, 0], wei: [14, 0], shen: [16, 0],
    you: [18, 0], xu: [20, 0], hai: [22, 0]
  };

  function segValue(id, attr, fallback) {
    var on = document.querySelector("#" + id + " button.is-on");
    if (on && on.getAttribute(attr)) return on.getAttribute(attr);
    return fallback;
  }

  function needDateMessage() {
    return UI.need_date || (en
      ? "Please fill in your date first, so the day stem can be read, then start the demo payment."
      : "請先填寫日期，並確認可以推算出日干，再進入演示付款。");
  }

  function readInquiryYmd(cal) {
    if (cal !== "lunar") {
      var dateEl = document.getElementById("solar-date-input");
      if (!dateEl || !dateEl.value) return null;
      var parts = String(dateEl.value).split("-");
      if (parts.length < 3) return null;
      var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
      if (!y || !m || !d) return null;
      return { year: y, month: m, day: d };
    }
    var yearEl = document.getElementById("year-input");
    var monthEl = document.getElementById("month-select");
    var dayEl = document.getElementById("day-select");
    if (!yearEl || !monthEl || !dayEl) return null;
    var year = parseInt(yearEl.value, 10);
    var month = parseInt(monthEl.value, 10);
    var day = parseInt(dayEl.value, 10);
    if (!year || !month || !day) return null;
    return { year: year, month: month, day: day };
  }

  function inquiryResult() {
    var cal = segValue("calendar-seg", "data-cal", "solar");
    var ymd = readInquiryYmd(cal);
    if (!ymd) return { error: "need_date" };
    var year = ymd.year, month = ymd.month, day = ymd.day;
    if (typeof window.WuseCalc === "undefined" || typeof WuseCalc.compute !== "function") {
      return { error: "need_date" };
    }
    var leap = document.getElementById("leap-month");
    var branch = document.getElementById("branch-select");
    var eh = document.getElementById("exact-hour");
    var em = document.getElementById("exact-minute");
    var hour = 12, minute = 0;
    if (eh && em && eh.value !== "" && em.value !== "") {
      hour = parseInt(eh.value, 10);
      minute = parseInt(em.value, 10);
    } else if (eh && em && ((eh.value !== "") !== (em.value !== ""))) {
      return { error: "need_date" };
    } else {
      var key = (branch && branch.value) || "unknown";
      var mid = BRANCH_MID[key] || BRANCH_MID.unknown;
      hour = mid[0];
      minute = mid[1];
    }
    var input = {
      calendar: cal === "lunar" ? "lunar" : "solar",
      year: year,
      month: month,
      day: day,
      leap: !!(cal === "lunar" && leap && leap.checked),
      hour: hour,
      minute: minute,
      second: 0,
      fold: segValue("fold-seg", "data-fold", "0") === "1" ? 1 : 0,
      timeBasis: segValue("xj-seg", "data-basis", "beijing")
    };
    var cityInput = document.getElementById("city-input");
    var typed = cityInput ? cityInput.value.trim() : "";
    if (typed) {
      var city = WuseCalc.findCity(typed);
      if (!city) return { error: "need_date" };
      input.city = city;
    }
    try {
      var out = WuseCalc.compute(input);
      if (!out || !out.ok || !out.dayPillar) return { error: "need_date" };
      var color = normalizeColor(out.dayPillar.elEn || out.dayPillar.el || "");
      if (!color) return { error: "need_date" };
      return { color: color, result: out };
    } catch (e) {
      return { error: "need_date" };
    }
  }

  function selectedColor() {
    var inquiry = inquiryResult();
    if (inquiry && inquiry.color) return inquiry.color;
    return "";
  }

  function unlockOutfit() {
    var inquiry = inquiryResult();
    if (!inquiry.color) { showError(needDateMessage()); return; }
    var color = inquiry.color;
    var dateEl = document.getElementById("dtt-offer-date");
    var ymd = (dateEl && dateEl.getAttribute("data-date")) || CFG.today;
    doUnlock({ kind: "outfit", date: ymd, color: color }, function (data) {
      var article = document.getElementById("dtt-paid-article");
      var result = document.getElementById("dtt-paid-result");
      var hist = document.getElementById("dtt-paid-history");
      if (!article || !result) return;
      result.hidden = false;
      result.classList.remove("is-locked");
      var html = "<p class=\"diet-kicker\">" + esc(data.color_label) + " · " + esc(data.display) + " · " + esc(data.beijing) + "</p>";
      if (data.entry) html += renderTextBlocks(data.entry);
      else html += "<p class=\"dtt-empty\">" + esc(data.empty_text || UI.no_copy) + "</p>";
      article.innerHTML = html;
      if (hist) {
        var items = data.history || [];
        var h = "<h3>" + esc(UI.history) + "</h3>";
        if (!items.length) {
          h += "<p class=\"dtt-empty\">" + esc(UI.history_empty) + "</p>";
        } else {
          items.forEach(function (item) {
            h += '<article class="dtt-hist-item" data-date="' + esc(item.date || "") + '" data-color="' + esc(item.color || data.color || "") + '">';
            h += "<p class=\"diet-date\">" + esc(formatYmd(item.date || "") + " · " + (data.beijing || UI.beijing || "")) + "</p>";
            h += renderTextBlocks(item);
            h += "</article>";
          });
        }
        hist.innerHTML = h;
        hist.hidden = false;
      }
      showEmail("outfit", data);
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }, showError);
  }

  function placementSelection() {
    var home = document.getElementById("home-input");
    var place = document.getElementById("place-input");
    var space = document.getElementById("space-input");
    var homeVal = home ? String(home.value || "").trim() : "";
    var placeVal = place ? String(place.value || "").trim() : "";
    var spaceVal = "";
    if (space) {
      if (space.tagName === "SELECT") {
        var opt = space.options[space.selectedIndex];
        spaceVal = (opt && opt.value) ? (opt.textContent || "").trim() : "";
      } else spaceVal = (space.value || "").trim();
    }
    return { homeDeg: homeVal, placeDeg: placeVal, space: spaceVal };
  }

  function updatePlacementLabel() {
    var label = document.getElementById("dtt-selected-orient");
    if (!label) return;
    var sel = placementSelection();
    if (!sel.homeDeg) {
      label.textContent = UI.placement_locked;
      return;
    }
    label.textContent = UI.placement_selected + "：" + sel.homeDeg + (sel.homeDeg.indexOf("°") >= 0 ? "" : "°") + (sel.space ? (" · " + sel.space) : "");
  }

  function unlockPlacement() {
    var sel = placementSelection();
    if (!sel.homeDeg) { showError(UI.placement_need_orient); return; }
    doUnlock({ kind: "placement", homeDeg: sel.homeDeg, placeDeg: sel.placeDeg, space: sel.space }, function (data) {
      document.dispatchEvent(new CustomEvent("dtt-placement-unlocked", { detail: data }));
    }, showError);
  }

  function checkoutSummary() {
    var beijing = UI.beijing || (en ? "Beijing time" : "北京時間");
    if (CFG.kind === "diet") {
      var dateEl = document.getElementById("dtt-offer-date");
      var ymd = (dateEl && dateEl.getAttribute("data-date")) || CFG.tomorrow;
      return (en ? "Daily Fortune Meals · " : "日常催財飲食 · ") + formatYmd(ymd) + " · " + beijing;
    }
    if (CFG.kind === "outfit") {
      var inquiry = inquiryResult();
      var color = inquiry.color || "";
      var dateEl2 = document.getElementById("dtt-offer-date");
      var ymd2 = (dateEl2 && dateEl2.getAttribute("data-date")) || CFG.today;
      return (en ? "Daily Outfit Recommendation · " : "每日穿搭旺財推薦 · ") + colorLabel(normalizeColor(color)) + " · " + formatYmd(ymd2) + " · " + beijing;
    }
    if (CFG.kind === "placement") {
      var sel = placementSelection();
      var deg = sel.homeDeg + (sel.homeDeg && String(sel.homeDeg).indexOf("°") >= 0 ? "" : "°");
      return (en ? "Placement of water · " : "擺水定位 · ") + deg + (sel.space ? (" · " + sel.space) : "");
    }
    return "";
  }

  function canOpenCheckout() {
    if (CFG.kind === "outfit") {
      var inquiry = inquiryResult();
      if (!inquiry.color) {
        showError(needDateMessage());
        return false;
      }
    }
    if (CFG.kind === "placement" && !placementSelection().homeDeg) {
      showError(UI.placement_need_orient);
      return false;
    }
    return true;
  }

  function openCheckout() {
    if (!canOpenCheckout()) return;
    showError("");
    var item = document.getElementById("dtt-checkout-item");
    if (item) item.textContent = checkoutSummary();
    var box = document.getElementById("dtt-checkout");
    if (!box) return;
    box.hidden = false;
    box.classList.add("is-open");
    document.body.classList.add("dtt-checkout-open");
    var confirm = document.getElementById("dtt-confirm-pay");
    if (confirm) confirm.focus();
  }

  function closeCheckout() {
    var box = document.getElementById("dtt-checkout");
    if (!box) return;
    box.hidden = true;
    box.classList.remove("is-open");
    document.body.classList.remove("dtt-checkout-open");
  }

  function confirmCheckout() {
    closeCheckout();
    showError("");
    if (CFG.kind === "diet") unlockDiet();
    else if (CFG.kind === "outfit") unlockOutfit();
    else if (CFG.kind === "placement") unlockPlacement();
  }

  function wireColorCards() {
    // The five public cards are introductions only; they are not the purchase selector.
    if (CFG.kind === "outfit") return;
    var cards = document.querySelectorAll(".type-card[data-phase], .dtt-color-pick[data-color]");
    cards.forEach(function (card) {
      if (!card.hasAttribute("role")) card.setAttribute("role", "button");
      if (!card.hasAttribute("aria-pressed")) card.setAttribute("aria-pressed", "false");
      function choose() {
        cards.forEach(function (c) {
          c.classList.remove("is-chosen");
          c.setAttribute("aria-pressed", "false");
        });
        card.classList.add("is-chosen");
        card.setAttribute("aria-pressed", "true");
        showError("");
      }
      card.addEventListener("click", choose);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          choose();
        }
      });
    });
  }

  function wire() {
    wireColorCards();
    var btn = document.getElementById("dtt-unlock-btn");
    if (btn) btn.addEventListener("click", openCheckout);
    var confirm = document.getElementById("dtt-confirm-pay");
    if (confirm) confirm.addEventListener("click", confirmCheckout);
    var cancel = document.getElementById("dtt-cancel-pay");
    if (cancel) cancel.addEventListener("click", closeCheckout);
    var checkout = document.getElementById("dtt-checkout");
    if (checkout) {
      checkout.addEventListener("click", function (e) {
        if (e.target === checkout) closeCheckout();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeCheckout();
    });
    var copy = document.getElementById("dtt-copy-email");
    if (copy) {
      copy.addEventListener("click", function () {
        var pre = document.getElementById("dtt-email-body");
        if (!pre) return;
        var text = pre.textContent || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            var st = document.getElementById("dtt-copy-status");
            if (st) { st.hidden = false; }
          }).catch(function () {});
        }
      });
    }
    ["home-input", "place-input", "space-input"].forEach(function (id) {
      var node = document.getElementById(id);
      if (node) {
        node.addEventListener("input", updatePlacementLabel);
        node.addEventListener("change", updatePlacementLabel);
      }
    });
    document.addEventListener("dtt-orientation-changed", updatePlacementLabel);
    updatePlacementLabel();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire);
  else wire();

  window.dttPaidPreview = {
    config: CFG,
    placementSelection: placementSelection,
    updatePlacementLabel: updatePlacementLabel,
    openCheckout: openCheckout,
    closeCheckout: closeCheckout,
    confirmCheckout: confirmCheckout,
    inquiryResult: inquiryResult
  };
})();
