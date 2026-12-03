/**
 * DttBaziExtend — extra BaZi chart layers for the existing /tools/bazi/ page.
 *
 * Four pillars stay with WuseCalc / lunar.js (the site's current method,
 * including Lichun year boundaries). This module adds 十神, 藏干, 大運,
 * 流年 and 神煞, using the same lookup tables as the PHP port of
 * pai_pan.py (MIT, copyright jinchenma94 2025).
 *
 * Solar-term instants for 起運 come from lunar.js, not from a hand-coded
 * Lichun date. Time zone labels are Beijing time (UTC+8).
 * The element 金 is "Metal" in English, never "Gold".
 * Stem 戊 and branch 午 are both romanized Wu and must stay distinct.
 *
 * This file does not send birth data anywhere and does not write storage.
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    var lunar = null;
    var fs = require("fs");
    var path = require("path");
    var candidates = [
      process.env.DTT_LUNAR_JS,
      "/workspace/wonderful-daily-updates/780-work/theme/ditiantai/assets/js/lunar.js",
      path.resolve(__dirname, "../../../../../theme/ditiantai/assets/js/lunar.js"),
      path.resolve(__dirname, "lunar.js")
    ];
    var i, c;
    for (i = 0; i < candidates.length; i++) {
      c = candidates[i];
      if (c && fs.existsSync(c)) { lunar = require(c); break; }
    }
    if (!lunar) {
      try { lunar = require("./lunar.js"); } catch (e) { lunar = {}; }
    }
    module.exports = factory(lunar);
  } else {
    root.DttBaziExtend = factory(root);
  }
})(typeof self !== "undefined" ? self : this, function (lib) {
  "use strict";

  var Lunar = lib.Lunar;
  var Solar = lib.Solar;

  var GAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
  var ZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  var GAN_PY = ["Jia", "Yi", "Bing", "Ding", "Wu", "Ji", "Geng", "Xin", "Ren", "Gui"];
  var ZHI_PY = ["Zi", "Chou", "Yin", "Mao", "Chen", "Si", "Wu", "Wei", "Shen", "You", "Xu", "Hai"];
  var WX_EN = { "木": "Wood", "火": "Fire", "土": "Earth", "金": "Metal", "水": "Water" };

  var SHISHEN_SAME = ["比肩", "食神", "偏財", "偏官", "偏印"];
  var SHISHEN_DIFF = ["劫財", "傷官", "正財", "正官", "正印"];
  var SHISHEN_EN = {
    "比肩": "Companion",
    "劫財": "Rob Wealth",
    "食神": "Eating God",
    "傷官": "Hurting Officer",
    "偏財": "Indirect Wealth",
    "正財": "Direct Wealth",
    "偏官": "Seven Killings",
    "正官": "Direct Officer",
    "偏印": "Indirect Resource",
    "正印": "Direct Resource",
    "—": "—",
    "未知": "unknown"
  };

  var CANGGAN = {
    "子": [["癸", "水"]],
    "丑": [["己", "土"], ["癸", "水"], ["辛", "金"]],
    "寅": [["甲", "木"], ["丙", "火"], ["戊", "土"]],
    "卯": [["乙", "木"]],
    "辰": [["戊", "土"], ["乙", "木"], ["癸", "水"]],
    "巳": [["丙", "火"], ["庚", "金"], ["戊", "土"]],
    "午": [["丁", "火"], ["己", "土"]],
    "未": [["己", "土"], ["丁", "火"], ["乙", "木"]],
    "申": [["庚", "金"], ["壬", "水"], ["戊", "土"]],
    "酉": [["辛", "金"]],
    "戌": [["戊", "土"], ["辛", "金"], ["丁", "火"]],
    "亥": [["壬", "水"], ["甲", "木"]]
  };

  var YUE_GAN_YIN = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 };
  var ZI_SHI_GAN = { 0: 0, 5: 0, 1: 2, 6: 2, 2: 4, 7: 4, 3: 6, 8: 6, 4: 8, 9: 8 };

  var JIE_ZHI = {
    "立春": 2, "惊蛰": 3, "驚蟄": 3, "清明": 4, "立夏": 5, "芒种": 6, "芒種": 6,
    "小暑": 7, "立秋": 8, "白露": 9, "寒露": 10, "立冬": 11, "大雪": 0, "小寒": 1
  };
  var JIE_NAMES_SIMP = ["立春", "惊蛰", "清明", "立夏", "芒种", "小暑", "立秋", "白露", "寒露", "立冬", "大雪", "小寒"];
  var JIE_TRAD = { "惊蛰": "驚蟄", "芒种": "芒種" };

  var TIANYI = {
    "甲": ["丑", "未"], "戊": ["丑", "未"], "乙": ["子", "申"], "己": ["子", "申"],
    "丙": ["亥", "酉"], "丁": ["亥", "酉"], "壬": ["卯", "巳"], "癸": ["卯", "巳"],
    "庚": ["丑", "未", "寅", "午"], "辛": ["寅", "午"]
  };
  var TIANDE = {
    "寅": ["gan", "丁"], "卯": ["zhi", "申"], "辰": ["gan", "壬"], "巳": ["gan", "辛"],
    "午": ["zhi", "亥"], "未": ["gan", "甲"], "申": ["gan", "癸"], "酉": ["zhi", "寅"],
    "戌": ["gan", "丙"], "亥": ["gan", "乙"], "子": ["gan", "己"], "丑": ["gan", "庚"]
  };
  var YUEDE = {
    "寅": "丙", "午": "丙", "戌": "丙", "申": "壬", "子": "壬", "辰": "壬",
    "亥": "甲", "卯": "甲", "未": "甲", "巳": "庚", "酉": "庚", "丑": "庚"
  };
  var WENCHANG = { "甲": "巳", "乙": "午", "丙": "申", "丁": "酉", "戊": "申", "己": "酉", "庚": "亥", "辛": "子", "壬": "寅", "癸": "卯" };
  var XUETANG = { "甲": "亥", "乙": "午", "丙": "寅", "丁": "酉", "戊": "寅", "己": "酉", "庚": "巳", "辛": "子", "壬": "申", "癸": "卯" };
  var CIGUAN = { "甲": "寅", "乙": "卯", "丙": "巳", "丁": "午", "戊": "巳", "己": "午", "庚": "申", "辛": "酉", "壬": "亥", "癸": "子" };
  var SANHE = {
    "寅": "火", "午": "火", "戌": "火", "申": "水", "子": "水", "辰": "水",
    "巳": "金", "酉": "金", "丑": "金", "亥": "木", "卯": "木", "未": "木"
  };
  var JIANGXING = { "火": "午", "水": "子", "金": "酉", "木": "卯" };
  var HUAGAI = { "火": "戌", "水": "辰", "金": "丑", "木": "未" };
  var YIMA = { "火": "申", "水": "寅", "金": "亥", "木": "巳" };
  var JIESHA = { "水": "巳", "火": "亥", "金": "寅", "木": "申" };
  var ZAISHA = { "水": "午", "火": "子", "金": "卯", "木": "酉" };
  var WANGSHEN = { "水": "亥", "火": "巳", "金": "申", "木": "寅" };
  var TAOHUA = { "火": "卯", "水": "酉", "金": "午", "木": "子" };
  var GUCHEN = {
    "亥": "寅", "子": "寅", "丑": "寅", "寅": "巳", "卯": "巳", "辰": "巳",
    "巳": "申", "午": "申", "未": "申", "申": "亥", "酉": "亥", "戌": "亥"
  };
  var GUASU = {
    "亥": "戌", "子": "戌", "丑": "戌", "寅": "丑", "卯": "丑", "辰": "丑",
    "巳": "辰", "午": "辰", "未": "辰", "申": "未", "酉": "未", "戌": "未"
  };
  var JINYU = { "甲": "辰", "乙": "巳", "丙": "未", "丁": "申", "戊": "未", "己": "申", "庚": "戌", "辛": "亥", "壬": "丑", "癸": "寅" };
  var YANGBLADE = { "甲": "卯", "乙": "寅", "丙": "午", "丁": "巳", "戊": "午", "己": "巳", "庚": "酉", "辛": "子", "壬": "子", "癸": "亥" };
  var YUANCHEN_FORWARD = {
    "子": "未", "丑": "申", "寅": "酉", "卯": "戌", "辰": "亥", "巳": "子",
    "午": "丑", "未": "寅", "申": "卯", "酉": "辰", "戌": "巳", "亥": "午"
  };
  var YUANCHEN_REVERSE = {
    "子": "巳", "丑": "午", "寅": "未", "卯": "申", "辰": "酉", "巳": "戌",
    "午": "亥", "未": "子", "申": "丑", "酉": "寅", "戌": "卯", "亥": "辰"
  };
  var XUEREN = {
    "寅": "午", "卯": "未", "辰": "申", "巳": "酉", "午": "戌", "未": "亥",
    "申": "子", "酉": "丑", "戌": "寅", "亥": "卯", "子": "辰", "丑": "巳"
  };

  var SHENSHA_EN = {
    "天乙貴人": "Heavenly Noble",
    "天德": "Heavenly Virtue",
    "月德": "Monthly Virtue",
    "文昌": "Literary Star",
    "學堂": "Academic Hall",
    "詞館": "College Star",
    "將星": "General Star",
    "華蓋": "Canopy",
    "驛馬": "Travelling Horse",
    "天醫": "Heavenly Doctor",
    "祿神": "Salary Spirit",
    "金輿": "Metal Carriage",
    "羊刃": "Yang Blade",
    "劫煞": "Robbing Sha",
    "災煞": "Calamity Sha",
    "亡神": "Lost Spirit",
    "桃花／咸池": "Peach Blossom",
    "孤辰": "Solitary Star",
    "寡宿": "Widow Star",
    "空亡／旬空": "Void",
    "元辰": "Yuan Chen",
    "血刃": "Blood Blade"
  };
  var POS_EN = { "年干": "year stem", "月干": "month stem", "日干": "day stem", "時干": "hour stem", "年支": "year branch", "月支": "month branch", "日支": "day branch", "時支": "hour branch" };
  var METHOD_EN = {
    "年干／日干查地支": "year or day stem against the branches",
    "月支查天干": "month branch against the stems",
    "月支查地支": "month branch against the branches",
    "月支三合": "month-branch triune",
    "日干長生": "day-stem Changsheng",
    "日干臨官": "day-stem official seat",
    "年支／日支三合": "year- or day-branch triune",
    "年支／日支": "year or day branch",
    "月支前一位": "the branch before the month branch",
    "日干": "day stem",
    "年支": "year branch",
    "日柱旬空": "void of the day-pillar decade",
    "年支陰陽男女": "year branch with polarity and sex",
    "月支": "month branch"
  };

  function pmod(a, n) {
    var r = a % n;
    if (r < 0) r += n;
    return r;
  }
  function ganI(ch) { return GAN.indexOf(ch); }
  function zhiI(ch) { return ZHI.indexOf(ch); }

  function stemPy(ch) {
    var i = ganI(ch);
    if (i < 0) return ch;
    return GAN_PY[i] === "Wu" ? "Wu (stem)" : GAN_PY[i];
  }
  function branchPy(ch) {
    var i = zhiI(ch);
    if (i < 0) return ch;
    if (ZHI_PY[i] === "Wu") return "Wu (branch)";
    if (ZHI_PY[i] === "Yin") return "Yin (branch)";
    return ZHI_PY[i];
  }

  function shishenOf(dayGan, otherGan) {
    if (!otherGan) return "—";
    var rel = pmod(Math.floor(ganI(otherGan) / 2) - Math.floor(ganI(dayGan) / 2), 5);
    if ((ganI(dayGan) % 2) === (ganI(otherGan) % 2)) return SHISHEN_SAME[rel];
    return SHISHEN_DIFF[rel];
  }

  function formatCanggan(zhi, lang) {
    var parts = CANGGAN[zhi] || [];
    return parts.map(function (p) {
      if (lang === "en") return stemPy(p[0]) + " " + (WX_EN[p[1]] || p[1]);
      return p[0] + p[1];
    }).join(lang === "en" ? ", " : "、");
  }

  function jieNameTrad(name) {
    return JIE_TRAD[name] || name;
  }

  function jieEventsAround(year) {
    var events = [];
    var seen = {};
    var y;
    for (y = year - 1; y <= year + 1; y++) {
      if (!Lunar) continue;
      var table = Lunar.fromYmd(y, 1, 1).getJieQiTable();
      JIE_NAMES_SIMP.forEach(function (name) {
        var s = table[name];
        if (!s) return;
        var text = s.toYmdHms();
        if (seen[text]) return;
        seen[text] = true;
        events.push({
          solar: s,
          jd: s.getJulianDay(),
          text: text,
          name: name,
          nameTrad: jieNameTrad(name),
          zhiIndex: JIE_ZHI[name],
          year: s.getYear()
        });
      });
    }
    events.sort(function (a, b) { return a.jd - b.jd; });
    return events;
  }

  function qiyunFromDays(days) {
    days = Math.abs(days);
    var whole = Math.floor(days);
    var frac = days - whole;
    var years = Math.floor(whole / 3);
    var rem = whole % 3;
    var months = rem * 4 + Math.round(frac * 4);
    if (months >= 12) {
      years += Math.floor(months / 12);
      months = months % 12;
    }
    return { years: years, months: months };
  }

  function buildDayun(monthGan, monthZhi, forward, qy, qm, steps) {
    steps = steps || 8;
    var gi = ganI(monthGan);
    var zi = zhiI(monthZhi);
    var delta = forward ? 1 : -1;
    var rows = [];
    if (qy > 0 || qm > 0) {
      rows.push({
        seq: "pre",
        gz: monthGan + monthZhi,
        gan: monthGan,
        zhi: monthZhi,
        startAge: 0,
        endAgeYears: qy,
        endAgeMonths: qm,
        isPre: true
      });
    }
    var n;
    for (n = 1; n <= steps; n++) {
      gi = pmod(gi + delta, 10);
      zi = pmod(zi + delta, 12);
      var a0 = qy + (n - 1) * 10;
      rows.push({
        seq: n,
        gz: GAN[gi] + ZHI[zi],
        gan: GAN[gi],
        zhi: ZHI[zi],
        startAge: a0,
        endAgeYears: a0 + 9,
        endAgeMonths: 0,
        isPre: false
      });
    }
    return rows;
  }

  function positions(needles, values, labels) {
    if (typeof needles === "string") needles = [needles];
    var need = {};
    needles.forEach(function (n) { if (n) need[n] = true; });
    var out = [];
    values.forEach(function (val, i) {
      if (val && need[val]) out.push(labels[i]);
    });
    return out;
  }

  function sanheNeedles(yearZhi, dayZhi, table) {
    return [table[SANHE[yearZhi]], table[SANHE[dayZhi]]];
  }

  function kongwangZhi(dayGan, dayZhi) {
    var start = pmod(zhiI(dayZhi) - ganI(dayGan), 12);
    return [ZHI[pmod(start - 2, 12)], ZHI[pmod(start - 1, 12)]];
  }

  function computeShensha(yearGan, yearZhi, monthGan, monthZhi, dayGan, dayZhi, hourGan, hourZhi, sex) {
    var gans = [yearGan, monthGan, dayGan, hourGan];
    var zhis = [yearZhi, monthZhi, dayZhi, hourZhi];
    var mdh = [monthZhi, dayZhi, hourZhi];
    var ganLabels = ["年干", "月干", "日干", "時干"];
    var zhiLabels = ["年支", "月支", "日支", "時支"];
    var mdhLabels = ["月支", "日支", "時支"];
    var items = [];
    function add(name, pos, method) {
      if (pos && pos.length) items.push({ name: name, positions: pos, method: method });
    }
    var tianyiNeed = TIANYI[yearGan].concat(TIANYI[dayGan]);
    add("天乙貴人", positions(tianyiNeed, zhis, zhiLabels), "年干／日干查地支");
    var td = TIANDE[monthZhi];
    if (td[0] === "gan") add("天德", positions(td[1], gans, ganLabels), "月支查天干");
    else add("天德", positions(td[1], zhis, zhiLabels), "月支查地支");
    add("月德", positions(YUEDE[monthZhi], gans, ganLabels), "月支三合");
    add("文昌", positions([WENCHANG[yearGan], WENCHANG[dayGan]], zhis, zhiLabels), "年干／日干查地支");
    add("學堂", positions(XUETANG[dayGan], zhis, zhiLabels), "日干長生");
    add("詞館", positions(CIGUAN[dayGan], zhis, zhiLabels), "日干臨官");
    add("將星", positions(sanheNeedles(yearZhi, dayZhi, JIANGXING), zhis, zhiLabels), "年支／日支三合");
    add("華蓋", positions(sanheNeedles(yearZhi, dayZhi, HUAGAI), zhis, zhiLabels), "年支／日支");
    add("驛馬", positions(sanheNeedles(yearZhi, dayZhi, YIMA), zhis, zhiLabels), "年支／日支");
    add("天醫", positions(ZHI[pmod(zhiI(monthZhi) - 1, 12)], zhis, zhiLabels), "月支前一位");
    add("祿神", positions(CIGUAN[dayGan], zhis, zhiLabels), "日干");
    add("金輿", positions(JINYU[dayGan], zhis, zhiLabels), "日干");
    add("羊刃", positions(YANGBLADE[dayGan], zhis, zhiLabels), "日干");
    add("劫煞", positions(sanheNeedles(yearZhi, dayZhi, JIESHA), zhis, zhiLabels), "年支／日支");
    add("災煞", positions(sanheNeedles(yearZhi, dayZhi, ZAISHA), zhis, zhiLabels), "年支／日支");
    add("亡神", positions(sanheNeedles(yearZhi, dayZhi, WANGSHEN), zhis, zhiLabels), "年支／日支");
    add("桃花／咸池", positions(sanheNeedles(yearZhi, dayZhi, TAOHUA), zhis, zhiLabels), "年支／日支");
    add("孤辰", positions(GUCHEN[yearZhi], zhis, zhiLabels), "年支");
    add("寡宿", positions(GUASU[yearZhi], zhis, zhiLabels), "年支");
    add("空亡／旬空", positions(kongwangZhi(dayGan, dayZhi), zhis, zhiLabels), "日柱旬空");
    if (sex === "男" || sex === "女") {
      var yangYear = (ganI(yearGan) % 2 === 0);
      var yuanMap = (yangYear === (sex === "男")) ? YUANCHEN_FORWARD : YUANCHEN_REVERSE;
      add("元辰", positions(yuanMap[yearZhi], mdh, mdhLabels), "年支陰陽男女");
    }
    add("血刃", positions(XUEREN[monthZhi], zhis, zhiLabels), "月支");
    return items;
  }

  function yearGz(year) {
    var idx = pmod(year - 4, 60);
    return GAN[idx % 10] + ZHI[idx % 12];
  }

  function instantFromParts(p) {
    return Solar.fromYmdHms(p.y, p.m, p.d, p.h, p.min, p.sec || 0);
  }

  function currentBeijingYear(now) {
    if (now && typeof now.getFullYear === "function") return now.getFullYear();
    // Beijing time: UTC+8. Use UTC components shifted by 8 hours.
    var ms = Date.now() + 8 * 3600 * 1000;
    return new Date(ms).getUTCFullYear();
  }

  /**
   * @param {object} opts
   *   wuse: result of WuseCalc.compute (required for page use)
   *   yearGan, yearZhi, monthGan, monthZhi, dayGan, dayZhi, hourGan, hourZhi
   *   sex: "男" | "女" | ""
   *   unknownHour: boolean
   *   instant: {y,m,d,h,min,sec} Beijing or already-corrected solar time
   *   nowYear: number
   */
  function compute(opts) {
    opts = opts || {};
    var wuse = opts.wuse || null;
    var sex = opts.sex || "";
    if (sex === "male" || sex === "m") sex = "男";
    if (sex === "female" || sex === "f") sex = "女";
    var unknownHour = !!opts.unknownHour;

    function gzOf(pillar) {
      if (!pillar) return { gan: null, zhi: null, text: null };
      if (typeof pillar === "string") return { gan: pillar.charAt(0), zhi: pillar.charAt(1), text: pillar };
      return { gan: pillar.gan, zhi: pillar.zhi, text: pillar.pillar || (pillar.gan + pillar.zhi) };
    }

    var yearP = gzOf(wuse ? wuse.yearPillar : (opts.yearGan + opts.yearZhi));
    var monthP = gzOf(wuse ? wuse.monthPillar : (opts.monthGan + opts.monthZhi));
    var dayP = gzOf(wuse ? wuse.dayPillar : (opts.dayGan + opts.dayZhi));
    var timeP = wuse ? gzOf(wuse.timePillar) : gzOf((opts.hourGan || "") + (opts.hourZhi || ""));
    if (!wuse && opts.yearGan) {
      yearP = { gan: opts.yearGan, zhi: opts.yearZhi, text: opts.yearGan + opts.yearZhi };
      monthP = { gan: opts.monthGan, zhi: opts.monthZhi, text: opts.monthGan + opts.monthZhi };
      dayP = { gan: opts.dayGan, zhi: opts.dayZhi, text: opts.dayGan + opts.dayZhi };
      if (opts.hourGan && opts.hourZhi) timeP = { gan: opts.hourGan, zhi: opts.hourZhi, text: opts.hourGan + opts.hourZhi };
      else timeP = { gan: null, zhi: null, text: null };
    }

    var hourGan = unknownHour ? null : timeP.gan;
    var hourZhi = unknownHour ? null : timeP.zhi;

    var dayGan = dayP.gan;
    var pillars = {
      year: { gan: yearP.gan, zhi: yearP.zhi, gz: yearP.text, shishen: shishenOf(dayGan, yearP.gan), canggan: yearP.zhi },
      month: { gan: monthP.gan, zhi: monthP.zhi, gz: monthP.text, shishen: shishenOf(dayGan, monthP.gan), canggan: monthP.zhi },
      day: { gan: dayP.gan, zhi: dayP.zhi, gz: dayP.text, shishen: "—", canggan: dayP.zhi },
      hour: {
        gan: unknownHour ? null : timeP.gan,
        zhi: unknownHour ? null : timeP.zhi,
        gz: unknownHour ? null : timeP.text,
        shishen: unknownHour ? "未知" : shishenOf(dayGan, timeP.gan),
        canggan: unknownHour ? null : timeP.zhi
      }
    };

    var shensha = computeShensha(yearP.gan, yearP.zhi, monthP.gan, monthP.zhi, dayP.gan, dayP.zhi, hourGan, hourZhi, sex);

    var dayun = null;
    var qiyun = null;
    var forward = null;
    var jieUsed = null;
    if ((sex === "男" || sex === "女") && yearP.gan) {
      var yangYear = (ganI(yearP.gan) % 2 === 0);
      forward = (sex === "男") ? yangYear : !yangYear;
      var inst = opts.instant;
      if (!inst && wuse) inst = wuse.usedTrueSolarTime ? wuse.tst : wuse.clock;
      if (inst && Solar) {
        var birth = instantFromParts(inst);
        var ev = jieEventsAround(birth.getYear());
        var bjd = birth.getJulianDay();
        var current = null, prev = null, next = null, i;
        for (i = 0; i < ev.length; i++) {
          if (ev[i].jd <= bjd) current = ev[i];
          else {
            next = ev[i];
            prev = i >= 1 ? ev[i - 1] : current;
            break;
          }
        }
        if (current && (prev || next)) {
          if (!prev) prev = current;
          jieUsed = forward ? next : prev;
          if (jieUsed) {
            qiyun = qiyunFromDays(Math.abs(jieUsed.jd - bjd));
            dayun = buildDayun(monthP.gan, monthP.zhi, forward, qiyun.years, qiyun.months, 8);
          }
        }
      }
    }

    var birthYear = opts.birthYear;
    if (birthYear == null && wuse && wuse.solarInput) birthYear = wuse.solarInput.y;
    if (birthYear == null && inst) birthYear = inst.y;
    var nowYear = opts.nowYear != null ? opts.nowYear : currentBeijingYear();
    var liunian = [];
    if (birthYear != null) {
      var y;
      for (y = birthYear; y <= nowYear; y++) {
        liunian.push({ year: y, gz: yearGz(y), isCurrent: y === nowYear });
      }
    }

    return {
      pillars: pillars,
      shensha: shensha,
      forward: forward,
      qiyun: qiyun,
      dayun: dayun,
      jieUsed: jieUsed ? { nameTrad: jieUsed.nameTrad, text: jieUsed.text } : null,
      liunian: liunian,
      currentYear: nowYear,
      currentGz: yearGz(nowYear),
      sex: sex,
      unknownHour: unknownHour,
      timezone: "Beijing time (UTC+8)"
    };
  }

  function formatDayunRow(row, lang) {
    if (lang === "en") {
      var gz = stemPy(row.gan) + " " + branchPy(row.zhi);
      if (row.isPre) {
        var end = row.endAgeMonths
          ? ("age " + row.endAgeYears + " years " + row.endAgeMonths + " months")
          : ("age " + row.endAgeYears);
        return { seq: "Before the first cycle", ages: "From birth to " + end, gz: gz + " (early cycle)" };
      }
      return { seq: String(row.seq), ages: "Ages " + row.startAge + "–" + row.endAgeYears, gz: gz };
    }
    if (row.isPre) {
      var preEnd = row.endAgeMonths ? (row.endAgeYears + "歲" + row.endAgeMonths + "個月") : (row.endAgeYears + "歲");
      return { seq: "起運前", ages: "0歲–" + preEnd, gz: row.gz + "（小運）" };
    }
    return { seq: String(row.seq), ages: row.startAge + "–" + row.endAgeYears + "歲", gz: row.gz };
  }

  function formatShensha(item, lang) {
    if (lang === "en") {
      return {
        name: SHENSHA_EN[item.name] || item.name,
        positions: item.positions.map(function (p) { return POS_EN[p] || p; }).join(", "),
        method: METHOD_EN[item.method] || item.method
      };
    }
    return { name: item.name, positions: item.positions.join("、"), method: item.method };
  }

  function formatShishen(name, lang) {
    if (lang === "en") return SHISHEN_EN[name] || name;
    return name;
  }

  return {
    compute: compute,
    shishenOf: shishenOf,
    formatCanggan: formatCanggan,
    formatDayunRow: formatDayunRow,
    formatShensha: formatShensha,
    formatShishen: formatShishen,
    stemPy: stemPy,
    branchPy: branchPy,
    yearGz: yearGz,
    jieEventsAround: jieEventsAround,
    qiyunFromDays: qiyunFromDays,
    WX_EN: WX_EN,
    GAN: GAN,
    ZHI: ZHI
  };
});
