(function () {
  if (typeof WuseCalc === "undefined") return;

  var bootEl = document.getElementById("dtt-shengxiao-boot");
  var BOOT = {};
  try {
    BOOT = bootEl ? JSON.parse(bootEl.textContent || "{}") : {};
  } catch (e) {
    BOOT = {};
  }
  var LANG = BOOT.lang === "en" ? "en" : "zh";
  var I18N = BOOT.i18n || {};
  var ANIMALS = BOOT.animals || {};

  var BRANCH_MID = {
    unknown: [12, 0],
    zi: [0, 0],
    chou: [2, 0],
    yin: [4, 0],
    mao: [6, 0],
    chen: [8, 0],
    si: [10, 0],
    wu: [12, 0],
    wei: [14, 0],
    shen: [16, 0],
    you: [18, 0],
    xu: [20, 0],
    hai: [22, 0]
  };

  var DIGITS = "〇一二三四五六七八九";

  function cnDigitStr(n) {
    n = Math.floor(n);
    if (n < 0) return "";
    if (n <= 10) return ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][n];
    if (n < 20) return "十" + (n === 10 ? "" : DIGITS[n - 10]);
    if (n < 100) {
      var tens = Math.floor(n / 10);
      var ones = n % 10;
      var tensWord = tens === 2 ? "二十" : tens === 3 ? "三十" : tens === 4 ? "四十" : tens === 5 ? "五十" : cnDigitStr(tens) + "十";
      return tensWord + (ones ? DIGITS[ones] : "");
    }
    return String(n).split("").map(function (ch) { return DIGITS[ch] || ch; }).join("");
  }

  function cnYear(y) {
    return String(Math.abs(y)).split("").map(function (ch) {
      return ch === "0" ? "〇" : (DIGITS[ch] || ch);
    }).join("");
  }

  function parseYear(raw) {
    if (!raw) return null;
    var s = String(raw).trim();
    var map = { "〇": "0", "零": "0", "○": "0", "一": "1", "二": "2", "三": "3", "四": "4", "五": "5", "六": "6", "七": "7", "八": "8", "九": "9" };
    var t = "";
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch >= "0" && ch <= "9") t += ch;
      else if (map[ch] != null) t += map[ch];
      else if (ch === "年" || ch === " ") continue;
      else return null;
    }
    if (!t) return null;
    var n = parseInt(t, 10);
    return isFinite(n) ? n : null;
  }

  var branchSelect = document.getElementById("branch-select");
  var exactHour = document.getElementById("exact-hour");
  var exactMinute = document.getElementById("exact-minute");
  var formError = document.getElementById("form-error");
  var submitBtn = document.getElementById("submit-btn");

  function pad2(n) {
    n = Math.floor(Number(n));
    return (n < 10 ? "0" : "") + n;
  }

  function birthApi() {
    var root = document.getElementById("dtt-birthdate");
    if (root && root._dttBirth) return root._dttBirth;
    if (window.DttBirthDate && root) return DttBirthDate.init(root, { lang: LANG });
    return null;
  }

  function birthState() {
    var api = birthApi();
    return api ? api.get() : { calendar: "solar", year: null, month: null, day: null, leap: false };
  }

  function readYmd() {
    var s = birthState();
    return { year: s.year, month: s.month, day: s.day };
  }

  function fillTimeSelects() {
    var h, m, opt;
    for (h = 0; h <= 23; h++) {
      opt = document.createElement("option");
      opt.value = String(h);
      opt.textContent = LANG === "en" ? pad2(h) : cnDigitStr(h) + "時";
      exactHour.appendChild(opt);
    }
    for (m = 0; m <= 59; m++) {
      opt = document.createElement("option");
      opt.value = String(m);
      opt.textContent = LANG === "en" ? pad2(m) : cnDigitStr(m) + "分";
      exactMinute.appendChild(opt);
    }
  }
  if (exactHour && exactMinute) fillTimeSelects();

  function showError(msg) {
    if (!formError) return;
    if (msg) {
      formError.hidden = false;
      formError.classList.add("is-on");
      formError.textContent = msg;
    } else {
      formError.hidden = true;
      formError.classList.remove("is-on");
      formError.textContent = "";
    }
  }


  document.addEventListener("dtt-birthdate-switch-fail", function () {
    showError(I18N.calSwitchFail || "");
  });

  function readClock() {
    var eh = exactHour && exactHour.value;
    var em = exactMinute && exactMinute.value;
    if (eh !== "" && em !== "" && eh != null && em != null) {
      return { hour: parseInt(eh, 10), minute: parseInt(em, 10), unknownHour: false, exact: true };
    }
    var branch = (branchSelect && branchSelect.value) || "unknown";
    var mid = BRANCH_MID[branch] || BRANCH_MID.unknown;
    return { hour: mid[0], minute: mid[1], unknownHour: branch === "unknown", exact: false };
  }

  function liChunOf(year) {
    if (typeof Solar === "undefined") return null;
    try {
      var solar = Solar.fromYmd(year, 2, 4);
      var lunar = solar.getLunar();
      var table = lunar.getJieQiTable();
      return table["立春"] || table["LI_CHUN"] || null;
    } catch (e) {
      return null;
    }
  }

  function formatLiChun(solar) {
    if (!solar) return "";
    var y = solar.getYear(), m = solar.getMonth(), d = solar.getDay();
    var h = solar.getHour(), min = solar.getMinute(), sec = solar.getSecond();
    if (LANG === "en") {
      return y + "-" + pad2(m) + "-" + pad2(d) + " " + pad2(h) + ":" + pad2(min) + (sec ? ":" + pad2(sec) : "");
    }
    var t = cnYear(y) + "年" + cnDigitStr(m) + "月" + cnDigitStr(d) + "日" + cnDigitStr(h) + "時";
    t += (min < 10 ? "〇" : "") + cnDigitStr(min) + "分";
    if (sec) t += (sec < 10 ? "〇" : "") + cnDigitStr(sec) + "秒";
    return t;
  }

  function formatStamp(p) {
    if (!p) return "";
    if (LANG === "en") {
      return p.y + "-" + pad2(p.m) + "-" + pad2(p.d) + " " + pad2(p.h) + ":" + pad2(p.min);
    }
    var t = cnYear(p.y) + "年" + cnDigitStr(p.m) + "月" + cnDigitStr(p.d) + "日" + cnDigitStr(p.h) + "時";
    t += (p.min < 10 ? "〇" : "") + cnDigitStr(p.min) + "分";
    return t;
  }

  function fillLiChunNote() {
    var el = document.getElementById("sx-lichun-note");
    if (!el) return;
    var lc = liChunOf(BOOT.year || 2027);
    if (!lc) return;
    var tpl = I18N.lichunInstant || "";
    el.textContent = tpl.replace("{year}", LANG === "en" ? String(BOOT.year || 2027) : cnYear(BOOT.year || 2027)).replace("{time}", formatLiChun(lc));
  }
  fillLiChunNote();

  function zhiAt(y, m, d, h, min) {
    var out = WuseCalc.compute({
      calendar: "solar",
      year: y,
      month: m,
      day: d,
      hour: h,
      minute: min,
      second: 0,
      useTrueSolarTime: false
    });
    return out.yearPillar && out.yearPillar.zhi;
  }

  function isBoundaryDay(y, m, d) {
    try {
      var a = zhiAt(y, m, d, 0, 0);
      var b = zhiAt(y, m, d, 23, 59);
      return !!(a && b && a !== b);
    } catch (e) {
      return false;
    }
  }

  /* 6 Mar inclusive to 7 Aug inclusive: springSummer; 8 Aug to 5 Mar: autumnWinter.
     Horse summer: 6 May to 8 Aug inclusive. */
  function seasonOf(m, d) {
    var md = m * 100 + d;
    if (md >= 306 && md <= 807) return "springSummer";
    return "autumnWinter";
  }

  function isHorseSummer(m, d) {
    var md = m * 100 + d;
    return md >= 506 && md <= 808;
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text == null ? "" : text;
  }

  function fillTpl(tpl, map) {
    var s = tpl || "";
    Object.keys(map).forEach(function (k) {
      s = s.split("{" + k + "}").join(map[k] == null ? "" : String(map[k]));
    });
    return s;
  }

  function renderRanks(animal) {
    var bits = [];
    if (animal.luckKind && animal.luckRank != null) {
      bits.push(fillTpl(I18N.ranksLine, { kind: animal.luckKind, rank: animal.luckRank }));
    }
    if (animal.peachKind && animal.peachRank != null) {
      bits.push(fillTpl(I18N.ranksLine, { kind: animal.peachKind, rank: animal.peachRank }));
    }
    return bits.join(I18N.ranksJoin || (LANG === "en" ? "; " : "，"));
  }

  function renderStars(el, animal) {
    el.innerHTML = "";
    function block(title, rows, none) {
      if ((!rows || !rows.length) && !none) return;
      var col = document.createElement("div");
      var h = document.createElement("h3");
      h.textContent = title;
      col.appendChild(h);
      if (rows && rows.length) {
        var ul = document.createElement("ul");
        rows.forEach(function (row) {
          var li = document.createElement("li");
          var n = document.createElement("span");
          n.className = "sx-star-name";
          n.textContent = row.name || "";
          li.appendChild(n);
          if (row.note) {
            li.appendChild(document.createTextNode(" · "));
            var note = document.createElement("span");
            note.className = "sx-star-note";
            note.textContent = row.note;
            li.appendChild(note);
          }
          ul.appendChild(li);
        });
        col.appendChild(ul);
      } else if (none) {
        var p = document.createElement("p");
        p.className = "sx-star-note";
        p.textContent = none;
        col.appendChild(p);
      }
      el.appendChild(col);
    }
    block(I18N.luckyTitle, animal.lucky, animal.luckyNone);
    block(I18N.unluckyTitle, animal.unlucky, animal.unluckyNone);
  }

  function showResult(view) {
    var card = document.getElementById("result-card");
    var placeholder = document.getElementById("result-placeholder");
    var body = document.getElementById("result-body");
    if (placeholder) placeholder.hidden = true;
    if (body) body.hidden = false;
    if (card) card.classList.remove("is-empty");

    var animal = view.animal;
    setText("result-kicker", I18N.resultTitle);
    setText("result-title", fillTpl(I18N.signLine, { name: animal.name }) + (animal.yearName ? " · " + animal.yearName : ""));
    setText("result-year-name", "");
    setText("result-ranks", renderRanks(animal));

    var meta = [];
    if (view.pillar) meta.push(fillTpl(I18N.yearPillar, { pillar: view.pillar }));
    meta.push(I18N.lichunRule);
    if (view.lichunText) meta.push(fillTpl(I18N.lichunInstant, { year: view.lichunYearLabel, time: view.lichunText }));
    if (view.usedTime) meta.push(fillTpl(view.usedLunar ? I18N.usedLunar : I18N.usedTime, { time: view.usedTime }));
    if (view.noonDefault) meta.push(I18N.noonDefault);
    if (view.rangeNote) meta.push(I18N.rangeNote);
    setText("result-meta", meta.join(LANG === "en" ? " " : ""));

    var seasonLabels = [];
    if (view.season === "springSummer") seasonLabels.push(I18N.seasonSpringSummer);
    if (view.season === "autumnWinter") seasonLabels.push(I18N.seasonAutumnWinter);
    if (view.summer) seasonLabels.push(I18N.seasonSummer);
    setText("result-season", seasonLabels.length ? fillTpl(I18N.seasonNoteUsed, { label: seasonLabels.join(LANG === "en" ? "; " : "、") }) : "");

    var bioBox = document.getElementById("result-bio");
    if (bioBox) {
      if (animal.bio) {
        bioBox.hidden = false;
        setText("result-bio-title", I18N.bioTitle || "");
        setText("result-bio-note", I18N.bioNote || "");
        setText("result-bio-text", animal.bio);
      } else {
        bioBox.hidden = true;
        setText("result-bio-title", "");
        setText("result-bio-note", "");
        setText("result-bio-text", "");
      }
    }

    var prose = document.getElementById("result-prose");
    prose.innerHTML = "";
    (animal.paragraphs || []).forEach(function (para) {
      if (!para || !para.text) return;
      var p = document.createElement("p");
      p.className = "sx-para";
      var related = (para.season === "springSummer" && view.season === "springSummer")
        || (para.season === "autumnWinter" && view.season === "autumnWinter")
        || (para.season === "summer" && view.summer);
      if (related) {
        p.classList.add("is-related");
        var flag = document.createElement("span");
        flag.className = "sx-flag";
        flag.textContent = I18N.seasonFlag;
        p.appendChild(flag);
      }
      p.appendChild(document.createTextNode(para.text));
      prose.appendChild(p);
    });

    renderStars(document.getElementById("result-stars"), animal);

    var health = document.getElementById("result-health");
    if (animal.health) {
      health.hidden = false;
      health.innerHTML = "";
      var hh = document.createElement("h3");
      hh.textContent = I18N.healthTitle;
      var hp = document.createElement("p");
      hp.textContent = animal.health;
      health.appendChild(hh);
      health.appendChild(hp);
    } else {
      health.hidden = true;
      health.innerHTML = "";
    }

    if (card && card.scrollIntoView) {
      try { card.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) { /* ignore */ }
    }
  }

  function clearResult() {
    var placeholder = document.getElementById("result-placeholder");
    var body = document.getElementById("result-body");
    var card = document.getElementById("result-card");
    if (placeholder) placeholder.hidden = false;
    if (body) body.hidden = true;
    if (card) card.classList.add("is-empty");
  }

  function submit() {
    showError("");
    var ymd = readYmd();
    if (!ymd.year || !ymd.month || !ymd.day) {
      clearResult();
      showError(I18N.needDate);
      return;
    }
    var clock = readClock();
    var computed;
    try {
      computed = WuseCalc.compute({
        calendar: birthState().calendar,
        year: ymd.year,
        month: ymd.month,
        day: ymd.day,
        leap: !!birthState().leap,
        hour: clock.hour,
        minute: clock.minute,
        second: 0,
        useTrueSolarTime: false
      });
    } catch (err) {
      clearResult();
      var code = err && err.code;
      if (code === "NO_LEAP" || code === "NO_MONTH" || code === "SHORT_MONTH") showError(I18N.lunarFail);
      else showError(I18N.badDate);
      return;
    }
    var solar = computed.solarInput || computed.beijing || {};
    var sy = solar.y, sm = solar.m, sd = solar.d;
    if (clock.unknownHour && isBoundaryDay(sy, sm, sd)) {
      clearResult();
      showError(I18N.needTime);
      return;
    }
    var zhi = computed.yearPillar && computed.yearPillar.zhi;
    var animal = (zhi && ANIMALS[zhi]) || null;
    if (!animal) {
      clearResult();
      showError(I18N.badDate);
      return;
    }
    function lichunThatBegan(y, m, d, h, min) {
      var lc = liChunOf(y);
      if (!lc) return null;
      var birth = Date.UTC(y, m - 1, d, h, min, 0);
      var inst = Date.UTC(lc.getYear(), lc.getMonth() - 1, lc.getDay(), lc.getHour(), lc.getMinute(), lc.getSecond() || 0);
      if (birth < inst) return liChunOf(y - 1) || lc;
      return lc;
    }
    var boundLc = lichunThatBegan(sy, sm, sd, clock.hour, clock.minute);
    var pillarObj = computed.yearPillar;
    var pillarLabel = "";
    if (pillarObj) {
      pillarLabel = LANG === "en"
        ? ((pillarObj.ganPy || "") + " " + (pillarObj.zhiPy || "")).trim()
        : (pillarObj.pillar || "");
    }

    var used = computed.beijing || computed.clock;
    showResult({
      animal: animal,
      pillar: pillarLabel,
      season: seasonOf(sm, sd),
      summer: animal.id === "horse" && isHorseSummer(sm, sd),
      lichunText: boundLc ? formatLiChun(boundLc) : "",
      lichunYearLabel: boundLc ? (LANG === "en" ? String(boundLc.getYear()) : cnYear(boundLc.getYear())) : "",
      usedTime: formatStamp(used),
      usedLunar: birthState().calendar === "lunar",
      noonDefault: clock.unknownHour,
      rangeNote: computed.yearRange && computed.yearRange !== "ok" ? I18N.rangeNote : ""
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener("click", submit);
  }
})();
