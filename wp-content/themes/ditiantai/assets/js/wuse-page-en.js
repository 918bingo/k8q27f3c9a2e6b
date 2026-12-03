
    (function () {
      var ICON_BASE = (window.DTT && DTT.iconBase) ? DTT.iconBase : 'assets/';
      var COLOR_EN = {
        Wood: "Wood qing / green",
        Fire: "Fire red",
        Earth: "Earth yellow",
        Metal: "Metal white",
        Water: "Water black"
      };
      var ICON_ALT = {
        "01-jin.png": "Metal: a square-holed coin and an ingot",
        "02-mu.png": "Wood: a branching tree",
        "03-shui.png": "Water: two figures, one heart",
        "04-huo.png": "Fire: a rising flame",
        "05-tu.png": "Earth: a mountain"
      };
      var STEM_TEXT = {
        "甲": "Jia is Yang Wood, “Great tree.” Wood qing / green is a reminder to put your strength into the measure and place of your connections, rather than spreading every relationship at once.",
        "乙": "Yi is Yin Wood, “Vine and grass.” Wood qing / green is a reminder to grow along the ties you already have, rather than forcing a path open.",
        "丙": "Bing is Yang Fire, “The sun.” Fire red is a reminder to take the step in front of you clearly, and to put your strength into what can be finished now.",
        "丁": "Ding is Yin Fire, “Lamp and candle.” Fire need not always flare outward; it may also be a coal under ash, burning one thing through. Fire red is a reminder to put your strength into the action that belongs to this moment, rather than spreading every intention at once.",
        "戊": "Wu (stem, Yang Earth) is “Mountain.” Earth yellow is a reminder that accumulation is built by setting each layer firm, not by piling everything to the summit at once.",
        "己": "Ji is Yin Earth, “Field soil.” Earth yellow is a reminder that accumulation may also be a slow tending and keeping, like soil worked again and again.",
        "庚": "Geng is Yang Metal, “Axe and raw metal.” Metal white is a reminder to see clearly the resources in your hands: take what should be taken, and keep what should be kept.",
        "辛": "Xin is Yin Metal, “Jewelry and refined metal.” Metal white is a reminder to put your resources in order, rather than laying everything out at once.",
        "壬": "Ren is Yang Water, “Rivers and ocean.” Water black is a reminder to sense the current of feeling first, then choose whether to draw near or step back.",
        "癸": "Gui is Yin Water, “Rain and dew.” Water black is a reminder that feeling may also seep in quietly — notice it first, then choose your distance."
      };
      var BRANCH_MID = {
        unknown: [12, 0], zi: [0, 0], chou: [2, 0], yin: [4, 0], mao: [6, 0],
        chen: [8, 0], si: [10, 0], wu: [12, 0], wei: [14, 0], shen: [16, 0],
        you: [18, 0], xu: [20, 0], hai: [22, 0]
      };
      var CITY_EN = {
        "臺北": "Taipei", "新北": "New Taipei", "桃園": "Taoyuan", "新竹": "Hsinchu",
        "臺中": "Taichung", "嘉義": "Chiayi", "臺南": "Tainan", "高雄": "Kaohsiung",
        "屏東": "Pingtung", "基隆": "Keelung", "宜蘭": "Yilan", "花蓮": "Hualien",
        "臺東": "Taitung", "香港": "Hong Kong", "澳門": "Macau", "新加坡": "Singapore",
        "吉隆坡": "Kuala Lumpur", "檳城": "Penang", "北京": "Beijing", "天津": "Tianjin",
        "上海": "Shanghai", "重慶": "Chongqing", "廣州": "Guangzhou", "深圳": "Shenzhen",
        "東莞": "Dongguan", "成都": "Chengdu", "武漢": "Wuhan", "西安": "Xi’an",
        "杭州": "Hangzhou", "寧波": "Ningbo", "南京": "Nanjing", "蘇州": "Suzhou",
        "廈門": "Xiamen", "福州": "Fuzhou", "青島": "Qingdao", "濟南": "Jinan",
        "大連": "Dalian", "瀋陽": "Shenyang", "長春": "Changchun", "哈爾濱": "Harbin",
        "長沙": "Changsha", "鄭州": "Zhengzhou", "昆明": "Kunming", "合肥": "Hefei",
        "南昌": "Nanchang", "南寧": "Nanning", "海口": "Haikou", "貴陽": "Guiyang",
        "太原": "Taiyuan", "石家莊": "Shijiazhuang", "拉薩": "Lhasa", "銀川": "Yinchuan",
        "西寧": "Xining", "蘭州": "Lanzhou", "呼和浩特": "Hohhot",
        "烏魯木齊": "Ürümqi", "喀什": "Kashgar", "庫爾勒": "Korla", "伊寧": "Yining",
        "克拉瑪依": "Karamay", "阿克蘇": "Aksu", "和田": "Hotan", "哈密": "Hami",
        "吐魯番": "Turpan", "昌吉": "Changji", "石河子": "Shihezi", "阿勒泰": "Altay",
        "塔城": "Tacheng", "名古屋": "Nagoya", "福岡": "Fukuoka", "札幌": "Sapporo",
        "胡志明市": "Ho Chi Minh City", "金邊": "Phnom Penh", "仰光": "Yangon",
        "阿姆斯特丹": "Amsterdam", "蘇黎世": "Zurich", "維也納": "Vienna",
        "羅馬": "Rome", "馬德里": "Madrid", "里斯本": "Lisbon",
        "斯德哥爾摩": "Stockholm", "赫爾辛基": "Helsinki", "雅典": "Athens",
        "伊斯坦堡": "Istanbul"
      };

      function cityLabel(c) {
        if (!c) return "";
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
        if (!q || !window.WuseCalc) return null;
        var direct = WuseCalc.findCity(q);
        if (direct) return direct;
        var key = q.trim().toLowerCase();
        var name, i, c;
        for (name in CITY_EN) {
          if (CITY_EN[name].toLowerCase() === key) return WuseCalc.findCity(name);
        }
        if (WuseCalc.CITIES) {
          for (i = 0; i < WuseCalc.CITIES.length; i++) {
            c = WuseCalc.CITIES[i];
            if (cityLabel(c).toLowerCase() === key) return c;
          }
        }
        return null;
      }

      function filterCitiesEn(q) {
        if (!window.WuseCalc) return [];
        var key = (q || "").trim().toLowerCase();
        var list = WuseCalc.CITIES || [];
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
          if (out.length >= 12) break;
        }
        return out;
      }

      function officialColor(elEn) {
        return COLOR_EN[elEn] || elEn;
      }

      function formatEnLine(pillar, calendar) {
        var cal = calendar === "lunar" ? "Lunar" : "Solar";
        var ganSlot = pillar.ganPy;
        var midSlot = pillar.ganPy;
        var zhiSlot = pillar.zhiPy;
        if (pillar.gan === "戊") {
          ganSlot = "Wu (stem, Yang Earth)";
          midSlot = "Wu";
        }
        if (pillar.zhi === "午") {
          zhiSlot = "Wu (branch)";
        }
        return "Day " + ganSlot + " " + zhiSlot + " · " + midSlot + " (" + pillar.yinyangEn + ") · " + cal;
      }

      function polishNote(text) {
        if (!text) return "";
        return text
          .replace(/Cyan-green \(Wood\)/g, "Wood qing / green")
          .replace(/Red \(Fire\)/g, "Fire red")
          .replace(/Yellow \(Earth\)/g, "Earth yellow")
          .replace(/White \(Metal\)/g, "Metal white")
          .replace(/Black \(Water\)/g, "Water black");
      }

      function pad2(n) {
        n = Number(n) || 0;
        return (n < 10 ? "0" : "") + n;
      }

      function fmtStamp(p) {
        if (!p) return "";
        return p.y + "-" + pad2(p.m) + "-" + pad2(p.d) + " " + pad2(p.h) + ":" + pad2(p.min);
      }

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

      function setSeg(id, attr, value) {
        var root = document.getElementById(id);
        if (!root) return;
        var buttons = root.querySelectorAll("button");
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].classList.toggle("is-on", buttons[i].getAttribute(attr) === value);
        }
      }

      var hour = document.getElementById("exact-hour");
      var minute = document.getElementById("exact-minute");
      var i;
      if (hour) {
        for (i = 0; i < 24; i++) {
          var ho = document.createElement("option");
          ho.value = String(i);
          ho.textContent = String(i).padStart(2, "0");
          hour.appendChild(ho);
        }
      }
      if (minute) {
        for (i = 0; i < 60; i++) {
          var mo = document.createElement("option");
          mo.value = String(i);
          mo.textContent = String(i).padStart(2, "0");
          minute.appendChild(mo);
        }
      }

      var timeBasis = "beijing";
      var fold = 0;

      function birthApi() {
        var root = document.getElementById("dtt-birthdate");
        if (root && root._dttBirth) return root._dttBirth;
        if (window.DttBirthDate && root) return DttBirthDate.init(root, { lang: "en" });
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

      function pad2(n) {
        n = Math.floor(Number(n));
        return (n < 10 ? "0" : "") + n;
      }

      var branchSelect = document.getElementById("branch-select");
      var exactHour = document.getElementById("exact-hour");
      var exactMinute = document.getElementById("exact-minute");
      var cityInput = document.getElementById("city-input");
      var citySuggest = document.getElementById("city-suggest");
      var formError = document.getElementById("form-error");
      var submitBtn = document.getElementById("submit-btn");
      var xjWrap = document.getElementById("xj-wrap");
      var foldWrap = document.getElementById("fold-wrap");
      var exampleBtn = document.getElementById("example-btn");

      document.addEventListener("dtt-birthdate-switch-fail", function () {
        showError("That date cannot be mapped to the other calendar. Please check the year, month and day. The switch was not completed, and the date is unchanged.");
      });


      var xjSeg = document.getElementById("xj-seg");
      if (xjSeg) {
        xjSeg.addEventListener("click", function (e) {
          var t = e.target.closest("button");
          if (!t) return;
          timeBasis = t.getAttribute("data-basis") || "beijing";
          setSeg("xj-seg", "data-basis", timeBasis);
        });
      }
      var foldSeg = document.getElementById("fold-seg");
      if (foldSeg) {
        foldSeg.addEventListener("click", function (e) {
          var t = e.target.closest("button");
          if (!t) return;
          fold = t.getAttribute("data-fold") === "1" ? 1 : 0;
          setSeg("fold-seg", "data-fold", String(fold));
        });
      }

      function renderSuggest(list) {
        if (!citySuggest) return;
        citySuggest.innerHTML = "";
        if (!list || !list.length) {
          citySuggest.classList.remove("is-open");
          citySuggest.hidden = true;
          return;
        }
        list.forEach(function (c) {
          var b = document.createElement("button");
          b.type = "button";
          b.textContent = cityLabel(c);
          b.addEventListener("click", function () {
            cityInput.value = cityLabel(c);
            citySuggest.classList.remove("is-open");
            citySuggest.hidden = true;
            syncCityExtras();
          });
          citySuggest.appendChild(b);
        });
        citySuggest.classList.add("is-open");
        citySuggest.hidden = false;
      }

      function syncCityExtras() {
        var city = findCityByInput(cityInput.value);
        if (xjWrap) {
          xjWrap.classList.toggle("is-hidden", !(city && city.xinjiang));
          if (!(city && city.xinjiang)) {
            timeBasis = "beijing";
            setSeg("xj-seg", "data-basis", "beijing");
          }
        }
      }

      if (cityInput) {
        cityInput.addEventListener("input", function () {
          renderSuggest(filterCitiesEn(cityInput.value));
          syncCityExtras();
        });
        cityInput.addEventListener("focus", function () {
          renderSuggest(filterCitiesEn(cityInput.value));
        });
        document.addEventListener("click", function (e) {
          if (citySuggest && !e.target.closest(".city-wrap")) {
            citySuggest.classList.remove("is-open");
            citySuggest.hidden = true;
          }
        });
      }

      function setText(id, text) {
        var el = document.getElementById(id);
        if (el) el.textContent = text == null ? "" : text;
      }
      function formatBranchEn(zhi, zhiPy) {
        if (zhi === "午") return "Wu (Horse)";
        return zhiPy;
      }
      function formatStemEn(gan, ganPy) {
        if (gan === "戊") return "Wu (Earth)";
        return ganPy;
      }
      function formatPillarEn(p) {
        if (!p) return "—";
        return formatStemEn(p.gan, p.ganPy) + " " + formatBranchEn(p.zhi, p.zhiPy);
      }
      function fillPillarsEn(out) {
        var yp = out && out.yearPillar, mp = out && out.monthPillar, dp = out && out.dayPillar, tp = out && out.timePillar;
        setText("pillar-year", formatPillarEn(yp));
        setText("pillar-month", formatPillarEn(mp));
        setText("pillar-day", formatPillarEn(dp));
        setText("pillar-time", formatPillarEn(tp));
        setText("pillar-year-sub", yp ? formatStemEn(yp.gan, yp.ganPy) + " (" + yp.yinyangEn + ")" : "");
        setText("pillar-month-sub", mp ? formatStemEn(mp.gan, mp.ganPy) + " (" + mp.yinyangEn + ")" : "");
        setText("pillar-day-sub", "Day stem only");
        setText("pillar-time-sub", tp ? formatStemEn(tp.gan, tp.ganPy) + " (" + tp.yinyangEn + ")" : "");
      }
      function fillAttire(out) {
        var body = document.getElementById("attire-body");
        if (!body) return;
        var data = {};
        var raw = document.getElementById("dtt-attire-data");
        try { if (raw) data = JSON.parse(raw.textContent || "{}") || {}; } catch (e) { data = {}; }
        var slug = { Wood: "wood", Fire: "fire", Earth: "earth", Metal: "metal", Water: "water" }[(out && out.dayPillar && out.dayPillar.elEn) || ""];
        var rec = slug && data[slug];
        var nameInput = document.getElementById("name-input");
        var name = nameInput ? nameInput.value.trim() : "";
        if (rec) body.textContent = rec.body_en || rec.body || "To be written.";
        else body.textContent = "To be written. When this module is ready, the note will follow the color read from the day stem.";
        if (name && rec) body.textContent = name + ": " + body.textContent;
      }

      var EXAMPLE = {
        icon: ICON_BASE + "04-huo.png",
        alt: "Fire red: a rising flame",
        pillar: "Day Bing Yin · Bing (Yang Fire) · Solar",
        meta: "Fire red · Action",
        body: STEM_TEXT["丙"],
        pillars: {
          yearPillar: { gan: "癸", ganPy: "Gui", zhi: "卯", zhiPy: "Mao", yinyangEn: "Yin Water" },
          monthPillar: { gan: "壬", ganPy: "Ren", zhi: "戌", zhiPy: "Xu", yinyangEn: "Yang Water" },
          dayPillar: { gan: "丙", ganPy: "Bing", zhi: "寅", zhiPy: "Yin", yinyangEn: "Yang Fire", elEn: "Fire" },
          timePillar: { gan: "戊", ganPy: "Wu", zhi: "子", zhiPy: "Zi", yinyangEn: "Yang Earth" }
        }
      };

      function showExampleAgain() {
        var resultCard = document.getElementById('result-card');
        if (resultCard) { resultCard.hidden = false; resultCard.removeAttribute('hidden'); }

        var badge = document.getElementById("result-badge");
        badge.classList.remove("is-hidden");
        badge.hidden = false;
        document.getElementById("result-icon").src = EXAMPLE.icon;
        document.getElementById("result-icon").alt = EXAMPLE.alt;
        document.getElementById("result-pillar").textContent = EXAMPLE.pillar;
        document.getElementById("result-meta").textContent = EXAMPLE.meta;
        document.getElementById("result-body").textContent = EXAMPLE.body;
        document.getElementById("result-time").textContent = "";
        document.getElementById("result-time").classList.add("is-hidden");
        document.getElementById("result-note").textContent = "";
        document.getElementById("result-note").classList.add("is-hidden");
        fillPillarsEn(EXAMPLE.pillars);
        fillAttire(EXAMPLE.pillars);
        if (exampleBtn) exampleBtn.classList.add("is-hidden");
        if (foldWrap) foldWrap.classList.add("is-hidden");
      }

      function renderResult(out) {
        var resultCard = document.getElementById('result-card');
        if (resultCard) { resultCard.hidden = false; resultCard.removeAttribute('hidden'); }

        var p = out.dayPillar;
        var badge = document.getElementById("result-badge");
        badge.classList.add("is-hidden");
        badge.hidden = true;
        document.getElementById("result-icon").src = p.icon;
        document.getElementById("result-icon").alt = ICON_ALT[p.iconFile] || officialColor(p.elEn);
        document.getElementById("result-pillar").textContent = formatEnLine(p, out.calendar);
        document.getElementById("result-meta").textContent = officialColor(p.elEn) + " · " + p.themeEn;
        document.getElementById("result-body").textContent = STEM_TEXT[p.gan] || "";
        fillPillarsEn(out);
        fillAttire(out);
        var timeEl = document.getElementById("result-time");
        var noteEl = document.getElementById("result-note");
        var timeBits = [];
        timeBits.push("Clock time " + fmtStamp(out.clock));
        if (out.usedTrueSolarTime) {
          timeBits.push("True solar time " + fmtStamp(out.tst));
        } else {
          timeBits.push("True solar time was not applied; the day pillar is read from clock time.");
        }
        timeEl.textContent = timeBits.join("\n");
        timeEl.classList.remove("is-hidden");
        var pageNotes = (out.notes || []).filter(function (n) {
          return n.code !== "NO_TST" || !out.usedTrueSolarTime;
        });
        if (pageNotes.length) {
          noteEl.textContent = pageNotes.map(function (n) { return polishNote(n.en || n.zh || ""); }).join("\n");
          noteEl.classList.remove("is-hidden");
        } else {
          noteEl.textContent = "";
          noteEl.classList.add("is-hidden");
        }
        if (exampleBtn) exampleBtn.classList.remove("is-hidden");
        if (foldWrap && out.ambiguousClock) foldWrap.classList.remove("is-hidden");
      }

      function parseYear(raw) {
        if (!raw) return null;
        var s = String(raw).trim();
        var n = parseInt(s, 10);
        return isFinite(n) ? n : null;
      }

      function readClock() {
        var eh = exactHour.value;
        var em = exactMinute.value;
        if ((eh === "") !== (em === "")) {
          return { error: "Please choose both hour and minute, or leave both blank to use the two-hour branch." };
        }
        if (eh !== "" && em !== "") {
          return { hour: parseInt(eh, 10), minute: parseInt(em, 10) };
        }
        var mid = BRANCH_MID[branchSelect.value] || BRANCH_MID.unknown;
        return { hour: mid[0], minute: mid[1], unknownHour: branchSelect.value === "unknown" };
      }

      function runCalc() {
        showError("");
        if (typeof WuseCalc === "undefined") {
          showError("This preview still shows the example result. Live day-pillar calculation will follow once the shared calculator is available.");
          return;
        }
        var cur = readYmd();
        var year = cur.year, month = cur.month, day = cur.day;
        var calMode = birthState().calendar;
        if (year == null || !month || !day) {
          showError("Please choose the year, month, and day of birth from the lists.");
          return;
        }
        if (year < 1 || year > 2999) {
          showError("Please enter a year between 1 and 2999. Years before 1900 or after 2099 can still be calculated, and a note will appear on the result.");
          return;
        }
        var clock = readClock();
        if (clock.error) { showError(clock.error); return; }

        var typedCity = cityInput.value.trim();
        var city = findCityByInput(typedCity);
        if (typedCity && !city) {
          showError("That city is not in the list. Please choose one from the suggestions, or leave the field blank to use clock time. No other city will be applied for you.");
          return;
        }

        var input = {
          iconBase: ICON_BASE,
          calendar: calMode,
          year: year,
          month: month,
          day: day,
          leap: !!birthState().leap,
          hour: clock.hour,
          minute: clock.minute,
          second: 0,
          fold: fold,
          timeBasis: timeBasis
        };
        if (city) input.city = city;

        try {
          var out = WuseCalc.compute(input);
          renderResult(out);
        } catch (err) {
          if (err && err.code === "NO_LEAP") {
            showError(err.leapMonth ? ("The leap month in this year is month " + err.leapMonth + "; the month you chose is not the leap month.") : "This year has no leap month.");
          } else if (err && err.code === "SHORT_MONTH") {
            showError("This month has only " + err.dayCount + " days, so the day you chose does not exist.");
          } else if (err && err.code === "NO_MONTH") {
            showError("This year does not have that month.");
          } else if (err && err.code === "INVALID_DATE") {
            if (year === 1582 && month === 10 && day >= 5 && day <= 14) {
              showError("5–14 October 1582 do not exist in the calendar reform. Please check the date.");
            } else {
              showError("That day does not exist in this solar month. Please choose another day.");
            }
          } else if (err && err.code === "UNKNOWN_CITY") {
            showError("That city is not in the list. Please choose one from the suggestions, or leave the field blank to use clock time.");
          } else {
            showError("This birth date could not be converted. Please check that the year, month, and day agree.");
          }
        }
      }

      if (submitBtn) submitBtn.addEventListener("click", runCalc);
      if (exampleBtn) exampleBtn.addEventListener("click", showExampleAgain);

      var btn = document.getElementById("menu-btn");
      var menu = document.getElementById("app-menu");
      if (btn && menu) {
        btn.addEventListener("click", function () {
          var open = menu.classList.toggle("is-open");
          if (open) menu.removeAttribute("hidden");
          else menu.setAttribute("hidden", "");
        });
      }
    })();
  