/* 地天泰 · homepage middle gold seal: same random gold-edge glint as the clouds (2026-12-15).
   Reuses the cloud glint method from site-glint.js: random events picked on the gold-line mask,
   traced along the line, drawn as the same warm radial gradient, clipped to the gold lines.
   The seal itself does not move. */
(function () {
  if (window.__dttSealGlintLoaded) return;
  window.__dttSealGlintLoaded = true;
  var mqReduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mqReduce && mqReduce.matches) return;
  var seal = document.querySelector('#hc .hc-seal');
  var emblem = seal && seal.parentElement;
  if (!seal || !emblem) return;

  var mqMobile = window.matchMedia('(max-width: 480px)');
  // scaled to the seal: lengths/widths are in seal-image pixels (seal is 750 wide)
  var OPT = { desktop: { len: 170, wid: 34, gap: 0.9, alpha: 1, streams: 2 }, mobile: { len: 170, wid: 34, gap: 0.9, alpha: 1, streams: 2 } };
  var DPR_CAP = 2;
  var HORIZON = 240;

  var host = document.createElement('span');
  host.className = 'dtt-glint dtt-glint-seal';
  host.setAttribute('aria-hidden', 'true');
  emblem.appendChild(host);
  var cv = document.createElement('canvas');
  cv.className = 'dtt-glint-cv';
  host.appendChild(cv);

  function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

  var L = { ready: false, ev: [], opt: OPT.desktop };

  function build(img) {
    var W = img.naturalWidth, H = img.naturalHeight; L.W = W; L.H = H;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0); var d = g.getImageData(0, 0, W, H).data;
    var m = new Uint8Array(W * H); for (var i = 0; i < W * H; i++) m[i] = d[i * 4 + 3] > 40 ? 1 : 0;
    L.m = m;
    var pts = [], step = Math.max(6, Math.round(W / 40));
    for (var y = step; y < H - step; y += step) for (var x = step; x < W - step; x += step) {
      var best = -1, bd = 1e9;
      for (var yy = y; yy < y + step && yy < H; yy += 2) for (var xx = x; xx < x + step && xx < W; xx += 2) { if (m[yy * W + xx]) { var dd = (xx - x - step / 2) * (xx - x - step / 2) + (yy - y - step / 2) * (yy - y - step / 2); if (dd < bd) { bd = dd; best = yy * W + xx } } }
      if (best >= 0) pts.push([best % W, (best / W) | 0]);
    }
    L.pts = pts;
    var opt = L.opt, gapBase = opt.gap || 0.55;
    for (var gi = 0; gi < (opt.streams || 1); gi++) {
      var rnd = mulberry(211 + gi * 37), T = 0;
      while (T < HORIZON) {
        T += 0.12 + rnd() * rnd() * gapBase * 3.2;
        if (!pts.length) break;
        var p = pts[(rnd() * pts.length) | 0];
        L.ev.push({ t0: T, dur: 1.3 + rnd() * 1.5, x: p[0], y: p[1], len: (opt.len || 70) * (0.65 + rnd() * 0.8), dir: rnd() < 0.5 ? -1 : 1, str: 0.62 + rnd() * 0.38, wid: (opt.wid || 16) * (0.8 + rnd() * 0.5), path: null });
      }
    }
    L.ready = true;
  }
  function trace(e) {
    var W = L.W, H = L.H, m = L.m, R = Math.max(6, Math.round(W / 50));
    function tangent(x, y, px, py) {
      var sxx = 0, syy = 0, sxy = 0, n = 0;
      var x0 = Math.max(0, Math.round(x) - R), x1 = Math.min(W - 1, Math.round(x) + R), y0 = Math.max(0, Math.round(y) - R), y1 = Math.min(H - 1, Math.round(y) + R);
      for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) { if (m[yy * W + xx]) { sxx += (xx - x) * (xx - x); syy += (yy - y) * (yy - y); sxy += (xx - x) * (yy - y); n++ } }
      if (n < 3) return [px, py];
      var th = 0.5 * Math.atan2(2 * sxy, sxx - syy); var tx = Math.cos(th), ty = Math.sin(th);
      if (tx * px + ty * py < 0) { tx = -tx; ty = -ty }
      return [tx, ty];
    }
    function walk(dir) {
      var path = [], x = e.x, y = e.y, tx = dir, ty = 0;
      var t = tangent(x, y, 0, 0); if (t[0] == 0 && t[1] == 0) t = [1, 0];
      var s = (Math.abs(t[0]) > 0.3 ? Math.sign(t[0]) : Math.sign(t[1])) || 1; tx = t[0] * s * dir; ty = t[1] * s * dir;
      var step = 2, total = 0, max = e.len * 0.75;
      path.push([x, y]);
      while (total < max) {
        var nx = x + tx * step, ny = y + ty * step;
        var bx = -1, by = -1, bd = 1e9, sr = Math.max(3, Math.round(step * 2.2));
        for (var yy = Math.max(0, Math.round(ny) - sr); yy <= Math.min(H - 1, Math.round(ny) + sr); yy++) for (var xx = Math.max(0, Math.round(nx) - sr); xx <= Math.min(W - 1, Math.round(nx) + sr); xx++) {
          if (m[yy * W + xx]) { var dd = (xx - nx) * (xx - nx) + (yy - ny) * (yy - ny); if (dd < bd) { bd = dd; bx = xx; by = yy } }
        }
        if (bx < 0) break;
        var mx = (bx + nx) / 2, my = (by + ny) / 2;
        var ddx = mx - x, ddy = my - y, dl = Math.hypot(ddx, ddy); if (dl < 0.5) break;
        if ((ddx * tx + ddy * ty) / dl < 0.2) break;
        total += dl; x = mx; y = my; tx = ddx / dl; ty = ddy / dl;
        var t2 = tangent(x, y, tx, ty); tx = tx * 0.5 + t2[0] * 0.5; ty = ty * 0.5 + t2[1] * 0.5; var tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
        path.push([x, y]);
      }
      return path;
    }
    var a = walk(1), b = walk(-1);
    b.reverse();
    e.path = b.concat(a.slice(1));
    var cum = [0]; for (var i = 1; i < e.path.length; i++) cum.push(cum[i - 1] + Math.hypot(e.path[i][0] - e.path[i - 1][0], e.path[i][1] - e.path[i - 1][1]));
    e.cum = cum; e.total = cum[cum.length - 1];
    e.j0 = b.length - 1;
  }
  function posAt(e, s) {
    var target = e.cum[e.j0] + s, c = e.cum, p = e.path;
    if (target <= 0) return p[0]; if (target >= e.total) return p[p.length - 1];
    var i = 1; while (i < c.length - 1 && c[i] < target) i++;
    var f = (target - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]);
    return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * f, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f];
  }

  var start = performance.now();
  var clock = null; // optional fixed time for checks
  function render() {
    if (!L.ready) return;
    var cw = host.clientWidth, ch = host.clientHeight; if (!cw || !ch) return;
    var dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    if (cv.width != Math.round(cw * dpr) || cv.height != Math.round(ch * dpr)) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr) }
    var g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    var s = Math.min(cw / L.W, ch / L.H), ox = (cw - L.W * s) / 2, oy = (ch - L.H * s) / 2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.globalCompositeOperation = 'lighter';
    var t = clock !== null ? clock % HORIZON : ((performance.now() - start) / 1000) % HORIZON;
    for (var k = 0; k < L.ev.length; k++) {
      var e = L.ev[k], tt = t; if (tt < e.t0 || tt > e.t0 + e.dur) tt += HORIZON; if (tt < e.t0 || tt > e.t0 + e.dur) continue;
      if (!e.path) trace(e);
      var u = (tt - e.t0) / e.dur;
      var env = Math.pow(Math.sin(Math.PI * u), 1.3);
      var travel = (u - 0.5) * e.len * e.dir;
      var p = posAt(e, travel);
      var X = ox + p[0] * s, Y = oy + p[1] * s;
      var r = e.wid * s * 3.0;
      var a = env * e.str * (L.opt.alpha || 1);
      var grd = g.createRadialGradient(X, Y, 0, X, Y, r);
      grd.addColorStop(0, 'rgba(255,252,238,' + Math.min(1, 1.0 * a * 1.25).toFixed(3) + ')');
      grd.addColorStop(0.25, 'rgba(255,228,165,' + Math.min(1, 0.95 * a).toFixed(3) + ')');
      grd.addColorStop(0.6, 'rgba(255,200,115,' + Math.min(1, 0.42 * a).toFixed(3) + ')');
      grd.addColorStop(1, 'rgba(255,180,90,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(X, Y, r, 0, Math.PI * 2); g.fill();
    }
  }
  var running = true, last = 0;
  function loop(ts) {
    if (!running) return;
    if (ts - last >= 32) { last = ts; render(); }
    requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; } else if (!running) { running = true; requestAnimationFrame(loop); }
  });
  function startWith(img) {
    var url = seal.currentSrc || seal.src;
    host.style.setProperty('--dtt-glint-mask', 'url("' + url + '")');
    build(img);
    host.classList.add('is-in');
    requestAnimationFrame(loop);
  }
  var im = new Image();
  im.onload = function () { startWith(im); };
  im.src = seal.currentSrc || seal.src;
  window.__dttSealGlint = { render: render, layer: function () { return L; }, host: host, setTime: function (t) { clock = t; render(); } };
})();
