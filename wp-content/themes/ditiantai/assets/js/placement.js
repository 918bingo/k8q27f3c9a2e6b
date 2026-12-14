
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BaiShui = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var DIRS = [
    { i: 0, name: '正北', short: '北', deg: 0 },
    { i: 1, name: '東北', short: '東北', deg: 45 },
    { i: 2, name: '正東', short: '東', deg: 90 },
    { i: 3, name: '東南', short: '東南', deg: 135 },
    { i: 4, name: '正南', short: '南', deg: 180 },
    { i: 5, name: '西南', short: '西南', deg: 225 },
    { i: 6, name: '正西', short: '西', deg: 270 },
    { i: 7, name: '西北', short: '西北', deg: 315 }
  ];

  // 本位索引 → 米位中心、米位稱呼、忌位索引
  var MAP = {
    2: { rice: 165, riceName: '南', avoid: [3, 0] },        // 東 → 南 165±15，忌位 東南、正北
    4: { rice: 325, riceName: '西北', avoid: [6, 5] },      // 南 → 西北 325±15，忌位 正西、西南
    6: { rice: 0,   riceName: '北', avoid: [1, 4] },        // 西 → 北 0±15，忌位 東北、正南
    0: { rice: 225, riceName: '西南', avoid: [2, 7] },      // 北 → 西南 225±15，忌位 正東、西北
    5: { rice: 155, riceName: '東南', avoid: [2, 4] },      // 西南 → 東南 155±15，忌位 正東、正南
    3: { rice: 270, riceName: '西', avoid: [4, 1] },        // 東南 → 西 270±15，忌位 正南、東北
    7: { rice: 45,  riceName: '東北', avoid: [6, 5] },      // 西北 → 東北 45±15，忌位 正西、西南
    1: { rice: 90,  riceName: '東', avoid: [0, 3] }         // 東北 → 東 90±15，忌位 正北、東南
  };

  var RICE_HALF = 15;

  function normDeg(deg) {
    var x = Number(deg) % 360;
    if (x < 0) x += 360;
    if (x === 360) x = 0;
    return x;
  }

  function snapIndex(deg) {
    deg = normDeg(deg);
    return Math.round(deg / 45) % 8;
  }

  function dirByIndex(i) {
    return DIRS[((i % 8) + 8) % 8];
  }

  function angularDist(a, b) {
    return Math.abs(((normDeg(a) - normDeg(b) + 540) % 360) - 180);
  }

  function inRiceWindow(deg, center, half) {
    half = half == null ? RICE_HALF : half;
    return angularDist(deg, center) <= half + 1e-9;
  }

  // 忌位 = 該八方按同一歸位規則所屬的整段四十五度
  function inAvoid(deg, avoidIdxList) {
    var i = snapIndex(deg);
    return avoidIdxList.indexOf(i) !== -1;
  }

  function riceRange(center) {
    var a = normDeg(center - RICE_HALF);
    var b = normDeg(center + RICE_HALF);
    return { from: a, to: b, wraps: center - RICE_HALF < 0 || center + RICE_HALF >= 360 || center === 0 };
  }

  function compute(homeDeg, placeDeg) {
    var home = normDeg(homeDeg);
    var idx = snapIndex(home);
    var homeDir = dirByIndex(idx);
    var m = MAP[idx];
    var range = riceRange(m.rice);
    var avoidDirs = m.avoid.map(dirByIndex);
    var out = {
      homeDeg: home,
      homeIndex: idx,
      homeName: homeDir.name,
      homeShort: homeDir.short,
      homeSnappedDeg: homeDir.deg,
      riceCenter: m.rice,
      riceName: m.riceName,
      riceFrom: range.from,
      riceTo: range.to,
      riceWraps: range.wraps,
      avoidIndex: m.avoid.slice(),
      avoidNames: avoidDirs.map(function (d) { return d.name; }),
      placeDeg: placeDeg == null || placeDeg === '' ? null : normDeg(placeDeg),
      verdict: null,
      overlap: false
    };
    if (out.placeDeg != null && !isNaN(out.placeDeg)) {
      var av = inAvoid(out.placeDeg, m.avoid);
      var rice = inRiceWindow(out.placeDeg, m.rice);
      out.overlap = av && rice;
      if (av) out.verdict = 'avoid';
      else if (rice) out.verdict = 'rice';
      else out.verdict = 'ok';
    }
    return out;
  }

  return {
    DIRS: DIRS,
    MAP: MAP,
    RICE_HALF: RICE_HALF,
    normDeg: normDeg,
    snapIndex: snapIndex,
    dirByIndex: dirByIndex,
    angularDist: angularDist,
    inRiceWindow: inRiceWindow,
    inAvoid: inAvoid,
    riceRange: riceRange,
    compute: compute
  };
});

  

    
    if (typeof document !== 'undefined') {
    (function () {
      var B = (typeof BaiShui !== 'undefined' ? BaiShui : (typeof module !== 'undefined' && module.exports));
      var isEn = !!(window.DTT && DTT.lang === "en");
      var DIR_EN = {
        "正北": "Due north", "北": "North",
        "東北": "Northeast",
        "正東": "Due east", "東": "East",
        "東南": "Southeast",
        "正南": "Due south", "南": "South",
        "西南": "Southwest",
        "正西": "Due west", "西": "West",
        "西北": "Northwest"
      };
      function dirName(name) { return isEn ? (DIR_EN[name] || name) : name; }
      function fmtDeg(n) {
        n = Math.round(Number(n));
        n = ((n % 360) + 360) % 360;
        return String(n);
      }
      var T = isEn ? {
        errHomeEmpty: "Please enter the home-seat degree, from 0° to 360°.",
        errHomeBad: "Enter a number between 0 and 360 for the home seat, for example 95.",
        errPlaceBad: "Enter a number between 0 and 360 for the placement, or leave it blank.",
        riceIn: "Falls inside the wealth-position window",
        avoid: "Falls in a position to avoid; do not place water here",
        ok: "Not a position to avoid; circulating water may be placed here",
        capEmpty: "Click a home-seat direction on the compass to choose the orientation. The result appears after purchase.",
        capLocked: function (r) {
          return "Orientation chosen: " + dirName(r.homeShort) + " · " + fmtDeg(r.homeDeg) + "°. The wealth position and the positions to avoid will appear after purchase.";
        },
        capLive: function (r) {
          var extra = (r.placeDeg != null) ? " If a placement direction was entered, it is marked too." : "";
          return "The home seat, the wealth position, and the positions to avoid are now marked on the compass." + extra;
        },
        spaceFallback: "This space",
        homeLine: function (r) {
          return dirName(r.homeShort) + " · " + fmtDeg(r.homeDeg) + "° (read as " + dirName(r.homeShort) + " " + fmtDeg(r.homeSnappedDeg) + "°)";
        },
        riceLine: function (r) {
          return dirName(r.riceName) + " " + fmtDeg(r.riceCenter) + "° ± 15° (" + fmtDeg(r.riceFrom) + "° to " + fmtDeg(r.riceTo) + "°)";
        },
        overlap: "This degree falls in both the wealth-position window and a position to avoid. It is treated as a position to avoid; do not place water here.",
        tableRice: function (m) {
          return dirName(m.riceName) + " " + fmtDeg(m.rice) + "° ± 15°";
        },
        tableHome: function (dir) {
          return dirName(dir.short) + " (" + dir.deg + "°)";
        },
        join: ", "
      } : {
        errHomeEmpty: "請填本位度數，範圍是 0° 到 360°。",
        errHomeBad: "本位度數請寫 0 到 360 之間的數字，例如 95。",
        errPlaceBad: "擺放方位請寫 0 到 360 之間的數字，或留空。",
        riceIn: "落在財位窗口內",
        avoid: "落在忌位，不宜擺放",
        ok: "非忌位，可擺流轉水",
        capEmpty: "請在羅盤上點選本位方位。財位與忌位只在購買後顯示。",
        capLocked: function (r) {
          return "已選擇本位：" + dirName(r.homeShort) + " · " + fmtDeg(r.homeDeg) + "°。財位與忌位將在購買後顯示。";
        },
        capLive: function (r) {
          var extra = (r.placeDeg != null) ? "若已填擺放方位，亦已標出。" : "";
          return "本位、財位與忌位已在羅盤上標出。" + extra;
        },
        spaceFallback: "這個空間",
        homeLine: function (r) {
          return dirName(r.homeShort) + " · " + fmtDeg(r.homeDeg) + "°（歸入" + dirName(r.homeShort) + " " + fmtDeg(r.homeSnappedDeg) + "°）";
        },
        riceLine: function (r) {
          return dirName(r.riceName) + " " + fmtDeg(r.riceCenter) + "°±15°（" + fmtDeg(r.riceFrom) + "°至" + fmtDeg(r.riceTo) + "°）";
        },
        overlap: "此度同時落在財位窗口與忌位之內，已按忌位處理，不宜擺放。",
        tableRice: function (m) {
          return dirName(m.riceName) + " " + fmtDeg(m.rice) + "°±15°";
        },
        tableHome: function (dir) {
          return dirName(dir.short) + "（" + dir.deg + "°）";
        },
        join: "、"
      };



      (function applyExternalMap() {
        var raw = document.getElementById('dtt-baishui-data');
        if (!raw) return;
        var data;
        try { data = JSON.parse(raw.textContent || '[]'); } catch (e) { return; }
        if (!data || !data.length) return;
        data.forEach(function (row) {
          if (row.home_index == null || row.rice_center == null || !row.avoid_index) return;
          B.MAP[row.home_index] = {
            rice: Number(row.rice_center),
            riceName: row.rice_zh || row.riceName,
            avoid: row.avoid_index.slice()
          };
        });
      })();

      var CX = 240, CY = 240, R_OUT = 176, R_IN = 84, R_LABEL = 212;

      function polar(r, deg) {
        var a = deg * Math.PI / 180;
        return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a) };
      }
      function wedgePath(r0, r1, d0, d1) {
        var sweep = (d1 - d0 + 360) % 360;
        if (sweep === 0) sweep = 360;
        var a0o = polar(r1, d0), a1o = polar(r1, d1);
        var a0i = polar(r0, d0), a1i = polar(r0, d1);
        var large = sweep > 180 ? 1 : 0;
        return 'M' + a0o.x + ',' + a0o.y +
          ' A' + r1 + ',' + r1 + ' 0 ' + large + ' 1 ' + a1o.x + ',' + a1o.y +
          ' L' + a1i.x + ',' + a1i.y +
          ' A' + r0 + ',' + r0 + ' 0 ' + large + ' 0 ' + a0i.x + ',' + a0i.y +
          ' Z';
      }
      function arcPath(r, d0, d1) {
        var sweep = (d1 - d0 + 360) % 360;
        if (sweep === 0) sweep = 360;
        var p0 = polar(r, d0), p1 = polar(r, d1);
        var large = sweep > 180 ? 1 : 0;
        return 'M' + p0.x + ',' + p0.y + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + p1.x + ',' + p1.y;
      }
      function svgEl(name, attrs) {
        var el = document.createElementNS('http://www.w3.org/2000/svg', name);
        Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
        return el;
      }

      function drawTicks() {
        var g = document.getElementById('ticks');
        g.innerHTML = '';
        var d, p0, p1, long, r0;
        for (d = 0; d < 360; d += 5) {
          long = d % 45 === 0;
          r0 = long ? 164 : (d % 15 === 0 ? 168 : 171);
          p0 = polar(r0, d);
          p1 = polar(R_OUT, d);
          g.appendChild(svgEl('line', {
            x1: p0.x, y1: p0.y, x2: p1.x, y2: p1.y,
            stroke: long ? '#c6a15b' : '#8a7344',
            'stroke-width': long ? 1.2 : 0.6,
            opacity: long ? 0.95 : 0.55,
            'stroke-linecap': 'round'
          }));
        }
      }

      function drawLabels() {
        var g = document.getElementById('labels');
        g.innerHTML = '';
        B.DIRS.forEach(function (dir) {
          var p = polar(R_LABEL, dir.deg);
          var t = svgEl('text', {
            x: p.x, y: p.y,
            fill: '#efe6d2',
            'font-size': '16',
            'font-family': 'Noto Sans CJK TC, Noto Sans CJK, sans-serif',
            'letter-spacing': '0.12em',
            'text-anchor': 'middle',
            'dominant-baseline': 'middle'
          });
          t.textContent = dirName(dir.name);
          g.appendChild(t);
        });
      }

      function drawCompass(result, mode) {
        var avoidG = document.getElementById('avoid-layer');
        var riceG = document.getElementById('rice-layer');
        var markG = document.getElementById('marks');
        avoidG.innerHTML = '';
        riceG.innerHTML = '';
        markG.innerHTML = '';
        if (!result) return;
        var homeOnly = mode === 'home';

        if (!homeOnly) result.avoidIndex.forEach(function (idx) {
          var start = B.normDeg(idx * 45 - 22.5);
          var end = B.normDeg(idx * 45 + 22.5);
          // 由 start 掃到 end，跨越 0° 時 end 小於 start，仍用 45° 掃角
          var endPlot = start + 45;
          var p = wedgePath(R_IN, R_OUT - 2, start, endPlot);
          avoidG.appendChild(svgEl('path', { d: p, fill: 'rgba(163,58,50,0.20)' }));
          avoidG.appendChild(svgEl('path', { d: p, fill: 'url(#avoid-hatch)', opacity: '0.85' }));
        });

        if (!homeOnly) {
        var r0 = B.normDeg(result.riceCenter - 15);
        var r1plot = r0 + 30;
        var riceW = wedgePath(R_IN, R_OUT - 2, r0, r1plot);
        riceG.appendChild(svgEl('path', { d: riceW, fill: 'rgba(198,161,91,0.22)' }));
        riceG.appendChild(svgEl('path', {
          d: arcPath(R_OUT - 1, r0, r1plot),
          fill: 'none',
          stroke: '#c6a15b',
          'stroke-width': '5',
          'stroke-linecap': 'butt'
        }));
        var mid0 = polar(R_IN, result.riceCenter);
        var mid1 = polar(R_OUT + 6, result.riceCenter);
        riceG.appendChild(svgEl('line', {
          x1: mid0.x, y1: mid0.y, x2: mid1.x, y2: mid1.y,
          stroke: '#c6a15b', 'stroke-width': '1.6'
        }));
        var riceLab = polar(130, result.riceCenter);
        var lt = svgEl('text', {
          x: riceLab.x, y: riceLab.y,
          fill: '#c6a15b',
          'font-size': '14',
          'font-family': 'Noto Sans CJK TC, Noto Sans CJK, sans-serif',
          'text-anchor': 'middle',
          'dominant-baseline': 'middle',
          'paint-order': 'stroke',
          stroke: '#0b0b0b',
          'stroke-width': '3.5'
        });
        lt.textContent = fmtDeg(result.riceCenter) + '\u00b115';
        riceG.appendChild(lt);
        var riceNameLab = polar(108, result.riceCenter);
        var rn = svgEl('text', {
          x: riceNameLab.x, y: riceNameLab.y,
          fill: '#c6a15b',
          'font-size': '12',
          'font-family': 'Noto Sans CJK TC, Noto Sans CJK, sans-serif',
          'text-anchor': 'middle',
          'dominant-baseline': 'middle',
          'paint-order': 'stroke',
          stroke: '#0b0b0b',
          'stroke-width': '3.5'
        });
        rn.textContent = isEn ? 'Wealth' : '財位';
        riceG.appendChild(rn);
        [result.riceCenter - 15, result.riceCenter + 15].forEach(function (d) {
          var e0 = polar(R_OUT - 14, d), e1 = polar(R_OUT + 4, d);
          riceG.appendChild(svgEl('line', {
            x1: e0.x, y1: e0.y, x2: e1.x, y2: e1.y,
            stroke: '#c6a15b', 'stroke-width': '2', 'stroke-linecap': 'round'
          }));
        });

        result.avoidIndex.forEach(function (idx) {
          var mid = B.dirByIndex(idx).deg;
          var ap = polar(126, mid);
          var at = svgEl('text', {
            x: ap.x, y: ap.y,
            fill: '#c45a52',
            'font-size': '11',
            'font-family': 'Noto Sans CJK TC, Noto Sans CJK, sans-serif',
            'text-anchor': 'middle',
            'dominant-baseline': 'middle',
            'paint-order': 'stroke',
            stroke: '#0b0b0b',
            'stroke-width': '3'
          });
          at.textContent = isEn ? 'Avoid' : '忌位';
          avoidG.appendChild(at);
        });

        }
        var h1 = polar(R_OUT - 6, result.homeDeg);
        var h0 = polar(52, result.homeDeg);
        markG.appendChild(svgEl('line', {
          x1: h0.x, y1: h0.y, x2: h1.x, y2: h1.y,
          stroke: '#efe6d2', 'stroke-width': '2.2', 'stroke-linecap': 'round'
        }));
        var tip = polar(R_OUT - 1, result.homeDeg);
        var left = polar(R_OUT - 16, result.homeDeg - 3.4);
        var right = polar(R_OUT - 16, result.homeDeg + 3.4);
        markG.appendChild(svgEl('polygon', {
          points: [tip.x, tip.y, left.x, left.y, right.x, right.y].join(' '),
          fill: '#efe6d2'
        }));
        var hp = polar(68, result.homeDeg);
        var ht = svgEl('text', {
          x: hp.x, y: hp.y,
          fill: '#efe6d2',
          'font-size': '12',
          'font-family': 'Noto Sans CJK TC, Noto Sans CJK, sans-serif',
          'text-anchor': 'middle',
          'dominant-baseline': 'middle',
          'paint-order': 'stroke',
          stroke: '#0b0b0b',
          'stroke-width': '3.5'
        });
        ht.textContent = isEn ? 'Home' : '本位';
        markG.appendChild(ht);

                if (result.placeDeg != null) {
          var pp = polar(R_OUT - 28, result.placeDeg);
          markG.appendChild(svgEl('circle', {
            cx: pp.x, cy: pp.y, r: '6.5',
            fill: '#0b0b0b',
            stroke: '#efe6d2',
            'stroke-width': '2'
          }));
        }
      }

      function parseDeg(raw) {
        if (raw == null) return { empty: true };
        var s = String(raw).trim().replace(/°/g, '').replace(/度/g, '');
        if (!s) return { empty: true };
        var map = { '〇':'0','零':'0','○':'0','一':'1','二':'2','三':'3','四':'4','五':'5','六':'6','七':'7','八':'8','九':'9' };
        var t = '';
        for (var i = 0; i < s.length; i++) {
          var ch = s.charAt(i);
          if ((ch >= '0' && ch <= '9') || ch === '.') t += ch;
          else if (map[ch] != null) t += map[ch];
          else if (ch === ' ' || ch === '．') continue;
          else return { error: true };
        }
        if (!t || t === '.') return { error: true };
        var n = parseFloat(t);
        if (!isFinite(n) || n < 0 || n > 360) return { error: true };
        return { value: n };
      }

      var mapBody = document.getElementById('map-body');
      function highlightRow(idx) {
        if (!mapBody) return;
        Array.prototype.forEach.call(mapBody.querySelectorAll('tr'), function (tr) {
          tr.classList.toggle('is-current', tr.getAttribute('data-index') === String(idx));
        });
      }

      var spaceInput = document.getElementById('space-input');
      var homeInput = document.getElementById('home-input');
      var placeInput = document.getElementById('place-input');
      var formError = document.getElementById('form-error');
      var hasCalculated = false;

      function spaceLabel() {
        if (!spaceInput) return '';
        if (spaceInput.tagName === 'SELECT') {
          var opt = spaceInput.options[spaceInput.selectedIndex];
          if (!opt || !opt.value) return '';
          return (opt.textContent || '').trim();
        }
        return (spaceInput.value || '').trim();
      }

      function showError(msg) {
        formError.textContent = msg || '';
        formError.hidden = !msg;
        formError.classList.toggle('is-on', !!msg);
      }

      function currentComputation() {
        var home = parseDeg(homeInput.value);
        if (home.empty) return { error: T.errHomeEmpty };
        if (home.error) return { error: T.errHomeBad };
        var place = parseDeg(placeInput.value);
        if (place.error) return { error: T.errPlaceBad };
        var placeVal = place.empty ? null : place.value;
        return { result: B.compute(home.value, placeVal), space: spaceLabel() };
      }

      var VERDICT_TEXT = {
        rice: T.riceIn,
        avoid: T.avoid,
        ok: T.ok
      };

      function riceWindowText(r) {
        return T.riceLine(r);
      }

      var placementUnlocked = false;

      function updateCompassLive() {
        var home = parseDeg(homeInput.value);
        var place = parseDeg(placeInput.value);
        var cap = document.getElementById('compass-caption');
        document.dispatchEvent(new CustomEvent('dtt-orientation-changed'));
        if (home.empty || home.error) {
          drawCompass(null);
          cap.textContent = T.capEmpty;
          document.querySelectorAll('#presets button').forEach(function (b) { b.classList.remove('is-on'); });
          return;
        }
        var placeVal = (!place.empty && !place.error) ? place.value : null;
        var r = B.compute(home.value, placeVal);
        document.querySelectorAll('#presets button').forEach(function (b) {
          b.classList.toggle('is-on', B.snapIndex(home.value) === B.snapIndex(Number(b.getAttribute('data-deg'))));
        });
        if (!placementUnlocked) {
          drawCompass(r, 'home');
          cap.textContent = T.capLocked(r);
          return;
        }
        drawCompass(r);
        cap.textContent = T.capLive(r);
        hasCalculated = true;
      }

      function renderResult(r, space) {
        var badge = document.getElementById('result-badge');
        badge.classList.add('is-hidden');
        badge.hidden = true;
        document.getElementById('result-title').textContent = space || T.spaceFallback;
        document.getElementById('result-home').textContent = T.homeLine(r);
        document.getElementById('result-rice').textContent = riceWindowText(r);
        document.getElementById('result-avoid').textContent = r.avoidNames.map(dirName).join(T.join);
        var vEl = document.getElementById('result-verdict');
        var oEl = document.getElementById('result-overlap');
        if (r.verdict) {
          vEl.textContent = VERDICT_TEXT[r.verdict];
          vEl.classList.remove('is-hidden');
          vEl.classList.toggle('is-avoid', r.verdict === 'avoid');
        } else {
          vEl.textContent = '';
          vEl.classList.add('is-hidden');
          vEl.classList.remove('is-avoid');
        }
        if (r.overlap) {
          oEl.textContent = T.overlap;
          oEl.classList.remove('is-hidden');
        } else {
          oEl.textContent = '';
          oEl.classList.add('is-hidden');
        }
        highlightRow(r.homeIndex);
      }

      document.getElementById('submit-btn').addEventListener('click', function () {
        var got = currentComputation();
        if (got.error) { showError(got.error); return; }
        showError('');
        updateCompassLive();
        if (!placementUnlocked) {
          var gate = document.getElementById('dtt-paid-gate');
          if (gate) gate.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      function renderFounderNotes(detail) {
        var box = document.getElementById('dtt-placement-notes');
        if (!box) return;
        var notes = detail && detail.notes ? detail.notes : null;
        var home = notes && notes.home ? String(notes.home).trim() : '';
        var wealth = notes && notes.wealth ? String(notes.wealth).trim() : '';
        var avoid = notes && notes.avoid ? String(notes.avoid).trim() : '';
        if (!home && !wealth && !avoid) {
          box.hidden = true;
          box.innerHTML = '';
          return;
        }
        function esc(s) {
          return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
        }
        var html = '';
        if (home) html += '<div class="dtt-note-block"><h3>' + esc(isEn ? 'Home seat' : '本位') + '</h3><p>' + esc(home) + '</p></div>';
        if (wealth) html += '<div class="dtt-note-block"><h3>' + esc(isEn ? 'Wealth position' : '財位') + '</h3><p>' + esc(wealth) + '</p></div>';
        if (avoid) html += '<div class="dtt-note-block dtt-note-avoid"><h3>' + esc(isEn ? 'Positions to avoid' : '忌位') + '</h3><p>' + esc(avoid) + '</p></div>';
        box.innerHTML = html;
        box.hidden = false;
      }

      document.addEventListener('dtt-placement-unlocked', function (ev) {
        placementUnlocked = true;
        var got = currentComputation();
        if (got.error) { showError(got.error); return; }
        showError('');
        hasCalculated = true;
        drawCompass(got.result);
        var r = got.result;
        document.getElementById('compass-caption').textContent = T.capLive(r);
        renderFounderNotes(ev && ev.detail ? ev.detail : null);
        var card = document.getElementById('result-card');
        if (card) {
          if (ev && ev.detail && ev.detail.t266) {
            card.classList.remove('dtt-result-locked');
            card.hidden = false;
            card.removeAttribute('hidden');
          } else {
            card.classList.add('dtt-result-locked');
            card.hidden = true;
          }
        }
        var frame = document.querySelector('.compass-frame') || document.getElementById('compass');
        if (frame && frame.scrollIntoView) {
          frame.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        var mail = document.getElementById('dtt-email-body');
        var wrap = document.getElementById('dtt-email-draft');
        if (mail && wrap) {
          var lines = [];
          if (isEn) {
            lines.push("Subject: Di Tian Tai / Placement of water / " + (got.space || T.spaceFallback));
            lines.push("");
            lines.push("This is the placement result for the orientation you purchased.");
            lines.push(T.homeLine(r));
            lines.push(T.riceLine(r));
            lines.push((isEn ? "Positions to avoid: " : "忌位：") + r.avoidNames.map(dirName).join(T.join));
            if (r.verdict) lines.push(VERDICT_TEXT[r.verdict]);
            lines.push("");
            lines.push("This is cultural reference, not a guarantee of fortune. This preview will not send the email.");
          } else {
            lines.push("主題：地天泰／Di Tian Tai　擺水定位　" + (got.space || T.spaceFallback));
            lines.push("");
            lines.push("這是你所購方位的擺水結果。");
            lines.push(T.homeLine(r));
            lines.push(T.riceLine(r));
            lines.push("忌位：" + r.avoidNames.map(dirName).join(T.join));
            if (r.verdict) lines.push(VERDICT_TEXT[r.verdict]);
            lines.push("");
            lines.push("此為文化參考，不是財運的保證。本預覽不會真正寄出這封信。");
          }
          mail.textContent = lines.join("\n");
          wrap.hidden = false;
        }
      });

      homeInput.addEventListener('input', updateCompassLive);
      placeInput.addEventListener('input', updateCompassLive);
      function onSpaceChange() {
        if (hasCalculated) updateCompassLive();
      }
      spaceInput.addEventListener('input', onSpaceChange);
      spaceInput.addEventListener('change', onSpaceChange);

      document.getElementById('presets').addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.tagName === 'BUTTON' && t.getAttribute('data-deg') != null) {
          homeInput.value = t.getAttribute('data-deg');
          updateCompassLive();
        }
      });

      function selectHomeDeg(deg) {
        homeInput.value = String(deg);
        showError('');
        hasCalculated = true;
        updateCompassLive();
      }

      function drawHits() {
        var g = document.getElementById('hit-layer');
        if (!g) return;
        g.innerHTML = '';
        B.DIRS.forEach(function (dir) {
          var start = B.normDeg(dir.deg - 22.5);
          var endPlot = start + 45;
          var path = wedgePath(52, 188, start, endPlot);
          var el = svgEl('path', {
            d: path,
            class: 'hit-wedge',
            fill: 'transparent',
            'data-deg': String(dir.deg),
            'data-index': String(dir.i),
            role: 'button',
            tabindex: '0',
            'aria-label': dirName(dir.name)
          });
          g.appendChild(el);
        });
        g.addEventListener('click', function (e) {
          var el = e.target.closest('.hit-wedge, [data-deg]');
          if (!el) return;
          selectHomeDeg(el.getAttribute('data-deg'));
        });
        g.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          var el = e.target.closest('.hit-wedge, [data-deg]');
          if (!el) return;
          e.preventDefault();
          selectHomeDeg(el.getAttribute('data-deg'));
        });
      }

      if (mapBody) {
        mapBody.addEventListener('click', function (e) {
          var tr = e.target.closest('tr');
          if (!tr || !mapBody.contains(tr)) return;
          var idx = tr.getAttribute('data-index');
          if (idx == null) return;
          var dir = B.dirByIndex(Number(idx));
          selectHomeDeg(dir.deg);
        });
        mapBody.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          var tr = e.target.closest('tr');
          if (!tr) return;
          e.preventDefault();
          var dir = B.dirByIndex(Number(tr.getAttribute('data-index')));
          selectHomeDeg(dir.deg);
        });
      }

      document.querySelectorAll('#map-body tr').forEach(function (tr) {
        tr.setAttribute('tabindex', '0');
        tr.setAttribute('role', 'button');
      });

      drawTicks();
      drawLabels();
      drawHits();
    })();
    }
  