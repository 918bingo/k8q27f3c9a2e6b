/**
 * DttBaziProof — true-solar-time evidence pack and ganzhi lookup cross-check.
 *
 * Solar-time rules and table.json: https://github.com/xuemian168/bazi-skill
 * Apache License 2.0, Copyright 2026 XueMian (ICT.RUN)
 *
 * This is not a second charting engine. It does not overwrite four pillars.
 * Two methods: longitude correction, and apparent solar time (including EOT).
 * The meridian is (actual UTC offset hours, including DST) * 15 — never a
 * hardcoded 120°E for every place.
 *
 * Birth data is not sent anywhere.
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory(typeof WuseCalc !== "undefined" ? WuseCalc : null);
  } else {
    root.DttBaziProof = factory(root.WuseCalc || null);
  }
})(typeof self !== "undefined" ? self : this, function (WuseCalc) {
  "use strict";

  var TABLE = {"version":1,"notes":["本表是 bazi-skill 干支静态事实的唯一数据源；references/bazi-domain-reference.md 的表格由测试与本表对齐。","folk_scale（大木/小水等）是阳干/阴干的俗称，只表阳刚/阴柔的质地，不代表数量或旺衰；旺衰看月令、通根、得势。","image 为常见通俗意象（流派约定），只作描述语言，不作用神判断依据。"],"elements":["木","火","土","金","水"],"generates":{"木":"火","火":"土","土":"金","金":"水","水":"木"},"controls":{"木":"土","土":"水","水":"火","火":"金","金":"木"},"stems":[{"name":"甲","yinyang":"阳","element":"木","folk_scale":"大木","image":"栋梁大树"},{"name":"乙","yinyang":"阴","element":"木","folk_scale":"小木","image":"花草藤萝"},{"name":"丙","yinyang":"阳","element":"火","folk_scale":"大火","image":"太阳"},{"name":"丁","yinyang":"阴","element":"火","folk_scale":"小火","image":"灯烛星火"},{"name":"戊","yinyang":"阳","element":"土","folk_scale":"大土","image":"高山城墙"},{"name":"己","yinyang":"阴","element":"土","folk_scale":"小土","image":"田园湿土"},{"name":"庚","yinyang":"阳","element":"金","folk_scale":"大金","image":"刀斧顽铁"},{"name":"辛","yinyang":"阴","element":"金","folk_scale":"小金","image":"珠玉首饰"},{"name":"壬","yinyang":"阳","element":"水","folk_scale":"大水","image":"江河大海"},{"name":"癸","yinyang":"阴","element":"水","folk_scale":"小水","image":"雨露泉水"}],"branches":[{"name":"子","yinyang":"阳","element":"水","zodiac":"鼠","season":"冬","ji_month":false,"hidden":["癸"]},{"name":"丑","yinyang":"阴","element":"土","zodiac":"牛","season":"冬","ji_month":true,"hidden":["己","癸","辛"]},{"name":"寅","yinyang":"阳","element":"木","zodiac":"虎","season":"春","ji_month":false,"hidden":["甲","丙","戊"]},{"name":"卯","yinyang":"阴","element":"木","zodiac":"兔","season":"春","ji_month":false,"hidden":["乙"]},{"name":"辰","yinyang":"阳","element":"土","zodiac":"龙","season":"春","ji_month":true,"hidden":["戊","乙","癸"]},{"name":"巳","yinyang":"阴","element":"火","zodiac":"蛇","season":"夏","ji_month":false,"hidden":["丙","庚","戊"]},{"name":"午","yinyang":"阳","element":"火","zodiac":"马","season":"夏","ji_month":false,"hidden":["丁","己"]},{"name":"未","yinyang":"阴","element":"土","zodiac":"羊","season":"夏","ji_month":true,"hidden":["己","丁","乙"]},{"name":"申","yinyang":"阳","element":"金","zodiac":"猴","season":"秋","ji_month":false,"hidden":["庚","壬","戊"]},{"name":"酉","yinyang":"阴","element":"金","zodiac":"鸡","season":"秋","ji_month":false,"hidden":["辛"]},{"name":"戌","yinyang":"阳","element":"土","zodiac":"狗","season":"秋","ji_month":true,"hidden":["戊","辛","丁"]},{"name":"亥","yinyang":"阴","element":"水","zodiac":"猪","season":"冬","ji_month":false,"hidden":["壬","甲"]}],"season_states":{"春":{"木":"旺","火":"相","水":"休","金":"囚","土":"死"},"夏":{"火":"旺","土":"相","木":"休","水":"囚","金":"死"},"秋":{"金":"旺","水":"相","土":"休","火":"囚","木":"死"},"冬":{"水":"旺","木":"相","金":"休","土":"囚","火":"死"},"季月":{"土":"旺","金":"相","火":"休","木":"囚","水":"死"}},"season_states_note":"辰戌丑未月按季月土旺取旺相休囚死；另有只取节前十八日为土旺用事的口径，本表不采用。","nayin":[["甲子","乙丑","海中金"],["丙寅","丁卯","炉中火"],["戊辰","己巳","大林木"],["庚午","辛未","路旁土"],["壬申","癸酉","剑锋金"],["甲戌","乙亥","山头火"],["丙子","丁丑","涧下水"],["戊寅","己卯","城头土"],["庚辰","辛巳","白蜡金"],["壬午","癸未","杨柳木"],["甲申","乙酉","泉中水"],["丙戌","丁亥","屋上土"],["戊子","己丑","霹雳火"],["庚寅","辛卯","松柏木"],["壬辰","癸巳","长流水"],["甲午","乙未","沙中金"],["丙申","丁酉","山下火"],["戊戌","己亥","平地木"],["庚子","辛丑","壁上土"],["壬寅","癸卯","金箔金"],["甲辰","乙巳","覆灯火"],["丙午","丁未","天河水"],["戊申","己酉","大驿土"],["庚戌","辛亥","钗钏金"],["壬子","癸丑","桑柘木"],["甲寅","乙卯","大溪水"],["丙辰","丁巳","沙中土"],["戊午","己未","天上火"],["庚申","辛酉","石榴木"],["壬戌","癸亥","大海水"]],"stem_combos":[{"pair":"甲己","result":"土"},{"pair":"乙庚","result":"金"},{"pair":"丙辛","result":"水"},{"pair":"丁壬","result":"木"},{"pair":"戊癸","result":"火"}],"stem_clashes":["甲庚","乙辛","丙壬","丁癸"],"stem_clashes_note":"取主流四冲；戊己居中无冲。","branch_six_combos":[{"pair":"子丑","result":"土"},{"pair":"寅亥","result":"木"},{"pair":"卯戌","result":"火"},{"pair":"辰酉","result":"金"},{"pair":"巳申","result":"水"},{"pair":"午未","result":"土"}],"branch_six_combos_note":"午未合一说合火、一说合而不化；本表记为土。合化是否成立属于解读，本表只记合的事实。","branch_clashes":["子午","丑未","寅申","卯酉","辰戌","巳亥"],"branch_harms":["子未","丑午","寅巳","卯辰","申亥","酉戌"],"branch_breaks":["子酉","卯午","丑辰","未戌","寅亥","巳申"],"branch_three_combos":[{"set":"申子辰","result":"水"},{"set":"亥卯未","result":"木"},{"set":"寅午戌","result":"火"},{"set":"巳酉丑","result":"金"}],"branch_half_combo_note":"半合只取含中神（子午卯酉）的两支；无中神的拱合流派分歧大，本表不收。","branch_three_meetings":[{"set":"寅卯辰","result":"木"},{"set":"巳午未","result":"火"},{"set":"申酉戌","result":"金"},{"set":"亥子丑","result":"水"}],"branch_punishments":[{"set":"寅巳申","name":"无恩之刑"},{"set":"丑戌未","name":"恃势之刑"},{"set":"子卯","name":"无礼之刑"}],"branch_self_punishments":["辰","午","酉","亥"],"hour_stem_start":{"甲":"甲","己":"甲","乙":"丙","庚":"丙","丙":"戊","辛":"戊","丁":"庚","壬":"庚","戊":"壬","癸":"壬"},"hour_stem_start_note":"五鼠遁：由日干定子时天干。晚子时（23:00-24:00）按子初换日归次日，按子正换日仍归当日，属流派分歧。","day_pillar_anchor":{"date":"1949-10-01","pillar":"甲子"},"day_pillar_note":"日柱按公历民用日期（00:00 换日）计算；节气不影响日柱。年柱、月柱依节气交接，本脚本不计算，须由宿主项目或用户提供。"};
  var NAYIN_EN = {"海中金": "Metal in the Sea", "炉中火": "Fire in the Furnace", "大林木": "Forest Wood", "路旁土": "Roadside Earth", "剑锋金": "Sword-edge Metal", "山头火": "Mountain-top Fire", "涧下水": "Ravine Water", "城头土": "City-wall Earth", "白蜡金": "White-wax Metal", "杨柳木": "Willow Wood", "泉中水": "Spring Water", "屋上土": "Rooftop Earth", "霹雳火": "Thunder Fire", "松柏木": "Pine and Cypress", "长流水": "Long-flowing Water", "沙中金": "Metal in the Sand", "山下火": "Fire at the Mountain Foot", "平地木": "Flat-land Wood", "壁上土": "Wall Earth", "金箔金": "Metal Foil", "覆灯火": "Lamp Fire", "天河水": "River-in-heaven Water", "大驿土": "Great-station Earth", "钗钏金": "Hairpin Metal", "桑柘木": "Mulberry Wood", "大溪水": "Great-stream Water", "沙中土": "Sand Earth", "天上火": "Heavenly Fire", "石榴木": "Pomegranate Wood", "大海水": "Great-sea Water"};
  var NAYIN_HANT = {"炉中火": "爐中火", "剑锋金": "劍鋒金", "涧下水": "澗下水", "白蜡金": "白蠟金", "杨柳木": "楊柳木", "长流水": "長流水", "霹雳火": "霹靂火", "覆灯火": "覆燈火", "大驿土": "大驛土", "钗钏金": "釵釧金"};
  var BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  var BOUNDARIES = [60, 180, 300, 420, 540, 660, 780, 900, 1020, 1140, 1260, 1380];

  function pad2(n) {
    n = Math.floor(Math.abs(n));
    return (n < 10 ? "0" : "") + n;
  }
  function standardMeridian(utcOffsetHours) {
    return utcOffsetHours * 15;
  }
  function longitudeCorrectionMinutes(lon, utcOffsetHours) {
    return (lon - standardMeridian(utcOffsetHours)) * 4;
  }
  function equationOfTimeApprox(y, m, d) {
    var start = Date.UTC(y, 0, 1);
    var now = Date.UTC(y, m - 1, d);
    var doy = Math.round((now - start) / 86400000) + 1;
    var b = (2 * Math.PI * (doy - 81)) / 364;
    return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  }
  function equationOfTimeMeeus(jdUt) {
    if (WuseCalc && typeof WuseCalc.equationOfTimeMinutes === "function") {
      return WuseCalc.equationOfTimeMinutes(jdUt);
    }
    var T = (jdUt - 2451545.0) / 36525.0;
    var L0 = (280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360;
    if (L0 < 0) L0 += 360;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var e = 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T;
    var eps = 23.439291 - 0.0130042 * T;
    var y = Math.pow(Math.tan((eps * Math.PI) / 180 / 2), 2);
    var Lr = (L0 * Math.PI) / 180;
    var Mr = (((M % 360) + 360) % 360) * Math.PI / 180;
    var E = y * Math.sin(2 * Lr)
      - 2 * e * Math.sin(Mr)
      + 4 * e * y * Math.sin(Mr) * Math.cos(2 * Lr)
      - 0.5 * y * y * Math.sin(4 * Lr)
      - 1.25 * e * e * Math.sin(2 * Mr);
    return (E * 180 / Math.PI) * 4.0;
  }
  function julianDayLocal(y, m, d, h, min, s) {
    var day = d + (h + min / 60 + s / 3600) / 24;
    var yy = y, mm = m;
    if (mm <= 2) { yy--; mm += 12; }
    var a = Math.floor(yy / 100);
    var b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + day + b - 1524.5;
  }
  function addMinutes(y, m, d, h, min, s, delta) {
    var ms = Date.UTC(y, m - 1, d, h, min, 0) + Math.round(s * 1000) + Math.round(delta * 60 * 1000);
    var dt = new Date(ms);
    return {
      year: dt.getUTCFullYear(),
      month: dt.getUTCMonth() + 1,
      day: dt.getUTCDate(),
      hour: dt.getUTCHours(),
      minute: dt.getUTCMinutes(),
      second: dt.getUTCSeconds(),
      text: dt.getUTCFullYear() + "-" + pad2(dt.getUTCMonth() + 1) + "-" + pad2(dt.getUTCDate()) + " " + pad2(dt.getUTCHours()) + ":" + pad2(dt.getUTCMinutes()) + ":" + pad2(dt.getUTCSeconds())
    };
  }
  function clockMinutes(h, min, s) { return h * 60 + min + s / 60; }
  function hourBranch(h, min, s) {
    var total = clockMinutes(h, min, s);
    if (total >= 23 * 60 || total < 60) return "子";
    return BRANCHES[Math.floor((h + 1) / 2) % 12];
  }
  function minutesFromBoundary(h, min, s) {
    var t = clockMinutes(h, min, s);
    var best = null, nearest = null;
    BOUNDARIES.forEach(function (b) {
      var dist = Math.min(Math.abs(t - b), 1440 - Math.abs(t - b));
      if (best === null || dist < best) { best = dist; nearest = b; }
    });
    return { minutes: best, boundary: pad2(Math.floor(nearest / 60) % 24) + ":" + pad2(nearest % 60) };
  }
  function timezoneLabel(off, lang) {
    if (Math.abs(off - 8) < 1e-9) return lang === "en" ? "Beijing time (UTC+8)" : "北京時間（UTC+8）";
    var sign = off >= 0 ? "+" : "";
    var abs = Math.abs(off);
    var h = Math.floor(abs);
    var m = Math.round((abs - h) * 60);
    var body = m ? (sign.replace("+", off >= 0 ? "+" : "") + (off < 0 ? "-" : "") + h + ":" + pad2(m)) : ((off < 0 ? "-" : "+") + h);
    if (m === 0) body = (off < 0 ? "-" : "+") + h;
    return "UTC" + body;
  }
  function describeMethod(id, adj, lonCorr, eot, window, clockDate, lang) {
    var sec = adj.second || 0;
    var branch = hourBranch(adj.hour, adj.minute, sec);
    var dist = minutesFromBoundary(adj.hour, adj.minute, sec);
    var civil = adj.year + "-" + pad2(adj.month) + "-" + pad2(adj.day);
    var lateZi = adj.hour >= 23;
    var pillarDate = civil;
    if (lateZi) {
      var nxt = addMinutes(adj.year, adj.month, adj.day, 12, 0, 0, 24 * 60);
      pillarDate = nxt.year + "-" + pad2(nxt.month) + "-" + pad2(nxt.day);
    }
    return {
      id: id,
      label_zh: id === "longitude_correction" ? "經度校正" : "視太陽時（含均時差）",
      label_en: id === "longitude_correction" ? "longitude correction" : "apparent solar time (including the equation of time)",
      corrected_time: adj.text,
      corrected: adj,
      civil_date: civil,
      day_pillar_date: pillarDate,
      crossed_midnight: civil !== clockDate,
      hour_branch: branch,
      minutes_from_boundary: dist.minutes,
      nearest_boundary: dist.boundary,
      is_critical: dist.minutes <= window + 1e-9,
      uses_next_day_pillar: lateZi,
      longitude_correction_minutes: lonCorr,
      equation_of_time_minutes: eot,
      total_offset_minutes: lonCorr + eot
    };
  }

  function computeSolarTime(opts) {
    var y = +opts.year, m = +opts.month, d = +opts.day;
    var h = +opts.hour, min = +opts.minute, s = opts.second == null ? 0 : +opts.second;
    var lon = +opts.longitude;
    var offH = +opts.utc_offset_hours;
    var fuzzy = !!opts.clock_fuzzy;
    var window = opts.boundary_window_minutes != null ? +opts.boundary_window_minutes : (fuzzy ? 30 : 15);
    var formula = opts.eot_formula || "meeus";
    var precision = opts.location_precision || "city";
    var lang = opts.lang || "zh";
    var meridian = standardMeridian(offH);
    var lonCorr = longitudeCorrectionMinutes(lon, offH);
    var jdUt = julianDayLocal(y, m, d, h, min, s) - offH / 24;
    var eotMeeus = equationOfTimeMeeus(jdUt);
    var eotApprox = equationOfTimeApprox(y, m, d);
    var eot = formula === "approx" ? eotApprox : eotMeeus;
    var clockDate = y + "-" + pad2(m) + "-" + pad2(d);
    var clockText = clockDate + " " + pad2(h) + ":" + pad2(min) + ":" + pad2(Math.round(s));
    var lonAdj = addMinutes(y, m, d, h, min, s, lonCorr);
    var appAdj = addMinutes(y, m, d, h, min, s, lonCorr + eot);
    var lonMethod = describeMethod("longitude_correction", lonAdj, lonCorr, 0, window, clockDate, lang);
    var appMethod = describeMethod("apparent_solar", appAdj, lonCorr, eot, window, clockDate, lang);
    var branchDisagree = lonMethod.hour_branch !== appMethod.hour_branch;
    var dayDisagree = lonMethod.day_pillar_date !== appMethod.day_pillar_date;
    var hourUncertain = branchDisagree || dayDisagree;
    var ask = (precision === "city" || precision === "district") && (lonMethod.is_critical || appMethod.is_critical || hourUncertain);
    return {
      clock_time: clockText,
      clock: { year: y, month: m, day: d, hour: h, minute: min, second: s },
      timezone: opts.timezone_label || timezoneLabel(offH, lang),
      timezone_zh: timezoneLabel(offH, "zh"),
      timezone_en: timezoneLabel(offH, "en"),
      utc_offset_hours: offH,
      standard_meridian: meridian,
      longitude: lon,
      location_precision: precision,
      longitude_correction_minutes: lonCorr,
      equation_of_time_minutes: eot,
      equation_of_time_meeus: eotMeeus,
      equation_of_time_approx: eotApprox,
      eot_formula: formula,
      boundary_window_minutes: window,
      clock_fuzzy: fuzzy,
      methods: { longitude_correction: lonMethod, apparent_solar: appMethod },
      hour_pillar_uncertain: hourUncertain,
      hour_branch_disagreement: branchDisagree,
      day_sensitive_disagreement: dayDisagree,
      ask_finer_location: ask,
      standard_meridian_is_120: Math.abs(meridian - 120) < 1e-9
    };
  }

  function stemsMap() {
    var o = {};
    TABLE.stems.forEach(function (r) { o[r.name] = r; });
    return o;
  }
  function branchesMap() {
    var o = {};
    TABLE.branches.forEach(function (r) { o[r.name] = r; });
    return o;
  }
  function nayinOf(pillar) {
    var i, row;
    for (i = 0; i < TABLE.nayin.length; i++) {
      row = TABLE.nayin[i];
      if (pillar === row[0] || pillar === row[1]) return row[2];
    }
    return null;
  }
  function tenGod(dayStem, otherStem) {
    var stems = stemsMap();
    var dm = stems[dayStem], other = stems[otherStem];
    var same = dm.yinyang === other.yinyang;
    var a = dm.element, b = other.element;
    if (a === b) return same ? "比肩" : "劫财";
    if (TABLE.generates[a] === b) return same ? "食神" : "伤官";
    if (TABLE.controls[a] === b) return same ? "偏财" : "正财";
    if (TABLE.controls[b] === a) return same ? "七杀" : "正官";
    return same ? "偏印" : "正印";
  }
  function normalizeTenGod(name) {
    var hans = String(name).replace(/財/g, "财").replace(/傷/g, "伤").replace(/殺|杀/g, "杀");
    if (hans === "偏官" || hans === "七杀") return "偏官";
    return hans;
  }
  function hiddenStems(zhi) {
    var row = branchesMap()[zhi];
    return row ? row.hidden.slice() : [];
  }
  function fset(a, b) { return a < b ? a + "\0" + b : b + "\0" + a; }

  function findRelations(pillars) {
    // pillars: [{position, gz}]
    var found = [];
    // reuse server logic lightly: 三合 only for display plus pair clashes
    var six = {};
    TABLE.branch_six_combos.forEach(function (r) { six[fset(r.pair.charAt(0), r.pair.charAt(1))] = r.result; });
    var clashes = {};
    TABLE.branch_clashes.forEach(function (p) { clashes[fset(p.charAt(0), p.charAt(1))] = true; });
    var harms = {};
    TABLE.branch_harms.forEach(function (p) { harms[fset(p.charAt(0), p.charAt(1))] = true; });
    var breaks = {};
    TABLE.branch_breaks.forEach(function (p) { breaks[fset(p.charAt(0), p.charAt(1))] = true; });
    var stemCombo = {};
    TABLE.stem_combos.forEach(function (r) { stemCombo[fset(r.pair.charAt(0), r.pair.charAt(1))] = r.result; });
    var stemClash = {};
    TABLE.stem_clashes.forEach(function (p) { stemClash[fset(p.charAt(0), p.charAt(1))] = true; });
    var half = {};
    TABLE.branch_three_combos.forEach(function (r) {
      var a = r.set.charAt(0), b = r.set.charAt(1), c = r.set.charAt(2);
      half[fset(a, b)] = r.result;
      half[fset(b, c)] = r.result;
    });
    var i, j;
    for (i = 0; i < pillars.length; i++) {
      for (j = i + 1; j < pillars.length; j++) {
        var A = pillars[i], B = pillars[j];
        var ga = A.gz.charAt(0), gb = B.gz.charAt(0);
        var za = A.gz.charAt(1), zb = B.gz.charAt(1);
        function push(level, type, a, b, result) {
          found.push({ level: level, type: type, members: [{ position: A.position, char: a }, { position: B.position, char: b }], result: result || null });
        }
        if (ga !== gb) {
          if (stemCombo[fset(ga, gb)]) push("干", "天干五合", ga, gb, stemCombo[fset(ga, gb)]);
          if (stemClash[fset(ga, gb)]) push("干", "天干相冲", ga, gb, null);
        }
        if (za !== zb) {
          if (six[fset(za, zb)]) push("支", "六合", za, zb, six[fset(za, zb)]);
          if (half[fset(za, zb)]) push("支", "半合", za, zb, half[fset(za, zb)]);
          if (clashes[fset(za, zb)]) push("支", "六冲", za, zb, null);
          if (harms[fset(za, zb)]) push("支", "六害", za, zb, null);
          if (breaks[fset(za, zb)]) push("支", "六破", za, zb, null);
        }
      }
    }
    TABLE.branch_three_combos.forEach(function (r) {
      var need = r.set.split("");
      var holders = {};
      need.forEach(function (ch) {
        holders[ch] = pillars.filter(function (p) { return p.gz.charAt(1) === ch; });
      });
      if (need.every(function (ch) { return holders[ch].length; })) {
        var members = [];
        need.forEach(function (ch) {
          holders[ch].forEach(function (p) { members.push({ position: p.position, char: ch }); });
        });
        found.push({ level: "支", type: "三合", members: members, result: r.result });
      }
    });
    TABLE.branch_three_meetings.forEach(function (r) {
      var need = r.set.split("");
      var holders = {};
      need.forEach(function (ch) {
        holders[ch] = pillars.filter(function (p) { return p.gz.charAt(1) === ch; });
      });
      if (need.every(function (ch) { return holders[ch].length; })) {
        var members = [];
        need.forEach(function (ch) {
          holders[ch].forEach(function (p) { members.push({ position: p.position, char: ch }); });
        });
        found.push({ level: "支", type: "三会", members: members, result: r.result });
      }
    });
    return found;
  }

  function crossCheck(pillars, engineShishen, engineCanggan) {
    var discrepancies = [];
    var lookups = {};
    var positions = { year: "年柱", month: "月柱", day: "日柱", hour: "时柱" };
    var dayStem = pillars.day ? pillars.day.charAt(0) : null;
    Object.keys(positions).forEach(function (key) {
      var gz = pillars[key];
      if (!gz || gz === "未知") { lookups[key] = null; return; }
      var gan = gz.charAt(0), zhi = gz.charAt(1);
      var row = {
        position: positions[key],
        pillar: gz,
        nayin: nayinOf(gz),
        hidden_stems: hiddenStems(zhi),
        ten_god: key === "day" ? "日主" : (dayStem ? tenGod(dayStem, gan) : null)
      };
      if (key !== "day" && engineShishen && engineShishen[key] && engineShishen[key] !== "—" && engineShishen[key] !== "未知") {
        if (normalizeTenGod(row.ten_god) !== normalizeTenGod(engineShishen[key])) {
          discrepancies.push({ field: "shishen_" + key, chart_value: engineShishen[key], lookup_value: row.ten_god, message: "Ten-god lookup disagrees; chart not changed." });
        }
      }
      lookups[key] = row;
    });
    var list = [];
    Object.keys(positions).forEach(function (key) {
      if (pillars[key] && pillars[key] !== "未知") list.push({ position: positions[key], gz: pillars[key] });
    });
    return {
      source: "xuemian168/bazi-skill scripts/ganzhi/table.json",
      license: "Apache-2.0, Copyright 2026 XueMian (ICT.RUN)",
      table_version: TABLE.version,
      lookups: lookups,
      relations: findRelations(list),
      discrepancies: discrepancies,
      chart_unchanged: true
    };
  }

  function shouldApplyTrueSolarTime(opts) {
    opts = opts || {};
    return !opts.unknownHour && !!opts.hasPlace;
  }

  function signedMinutesLabel(n) {
    var v = Number(n);
    if (!isFinite(v)) return "";
    var t = (Math.round(v * 10) / 10).toFixed(1);
    return (v > 0 ? "+" : "") + t;
  }

  function longitudeSourceLabel(source, lang) {
    source = source || { kind: "none" };
    var lonText = "";
    if (source.longitude != null && isFinite(Number(source.longitude))) {
      var n = Number(source.longitude);
      var abs = Math.abs(n).toFixed(4);
      if (lang === "en") {
        lonText = abs + "\u00b0" + (n < 0 ? "W" : n > 0 ? "E" : "");
      } else {
        lonText = (n < 0 ? "\u897f\u7d93" : n > 0 ? "\u6771\u7d93" : "") + abs + "\u5ea6";
        if (n === 0) lonText = "0.0000\u5ea6";
      }
    }
    if (source.kind === "city") {
      var name = lang === "en" ? (source.city_en || source.city_zh || "") : (source.city_zh || source.city_en || "");
      if (lang === "en") return name + " city centre, " + lonText;
      return name + "\u5e02\u4e2d\u5fc3\uff0c" + lonText;
    }
    if (source.kind === "manual") {
      return lang === "en" ? ("Manual longitude, " + lonText) : ("\u624b\u52d5\u7d93\u5ea6\uff0c" + lonText);
    }
    return lang === "en" ? "No place or longitude given" : "\u672a\u586b\u51fa\u751f\u5730\u6216\u7d93\u5ea6";
  }

  function evidenceView(opts) {
    opts = opts || {};
    var lang = opts.lang === "en" ? "en" : "zh";
    var unknownHour = !!opts.unknownHour;
    var hasPlace = !!opts.hasPlace;
    var solar = opts.solar || null;
    var applied = opts.applied != null
      ? !!opts.applied
      : (shouldApplyTrueSolarTime({ unknownHour: unknownHour, hasPlace: hasPlace }) && !!solar);

    var ruleZh = "\u5df2\u9078\u6642\u8fb0\u6216\u586b\u4e86\u9418\u9ede\uff0c\u4e26\u586b\u4e86\u51fa\u751f\u5730\uff08\u6216\u7d93\u5ea6\uff09\u6642\uff0c\u4f9d\u8a72\u5730\u7d93\u5ea6\u505a\u771f\u592a\u967d\u6642\u6821\u6b63\uff0c\u540c\u6642\u5217\u51fa\u7d93\u5ea6\u6821\u6b63\u8207\u8996\u592a\u967d\u6642\uff08\u542b\u5747\u6642\u5dee\uff09\u3002\u6642\u8fb0\u4e0d\u8a73\u5247\u4e0d\u505a\u6821\u6b63\uff1b\u5e74\u6708\u65e5\u67f1\u50c5\u4ee5\u8a72\u65e5\u6b63\u5348\uff08\u672a\u7d93\u6821\u6b63\uff09\u4f5c\u70ba\u65e5\u671f\u6642\u523b\u6392\u51fa\uff0c\u6642\u67f1\u6a19\u70ba\u4e0d\u8a73\uff0c\u4e0d\u4ee5\u5348\u6642\u5145\u4f5c\u51fa\u751f\u6642\u8fb0\u3002\u672a\u586b\u51fa\u751f\u5730\u6642\uff0c\u6309\u9418\u9ede\u6216\u6642\u8fb0\u4e2d\u9ede\u8a08\u7b97\uff0c\u4e5f\u4e0d\u505a\u6821\u6b63\u3002";
    var ruleEn = "When the hour is known (a two-hour branch or an exact clock time) and a place or longitude is given, true solar time is applied from that longitude. Both longitude correction and apparent solar time (including the equation of time) are shown. When the hour is unknown, correction is skipped; year, month and day pillars use civil noon on that date, uncorrected, only as a date instant, and the hour pillar is unmarked. When no place is given, the clock time or the branch midpoint is used without correction.";

    var reasonZh;
    var reasonEn;
    if (applied) {
      reasonZh = "\u5df2\u4f9d\u51fa\u751f\u5730\u7d93\u5ea6\u505a\u771f\u592a\u967d\u6642\u6821\u6b63\u3002";
      reasonEn = "True solar time was applied from the place of birth.";
    } else if (unknownHour) {
      reasonZh = "\u6642\u8fb0\u4e0d\u8a73\uff0c\u5df2\u8df3\u904e\u771f\u592a\u967d\u6642\u6821\u6b63\u3002\u5e74\u6708\u65e5\u67f1\u6309\u8a72\u65e5\u6b63\u5348\uff08\u672a\u7d93\u6821\u6b63\uff09\u4f5c\u70ba\u65e5\u671f\u6642\u523b\u6392\u51fa\uff0c\u6642\u67f1\u6a19\u70ba\u4e0d\u8a73\uff0c\u4e0d\u4ee5\u5348\u6642\u5145\u4f5c\u51fa\u751f\u6642\u8fb0\u3002";
      reasonEn = "The hour was unknown, so true solar time was skipped. Year, month and day pillars are drawn from civil noon on that date, uncorrected, only as a date instant. The hour pillar is unmarked; noon is not treated as a claimed birth hour.";
    } else if (!hasPlace) {
      reasonZh = "\u5df2\u6709\u6642\u8fb0\u6216\u9418\u9ede\uff0c\u4f46\u672a\u586b\u51fa\u751f\u5730\u6216\u7d93\u5ea6\uff0c\u6545\u672a\u505a\u771f\u592a\u967d\u6642\u6821\u6b63\uff0c\u6309\u9418\u9ede\u6216\u6642\u8fb0\u4e2d\u9ede\u8a08\u7b97\u3002";
      reasonEn = "The hour is known, but no place or longitude was given, so true solar time was not applied. The chart uses the clock time or the midpoint of the two-hour branch.";
    } else {
      reasonZh = "\u672a\u505a\u771f\u592a\u967d\u6642\u6821\u6b63\u3002";
      reasonEn = "True solar time was not applied.";
    }

    var source = longitudeSourceLabel(opts.longitude_source, lang);
    var rows = [];
    function add(labelZh, labelEn, value) {
      rows.push({ type: "row", label: lang === "en" ? labelEn : labelZh, value: value == null ? "" : String(value) });
    }
    add("\u6240\u7528\u898f\u5247", "Rule used", lang === "en" ? ruleEn : ruleZh);
    add("\u662f\u5426\u6821\u6b63", "Correction applied", applied ? (lang === "en" ? "Yes" : "\u662f") : (lang === "en" ? "No" : "\u5426"));
    add("\u539f\u56e0", "Reason", lang === "en" ? reasonEn : reasonZh);
    add("\u7d93\u5ea6\u4f86\u6e90", "Longitude source", source);

    var comparison = null;
    if (applied && solar && solar.methods) {
      add("\u9418\u8868\u6642\u523b", "Clock time", solar.clock_time);
      add("\u6642\u5340", "Timezone", lang === "en" ? solar.timezone_en : solar.timezone_zh);
      add("\u7d93\u5ea6", "Longitude", Number(solar.longitude).toFixed(4) + "\u00b0");
      add("\u6a19\u6e96\u7d93\u7dda", "Standard meridian", Number(solar.standard_meridian).toFixed(2) + "\u00b0");
      add("\u7d93\u5ea6\u6821\u6b63\u5206\u9418", "Longitude-correction minutes", signedMinutesLabel(solar.longitude_correction_minutes));
      add("\u5747\u6642\u5dee\uff08\u56b4\u683c\u7b97\u6cd5\uff09", "Equation of time (strict method)", signedMinutesLabel(solar.equation_of_time_meeus) + (lang === "en" ? " min" : " \u5206"));
      var clockBranch = opts.clock_hour_branch;
      if (!clockBranch && solar.clock) {
        clockBranch = hourBranch(solar.clock.hour, solar.clock.minute, solar.clock.second || 0);
      }
      var lonM = solar.methods.longitude_correction;
      var appM = solar.methods.apparent_solar;
      comparison = {
        clock_time: solar.clock_time,
        clock_hour_branch: clockBranch || "",
        longitude_correction_time: lonM.corrected_time,
        longitude_correction_branch: lonM.hour_branch,
        apparent_solar_time: appM.corrected_time,
        apparent_solar_branch: appM.hour_branch,
        hour_branch_changed: !!(clockBranch && (clockBranch !== lonM.hour_branch || clockBranch !== appM.hour_branch)),
        methods_disagree: !!solar.hour_pillar_uncertain,
        hour_pillar_before: opts.hour_pillar_before || null,
        hour_pillar_after_longitude: opts.hour_pillar_after_longitude || null,
        hour_pillar_after_apparent: opts.hour_pillar_after_apparent || null
      };
    } else if (unknownHour) {
      if (opts.stand_in_clock) {
        add("\u65e5\u671f\u6642\u523b\uff08\u672a\u7d93\u6821\u6b63\u7684\u6b63\u5348\uff0c\u50c5\u7528\u65bc\u5e74\u6708\u65e5\u67f1\uff09", "Date instant (uncorrected civil noon, used only for year, month and day)", opts.stand_in_clock);
      }
      add("\u6642\u67f1", "Hour pillar", lang === "en" ? "Unmarked (hour unknown)" : "\u4e0d\u8a73\uff08\u6642\u8fb0\u4e0d\u8a73\uff09");
    } else if (opts.clock_time || opts.stand_in_clock) {
      add("\u9418\u8868\u6642\u523b", "Clock time", opts.clock_time || opts.stand_in_clock);
      if (opts.clock_hour_branch) add("\u9418\u8868\u6642\u8fb0", "Clock hour branch", opts.clock_hour_branch);
    }

    return {
      applied: applied,
      unknownHour: unknownHour,
      hasPlace: hasPlace,
      rule_zh: ruleZh,
      rule_en: ruleEn,
      reason_zh: reasonZh,
      reason_en: reasonEn,
      source_label: source,
      rows: rows,
      comparison: comparison,
      solar: solar
    };
  }

  function formatNayin(hans, lang) {
    if (!hans) return "";
    if (lang === "en") return NAYIN_EN[hans] || hans;
    return NAYIN_HANT[hans] || hans;
  }

  function relationTypeHant(type) {
    var map = { "天干相冲": "天干相沖", "六冲": "六沖", "三会": "三會" };
    return map[type] || type;
  }
  function relationTypeEn(type) {
    var map = {
      "天干五合": "stem combination", "天干相冲": "stem clash",
      "六合": "six-combination", "半合": "half combination",
      "六冲": "six-clash", "相刑": "punishment", "六害": "harm", "六破": "break",
      "三合": "three-combination", "三会": "three-meeting", "三刑": "three-punishment", "自刑": "self-punishment"
    };
    return map[type] || type;
  }

  return {
    TABLE: TABLE,
    computeSolarTime: computeSolarTime,
    crossCheck: crossCheck,
    tenGod: tenGod,
    nayinOf: nayinOf,
    formatNayin: formatNayin,
    shouldApplyTrueSolarTime: shouldApplyTrueSolarTime,
    longitudeSourceLabel: longitudeSourceLabel,
    evidenceView: evidenceView,
    normalizeTenGod: normalizeTenGod,
    hourBranch: hourBranch,
    longitudeCorrectionMinutes: longitudeCorrectionMinutes,
    standardMeridian: standardMeridian,
    timezoneLabel: timezoneLabel,
    relationTypeHant: relationTypeHant,
    relationTypeEn: relationTypeEn,
    equationOfTimeMeeus: equationOfTimeMeeus
  };
});
