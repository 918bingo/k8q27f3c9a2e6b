(function (global) {
  "use strict";

  var TZ = "Asia/Shanghai";
  var YEAR_MIN = 1900;
  var YEAR_MAX = 2099;

  var SOLAR_MONTHS_ZH = ["一月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];
  var LUNAR_MONTHS_ZH = ["正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","十一月","十二月"];
  var SOLAR_DAYS_ZH = ["一日","二日","三日","四日","五日","六日","七日","八日","九日","十日","十一日","十二日","十三日","十四日","十五日","十六日","十七日","十八日","十九日","二十日","二十一日","二十二日","二十三日","二十四日","二十五日","二十六日","二十七日","二十八日","二十九日","三十日","三十一日"];
  var LUNAR_DAYS_ZH = ["初一","初二","初三","初四","初五","初六","初七","初八","初九","初十","十一","十二","十三","十四","十五","十六","十七","十八","十九","二十","廿一","廿二","廿三","廿四","廿五","廿六","廿七","廿八","廿九","三十"];
  var SOLAR_MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  function ordinalEn(n) {
    var v = n % 100, s = ["th","st","nd","rd"], v1 = v % 10;
    return n + (s[(v - v1) === 10 ? 0 : (v1 < 4 ? v1 : 0)] || "th");
  }

  function pad2(n) {
    n = Math.floor(Number(n));
    return (n < 10 ? "0" : "") + n;
  }

  function beijingToday() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    var y = 0, m = 0, d = 0;
    parts.forEach(function (p) {
      if (p.type === "year") y = parseInt(p.value, 10);
      if (p.type === "month") m = parseInt(p.value, 10);
      if (p.type === "day") d = parseInt(p.value, 10);
    });
    if (!y || !m || !d) {
      var now = new Date();
      var utc = now.getTime() + now.getTimezoneOffset() * 60000;
      var bj = new Date(utc + 8 * 3600000);
      y = bj.getFullYear();
      m = bj.getMonth() + 1;
      d = bj.getDate();
    }
    if (y < YEAR_MIN) { y = YEAR_MIN; m = 1; d = 1; }
    if (y > YEAR_MAX) { y = YEAR_MAX; m = 12; d = 31; }
    return { y: y, m: m, d: d };
  }

  function solarDayCount(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function lunarDayCount(y, m, leap) {
    if (typeof WuseCalc === "undefined" || !WuseCalc.lunarToSolar) return 30;
    try {
      WuseCalc.lunarToSolar(y, m, 30, !!leap);
      return 30;
    } catch (err) {
      if (err && err.code === "SHORT_MONTH" && err.dayCount) return err.dayCount;
      if (err && (err.code === "NO_LEAP" || err.code === "NO_MONTH")) return 0;
      try {
        WuseCalc.lunarToSolar(y, m, 29, !!leap);
        return 29;
      } catch (err2) {
        if (err2 && err2.dayCount) return err2.dayCount;
        return 0;
      }
    }
  }

  function leapMonthOf(y) {
    if (typeof WuseCalc === "undefined" || !WuseCalc.lunarToSolar) return 0;
    try {
      WuseCalc.lunarToSolar(y, 1, 1, true);
      return 1;
    } catch (err) {
      if (err && err.code === "NO_LEAP") return err.leapMonth || 0;
      if (err && err.code === "SHORT_MONTH") return 1;
    }
    return 0;
  }

  function yearLabel(y, lang) {
    return lang === "en" ? String(y) : (y + "年");
  }

  function monthLabel(n, mode, lang) {
    if (lang === "en") {
      return mode === "lunar" ? (ordinalEn(n) + " month") : SOLAR_MONTHS_EN[n - 1];
    }
    return mode === "lunar" ? LUNAR_MONTHS_ZH[n - 1] : SOLAR_MONTHS_ZH[n - 1];
  }

  function dayLabel(n, mode, lang) {
    if (lang === "en") {
      return mode === "lunar" ? (ordinalEn(n) + " day") : String(n);
    }
    return mode === "lunar" ? LUNAR_DAYS_ZH[n - 1] : SOLAR_DAYS_ZH[n - 1];
  }

  function fieldLabels(lang) {
    if (lang === "en") return { year: "Year", month: "Month", day: "Day" };
    return { year: "年", month: "月", day: "日" };
  }

  var openPanel = null;

  function closeAll() {
    if (!openPanel) return;
    openPanel.classList.remove("is-open");
    var btn = openPanel.querySelector(".dtt-select-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
    openPanel = null;
  }

  function openSelect(wrap) {
    if (openPanel === wrap) { closeAll(); return; }
    closeAll();
    wrap.classList.add("is-open");
    var btn = wrap.querySelector(".dtt-select-btn");
    if (btn) btn.setAttribute("aria-expanded", "true");
    openPanel = wrap;
    var selected = wrap.querySelector(".dtt-option.is-selected");
    var list = wrap.querySelector(".dtt-select-list");
    if (selected && list) {
      var top = selected.offsetTop - (list.clientHeight / 2) + (selected.offsetHeight / 2);
      list.scrollTop = Math.max(0, top);
    }
  }

  if (!document._dttBirthDateDocBound) {
    document._dttBirthDateDocBound = true;
    document.addEventListener("click", function (e) {
      if (openPanel && !openPanel.contains(e.target)) closeAll();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
    });
  }

  function buildSelect(field, labelText, labelledBy) {
    var wrap = document.createElement("div");
    wrap.className = "dtt-select";
    wrap.setAttribute("data-field", field);

    var lab = document.createElement("span");
    lab.className = "dtt-select-kicker";
    lab.id = labelledBy;
    lab.textContent = labelText;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dtt-select-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-labelledby", labelledBy);

    var panel = document.createElement("div");
    panel.className = "dtt-select-panel";
    panel.setAttribute("role", "listbox");
    panel.setAttribute("aria-labelledby", labelledBy);

    var list = document.createElement("div");
    list.className = "dtt-select-list";
    panel.appendChild(list);

    wrap.appendChild(lab);
    wrap.appendChild(btn);
    wrap.appendChild(panel);

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      openSelect(wrap);
    });

    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!wrap.classList.contains("is-open")) openSelect(wrap);
        var cur = list.querySelector(".dtt-option.is-selected") || list.querySelector(".dtt-option");
        if (cur && e.key === "ArrowDown" && cur.nextElementSibling) cur.nextElementSibling.focus();
        else if (cur && e.key === "ArrowUp" && cur.previousElementSibling) cur.previousElementSibling.focus();
        else if (cur) cur.focus();
      }
    });

    return { wrap: wrap, btn: btn, list: list, panel: panel };
  }

  function fillOptions(sel, items, current, onChoose) {
    sel.list.innerHTML = "";
    items.forEach(function (item) {
      var opt = document.createElement("button");
      opt.type = "button";
      opt.className = "dtt-option" + (item.value === current ? " is-selected" : "");
      opt.setAttribute("role", "option");
      opt.setAttribute("data-value", String(item.value));
      opt.setAttribute("aria-selected", item.value === current ? "true" : "false");
      opt.textContent = item.label;
      opt.tabIndex = -1;
      opt.addEventListener("click", function (e) {
        e.stopPropagation();
        onChoose(item.value);
        closeAll();
      });
      opt.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" && opt.nextElementSibling) {
          e.preventDefault();
          opt.nextElementSibling.focus();
        } else if (e.key === "ArrowUp" && opt.previousElementSibling) {
          e.preventDefault();
          opt.previousElementSibling.focus();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onChoose(item.value);
          closeAll();
        } else if (e.key === "Home") {
          e.preventDefault();
          if (sel.list.firstChild) sel.list.firstChild.focus();
        } else if (e.key === "End") {
          e.preventDefault();
          if (sel.list.lastChild) sel.list.lastChild.focus();
        }
      });
      sel.list.appendChild(opt);
    });
  }

  function setHint(root, mode, lang) {
    var hint = root.querySelector("#date-hint-lunar") || root.querySelector(".dtt-birth-hint");
    if (!hint) return;
    if (mode === "lunar") {
      hint.classList.remove("is-hidden");
      hint.textContent = lang === "en"
        ? "Choose the year, month, and day from the lists. Tick the box if it is a leap month. Times are read as Beijing time."
        : "請從清單中選取年、月、日。若為閏月，請勾選閏月。時刻以北京時間為準。";
    } else {
      hint.classList.remove("is-hidden");
      hint.textContent = lang === "en"
        ? "Choose the year, month, and day from the lists. The lists open on today’s date in Beijing time."
        : "請從清單中選取年、月、日。打開頁面時，預設為北京時間的當天。";
    }
  }

  function initOne(root, opts) {
    if (!root) return null;
    if (root._dttBirth) return root._dttBirth;
    opts = opts || {};
    var lang = opts.lang || root.getAttribute("data-lang") || "zh";
    if (lang !== "en") lang = "zh";
    var state = {
      calendar: "solar",
      year: 0,
      month: 0,
      day: 0,
      leap: false
    };

    var labels = fieldLabels(lang);
    var ymdHost = root.querySelector(".dtt-ymd") || root;
    ymdHost.innerHTML = "";
    ymdHost.classList.add("dtt-ymd");

    var prefix = root.id || "dtt-birth";
    var selYear = buildSelect("year", labels.year, prefix + "-lbl-year");
    var selMonth = buildSelect("month", labels.month, prefix + "-lbl-month");
    var selDay = buildSelect("day", labels.day, prefix + "-lbl-day");
    ymdHost.appendChild(selYear.wrap);
    ymdHost.appendChild(selMonth.wrap);
    ymdHost.appendChild(selDay.wrap);

    var leapWrap = root.querySelector("#leap-wrap") || document.getElementById("leap-wrap");
    var leapBox = root.querySelector("#leap-month") || document.getElementById("leap-month");
    var seg = document.getElementById("calendar-seg");

    function dayCount() {
      if (state.calendar === "solar") return solarDayCount(state.year, state.month);
      return lunarDayCount(state.year, state.month, state.leap) || 29;
    }

    function clampDay() {
      var max = dayCount();
      if (state.day > max) state.day = max;
      if (state.day < 1) state.day = 1;
    }

    function syncLeapUi() {
      if (!leapWrap || !leapBox) return;
      var isLunar = state.calendar === "lunar";
      leapWrap.classList.toggle("is-hidden", !isLunar);
      if (!isLunar) {
        state.leap = false;
        leapBox.checked = false;
        leapBox.disabled = true;
        return;
      }
      var lm = leapMonthOf(state.year);
      var canLeap = lm === state.month;
      leapBox.disabled = !canLeap;
      if (!canLeap) {
        state.leap = false;
        leapBox.checked = false;
      } else {
        leapBox.checked = !!state.leap;
      }
    }

    function renderSelects() {
      var years = [];
      var i;
      for (i = YEAR_MIN; i <= YEAR_MAX; i++) years.push({ value: i, label: yearLabel(i, lang) });
      fillOptions(selYear, years, state.year, function (v) {
        state.year = v;
        if (state.calendar === "lunar") {
          var lm = leapMonthOf(state.year);
          if (state.leap && lm !== state.month) state.leap = false;
        }
        clampDay();
        renderSelects();
        emit();
      });
      selYear.btn.textContent = yearLabel(state.year, lang);

      var months = [];
      for (i = 1; i <= 12; i++) months.push({ value: i, label: monthLabel(i, state.calendar, lang) });
      fillOptions(selMonth, months, state.month, function (v) {
        state.month = v;
        if (state.calendar === "lunar") {
          var lm = leapMonthOf(state.year);
          if (state.leap && lm !== state.month) state.leap = false;
        }
        clampDay();
        renderSelects();
        emit();
      });
      selMonth.btn.textContent = monthLabel(state.month, state.calendar, lang);

      var days = [];
      var max = dayCount();
      for (i = 1; i <= max; i++) days.push({ value: i, label: dayLabel(i, state.calendar, lang) });
      if (state.day > max) state.day = max;
      fillOptions(selDay, days, state.day, function (v) {
        state.day = v;
        renderSelects();
        emit();
      });
      selDay.btn.textContent = dayLabel(state.day, state.calendar, lang);

      syncLeapUi();
      setHint(root, state.calendar, lang);
      if (seg) {
        var buttons = seg.querySelectorAll("button[data-cal]");
        Array.prototype.forEach.call(buttons, function (b) {
          b.classList.toggle("is-on", b.getAttribute("data-cal") === state.calendar);
        });
      }
    }

    function emit() {
      try {
        root.dispatchEvent(new CustomEvent("dtt-birthdate-change", { bubbles: true, detail: api.get() }));
      } catch (e) { /* ignore */ }
    }

    function applyCalUi() {
      renderSelects();
    }

    function setCal(mode) {
      if (mode !== "solar" && mode !== "lunar") return;
      if (mode === state.calendar) { applyCalUi(); return; }
      if (typeof WuseCalc === "undefined") {
        state.calendar = mode;
        state.leap = false;
        applyCalUi();
        return;
      }
      try {
        if (state.calendar === "solar" && mode === "lunar") {
          var L = WuseCalc.solarToLunar(state.year, state.month, state.day);
          state.calendar = "lunar";
          state.year = L.y;
          state.month = L.m;
          state.day = L.d;
          state.leap = !!L.leap;
          if (state.year < YEAR_MIN) state.year = YEAR_MIN;
          if (state.year > YEAR_MAX) state.year = YEAR_MAX;
          applyCalUi();
          emit();
          return;
        }
        if (state.calendar === "lunar" && mode === "solar") {
          var S = WuseCalc.lunarToSolar(state.year, state.month, state.day, !!state.leap);
          state.calendar = "solar";
          state.year = S.y;
          state.month = S.m;
          state.day = S.d;
          state.leap = false;
          if (state.year < YEAR_MIN) state.year = YEAR_MIN;
          if (state.year > YEAR_MAX) state.year = YEAR_MAX;
          applyCalUi();
          emit();
          return;
        }
      } catch (err) {
        try {
          root.dispatchEvent(new CustomEvent("dtt-birthdate-switch-fail", { bubbles: true, detail: err }));
        } catch (e2) { /* ignore */ }
        if (typeof opts.onSwitchFail === "function") opts.onSwitchFail(err);
        applyCalUi();
        return;
      }
      state.calendar = mode;
      applyCalUi();
      emit();
    }

    if (seg && !seg._dttBirthBound) {
      seg._dttBirthBound = true;
      seg.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-cal]");
        if (!btn) return;
        var api = root._dttBirth;
        if (api) api.setCalendar(btn.getAttribute("data-cal"));
      });
    }

    if (leapBox && !leapBox._dttBirthBound) {
      leapBox._dttBirthBound = true;
      leapBox.addEventListener("change", function () {
        var api = root._dttBirth;
        if (!api) return;
        var s = api.get();
        if (s.calendar !== "lunar") return;
        var lm = leapMonthOf(s.year);
        if (leapBox.checked && lm !== s.month) {
          leapBox.checked = false;
          return;
        }
        api.setLunar(s.year, s.month, s.day, leapBox.checked);
      });
    }

    var today = beijingToday();
    state.calendar = "solar";
    state.year = today.y;
    state.month = today.m;
    state.day = today.d;
    state.leap = false;
    renderSelects();

    var api = {
      get: function () {
        return {
          calendar: state.calendar,
          year: state.year,
          month: state.month,
          day: state.day,
          leap: !!(state.calendar === "lunar" && state.leap)
        };
      },
      setCalendar: setCal,
      setSolar: function (y, m, d) {
        state.calendar = "solar";
        state.year = y;
        state.month = m;
        state.day = d;
        state.leap = false;
        clampDay();
        applyCalUi();
        emit();
      },
      setLunar: function (y, m, d, leap) {
        state.calendar = "lunar";
        state.year = y;
        state.month = m;
        state.day = d;
        state.leap = !!leap;
        clampDay();
        applyCalUi();
        emit();
      },
      lang: lang
    };
    root._dttBirth = api;
    return api;
  }

  function boot() {
    var nodes = document.querySelectorAll(".dtt-birthdate");
    Array.prototype.forEach.call(nodes, function (root) {
      initOne(root);
    });
  }

  function get(root) {
    if (!root) root = document.querySelector(".dtt-birthdate");
    if (!root) return null;
    if (!root._dttBirth) initOne(root);
    return root._dttBirth ? root._dttBirth.get() : null;
  }

  global.DttBirthDate = {
    init: initOne,
    get: get,
    beijingToday: beijingToday
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);

/* 2026-12-15 outfit form: 時辰 / 時 / 分 use the same custom list as 年 / 月 / 日.
   The native <select> stays in the DOM (hidden) so the page logic keeps reading its value. */
(function () {
  "use strict";
  var IDS = ["branch-select", "exact-hour", "exact-minute"];
  var proxies = [];

  function closeProxy(p) {
    p.wrap.classList.remove("is-open");
    p.btn.setAttribute("aria-expanded", "false");
  }
  function closeAllProxies(except) {
    proxies.forEach(function (p) { if (p !== except) closeProxy(p); });
  }

  function sync(p) {
    var sel = p.sel;
    var opts = Array.prototype.slice.call(sel.options);
    var sig = opts.map(function (o) { return o.value + "\u0001" + o.textContent; }).join("\u0002") + "\u0003" + sel.selectedIndex;
    if (sig === p.sig) return;
    p.sig = sig;
    var cur = sel.options[sel.selectedIndex];
    p.btn.textContent = cur ? cur.textContent : "";
    p.list.innerHTML = "";
    opts.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button";
      var on = i === sel.selectedIndex;
      b.className = "dtt-option" + (on ? " is-selected" : "");
      b.setAttribute("role", "option");
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.setAttribute("data-value", o.value);
      b.tabIndex = -1;
      b.textContent = o.textContent;
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        choose(p, i);
      });
      b.addEventListener("keydown", function (e) { keyOnOption(p, b, e); });
      p.list.appendChild(b);
    });
  }

  function choose(p, i) {
    if (p.sel.selectedIndex !== i) {
      p.sel.selectedIndex = i;
      p.sel.dispatchEvent(new Event("input", { bubbles: true }));
      p.sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    p.sig = null;
    sync(p);
    closeProxy(p);
    p.btn.focus();
  }

  function focusOption(p, idx) {
    var items = p.list.querySelectorAll(".dtt-option");
    if (!items.length) return;
    idx = Math.max(0, Math.min(items.length - 1, idx));
    items[idx].focus();
  }

  function openProxy(p) {
    closeAllProxies(p);
    document.querySelectorAll('.dtt-select.is-open').forEach(function (w) {
      if (w !== p.wrap && !w.classList.contains('dtt-native-proxy')) {
        w.classList.remove('is-open');
        var b = w.querySelector('.dtt-select-btn');
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
    sync(p);
    p.wrap.classList.add("is-open");
    p.btn.setAttribute("aria-expanded", "true");
    var s = p.list.querySelector(".dtt-option.is-selected");
    if (s) {
      var top = s.offsetTop - (p.list.clientHeight / 2) + (s.offsetHeight / 2);
      p.list.scrollTop = Math.max(0, top);
    }
  }

  function keyOnOption(p, b, e) {
    var items = Array.prototype.slice.call(p.list.querySelectorAll(".dtt-option"));
    var i = items.indexOf(b);
    if (e.key === "ArrowDown") { e.preventDefault(); focusOption(p, i + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusOption(p, i - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusOption(p, 0); }
    else if (e.key === "End") { e.preventDefault(); focusOption(p, items.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(p, i); }
    else if (e.key === "Escape") { e.preventDefault(); closeProxy(p); p.btn.focus(); }
    else if (e.key === "Tab") { closeProxy(p); }
  }

  function build(sel) {
    if (sel._dttProxy) return;
    sel._dttProxy = true;
    var wrap = document.createElement("div");
    wrap.className = "dtt-select dtt-native-proxy";
    wrap.setAttribute("data-for", sel.id);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dtt-select-btn dtt-native-proxy-btn";
    btn.id = sel.id + "-proxy";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    if (sel.getAttribute("aria-label")) btn.setAttribute("aria-label", sel.getAttribute("aria-label"));

    var panel = document.createElement("div");
    panel.className = "dtt-select-panel";
    panel.setAttribute("role", "listbox");
    if (sel.getAttribute("aria-label")) panel.setAttribute("aria-label", sel.getAttribute("aria-label"));
    var list = document.createElement("div");
    list.className = "dtt-select-list";
    panel.appendChild(list);

    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn);
    wrap.appendChild(panel);
    wrap.appendChild(sel);
    sel.classList.add("dtt-native-hidden");
    sel.setAttribute("tabindex", "-1");
    sel.setAttribute("aria-hidden", "true");

    var p = { sel: sel, wrap: wrap, btn: btn, list: list, sig: null };
    proxies.push(p);

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (wrap.classList.contains("is-open")) closeProxy(p); else openProxy(p);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!wrap.classList.contains("is-open")) openProxy(p);
        var items = p.list.querySelectorAll(".dtt-option");
        var idx = sel.selectedIndex >= 0 ? sel.selectedIndex : 0;
        if (wrap.classList.contains("is-open") && e.key === "ArrowDown" && document.activeElement !== btn) idx += 1;
        focusOption(p, idx);
      } else if (e.key === "Escape") {
        closeProxy(p);
      }
    });
    sel.addEventListener("change", function () { sync(p); });
    new MutationObserver(function () { sync(p); }).observe(sel, { childList: true, subtree: true, characterData: true });
    sync(p);
  }

  function bootProxies() {
    if (!document.body || !document.body.classList.contains("elements-template")) return;
    IDS.forEach(function (id) {
      var sel = document.getElementById(id);
      if (sel && sel.tagName === "SELECT") build(sel);
    });
    if (!document._dttProxyDocBound) {
      document._dttProxyDocBound = true;
      document.addEventListener("click", function (e) {
        proxies.forEach(function (p) { if (!p.wrap.contains(e.target)) closeProxy(p); });
      }, true);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeAllProxies(null);
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootProxies);
  else bootProxies();
})();
