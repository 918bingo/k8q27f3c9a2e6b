
    (function () {
      var ICON_BASE = (window.DTT && DTT.iconBase) ? DTT.iconBase : 'assets/';
      if (typeof WuseCalc === 'undefined') return;

      var STEM_TEXT = {
        '甲': '甲為陽木，像向上伸展的樹幹。對照木青，是提醒自己把力氣用在與人往來的分寸與位置，而不是一次鋪開所有關係。',
        '乙': '乙為陰木，像藤蔓依託而伸。對照木青，是提醒自己留意如何依著既有的連結慢慢生長，而不是硬把路子撐開。',
        '丙': '丙為陽火，光亮而外放。對照火赤，是提醒把眼前這一步走清楚，讓力氣用在當下能完成的事。',
        '丁': '丁為陰火。火性未必向外張揚，也可以像覆在爐中的炭，把一件事慢慢燒透。對照火赤，是提醒自己把力氣用在此刻真正要做的行動，而不必一次鋪開所有想做的事。',
        '戊': '戊為陽土，像厚實的地面。對照土黃，是提醒積累來自一步步墊穩，而不是一次堆到頂。',
        '己': '己為陰土，像田畝裡反覆耕過的土。對照土黃，是提醒積累也可以是細水長流的收拾與保存。',
        '庚': '庚為陽金，稜角分明。對照金白，是提醒看清自己手上的資源，該取則取，該守則守。',
        '辛': '辛為陰金，像經過打磨的器。對照金白，是提醒把資源收拾得更明白，而不是把所有東西一次鋪在桌上。',
        '壬': '壬為陽水，像江河向前。對照水黑，是提醒先覺察情感的流向，再決定自己要靠近或後退。',
        '癸': '癸為陰水，像雨露浸潤。對照水黑，是提醒情感也可以是靜靜滲透的，先覺察，再選擇距離。'
      };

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

      var DIGITS = '〇一二三四五六七八九';

      function cnDigitStr(n) {
        n = Math.floor(n);
        if (n < 0) return '';
        if (n <= 10) return ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'][n];
        if (n < 20) return '十' + (n === 10 ? '' : DIGITS[n - 10]);
        if (n < 100) {
          var tens = Math.floor(n / 10);
          var ones = n % 10;
          return (tens === 2 ? '二十' : tens === 3 ? '三十' : tens === 4 ? '四十' : tens === 5 ? '五十' : cnDigitStr(tens) + '十') + (ones ? DIGITS[ones] : '');
        }
        return String(n).split('').map(function (ch) { return DIGITS[ch] || ch; }).join('');
      }

      function cnYear(y) {
        var s = String(Math.abs(y));
        var out = s.split('').map(function (ch) { return ch === '0' ? '〇' : (DIGITS[ch] || ch); }).join('');
        return y < 0 ? '前' + out : out;
      }

      function cnDate(y, m, d) {
        return cnYear(y) + '年' + cnDigitStr(m) + '月' + cnDigitStr(d) + '日';
      }

      function cnHourMin(h, min, sec) {
        var t = cnDigitStr(h) + '時';
        if (!min && !sec) return t + '整';
        t += (min < 10 ? '〇' : '') + cnDigitStr(min) + '分';
        if (sec) t += (sec < 10 ? '〇' : '') + cnDigitStr(sec) + '秒';
        return t;
      }

      function parseYear(raw) {
        if (!raw) return null;
        var s = String(raw).trim();
        var map = { '〇': '0', '零': '0', '○': '0', '一': '1', '二': '2', '三': '3', '四': '4', '五': '5', '六': '6', '七': '7', '八': '8', '九': '9' };
        var t = '';
        for (var i = 0; i < s.length; i++) {
          var ch = s.charAt(i);
          if (ch >= '0' && ch <= '9') t += ch;
          else if (map[ch] != null) t += map[ch];
          else if (ch === '年' || ch === ' ') continue;
          else return null;
        }
        if (!t) return null;
        var n = parseInt(t, 10);
        return isFinite(n) ? n : null;
      }

      var timeBasis = 'beijing';
      var fold = 0;

      function birthApi() {
        var root = document.getElementById('dtt-birthdate');
        if (root && root._dttBirth) return root._dttBirth;
        if (window.DttBirthDate && root) return DttBirthDate.init(root, { lang: 'zh' });
        return null;
      }

      function birthState() {
        var api = birthApi();
        return api ? api.get() : { calendar: 'solar', year: null, month: null, day: null, leap: false };
      }

      function readYmd() {
        var s = birthState();
        return { year: s.year, month: s.month, day: s.day };
      }

      function pad2(n) {
        n = Math.floor(Number(n));
        return (n < 10 ? '0' : '') + n;
      }

      var branchSelect = document.getElementById('branch-select');
      var exactHour = document.getElementById('exact-hour');
      var exactMinute = document.getElementById('exact-minute');
      var cityInput = document.getElementById('city-input');
      var citySuggest = document.getElementById('city-suggest');
      var formError = document.getElementById('form-error');
      var submitBtn = document.getElementById('submit-btn');
      var xjWrap = document.getElementById('xj-wrap');
      var foldWrap = document.getElementById('fold-wrap');
      var exampleBtn = document.getElementById('example-btn');

      function fillTimeSelects() {
        var h, m, opt;
        for (h = 0; h <= 23; h++) {
          opt = document.createElement('option');
          opt.value = String(h);
          opt.textContent = cnDigitStr(h) + '時';
          exactHour.appendChild(opt);
        }
        for (m = 0; m <= 59; m++) {
          opt = document.createElement('option');
          opt.value = String(m);
          opt.textContent = cnDigitStr(m) + '分';
          exactMinute.appendChild(opt);
        }
      }
      fillTimeSelects();

      document.addEventListener('dtt-birthdate-switch-fail', function () {
        showError('這一天在另一種曆法裡無法對應，請先核對年月日。切換未完成，日期仍保持原樣。');
      });


      function setSeg(rootId, attr, value) {
        var buttons = document.querySelectorAll('#' + rootId + ' button');
        Array.prototype.forEach.call(buttons, function (b) {
          b.classList.toggle('is-on', b.getAttribute(attr) === value);
        });
      }

      document.getElementById('xj-seg').addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.tagName === 'BUTTON') {
          timeBasis = t.getAttribute('data-basis') || 'beijing';
          setSeg('xj-seg', 'data-basis', timeBasis);
        }
      });

      document.getElementById('fold-seg').addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.tagName === 'BUTTON') {
          fold = t.getAttribute('data-fold') === '1' ? 1 : 0;
          setSeg('fold-seg', 'data-fold', String(fold));
        }
      });

      function showError(msg) {
        formError.textContent = msg || '';
        formError.hidden = !msg;
        formError.classList.toggle('is-on', !!msg);
      }

      function hideSuggest() {
        citySuggest.classList.remove('is-open');
        citySuggest.hidden = true;
        citySuggest.innerHTML = '';
      }

      var suggestIndex = -1;
      function renderSuggest(list) {
        citySuggest.innerHTML = '';
        suggestIndex = -1;
        if (!list.length) { hideSuggest(); return; }
        list.forEach(function (c) {
          var b = document.createElement('button');
          b.type = 'button';
          b.textContent = c.name;
          b.setAttribute('data-name', c.name);
          b.addEventListener('mousedown', function (e) {
            e.preventDefault();
            cityInput.value = c.name;
            hideSuggest();
            updateAuxFields();
          });
          citySuggest.appendChild(b);
        });
        citySuggest.hidden = false;
        citySuggest.classList.add('is-open');
      }

      function updateAuxFields() {
        var city = WuseCalc.findCity(cityInput.value);
        xjWrap.classList.toggle('is-hidden', !(city && city.xinjiang));
        if (!(city && city.xinjiang)) {
          timeBasis = 'beijing';
          setSeg('xj-seg', 'data-basis', 'beijing');
        }
      }

      cityInput.addEventListener('focus', function () {
        renderSuggest(WuseCalc.filterCities(cityInput.value));
      });
      cityInput.addEventListener('input', function () {
        renderSuggest(WuseCalc.filterCities(cityInput.value));
        updateAuxFields();
      });
      cityInput.addEventListener('blur', function () {
        setTimeout(hideSuggest, 120);
        updateAuxFields();
      });
      cityInput.addEventListener('keydown', function (e) {
        var items = citySuggest.querySelectorAll('button');
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          if (!items.length) return;
          e.preventDefault();
          if (e.key === 'ArrowDown') suggestIndex = Math.min(items.length - 1, suggestIndex + 1);
          else suggestIndex = Math.max(0, suggestIndex - 1);
          Array.prototype.forEach.call(items, function (el, i) {
            el.classList.toggle('is-active', i === suggestIndex);
            if (i === suggestIndex) el.scrollIntoView({ block: 'nearest' });
          });
        } else if (e.key === 'Enter') {
          if (suggestIndex >= 0 && items[suggestIndex]) {
            e.preventDefault();
            cityInput.value = items[suggestIndex].getAttribute('data-name');
            hideSuggest();
            updateAuxFields();
          }
        } else if (e.key === 'Escape') {
          hideSuggest();
        }
      });


      function setText(id, text) {
        var el = document.getElementById(id);
        if (el) el.textContent = text == null ? '' : text;
      }

      function fillPillarsZh(out) {
        var yp = out && out.yearPillar, mp = out && out.monthPillar, dp = out && out.dayPillar, tp = out && out.timePillar;
        setText('pillar-year', yp ? yp.pillar : '—');
        setText('pillar-month', mp ? mp.pillar : '—');
        setText('pillar-day', dp ? dp.pillar : '—');
        setText('pillar-time', tp ? tp.pillar : '—');
        setText('pillar-year-sub', yp ? yp.gan + '（' + yp.yinyang + '）' : '');
        setText('pillar-month-sub', mp ? mp.gan + '（' + mp.yinyang + '）' : '');
        setText('pillar-day-sub', '五色只看日干');
        setText('pillar-time-sub', tp ? tp.gan + '（' + tp.yinyang + '）' : '');
      }

      function fillAttire(out) {
        var body = document.getElementById('attire-body');
        if (!body) return;
        var data = {};
        var raw = document.getElementById('dtt-attire-data');
        try { if (raw) data = JSON.parse(raw.textContent || '{}') || {}; } catch (e) { data = {}; }
        var slug = { '木': 'wood', '火': 'fire', '土': 'earth', '金': 'metal', '水': 'water' }[(out && out.dayPillar && out.dayPillar.el) || ''];
        var rec = slug && data[slug];
        var nameInput = document.getElementById('name-input');
        var name = nameInput ? nameInput.value.trim() : '';
        if (rec) {
          body.textContent = rec.body_zh || rec.body || '待撰寫。';
        } else {
          body.textContent = '待撰寫。正式文稿會按日干讀出的正色分開準備，不會把五色與其他柱混為一談。';
        }
        if (name && rec) {
          body.textContent = name + '：' + body.textContent;
        }
      }

      function showExampleAgain() {
        var resultCard = document.getElementById('result-card');
        if (resultCard) { resultCard.hidden = false; resultCard.removeAttribute('hidden'); }

        document.getElementById('result-badge').classList.remove('is-hidden');
        document.getElementById('result-badge').hidden = false;
        document.getElementById('result-icon').src = ICON_BASE + '04-huo.png';
        document.getElementById('result-icon').alt = '火赤：火焰';
        document.getElementById('result-pillar').textContent = '日柱 丙寅 · 丙（陽火）· 公曆';
        document.getElementById('result-meta').textContent = '火赤 · 行動';
        document.getElementById('result-body').textContent = STEM_TEXT['丙'];
        document.getElementById('result-time').classList.add('is-hidden');
        document.getElementById('result-note').classList.add('is-hidden');
        fillPillarsZh({
          yearPillar: { pillar: '癸卯', gan: '癸', yinyang: '陰水' },
          monthPillar: { pillar: '壬戌', gan: '壬', yinyang: '陽水' },
          dayPillar: { pillar: '丙寅', gan: '丙', yinyang: '陽火', el: '火' },
          timePillar: { pillar: '戊子', gan: '戊', yinyang: '陽土' }
        });
        fillAttire({ dayPillar: { el: '火' } });
        exampleBtn.classList.add('is-hidden');
      }

      function renderResult(out, calLabel) {
        var resultCard = document.getElementById('result-card');
        if (resultCard) { resultCard.hidden = false; resultCard.removeAttribute('hidden'); }

        var p = out.dayPillar;
        var badge = document.getElementById('result-badge');
        badge.classList.add('is-hidden');
        badge.hidden = true;
        document.getElementById('result-icon').src = p.icon;
        document.getElementById('result-icon').alt = p.alt;
        document.getElementById('result-pillar').textContent = out.line.zh;
        document.getElementById('result-meta').textContent = p.color + ' · ' + p.theme;
        document.getElementById('result-body').textContent = STEM_TEXT[p.gan];
        fillPillarsZh(out);
        fillAttire(out);
        var timeEl = document.getElementById('result-time');
        var noteEl = document.getElementById('result-note');
        var timeBits = [];
        timeBits.push('鐘表時間 ' + cnDate(out.clock.y, out.clock.m, out.clock.d) + ' ' + cnHourMin(out.clock.h, out.clock.min, out.clock.sec));
        if (out.usedTrueSolarTime) {
          timeBits.push('真太陽時 ' + cnDate(out.tst.y, out.tst.m, out.tst.d) + ' ' + cnHourMin(out.tst.h, out.tst.min, out.tst.sec));
        } else {
          timeBits.push('未做真太陽時校正，日柱按鐘點時刻計算。');
        }
        timeEl.textContent = timeBits.join('\n');
        timeEl.classList.remove('is-hidden');
        var pageNotes = (out.notes || []).filter(function (n) {
          return n.code !== 'NO_TST' || !out.usedTrueSolarTime;
        });
        if (!out.usedTrueSolarTime) {
          /* NO_TST 已在 time 行說明，仍保留在下方提示裡。 */
        }
        if (pageNotes.length) {
          noteEl.textContent = pageNotes.map(function (n) { return n.zh; }).join('\n');
          noteEl.classList.remove('is-hidden');
        } else {
          noteEl.textContent = '';
          noteEl.classList.add('is-hidden');
        }
        exampleBtn.classList.remove('is-hidden');
        if (out.ambiguousClock) {
          foldWrap.classList.remove('is-hidden');
        }
      }

      function readClock() {
        var eh = exactHour.value;
        var em = exactMinute.value;
        if ((eh === '') !== (em === '')) {
          return { error: '請同時選取時與分，或留空以使用時辰。' };
        }
        if (eh !== '' && em !== '') {
          return { hour: parseInt(eh, 10), minute: parseInt(em, 10) };
        }
        var mid = BRANCH_MID[branchSelect.value] || BRANCH_MID.unknown;
        return { hour: mid[0], minute: mid[1], unknownHour: branchSelect.value === 'unknown' };
      }

      function runCalc() {
        hideSuggest();
        showError('');
        var cur = readYmd();
        var year = cur.year, month = cur.month, day = cur.day;
        var calMode = birthState().calendar;
        if (year == null || !month || !day) {
          showError('請先從清單中選取出生年、月、日。');
          return;
        }
        if (year < 1 || year > 2999) {
          showError('請輸入一至二九九九年之間的年份。一九〇〇年以前或二〇九九年以後會以歷史或範圍外模式計算，並在結果中說明。');
          return;
        }
        var clock = readClock();
        if (clock.error) { showError(clock.error); return; }

        var typedCity = cityInput.value.trim();
        var city = WuseCalc.findCity(typedCity);
        if (typedCity && !city) {
          showError('清單裡沒有這座城市，請改從建議清單中選擇；或留空，改按鐘點時刻計算。未選定時不會擅自套用其他城市。');
          return;
        }

        var calMode = birthState().calendar;
        var calLabel = (calMode === 'lunar') ? '農曆' : '公曆';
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
          renderResult(out, calLabel);
        } catch (err) {
          if (err && err.code === 'NO_LEAP') {
            showError(err.leapMonth ? ('此年的閏月是閏' + cnDigitStr(err.leapMonth) + '月，所選月份不是閏月。') : '此年沒有閏月。');
          } else if (err && err.code === 'SHORT_MONTH') {
            showError('此月只有' + cnDigitStr(err.dayCount) + '日，沒有所選的這一日。');
          } else if (err && err.code === 'NO_MONTH') {
            showError('此年沒有這個月份。');
          } else if (err && err.code === 'INVALID_DATE') {
            if (year === 1582 && month === 10 && day >= 5 && day <= 14) {
              showError('一五八二年十月五日到十四日在曆法改換時並不存在，請核對日期。');
            } else {
              showError('公曆此月沒有這一日，請改選日期。');
            }
          } else if (err && err.code === 'UNKNOWN_CITY') {
            showError('清單裡沒有這座城市，請改從建議清單中選擇；或留空，改按鐘點時刻計算。');
          } else {
            showError('這組出生日期無法換算，請檢查年、月、日是否相符。');
          }
        }
      }

      submitBtn.addEventListener('click', runCalc);
      exampleBtn.addEventListener('click', showExampleAgain);

      var btn = document.getElementById('menu-btn');
      var menu = document.getElementById('app-menu');
      if (btn && menu) {
        btn.addEventListener('click', function () {
          var open = menu.classList.toggle('is-open');
          if (open) menu.removeAttribute('hidden');
          else menu.setAttribute('hidden', '');
        });
      }
    })();
  