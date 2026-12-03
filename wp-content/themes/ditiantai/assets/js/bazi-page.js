(function () {
  "use strict";
  if (typeof WuseCalc === "undefined") return;

  var lang = (window.DTT && DTT.lang === "en") ? "en" : "zh";
  var isEn = lang === "en";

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

  var CITY_EN = {
    "臺北": "Taipei", "新北": "New Taipei", "桃園": "Taoyuan", "新竹": "Hsinchu",
    "臺中": "Taichung", "嘉義": "Chiayi", "臺南": "Tainan", "高雄": "Kaohsiung",
    "屏東": "Pingtung", "基隆": "Keelung", "宜蘭": "Yilan", "花蓮": "Hualien",
    "臺東": "Taitung", "香港": "Hong Kong", "澳門": "Macau", "新加坡": "Singapore",
    "吉隆坡": "Kuala Lumpur", "檳城": "Penang", "北京": "Beijing", "天津": "Tianjin",
    "上海": "Shanghai", "重慶": "Chongqing", "廣州": "Guangzhou", "深圳": "Shenzhen",
    "東莞": "Dongguan", "成都": "Chengdu", "武漢": "Wuhan", "西安": "Xi'an",
    "杭州": "Hangzhou", "寧波": "Ningbo", "南京": "Nanjing", "蘇州": "Suzhou",
    "廈門": "Xiamen", "福州": "Fuzhou", "青島": "Qingdao", "濟南": "Jinan",
    "大連": "Dalian", "瀋陽": "Shenyang", "長春": "Changchun", "哈爾濱": "Harbin",
    "長沙": "Changsha", "鄭州": "Zhengzhou", "昆明": "Kunming", "合肥": "Hefei",
    "南昌": "Nanchang", "南寧": "Nanning", "海口": "Haikou", "貴陽": "Guiyang",
    "太原": "Taiyuan", "石家莊": "Shijiazhuang", "洛陽": "Luoyang", "拉薩": "Lhasa",
    "銀川": "Yinchuan", "西寧": "Xining", "蘭州": "Lanzhou", "呼和浩特": "Hohhot",
    "烏魯木齊": "Ürümqi", "喀什": "Kashgar", "庫爾勒": "Korla", "伊寧": "Yining",
    "克拉瑪依": "Karamay", "阿克蘇": "Aksu", "和田": "Hotan", "哈密": "Hami",
    "吐魯番": "Turpan", "昌吉": "Changji", "石河子": "Shihezi", "阿勒泰": "Altay",
    "塔城": "Tacheng", "東京": "Tokyo", "橫濱": "Yokohama", "大阪": "Osaka",
    "京都": "Kyoto", "名古屋": "Nagoya", "福岡": "Fukuoka", "札幌": "Sapporo",
    "首爾": "Seoul", "釜山": "Busan", "曼谷": "Bangkok", "河內": "Hanoi",
    "胡志明市": "Ho Chi Minh City", "金邊": "Phnom Penh", "仰光": "Yangon",
    "雅加達": "Jakarta", "峇里島": "Bali", "馬尼拉": "Manila", "雪梨": "Sydney",
    "墨爾本": "Melbourne", "布里斯本": "Brisbane", "珀斯": "Perth", "奧克蘭": "Auckland",
    "紐約": "New York", "芝加哥": "Chicago", "休士頓": "Houston", "洛杉磯": "Los Angeles",
    "三藩市": "San Francisco", "溫哥華": "Vancouver", "多倫多": "Toronto",
    "蒙特婁": "Montreal", "檀香山": "Honolulu", "倫敦": "London", "巴黎": "Paris",
    "柏林": "Berlin", "阿姆斯特丹": "Amsterdam", "蘇黎世": "Zurich", "維也納": "Vienna",
    "羅馬": "Rome", "馬德里": "Madrid", "里斯本": "Lisbon",
    "斯德哥爾摩": "Stockholm", "赫爾辛基": "Helsinki", "雅典": "Athens",
    "伊斯坦堡": "Istanbul"
  };

  var COLOR_FACT = {
    "木": { zh: "青（綠）", en: "cyan-green (qing)" },
    "火": { zh: "赤", en: "red (chi)" },
    "土": { zh: "黃", en: "yellow" },
    "金": { zh: "白", en: "white" },
    "水": { zh: "黑", en: "black" }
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
      var head = ["", "十", "二十", "三十", "四十", "五十"][tens] || (cnDigitStr(tens) + "十");
      return head + (ones ? DIGITS[ones] : "");
    }
    return String(n).split("").map(function (ch) { return DIGITS[ch] || ch; }).join("");
  }

  function cnYear(y) {
    var s = String(Math.abs(y));
    var out = s.split("").map(function (ch) { return ch === "0" ? "〇" : (DIGITS[ch] || ch); }).join("");
    return y < 0 ? "前" + out : out;
  }

  function cnDate(y, m, d) {
    return cnYear(y) + "年" + cnDigitStr(m) + "月" + cnDigitStr(d) + "日";
  }

  function cnHourMin(h, min, sec) {
    var t = cnDigitStr(h) + "時";
    if (!min && !sec) return t + "整";
    t += (min < 10 ? "〇" : "") + cnDigitStr(min) + "分";
    if (sec) t += (sec < 10 ? "〇" : "") + cnDigitStr(sec) + "秒";
    return t;
  }

  function pad2(n) {
    n = Math.floor(Math.abs(n));
    return (n < 10 ? "0" : "") + n;
  }

  function enDateTime(p) {
    return p.y + "-" + pad2(p.m) + "-" + pad2(p.d) + " " + pad2(p.h) + ":" + pad2(p.min) + (p.sec ? ":" + pad2(p.sec) : "");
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

  function cityLabel(c) {
    if (!c) return "";
    if (!isEn) return c.name;
    if (CITY_EN[c.name]) return CITY_EN[c.name];
    if (c.aliases) {
      var parts = c.aliases.split(",");
      for (var i = 0; i < parts.length; i++) {
        var a = parts[i].trim();
        if (/[A-Za-z]/.test(a)) return a;
      }
    }
    return c.name;
  }

  function findCityByInput(q) {
    if (!q) return null;
    var direct = WuseCalc.findCity(q);
    if (direct) return direct;
    if (!isEn || !WuseCalc.CITIES) return null;
    var key = q.trim().toLowerCase();
    var name, i, c;
    for (name in CITY_EN) {
      if (CITY_EN[name].toLowerCase() === key) return WuseCalc.findCity(name);
    }
    for (i = 0; i < WuseCalc.CITIES.length; i++) {
      c = WuseCalc.CITIES[i];
      if (cityLabel(c).toLowerCase() === key) return c;
    }
    return null;
  }

  function filterCities(q) {
    var list = WuseCalc.CITIES || [];
    if (!isEn) return WuseCalc.filterCities(q);
    var key = (q || "").trim().toLowerCase();
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (!key) {
        out.push(c);
      } else {
        var label = cityLabel(c).toLowerCase();
        var alias = (c.aliases || "").toLowerCase();
        if (label.indexOf(key) !== -1 || alias.indexOf(key) !== -1 || (c.name && c.name.indexOf(q.trim()) !== -1)) {
          out.push(c);
        }
      }
      if (out.length >= 20) break;
    }
    return out;
  }

  function stemName(p) {
    if (!isEn) return p.gan;
    return p.ganPy === "Wu" ? "Wu (stem)" : p.ganPy;
  }

  function branchName(p) {
    if (!isEn) return p.zhi;
    if (p.zhiPy === "Wu") return "Wu (branch)";
    if (p.zhiPy === "Yin") return "Yin (branch)";
    return p.zhiPy;
  }

  function pillarTitle(p) {
    if (!p) return "—";
    if (!isEn) return p.pillar;
    return stemName(p) + " " + branchName(p);
  }

  function pillarSub(p) {
    if (!p) return "";
    if (!isEn) return p.gan + "（" + p.yinyang + "）";
    return stemName(p) + " (" + p.yinyangEn + ")";
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text == null ? "" : text;
  }

  var timeBasis = "beijing";
  var fold = 0;
  var sex = "";
  var branchSelect = document.getElementById("branch-select");
  var exactHour = document.getElementById("exact-hour");
  var exactMinute = document.getElementById("exact-minute");
  var cityInput = document.getElementById("city-input");
  var citySuggest = document.getElementById("city-suggest");
  var formError = document.getElementById("form-error");
  var form = document.getElementById("bazi-form");
  var xjWrap = document.getElementById("xj-wrap");
  var foldWrap = document.getElementById("fold-wrap");

  function fillTimeSelects() {
    var h, m, opt;
    for (h = 0; h <= 23; h++) {
      opt = document.createElement("option");
      opt.value = String(h);
      opt.textContent = isEn ? pad2(h) : (cnDigitStr(h) + "時");
      exactHour.appendChild(opt);
    }
    for (m = 0; m <= 59; m++) {
      opt = document.createElement("option");
      opt.value = String(m);
      opt.textContent = isEn ? pad2(m) : (cnDigitStr(m) + "分");
      exactMinute.appendChild(opt);
    }
  }
  fillTimeSelects();

  function birthApi() {
    var root = document.getElementById("dtt-birthdate");
    if (root && root._dttBirth) return root._dttBirth;
    if (window.DttBirthDate && root) return DttBirthDate.init(root, { lang: isEn ? "en" : "zh" });
    return null;
  }

  function birthState() {
    var api = birthApi();
    return api ? api.get() : { calendar: "solar", year: null, month: null, day: null, leap: false };
  }

  document.addEventListener("dtt-birthdate-switch-fail", function () {
    showError(isEn
      ? "This date has no counterpart in the other calendar. Please check the year, month, and day. The calendar was not switched, and the date is unchanged."
      : "這一天在另一種曆法裡無法對應，請先核對年月日。切換未完成，日期仍保持原樣。");
  });

  function setSeg(rootId, attr, value) {
    var buttons = document.querySelectorAll("#" + rootId + " button");
    Array.prototype.forEach.call(buttons, function (b) {
      b.classList.toggle("is-on", b.getAttribute(attr) === value);
    });
  }

  document.getElementById("xj-seg").addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.tagName === "BUTTON") {
      timeBasis = t.getAttribute("data-basis") || "beijing";
      setSeg("xj-seg", "data-basis", timeBasis);
    }
  });

  document.getElementById("fold-seg").addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.tagName === "BUTTON") {
      fold = t.getAttribute("data-fold") === "1" ? 1 : 0;
      setSeg("fold-seg", "data-fold", String(fold));
    }
  });

  document.getElementById("sex-seg").addEventListener("click", function (e) {
    var t = e.target;
    if (t && t.tagName === "BUTTON") {
      sex = t.getAttribute("data-sex") || "";
      setSeg("sex-seg", "data-sex", sex);
    }
  });

  function showError(msg) {
    formError.textContent = msg || "";
    formError.hidden = !msg;
    formError.classList.toggle("is-on", !!msg);
  }

  function hideSuggest() {
    citySuggest.classList.remove("is-open");
    citySuggest.hidden = true;
    citySuggest.innerHTML = "";
  }

  var suggestIndex = -1;
  function renderSuggest(list) {
    citySuggest.innerHTML = "";
    suggestIndex = -1;
    if (!list.length) { hideSuggest(); return; }
    list.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = cityLabel(c);
      b.setAttribute("data-name", c.name);
      b.setAttribute("data-label", cityLabel(c));
      b.addEventListener("mousedown", function (e) {
        e.preventDefault();
        cityInput.value = cityLabel(c);
        hideSuggest();
        updateAuxFields();
      });
      citySuggest.appendChild(b);
    });
    citySuggest.hidden = false;
    citySuggest.classList.add("is-open");
  }

  var lonInput = document.getElementById("lon-input");
  var offsetInput = document.getElementById("utc-offset-input");
  var offsetWrap = document.getElementById("offset-wrap");
  var boundaryAsk = document.getElementById("boundary-ask");

  function updateAuxFields() {
    var city = findCityByInput(cityInput.value);
    xjWrap.classList.toggle("is-hidden", !(city && city.xinjiang));
    if (!(city && city.xinjiang)) {
      timeBasis = "beijing";
      setSeg("xj-seg", "data-basis", "beijing");
    }
    var hasLon = !!(lonInput && lonInput.value.trim() !== "");
    if (offsetWrap) offsetWrap.classList.toggle("is-hidden", !(hasLon && !city));
  }

  if (lonInput) lonInput.addEventListener("input", updateAuxFields);

  cityInput.addEventListener("focus", function () {
    renderSuggest(filterCities(cityInput.value));
  });
  cityInput.addEventListener("input", function () {
    renderSuggest(filterCities(cityInput.value));
    updateAuxFields();
  });
  cityInput.addEventListener("blur", function () {
    setTimeout(hideSuggest, 120);
    updateAuxFields();
  });
  cityInput.addEventListener("keydown", function (e) {
    var items = citySuggest.querySelectorAll("button");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!items.length) return;
      e.preventDefault();
      if (e.key === "ArrowDown") suggestIndex = Math.min(items.length - 1, suggestIndex + 1);
      else suggestIndex = Math.max(0, suggestIndex - 1);
      Array.prototype.forEach.call(items, function (el, i) {
        el.classList.toggle("is-active", i === suggestIndex);
        if (i === suggestIndex) el.scrollIntoView({ block: "nearest" });
      });
    } else if (e.key === "Enter") {
      if (suggestIndex >= 0 && items[suggestIndex]) {
        e.preventDefault();
        cityInput.value = items[suggestIndex].getAttribute("data-label") || items[suggestIndex].getAttribute("data-name");
        hideSuggest();
        updateAuxFields();
      }
    } else if (e.key === "Escape") {
      hideSuggest();
    }
  });

  function readClock() {
    var eh = exactHour.value;
    var em = exactMinute.value;
    if ((eh === "") !== (em === "")) {
      return { error: isEn
        ? "Please choose both the hour and the minute, or leave both empty to use the two-hour branch."
        : "請同時選取時與分，或留空以使用時辰。" };
    }
    if (eh !== "" && em !== "") {
      return { hour: parseInt(eh, 10), minute: parseInt(em, 10), unknownHour: false, clockFuzzy: false };
    }
    var mid = BRANCH_MID[branchSelect.value] || BRANCH_MID.unknown;
    return { hour: mid[0], minute: mid[1], unknownHour: branchSelect.value === "unknown", clockFuzzy: true };
  }

  function lateZiNote(out) {
    var alt = out.altDayPillar;
    if (!isEn) {
      var zh = "此時落在晚子時（二十三時至二十四時）。本站默認按二十三時換日，日柱為" + out.dayPillar.pillar + "。";
      if (alt) zh += "若依另一派（零時換日），日柱為" + alt.pillar + "。";
      return zh;
    }
    var en = "The time falls in the late Zi hour (23:00–24:00). By default the day changes at 23:00, so the day pillar is " + pillarTitle(out.dayPillar) + ".";
    if (alt) en += " The other school (day change at 00:00) gives " + pillarTitle(alt) + ".";
    return en;
  }

  function displayNotes(out, unknownHour) {
    var notes = [];
    (out.notes || []).forEach(function (n) {
      if (n.code === "LATE_ZI") {
        notes.push(lateZiNote(out));
        return;
      }
      if (n.code === "NO_TST") return;
      notes.push(isEn ? n.en : n.zh);
    });
    if (unknownHour) {
      notes.unshift(isEn
        ? "The hour was unknown, so true solar time was not applied. Year, month and day pillars are drawn from civil noon on that date, uncorrected, only as a date instant. The hour pillar is unmarked; noon is not treated as a claimed birth hour."
        : "時辰不詳，未做真太陽時校正。年月日柱按該日正午（未經校正）作為日期時刻排出，時柱標為不詳，不以午時充作出生時辰。");
    }
    return notes;
  }

  function elementName(p) {
    if (!p) return "";
    if (p.elEn) return p.elEn;
    return { "木": "Wood", "火": "Fire", "土": "Earth", "金": "Metal", "水": "Water" }[p.el] || "";
  }

  function dayFact(p) {
    var fact = COLOR_FACT[p.el] || { zh: "", en: "" };
    if (!isEn) {
      return "日干為" + p.gan + "，屬" + p.yinyang + "。五行屬" + p.el + "。傳統色名為" + fact.zh + "。十神、藏干與納音見下方各欄，只說明盤面結構，不是性格評分。本頁不含用神推斷。";
    }
    return "The day stem is " + stemName(p) + ", " + p.yinyangEn + ". The element is " + elementName(p) + ". The traditional color name is " + fact.en + ". The ten gods, hidden stems and sounds below map the structure of the chart; they are not a character score. A reading of the useful god is not included.";
  }


  function renderChartExtras(out, unknownHour) {
    var slots = ["year", "month", "day", "time"];
    var lang = isEn ? "en" : "zh";
    function clearExtras() {
      slots.forEach(function (s) {
        setText("pillar-" + s + "-god", "");
        setText("pillar-" + s + "-hidden", "");
      });
      var body = document.getElementById("dayun-body");
      if (body) body.innerHTML = "";
      var list = document.getElementById("liunian-list");
      if (list) list.innerHTML = "";
      var sh = document.getElementById("shensha-list");
      if (sh) sh.innerHTML = "";
      var dayunBlock = document.getElementById("block-dayun");
      var missing = document.getElementById("dayun-missing");
      if (dayunBlock) dayunBlock.classList.add("is-hidden");
      if (missing) {
        missing.textContent = "";
        missing.classList.add("is-hidden");
      }
    }
    if (typeof DttBaziExtend === "undefined") {
      clearExtras();
      return;
    }
    /* When the hour is unknown, the hour pillar is left unmarked. Year,
       month and day still use uncorrected civil noon as a date instant. */
    var ext = DttBaziExtend.compute({
      wuse: out,
      sex: sex === "male" ? "男" : (sex === "female" ? "女" : ""),
      unknownHour: !!unknownHour
    });
    var map = { year: ext.pillars.year, month: ext.pillars.month, day: ext.pillars.day, time: ext.pillars.hour };
    slots.forEach(function (s) {
      var rec = map[s];
      var god = rec.shishen;
      if (god === "未知") {
        setText("pillar-" + s + "-god", isEn ? "Ten god unknown (hour not given)" : "十神未知（未填時辰）");
      } else {
        setText("pillar-" + s + "-god", isEn
          ? ("Ten god: " + DttBaziExtend.formatShishen(god, "en"))
          : ("十神：" + DttBaziExtend.formatShishen(god, "zh")));
      }
      if (rec.canggan) {
        setText("pillar-" + s + "-hidden", isEn
          ? ("Hidden stems: " + DttBaziExtend.formatCanggan(rec.canggan, "en"))
          : ("藏干：" + DttBaziExtend.formatCanggan(rec.canggan, "zh")));
      } else {
        setText("pillar-" + s + "-hidden", isEn ? "Hidden stems unknown (hour not given)" : "藏干未知（未填時辰）");
      }
    });

    var dayunBlock = document.getElementById("block-dayun");
    var missing = document.getElementById("dayun-missing");
    var body = document.getElementById("dayun-body");
    if (!ext.dayun) {
      if (dayunBlock) dayunBlock.classList.add("is-hidden");
      if (missing) {
        missing.classList.remove("is-hidden");
        missing.textContent = isEn
          ? "Choose male or female to see the luck cycles. The four pillars above do not depend on that choice."
          : "請先選擇性別，以排出大運。上方四柱不依性別而改變。";
      }
      if (body) body.innerHTML = "";
      setText("dayun-lead", "");
    } else {
      if (missing) {
        missing.textContent = "";
        missing.classList.add("is-hidden");
      }
      if (dayunBlock) dayunBlock.classList.remove("is-hidden");
      var dirZh = ext.forward ? "順排" : "逆排";
      var dirEn = ext.forward ? "forward" : "reverse";
      var qText;
      if (isEn) {
        qText = ext.qiyun.months
          ? (ext.qiyun.years + " years " + ext.qiyun.months + " months")
          : (ext.qiyun.years + (ext.qiyun.years === 1 ? " year" : " years"));
        setText("dayun-lead", "The cycles run " + dirEn + ". The first cycle begins at " + qText + " of age. Yang-year male and yin-year female charts run forward; yin-year male and yang-year female charts run in reverse. Ages are converted from the number of days to the nearest principal solar term, and are for cultural reference only.");
      } else {
        qText = ext.qiyun.months ? (ext.qiyun.years + "歲" + ext.qiyun.months + "個月") : (ext.qiyun.years + "歲");
        setText("dayun-lead", "方向為" + dirZh + "，起運約在" + qText + "。陽年男、陰年女順行；陰年男、陽年女逆行。起運歲數按出生日到最近「節」的距離折算，僅供文化參考。");
      }
      body.innerHTML = "";
      ext.dayun.forEach(function (row) {
        var fmt = DttBaziExtend.formatDayunRow(row, lang);
        var tr = document.createElement("tr");
        var td0 = document.createElement("td");
        var td1 = document.createElement("td");
        var td2 = document.createElement("td");
        td0.textContent = fmt.seq;
        td1.textContent = fmt.ages;
        td2.textContent = fmt.gz;
        tr.appendChild(td0);
        tr.appendChild(td1);
        tr.appendChild(td2);
        body.appendChild(tr);
      });
    }

    var lead = document.getElementById("liunian-lead");
    var list = document.getElementById("liunian-list");
    if (lead && list) {
      if (isEn) {
        lead.textContent = "The current year in Beijing time is " + ext.currentYear + " (" + DttBaziExtend.stemPy(ext.currentGz.charAt(0)) + " " + DttBaziExtend.branchPy(ext.currentGz.charAt(1)) + "). The list runs from the year of birth to the current year. Annual pillars are a traditional pairing with the luck cycles, not a forecast.";
      } else {
        lead.textContent = "目前北京時間為" + ext.currentYear + "年" + ext.currentGz + "。下列由出生年列至今年。流年與大運並讀時，只作傳統歲運對照，不是預測。";
      }
      list.innerHTML = "";
      ext.liunian.forEach(function (row) {
        var li = document.createElement("li");
        if (row.isCurrent) li.className = "is-current";
        if (isEn) {
          li.textContent = row.year + " · " + DttBaziExtend.stemPy(row.gz.charAt(0)) + " " + DttBaziExtend.branchPy(row.gz.charAt(1));
        } else {
          li.textContent = row.year + "年" + row.gz;
        }
        list.appendChild(li);
      });
    }

    var shList = document.getElementById("shensha-list");
    if (shList) {
      shList.innerHTML = "";
      if (!ext.shensha.length) {
        var empty = document.createElement("li");
        empty.textContent = isEn ? "No spirit star from this table appears in the chart." : "本表沒有命中的神煞。";
        shList.appendChild(empty);
      } else {
        ext.shensha.forEach(function (item) {
          var fmt = DttBaziExtend.formatShensha(item, lang);
          var li = document.createElement("li");
          li.textContent = isEn
            ? (fmt.name + " — seen in the " + fmt.positions + " — " + fmt.method)
            : (fmt.name + " — 見於" + fmt.positions + " — " + fmt.method);
          shList.appendChild(li);
        });
      }
    }
  }

  function signedMinutes(n) {
    if (n == null || !isFinite(n)) return "";
    var abs = Math.abs(n).toFixed(2);
    if (n > 0) return "+" + abs;
    if (n < 0) return "-" + abs;
    return abs;
  }

  function parseLongitudeField() {
    if (!lonInput) return { value: null };
    var raw = lonInput.value.trim();
    if (!raw) return { value: null };
    var n = parseFloat(raw);
    if (!isFinite(n) || n < -180 || n > 180) {
      return { error: isEn
        ? "Please enter a longitude between -180 and 180 (east is positive)."
        : "請輸入介於 -180 與 180 之間的經度（東經為正）。" };
    }
    return { value: n };
  }

  function parseOffsetField() {
    if (!offsetInput) return { value: null };
    var raw = offsetInput.value.trim();
    if (!raw) return { value: null };
    var n = parseFloat(raw);
    if (!isFinite(n) || n < -14 || n > 14) {
      return { error: isEn
        ? "Please enter the UTC offset the clock used, as hours between -14 and 14."
        : "請填鐘表所用的時區偏移，單位為小時，介於 -14 與 14 之間。" };
    }
    return { value: n };
  }

  function offsetHoursForCity(city, y, m, d, h, min, foldUsed, basis) {
    var tz = city && city.zone;
    if (city && city.xinjiang && basis === "xinjiang" && city.localZone) tz = city.localZone;
    if (!tz || typeof WuseCalc.resolveOffset !== "function") return 8;
    var res = WuseCalc.resolveOffset(tz, y, m, d, h, min, 0, foldUsed || 0);
    return res.offsetHours;
  }

  function toClockParts(adj) {
    return { y: adj.year, m: adj.month, d: adj.day, h: adj.hour, min: adj.minute, sec: adj.second || 0 };
  }

  function formatClockParts(c) {
    if (isEn) return enDateTime(c);
    return cnDate(c.y, c.m, c.d) + " " + cnHourMin(c.h, c.min, c.sec);
  }

  function evRow(dl, label, value) {
    var dt = document.createElement("dt");
    dt.textContent = label;
    var dd = document.createElement("dd");
    dd.textContent = value;
    dl.appendChild(dt);
    dl.appendChild(dd);
  }

  function evHead(dl, text, cls) {
    var div = document.createElement("div");
    div.className = cls || "ev-method";
    div.textContent = text;
    dl.appendChild(div);
  }

  function showBoundaryAsk(text) {
    if (!boundaryAsk) return;
    if (!text) {
      boundaryAsk.textContent = "";
      boundaryAsk.classList.add("is-hidden");
      boundaryAsk.hidden = true;
      return;
    }
    boundaryAsk.textContent = text;
    boundaryAsk.classList.remove("is-hidden");
    boundaryAsk.hidden = false;
  }

  function hideProofBlocks() {
    ["block-uncertain", "block-evidence", "block-relations"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add("is-hidden");
    });
    var ev = document.getElementById("evidence-list");
    if (ev) ev.innerHTML = "";
    var rel = document.getElementById("relations-list");
    if (rel) rel.innerHTML = "";
    showBoundaryAsk("");
  }

  function renderNayin(out, unknownHour) {
    var map = { year: out.yearPillar, month: out.monthPillar, day: out.dayPillar, time: out.timePillar };
    ["year", "month", "day", "time"].forEach(function (s) {
      var el = document.getElementById("pillar-" + s + "-nayin");
      if (!el) return;
      if (unknownHour && s === "time") {
        el.textContent = "";
        return;
      }
      if (typeof DttBaziProof === "undefined" || !map[s] || !map[s].pillar) {
        el.textContent = "";
        return;
      }
      var hans = DttBaziProof.nayinOf(map[s].pillar);
      el.textContent = hans
        ? (isEn ? ("Sound: " + DttBaziProof.formatNayin(hans, "en")) : ("納音：" + DttBaziProof.formatNayin(hans, "zh")))
        : "";
    });
  }

  function renderEvidence(view) {
    var block = document.getElementById("block-evidence");
    var dl = document.getElementById("evidence-list");
    if (!block || !dl) return;
    dl.innerHTML = "";
    if (!view) {
      block.classList.add("is-hidden");
      return;
    }
    block.classList.remove("is-hidden");
    (view.rows || []).forEach(function (row) {
      if (row.type === "head") evHead(dl, row.value || row.label);
      else if (row.type === "warn") evHead(dl, row.value || row.label, "ev-warn");
      else evRow(dl, row.label, row.value);
    });
    if (view.applied && view.solar && view.solar.methods) {
      ["longitude_correction", "apparent_solar"].forEach(function (key) {
        var method = view.solar.methods[key];
        evHead(dl, isEn ? method.label_en : method.label_zh);
        evRow(dl, isEn ? "Corrected time" : "校正時刻", method.corrected_time);
        evRow(dl, isEn ? "Hour branch" : "時辰", method.hour_branch);
        evRow(dl, isEn ? "Minutes from the hour-branch boundary" : "距時辰交界分鐘", method.minutes_from_boundary.toFixed(1));
        evRow(dl, isEn ? "Critical" : "是否接近交界", method.is_critical ? (isEn ? "Yes" : "是") : (isEn ? "No" : "否"));
        evRow(dl, isEn ? "Crossed midnight" : "是否跨日", method.crossed_midnight ? (isEn ? "Yes; pillars use the corrected date." : "是；受影響的柱已按校正後日期重算。") : (isEn ? "No" : "否"));
      });
    }
    var cmp = view.comparison;
    if (cmp) {
      evHead(dl, isEn ? "Before and after" : "校正前後對照");
      evRow(dl, isEn ? "Clock time (before)" : "鐘表時刻（校正前）", cmp.clock_time);
      evRow(dl, isEn ? "Longitude-correction time (after)" : "經度校正時刻（校正後）", cmp.longitude_correction_time);
      evRow(dl, isEn ? "Apparent-solar time (after)" : "視太陽時時刻（校正後）", cmp.apparent_solar_time);
      evRow(dl, isEn ? "Hour branch before / longitude correction / apparent solar" : "時辰對照（校正前／經度校正／視太陽時）",
        [cmp.clock_hour_branch, cmp.longitude_correction_branch, cmp.apparent_solar_branch].filter(Boolean).join(" / "));
      if (cmp.hour_pillar_before || cmp.hour_pillar_after_longitude || cmp.hour_pillar_after_apparent) {
        evRow(dl, isEn ? "Hour pillar before / longitude correction / apparent solar" : "時柱對照（校正前／經度校正／視太陽時）",
          [cmp.hour_pillar_before || "—", cmp.hour_pillar_after_longitude || "—", cmp.hour_pillar_after_apparent || cmp.hour_pillar_after_longitude || "—"].join(" / "));
      }
      if (cmp.methods_disagree) {
        evHead(dl, isEn
          ? "The two methods fall in different two-hour branches. Both are shown; neither is chosen in silence."
          : "兩種算法落入不同時辰，已同時列出，不會暗中只取一種。", "ev-warn");
      } else if (cmp.hour_branch_changed) {
        evHead(dl, isEn
          ? "The hour branch changed after correction. The comparison is shown above."
          : "校正後時辰與鐘表時辰不同，對照見上。", "ev-warn");
      }
    }
  }

  function renderUncertain(evidence, out, altOut) {
    var block = document.getElementById("block-uncertain");
    var lead = document.getElementById("uncertain-lead");
    var line = document.getElementById("uncertain-line");
    if (!block) return;
    if (!evidence || !evidence.hour_pillar_uncertain) {
      block.classList.add("is-hidden");
      if (lead) lead.textContent = "";
      if (line) line.textContent = "";
      return;
    }
    block.classList.remove("is-hidden");
    var lonM = evidence.methods.longitude_correction;
    var appM = evidence.methods.apparent_solar;
    var lonHour = out && out.timePillar ? (isEn ? pillarTitle(out.timePillar) : out.timePillar.pillar) : lonM.hour_branch;
    var appHour = altOut && altOut.timePillar ? (isEn ? pillarTitle(altOut.timePillar) : altOut.timePillar.pillar) : appM.hour_branch;
    if (lead) {
      lead.textContent = isEn
        ? ("Longitude correction gives the hour branch " + lonM.hour_branch + " at " + lonM.corrected_time + ". Apparent solar time (including the equation of time) gives " + appM.hour_branch + " at " + appM.corrected_time + ".")
        : ("經度校正為" + lonM.hour_branch + "時，校正時刻 " + lonM.corrected_time + "。視太陽時（含均時差）為" + appM.hour_branch + "時，校正時刻 " + appM.corrected_time + "。");
    }
    if (line) {
      var bits = [];
      if (isEn) {
        bits.push("Hour pillar by longitude correction: " + lonHour + ".");
        bits.push("Hour pillar by apparent solar time: " + appHour + ".");
        if (altOut && altOut.dayPillar && out && out.dayPillar && altOut.dayPillar.pillar !== out.dayPillar.pillar) {
          bits.push("The day pillar also differs: " + pillarTitle(out.dayPillar) + " by longitude correction, " + pillarTitle(altOut.dayPillar) + " by apparent solar time.");
        }
      } else {
        bits.push("經度校正之時柱：" + lonHour + "。");
        bits.push("視太陽時之時柱：" + appHour + "。");
        if (altOut && altOut.dayPillar && out && out.dayPillar && altOut.dayPillar.pillar !== out.dayPillar.pillar) {
          bits.push("日柱亦不同：經度校正為" + out.dayPillar.pillar + "，視太陽時為" + altOut.dayPillar.pillar + "。");
        }
      }
      line.textContent = bits.join(" ");
    }
  }

  function renderRelations(proof) {
    var block = document.getElementById("block-relations");
    var list = document.getElementById("relations-list");
    if (!block || !list) return;
    list.innerHTML = "";
    if (!proof || (!proof.relations.length && !proof.discrepancies.length)) {
      block.classList.add("is-hidden");
      return;
    }
    block.classList.remove("is-hidden");
    function posLabel(pos) {
      var mapZh = { year: "年", month: "月", day: "日", hour: "時" };
      var mapEn = { year: "year", month: "month", day: "day", hour: "hour" };
      return isEn ? (mapEn[pos] || pos) : (mapZh[pos] || pos);
    }
    (proof.relations || []).forEach(function (rel) {
      var li = document.createElement("li");
      var typ = isEn ? DttBaziProof.relationTypeEn(rel.type) : DttBaziProof.relationTypeHant(rel.type);
      var members = (rel.members || []).map(function (m) {
        return isEn ? (posLabel(m.position) + " " + m.char) : (posLabel(m.position) + m.char);
      }).join(isEn ? ", " : "、");
      var extra = rel.result ? (isEn ? (" → " + rel.result) : ("，化" + rel.result)) : "";
      li.textContent = typ + " — " + members + extra;
      list.appendChild(li);
    });
    (proof.discrepancies || []).forEach(function (d) {
      var li = document.createElement("li");
      li.textContent = isEn
        ? ("Lookup difference on the " + (d.position || "") + " pillar: site " + (d.site || "") + ", table " + (d.table || "") + ". The chart was not changed.")
        : ("查表與頁面在" + (d.position || "") + "柱不一致：頁面為" + (d.site || "") + "，對照表為" + (d.table || "") + "。四柱未改寫。");
      list.appendChild(li);
    });
    if (!(proof.relations || []).length && !(proof.discrepancies || []).length) {
      var empty = document.createElement("li");
      empty.textContent = isEn ? "No combination, clash, harm, or break from this table appears in the chart." : "本表沒有命中的刑沖合害。";
      list.appendChild(empty);
    }
  }

  function renderProofLayer(out, extras) {
    extras = extras || {};
    var evidence = extras.evidence || null;
    var altOut = extras.altOut || null;
    renderEvidence(extras.evidenceView || null);
    renderUncertain(evidence, out, altOut);
    renderNayin(out, !!extras.unknownHour);
    if (typeof DttBaziProof === "undefined" || !out) {
      var relBlock = document.getElementById("block-relations");
      if (relBlock) relBlock.classList.add("is-hidden");
      return;
    }
    var siteGods = extras.siteGods || null;
    var pillars = {
      year: out.yearPillar && out.yearPillar.pillar,
      month: out.monthPillar && out.monthPillar.pillar,
      day: out.dayPillar && out.dayPillar.pillar,
      hour: extras.unknownHour ? null : (out.timePillar && out.timePillar.pillar)
    };
    var proof = DttBaziProof.crossCheck(pillars, siteGods);
    renderRelations(proof);
  }

  function renderResult(out, unknownHour, extras) {
    document.getElementById("result-empty").classList.add("is-hidden");
    document.getElementById("result-main").classList.remove("is-hidden");

    setText("result-line", isEn ? out.line.en : out.line.zh);
    setText("pillar-year", pillarTitle(out.yearPillar));
    setText("pillar-month", pillarTitle(out.monthPillar));
    setText("pillar-day", pillarTitle(out.dayPillar));
    var timeCell = document.getElementById("cell-time");
    if (unknownHour) {
      setText("pillar-time", isEn ? "Hour unknown" : "時柱不詳");
      setText("pillar-time-sub", isEn ? "Not used as a birth hour" : "不以正午充作時辰");
      if (timeCell) timeCell.classList.add("is-unknown");
    } else {
      setText("pillar-time", pillarTitle(out.timePillar));
      setText("pillar-time-sub", pillarSub(out.timePillar));
      if (timeCell) timeCell.classList.remove("is-unknown");
    }
    setText("pillar-year-sub", pillarSub(out.yearPillar));
    setText("pillar-month-sub", pillarSub(out.monthPillar));
    setText("pillar-day-sub", isEn ? "Day pillar" : "日柱");
    setText("day-fact", dayFact(out.dayPillar));

    var altBox = document.getElementById("alt-box");
    var alt = out.altDayPillar;
    if (out.inLateZi && alt && alt.pillar !== out.dayPillar.pillar) {
      altBox.classList.remove("is-hidden");
      setText("alt-line", isEn
        ? WuseCalc.formatPillarLine(alt, out.calendar, "en")
        : WuseCalc.formatPillarLine(alt, out.calendar, "zh-Hant"));
    } else {
      altBox.classList.add("is-hidden");
      setText("alt-line", "");
    }

    extras = extras || {};
    var evidence = extras.evidence || null;
    var displayClock = extras.originalClock || out.clock;
    var timeBits = [];
    if (unknownHour) {
      timeBits.push(isEn
        ? "No clock time was given (hour unknown). True solar time was not applied. Details are in the evidence pack below."
        : "時辰不詳，未給鐘點，未做真太陽時校正。詳細說明見下方證據包。");
    } else if (evidence) {
      timeBits.push(isEn
        ? "Clock time " + formatClockParts(displayClock) + ". True solar time was applied; the before-and-after comparison is in the evidence pack below."
        : "鐘表時間 " + formatClockParts(displayClock) + "。已做真太陽時校正，對照見下方證據包。");
      if (evidence.hour_pillar_uncertain) {
        timeBits.push(isEn
          ? "The hour pillar is uncertain because the two methods disagree; both results are shown in the evidence pack."
          : "兩種算法不一致，時柱標為未定，兩種結果見下方證據包。");
      }
    } else if (out.usedTrueSolarTime) {
      timeBits.push(isEn
        ? "True solar time " + enDateTime(out.tst) + ". Details are in the evidence pack below."
        : "真太陽時 " + cnDate(out.tst.y, out.tst.m, out.tst.d) + " " + cnHourMin(out.tst.h, out.tst.min, out.tst.sec) + "。詳細說明見下方證據包。");
    } else {
      timeBits.push(isEn
        ? "Clock time " + formatClockParts(displayClock) + ". True solar time was not applied; the reason is in the evidence pack below."
        : "鐘表時間 " + formatClockParts(displayClock) + "。未做真太陽時校正，原因見下方證據包。");
    }
    var timeEl = document.getElementById("result-time");
    timeEl.textContent = timeBits.join("\n");

    var noteEl = document.getElementById("result-note");
    var notes = displayNotes(out, unknownHour);
    if (notes.length) {
      noteEl.textContent = notes.join("\n");
      noteEl.classList.remove("is-hidden");
    } else {
      noteEl.textContent = "";
      noteEl.classList.add("is-hidden");
    }

    if (out.ambiguousClock) foldWrap.classList.remove("is-hidden");

    renderChartExtras(out, unknownHour);
    var siteGods = null;
    if (typeof DttBaziExtend !== "undefined") {
      try {
        var ext = DttBaziExtend.compute({
          wuse: out,
          sex: sex === "male" ? "男" : (sex === "female" ? "女" : ""),
          unknownHour: !!unknownHour
        });
        siteGods = {
          year: ext.pillars.year.shishen,
          month: ext.pillars.month.shishen,
          day: ext.pillars.day.shishen,
          hour: ext.pillars.hour.shishen
        };
      } catch (ignore) {
        siteGods = null;
      }
    }
    renderProofLayer(out, {
      evidence: extras.evidence || null,
      evidenceView: extras.evidenceView || null,
      altOut: extras.altOut || null,
      originalClock: extras.originalClock || null,
      unknownHour: !!unknownHour,
      siteGods: siteGods
    });
    if (extras.evidence && extras.evidence.ask_finer_location) {
      showBoundaryAsk(isEn
        ? "After correction the time is close to an hour-branch boundary. Please enter a more precise location, or a manual longitude, so the hour pillar can be checked."
        : "校正後時刻接近時辰交界。請改填更精確的地點，或手動輸入經度，以便核對時柱。");
    } else {
      showBoundaryAsk("");
    }
  }

  function errorMessage(err, year, month, day) {
    if (err && err.code === "NO_LEAP") {
      if (isEn) return err.leapMonth ? ("The leap month in this year is leap month " + err.leapMonth + "; the month you chose is not a leap month.") : "This year has no leap month.";
      return err.leapMonth ? ("此年的閏月是閏" + cnDigitStr(err.leapMonth) + "月，所選月份不是閏月。") : "此年沒有閏月。";
    }
    if (err && err.code === "SHORT_MONTH") {
      return isEn
        ? ("This month has only " + err.dayCount + " days, and does not include the day you chose.")
        : ("此月只有" + cnDigitStr(err.dayCount) + "日，沒有所選的這一日。");
    }
    if (err && err.code === "NO_MONTH") {
      return isEn ? "This year does not have that month." : "此年沒有這個月份。";
    }
    if (err && err.code === "INVALID_DATE") {
      if (year === 1582 && month === 10 && day >= 5 && day <= 14) {
        return isEn
          ? "5–14 October 1582 did not exist when the calendar was reformed. Please check the date."
          : "一五八二年十月五日到十四日在曆法改換時並不存在，請核對日期。";
      }
      return isEn ? "This solar month does not have that day. Please choose another date." : "公曆此月沒有這一日，請改選日期。";
    }
    if (err && err.code === "UNKNOWN_CITY") {
      return isEn
        ? "That city is not in the list. Please choose from the suggestions, or leave the field empty and use the clock time. No other city will be applied for you."
        : "清單裡沒有這座城市，請改從建議清單中選擇；或留空，改按鐘點時刻計算。未選定時不會擅自套用其他城市。";
    }
    return isEn
      ? "These birth details could not be converted. Please check that the year, month, and day agree."
      : "這組出生日期無法換算，請檢查年、月、日是否相符。";
  }

  function runCalc() {
    hideSuggest();
    showError("");
    var birth = birthState();
    var year = birth.year;
    var month = birth.month;
    var day = birth.day;
    var calMode = birth.calendar === "lunar" ? "lunar" : "solar";
    var leapOn = !!birth.leap;
    if (year == null || !year) {
      showError(isEn
        ? "Please choose the year of birth."
        : "請選擇出生年份。");
      return;
    }
    if (year < 1900 || year > 2099) {
      showError(isEn
        ? "Please choose a year from 1900 to 2099."
        : "請選擇一九〇〇年至二〇九九年之間的年份。");
      return;
    }
    if (!month || !day) {
      showError(isEn ? "Please choose the month and the day of birth." : "請選擇出生月份與日期。");
      return;
    }
    var clock = readClock();
    if (clock.error) { showError(clock.error); return; }

    var typedCity = cityInput.value.trim();
    var city = findCityByInput(typedCity);
    if (typedCity && !city) {
      showError(isEn
        ? "That city is not in the list. Please choose from the suggestions, or leave the field empty and use the clock time. No other city will be applied for you."
        : "清單裡沒有這座城市，請改從建議清單中選擇；或留空，改按鐘點時刻計算。未選定時不會擅自套用其他城市。");
      return;
    }

    var lonField = parseLongitudeField();
    if (lonField.error) { showError(lonField.error); return; }
    var offField = parseOffsetField();
    if (offField.error) { showError(offField.error); return; }

    var input = {
      calendar: calMode,
      year: year,
      month: month,
      day: day,
      leap: !!(calMode === "lunar" && leapOn),
      hour: clock.hour,
      minute: clock.minute,
      second: 0,
      fold: fold,
      timeBasis: timeBasis
    };

    try {
      var solarYmd = { y: year, m: month, d: day };
      if (calMode === "lunar") {
        solarYmd = WuseCalc.lunarToSolar(year, month, day, leapOn);
      }
      var originalClock = { y: solarYmd.y, m: solarYmd.m, d: solarYmd.d, h: clock.hour, min: clock.minute, sec: 0 };
      var evidence = null;
      var altOut = null;
      var clockOut = null;
      var hasPlace = !!(city || lonField.value != null);
      var applyCorrection = typeof DttBaziProof !== "undefined" && DttBaziProof.shouldApplyTrueSolarTime({
        unknownHour: !!clock.unknownHour,
        hasPlace: hasPlace
      });
      if (applyCorrection) {
        var lon = lonField.value != null ? lonField.value : city.lon;
        var offH;
        if (city) {
          offH = offsetHoursForCity(city, solarYmd.y, solarYmd.m, solarYmd.d, clock.hour, clock.minute, fold, timeBasis);
        } else if (offField.value != null) {
          offH = offField.value;
        } else {
          showError(isEn
            ? "A longitude without a city needs the UTC offset the clock actually used, so the meridian is not assumed to be 120° east."
            : "只填經度、未選城市時，必須填寫鐘表當時的時區偏移，以免把標準經線誤設為東經 120 度。");
          return;
        }
        evidence = DttBaziProof.computeSolarTime({
          year: solarYmd.y,
          month: solarYmd.m,
          day: solarYmd.d,
          hour: clock.hour,
          minute: clock.minute,
          second: 0,
          longitude: lon,
          utc_offset_hours: offH,
          clock_fuzzy: !!clock.clockFuzzy,
          location_precision: lonField.value != null ? "manual-longitude" : "city",
          lang: isEn ? "en" : "zh"
        });
        /* Feed longitude-corrected civil time into the existing engine.
           Do not set useTrueSolarTime, so apparent solar time is not applied a second time, and is never chosen in silence. */
        var inst = evidence.methods.longitude_correction.corrected;
        input = {
          calendar: "solar",
          year: inst.year,
          month: inst.month,
          day: inst.day,
          hour: inst.hour,
          minute: inst.minute,
          second: inst.second || 0,
          fold: fold,
          timeBasis: timeBasis,
          useTrueSolarTime: false
        };
      } else {
        if (city) input.city = city;
        input.useTrueSolarTime = false;
      }

      clockOut = WuseCalc.compute({
        calendar: "solar",
        year: solarYmd.y,
        month: solarYmd.m,
        day: solarYmd.d,
        hour: clock.hour,
        minute: clock.minute,
        second: 0,
        fold: fold,
        timeBasis: timeBasis,
        useTrueSolarTime: false
      });
      var out = WuseCalc.compute(input);
      if (evidence && evidence.hour_pillar_uncertain) {
        var inst2 = evidence.methods.apparent_solar.corrected;
        altOut = WuseCalc.compute({
          calendar: "solar",
          year: inst2.year,
          month: inst2.month,
          day: inst2.day,
          hour: inst2.hour,
          minute: inst2.minute,
          second: inst2.second || 0,
          fold: fold,
          timeBasis: timeBasis,
          useTrueSolarTime: false
        });
      }
      var longitudeSource = { kind: "none" };
      if (lonField.value != null) {
        longitudeSource = {
          kind: "manual",
          longitude: lonField.value,
          city_zh: city && city.name,
          city_en: city && (CITY_EN[city.name] || city.name)
        };
      } else if (city) {
        longitudeSource = {
          kind: "city",
          longitude: city.lon,
          city_zh: city.name,
          city_en: CITY_EN[city.name] || city.name
        };
      }
      var standIn = originalClock
        ? (originalClock.y + "-" + pad2(originalClock.m) + "-" + pad2(originalClock.d) + " " + pad2(originalClock.h) + ":" + pad2(originalClock.min) + ":" + pad2(originalClock.sec || 0))
        : "";
      var evidenceView = null;
      if (typeof DttBaziProof !== "undefined" && typeof DttBaziProof.evidenceView === "function") {
        evidenceView = DttBaziProof.evidenceView({
          lang: isEn ? "en" : "zh",
          unknownHour: !!clock.unknownHour,
          hasPlace: hasPlace,
          applied: !!evidence,
          solar: evidence,
          longitude_source: longitudeSource,
          clock_time: standIn,
          stand_in_clock: standIn,
          clock_hour_branch: (!clock.unknownHour && typeof DttBaziProof.hourBranch === "function")
            ? DttBaziProof.hourBranch(clock.hour, clock.minute, 0)
            : "",
          hour_pillar_before: (!clock.unknownHour && clockOut && clockOut.timePillar) ? clockOut.timePillar.pillar : null,
          hour_pillar_after_longitude: (!clock.unknownHour && out && out.timePillar) ? out.timePillar.pillar : null,
          hour_pillar_after_apparent: (!clock.unknownHour && altOut && altOut.timePillar) ? altOut.timePillar.pillar : null
        });
      }
      renderResult(out, !!clock.unknownHour, {
        evidence: evidence,
        evidenceView: evidenceView,
        altOut: altOut,
        originalClock: originalClock
      });
    } catch (err) {
      showError(errorMessage(err, year, month, day));
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    runCalc();
  });
})();
