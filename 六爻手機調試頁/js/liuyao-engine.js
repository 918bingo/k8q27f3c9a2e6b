/**
 * Client-side port of DttLiuyaoEngine / DttLiuyaoRng.
 * Must stay bit-identical to the PHP engine for seeded casts.
 * Hexagram texts come from the copied site JSON, not from new wording.
 */
(function (root) {
  'use strict';

  function crc32(str) {
    var table = crc32.table;
    if (!table) {
      table = crc32.table = new Uint32Array(256);
      for (var i = 0; i < 256; i++) {
        var c = i;
        for (var k = 0; k < 8; k++) {
          c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c >>> 0;
      }
    }
    var bytes;
    if (typeof TextEncoder !== 'undefined') {
      bytes = new TextEncoder().encode(String(str));
    } else {
      bytes = [];
      var s = String(str);
      for (var j = 0; j < s.length; j++) bytes.push(s.charCodeAt(j) & 0xff);
    }
    var crc = 0xffffffff;
    for (var n = 0; n < bytes.length; n++) {
      crc = table[(crc ^ bytes[n]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function isNumericSeed(seed) {
    return /^-?\d+$/.test(String(seed));
  }

  function toUint32(n) {
    if (n < 0) {
      n = (n + 4294967296) % 4294967296;
    }
    return n % 4294967296;
  }

  function parsePhpInt(seed) {
    var s = String(seed);
    var sign = 1;
    if (s.charAt(0) === '-') {
      sign = -1;
      s = s.slice(1);
    }
    // PHP (int) truncates toward zero; on 64-bit it keeps values in signed 64 range.
    // Seeds used here fit safely in JS numbers as integers.
    var n = 0;
    for (var i = 0; i < s.length; i++) {
      n = n * 10 + (s.charCodeAt(i) - 48);
    }
    return sign * n;
  }

  function DttLiuyaoRng(seed) {
    if (seed === null || seed === undefined || seed === '') {
      this.state = null;
      return;
    }
    var n;
    if (typeof seed === 'number' && isFinite(seed) && Math.floor(seed) === seed) {
      n = seed;
    } else if (isNumericSeed(seed)) {
      n = parsePhpInt(seed);
    } else {
      n = crc32(String(seed));
    }
    n = toUint32(n);
    this.state = n === 0 ? 0x9e3779b9 : n;
  }

  DttLiuyaoRng.prototype.isSeeded = function () {
    return this.state !== null;
  };

  DttLiuyaoRng.prototype.nextInt = function (n) {
    n = n | 0;
    if (n <= 0) return 0;
    if (this.state === null) {
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        var buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        return buf[0] % n;
      }
      return Math.floor(Math.random() * n);
    }
    var x = this.state >>> 0;
    x = (x ^ ((x << 13) >>> 0)) >>> 0;
    x = (x ^ (x >>> 17)) >>> 0;
    x = (x ^ ((x << 5) >>> 0)) >>> 0;
    this.state = x;
    return x % n;
  };

  function arraysEqual(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) return false;
    }
    return true;
  }

  function DttLiuyaoEngine(zh, en) {
    this.zh = zh;
    this.en = en;
    this.zhByNumber = {};
    this.zhByPair = {};
    var list = zh.hexagrams;
    for (var i = 0; i < list.length; i++) {
      var h = list[i];
      this.zhByNumber[h.number | 0] = h;
      this.zhByPair[h.upper + '/' + h.lower] = h;
    }
    if (Object.keys(this.zhByNumber).length !== 64) {
      throw new Error('六爻 hexagram table must contain 64 figures');
    }
  }

  DttLiuyaoEngine.METHOD_COIN = 'coin';
  DttLiuyaoEngine.METHOD_YARROW = 'yarrow';
  DttLiuyaoEngine.METHOD_NUMBER = 'number';
  DttLiuyaoEngine.METHOD_LINES = 'lines';
  DttLiuyaoEngine.TRIGRAM_ORDER = ['乾', '兌', '離', '震', '巽', '坎', '艮', '坤'];
  DttLiuyaoEngine.LINE_NAMES_ZH = { 1: '初爻', 2: '二爻', 3: '三爻', 4: '四爻', 5: '五爻', 6: '上爻' };

  DttLiuyaoEngine.isYangValue = function (v) {
    return v === 7 || v === 9;
  };
  DttLiuyaoEngine.isMovingValue = function (v) {
    return v === 6 || v === 9;
  };
  DttLiuyaoEngine.yangBit = function (v) {
    return DttLiuyaoEngine.isYangValue(v | 0) ? 1 : 0;
  };

  DttLiuyaoEngine.prototype.coinThrow = function (rng) {
    var sum = 0;
    for (var i = 0; i < 3; i++) {
      sum += (rng.nextInt(2) === 0) ? 2 : 3;
    }
    return sum;
  };

  DttLiuyaoEngine.prototype.yarrowOneLine = function (rng) {
    var stalks = 49;
    var remainders = [0, 0, 0];
    for (var v = 0; v < 3; v++) {
      var split = rng.nextInt(stalks - 2) + 1;
      var left = split;
      var right = stalks - split - 1;
      var leftRem = left % 4;
      if (leftRem === 0) leftRem = 4;
      var rightRem = right % 4;
      if (rightRem === 0) rightRem = 4;
      var remainder = 1 + leftRem + rightRem;
      remainders[v] = remainder;
      stalks -= remainder;
    }
    var total = remainders[0] + remainders[1] + remainders[2];
    switch (total) {
      case 13: return 9;
      case 17: return 8;
      case 21: return 7;
      case 25: return 6;
      default: return 7;
    }
  };

  DttLiuyaoEngine.prototype.findTrigramName = function (bits) {
    var trigrams = this.zh.trigrams;
    for (var name in trigrams) {
      if (Object.prototype.hasOwnProperty.call(trigrams, name) && arraysEqual(trigrams[name].lines, bits)) {
        return name;
      }
    }
    return null;
  };

  DttLiuyaoEngine.normalizeLines = function (lines) {
    var out = [];
    for (var i = 0; i < 6; i++) {
      var v = lines[i] | 0;
      if (v < 6 || v > 9) {
        throw new Error('Each of the six lines must be 6, 7, 8, or 9');
      }
      out[i] = v;
    }
    return out;
  };

  DttLiuyaoEngine.prototype.findByLines = function (lines) {
    lines = DttLiuyaoEngine.normalizeLines(lines);
    var lower = [];
    var upper = [];
    for (var i = 0; i < 3; i++) {
      lower[i] = DttLiuyaoEngine.yangBit(lines[i]);
      upper[i] = DttLiuyaoEngine.yangBit(lines[i + 3]);
    }
    var lowerName = this.findTrigramName(lower);
    var upperName = this.findTrigramName(upper);
    if (lowerName === null || upperName === null) return null;
    var key = upperName + '/' + lowerName;
    return this.zhByPair[key] || null;
  };

  DttLiuyaoEngine.prototype.findByNumber = function (n) {
    return this.zhByNumber[n | 0] || null;
  };

  DttLiuyaoEngine.changedLines = function (lines) {
    lines = DttLiuyaoEngine.normalizeLines(lines);
    var changed = [];
    var has = false;
    for (var i = 0; i < 6; i++) {
      if (lines[i] === 6) {
        changed[i] = 7;
        has = true;
      } else if (lines[i] === 9) {
        changed[i] = 8;
        has = true;
      } else {
        changed[i] = lines[i];
      }
    }
    return has ? changed : null;
  };

  DttLiuyaoEngine.movingPositions = function (lines) {
    lines = DttLiuyaoEngine.normalizeLines(lines);
    var pos = [];
    for (var i = 0; i < 6; i++) {
      if (DttLiuyaoEngine.isMovingValue(lines[i])) pos.push(i + 1);
    }
    return pos;
  };

  DttLiuyaoEngine.mutualLines = function (lines) {
    var yy = [];
    for (var i = 0; i < 6; i++) yy[i] = DttLiuyaoEngine.yangBit(lines[i]);
    return [
      yy[1] ? 7 : 8,
      yy[2] ? 7 : 8,
      yy[3] ? 7 : 8,
      yy[2] ? 7 : 8,
      yy[3] ? 7 : 8,
      yy[4] ? 7 : 8
    ];
  };

  DttLiuyaoEngine.oppositeLines = function (lines) {
    var o = [];
    for (var i = 0; i < 6; i++) o[i] = DttLiuyaoEngine.yangBit(lines[i]) ? 8 : 7;
    return o;
  };

  DttLiuyaoEngine.reverseLines = function (lines) {
    var r = [];
    for (var i = 0; i < 6; i++) r[i] = DttLiuyaoEngine.yangBit(lines[5 - i]) ? 7 : 8;
    return r;
  };

  DttLiuyaoEngine.prototype.lineKindLabel = function (v, lang) {
    if (lang === 'en') {
      if (v === 6) return 'Old yin, moving';
      if (v === 7) return 'Young yang';
      if (v === 8) return 'Young yin';
      return 'Old yang, moving';
    }
    if (v === 6) return '老陰，動';
    if (v === 7) return '少陽';
    if (v === 8) return '少陰';
    return '老陽，動';
  };

  DttLiuyaoEngine.prototype.presentHex = function (zhHex, lang, linesForFigure) {
    var n = zhHex.number | 0;
    var enHex = this.en.hexagrams[n - 1];
    var trigramsZh = this.zh.trigrams;
    var upper = zhHex.upper;
    var lower = zhHex.lower;
    if (lang === 'en') {
      return {
        number: n,
        name: enHex.name,
        pinyin: enHex.pinyin,
        gloss: enHex.gloss,
        compound: enHex.compound,
        symbol: zhHex.symbol,
        upper: enHex.upper,
        lower: enHex.lower,
        upper_nature: enHex.upper_nature,
        lower_nature: enHex.lower_nature,
        judgment: enHex.judgment,
        image: enHex.image,
        basic_reading: enHex.basic_reading || null,
        use_nine: enHex.use_nine != null ? enHex.use_nine : null,
        use_six: enHex.use_six != null ? enHex.use_six : null,
        lines: enHex.lines,
        figure_lines: linesForFigure
      };
    }
    return {
      number: n,
      name: zhHex.name,
      pinyin: enHex.pinyin,
      gloss: enHex.gloss,
      compound: zhHex.compound,
      symbol: zhHex.symbol,
      upper: upper,
      lower: lower,
      upper_nature: trigramsZh[upper].nature,
      lower_nature: trigramsZh[lower].nature,
      judgment: zhHex.judgment,
      image: zhHex.image,
        basic_reading: zhHex.basic_reading || null,
      use_nine: zhHex.use_nine != null ? zhHex.use_nine : null,
      use_six: zhHex.use_six != null ? zhHex.use_six : null,
      lines: zhHex.lines,
      figure_lines: linesForFigure
    };
  };

  DttLiuyaoEngine.prototype.lineName = function (pos, lang) {
    return lang === 'en' ? ('line ' + pos) : DttLiuyaoEngine.LINE_NAMES_ZH[pos | 0];
  };

  DttLiuyaoEngine.prototype.stillPositions = function (moving) {
    var set = {};
    for (var i = 0; i < moving.length; i++) set[moving[i]] = true;
    var still = [];
    for (var p = 1; p <= 6; p++) {
      if (!set[p]) still.push(p);
    }
    return still;
  };

  DttLiuyaoEngine.prototype.focusLine = function (zhHex, lines, pos, lang, hexKind) {
    var presented = this.presentHex(zhHex, lang, lines);
    var line = presented.lines[pos - 1];
    return {
      kind: 'line',
      hex: hexKind,
      position: pos | 0,
      type: line.type,
      text: line.text
    };
  };

  DttLiuyaoEngine.prototype.readingGuide = function (primary, changed, lines, moving, lang) {
    var n = moving.length;
    var focus = [];
    var attr = lang === 'en'
      ? 'The emphasis below follows the traditional rule of moving lines in Zhu Xi\'s Introduction to the Study of the Changes (a public-domain method). Only the classical Zhouyi text is quoted.'
      : '以下側重依朱熹《易學啟蒙·考變占》的傳統讀法（公有領域），只引用《周易》本文，不另寫後世評注。';
    var guide;
    var self = this;
    switch (n) {
      case 0:
        guide = lang === 'en'
          ? 'There are no moving lines. Read the judgment of the primary hexagram.'
          : '沒有動爻。以本卦卦辭為主。';
        focus.push({ kind: 'judgment', hex: 'primary', text: this.presentHex(primary, lang, lines).judgment });
        break;
      case 1:
        guide = lang === 'en'
          ? ('There is one moving line. Read the text of ' + this.lineName(moving[0], lang) + ' of the primary hexagram.')
          : ('有一條動爻。以本卦' + DttLiuyaoEngine.LINE_NAMES_ZH[moving[0]] + '的爻辭為主。');
        focus.push(this.focusLine(primary, lines, moving[0], lang, 'primary'));
        break;
      case 2:
        guide = lang === 'en'
          ? ('There are two moving lines. Read both lines of the primary hexagram, giving more weight to the upper of the two (' + this.lineName(moving[1], lang) + ').')
          : ('有兩條動爻。以本卦兩條動爻的爻辭為主，較上的' + DttLiuyaoEngine.LINE_NAMES_ZH[moving[1]] + '為重。');
        moving.forEach(function (pos) {
          focus.push(self.focusLine(primary, lines, pos, lang, 'primary'));
        });
        break;
      case 3:
        guide = lang === 'en'
          ? 'There are three moving lines. Read the judgments of both hexagrams: the primary as the earlier state, the changed hexagram as what follows.'
          : '有三條動爻。並看本卦與變卦的卦辭：本卦為貞（先），變卦為悔（後）。';
        focus.push({ kind: 'judgment', hex: 'primary', text: this.presentHex(primary, lang, lines).judgment });
        if (changed) {
          focus.push({ kind: 'judgment', hex: 'changed', text: this.presentHex(changed, lang, DttLiuyaoEngine.changedLines(lines)).judgment });
        }
        break;
      case 4: {
        var still4 = this.stillPositions(moving);
        guide = lang === 'en'
          ? ('There are four moving lines. Read the two unmoving lines of the changed hexagram, giving more weight to the lower of the two (' + this.lineName(still4[0], lang) + ').')
          : ('有四條動爻。以變卦中兩個不變之爻的爻辭為主，較下的' + DttLiuyaoEngine.LINE_NAMES_ZH[still4[0]] + '為重。');
        if (changed) {
          var cl4 = DttLiuyaoEngine.changedLines(lines);
          still4.forEach(function (pos) {
            focus.push(self.focusLine(changed, cl4, pos, lang, 'changed'));
          });
        }
        break;
      }
      case 5: {
        var still5 = this.stillPositions(moving);
        var pos5 = still5[0];
        guide = lang === 'en'
          ? ('There are five moving lines. Read the one unmoving line of the changed hexagram (' + this.lineName(pos5, lang) + ').')
          : ('有五條動爻。以變卦中唯一不變之爻的爻辭為主（' + DttLiuyaoEngine.LINE_NAMES_ZH[pos5] + '）。');
        if (changed) {
          focus.push(this.focusLine(changed, DttLiuyaoEngine.changedLines(lines), pos5, lang, 'changed'));
        }
        break;
      }
      default: {
        var name = primary.name;
        if (name === '乾') {
          guide = lang === 'en'
            ? 'All six lines move. For Qian, read the "Use of nine".'
            : '六爻皆動。本卦為乾，以用九為主。';
          var q = this.presentHex(primary, lang, lines);
          focus.push({ kind: 'use', hex: 'primary', text: q.use_nine });
        } else if (name === '坤') {
          guide = lang === 'en'
            ? 'All six lines move. For Kun, read the "Use of six".'
            : '六爻皆動。本卦為坤，以用六為主。';
          var k = this.presentHex(primary, lang, lines);
          focus.push({ kind: 'use', hex: 'primary', text: k.use_six });
        } else {
          guide = lang === 'en'
            ? 'All six lines move. Read the judgment of the changed hexagram.'
            : '六爻皆動。以變卦卦辭為主。';
          if (changed) {
            focus.push({ kind: 'judgment', hex: 'changed', text: this.presentHex(changed, lang, DttLiuyaoEngine.changedLines(lines)).judgment });
          }
        }
      }
    }
    return {
      guide: { text: guide, attribution: attr, moving_count: n },
      focus: focus
    };
  };

  DttLiuyaoEngine.prototype.beijingTime = function (when) {
    var monthsEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var dt;
    if (when instanceof Date) {
      dt = when;
    } else if (typeof when === 'string' && when && when !== 'now') {
      dt = new Date(when);
    } else {
      dt = new Date();
    }
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(dt);
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var y = parseInt(map.year, 10);
    var m = parseInt(map.month, 10);
    var d = parseInt(map.day, 10);
    var hh = String(map.hour).padStart(2, '0');
    var mm = String(map.minute).padStart(2, '0');
    var ss = String(map.second).padStart(2, '0');
    var ymd = y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    return {
      iso: ymd + 'T' + hh + ':' + mm + ':' + ss + '+08:00',
      ymd: ymd,
      label_zh: '北京時間 ' + y + '年' + m + '月' + d + '日 ' + hh + ':' + mm,
      label_en: 'Beijing time ' + d + ' ' + monthsEn[m - 1] + ' ' + y + ', ' + hh + ':' + mm
    };
  };

  DttLiuyaoEngine.prototype.disclaimer = function (lang) {
    if (lang === 'en') {
      return 'This reading is for cultural reference and entertainment only. It is not fate, investment, health, relationship, or career advice, and it should not be used to influence another person\'s choices. Times are given in Beijing time.';
    }
    return '本頁卦象解析僅供文化參考與娛樂，不能作為命運、投資、健康、感情或事業的依據，也不應用來影響他人的選擇。時刻以北京時間為準。';
  };

  DttLiuyaoEngine.prototype.methodLabel = function (method, lang) {
    var map = {
      zh: { coin: '銅錢法', yarrow: '蓍草法', number: '數字起卦', lines: '指定六爻' },
      en: { coin: 'Three-coin method', yarrow: 'Yarrow-stalk method', number: 'Numeric casting', lines: 'Given lines' }
    };
    lang = lang === 'en' ? 'en' : 'zh';
    return map[lang][method] || method;
  };

  DttLiuyaoEngine.prototype.cast = function (opts) {
    var method = opts && opts.method ? String(opts.method) : 'coin';
    if (method === 'turtle' || method === 'shell') method = 'coin';
    if (method === 'shi' || method === 'shicao' || method === '蓍草法') method = 'yarrow';
    var seed = opts && opts.seed != null ? opts.seed : null;
    if (seed === '') seed = null;
    var rng = new DttLiuyaoRng(seed);
    var lines = [];
    if (method === 'yarrow') {
      for (var i = 0; i < 6; i++) lines[i] = this.yarrowOneLine(rng);
    } else {
      method = 'coin';
      for (var j = 0; j < 6; j++) lines[j] = this.coinThrow(rng);
    }
    var lang = (opts && opts.lang === 'en') ? 'en' : 'zh';
    var question = opts && opts.question ? String(opts.question).trim() : '';
    if (question.length > 200) question = question.slice(0, 200);
    return this.interpret(lines, {
      method: method,
      seed: rng.isSeeded() ? String(seed) : null,
      lang: lang,
      question: question,
      time: opts && opts.time ? opts.time : null
    });
  };

  DttLiuyaoEngine.prototype.throwOne = function (rng, method) {
    if (method === 'yarrow') return this.yarrowOneLine(rng);
    return this.coinThrow(rng);
  };

  DttLiuyaoEngine.prototype.interpret = function (lines, meta) {
    lines = DttLiuyaoEngine.normalizeLines(lines);
    var lang = (meta && meta.lang === 'en') ? 'en' : 'zh';
    var primary = this.findByLines(lines);
    if (!primary) throw new Error('Could not identify the hexagram');
    var moving = DttLiuyaoEngine.movingPositions(lines);
    var changedRaw = DttLiuyaoEngine.changedLines(lines);
    var changed = changedRaw ? this.findByLines(changedRaw) : null;
    var mutual = this.findByLines(DttLiuyaoEngine.mutualLines(lines));
    var opposite = this.findByLines(DttLiuyaoEngine.oppositeLines(lines));
    var reverse = this.findByLines(DttLiuyaoEngine.reverseLines(lines));
    var when = this.beijingTime(meta && meta.time ? meta.time : 'now');
    var lineInfo = [];
    for (var i = 0; i < 6; i++) {
      var v = lines[i];
      lineInfo.push({
        position: i + 1,
        name: lang === 'en' ? ('Line ' + (i + 1)) : DttLiuyaoEngine.LINE_NAMES_ZH[i + 1],
        value: v,
        yang: DttLiuyaoEngine.isYangValue(v),
        moving: DttLiuyaoEngine.isMovingValue(v),
        kind: this.lineKindLabel(v, lang)
      });
    }
    var reading = this.readingGuide(primary, changed, lines, moving, lang);
    return {
      ok: true,
      method: meta && meta.method ? meta.method : 'lines',
      seed: meta && meta.seed != null ? meta.seed : null,
      question: meta && meta.question ? meta.question : '',
      lang: lang,
      time: when,
      lines: lines,
      line_info: lineInfo,
      moving: moving,
      primary: this.presentHex(primary, lang, lines),
      changed: changed ? this.presentHex(changed, lang, changedRaw) : null,
      mutual: mutual ? this.presentHex(mutual, lang, DttLiuyaoEngine.mutualLines(lines)) : null,
      opposite: opposite ? this.presentHex(opposite, lang, DttLiuyaoEngine.oppositeLines(lines)) : null,
      reverse: reverse ? this.presentHex(reverse, lang, DttLiuyaoEngine.reverseLines(lines)) : null,
      guide: reading.guide,
      focus: reading.focus,
      disclaimer: this.disclaimer(lang),
      brand: lang === 'en' ? 'Di Tian Tai' : '地天泰'
    };
  };

  var api = {
    crc32: crc32,
    Rng: DttLiuyaoRng,
    Engine: DttLiuyaoEngine,
    isYangValue: DttLiuyaoEngine.isYangValue,
    isMovingValue: DttLiuyaoEngine.isMovingValue
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.DttLiuyao = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
