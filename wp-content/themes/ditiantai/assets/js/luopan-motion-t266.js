/* luopan-motion-t266.js — copy of luopan-motion-t252.js with a
   paintCanvas / lightMap fix only. Motion timing, ring directions,
   APIs (__luopanPlay / __luopanSeek / __luopanSetMuted), sound,
   capture=1 and reduced-motion are unchanged. Do not overwrite
   luopan-motion.js / luopan-motion-t244.js / luopan-motion-t252.js. */
(function () {
  "use strict";

  /* t252: same 11.2s outside-in lock and adjacent reverse as t244.
     Silkier lock easing, a thicker world-lit rim, a stronger
     world-fixed light map, and a CSS slab behind the plate.
     Hooks (__luopanPlay, __luopanSeek, __luopanSetMuted, sound,
     capture=1, prefers-reduced-motion) unchanged.
     Do not claim 60fps on a machine without a GPU. */

  var CX = 500;
  var CY = 500;
  var DURATION = 11.2;
  var MOTION_START = 0.32;

  /* Outside-in lock: layer 15 first, then 14 … down to 1. Adjacent rings opposite directions. */
  var RINGS = [
    { id: "layer-15", start: -18, dir:  1, travel: 172, lock: 2.15 },
    { id: "layer-14", start:  16, dir: -1, travel: 166, lock: 2.58 },
    { id: "layer-13", start: -15, dir:  1, travel: 154, lock: 3.01 },
    { id: "layer-12", start:  17, dir: -1, travel: 148, lock: 3.44 },
    { id: "layer-11", start: -14, dir:  1, travel: 136, lock: 3.87 },
    { id: "layer-10", start:  15, dir: -1, travel: 128, lock: 4.30 },
    { id: "layer-9",  start: -16, dir:  1, travel: 118, lock: 4.73 },
    { id: "layer-8",  start:  14, dir: -1, travel: 108, lock: 5.16 },
    { id: "layer-7",  start: -13, dir:  1, travel:  98, lock: 5.59 },
    { id: "layer-6",  start:  15, dir: -1, travel:  90, lock: 6.02 },
    { id: "layer-5",  start: -12, dir:  1, travel:  80, lock: 6.45 },
    { id: "layer-4",  start:  13, dir: -1, travel:  70, lock: 6.88 },
    { id: "layer-3",  start: -11, dir:  1, travel:  60, lock: 7.31 },
    { id: "layer-2",  start:  12, dir: -1, travel:  52, lock: 7.74 },
    { id: "layer-1",  start:  -9, dir:  1, travel:  42, lock: 8.17 }
  ];

  var TIANXIN_V_AT = 8.32;
  var TIANXIN_H_AT = 8.52;
  var TIANXIN_DRAW = 1.45;
  var BELL_AT = TIANXIN_H_AT + TIANXIN_DRAW;

  var wrap;
  var svg;
  var ringEls = [];
  var layerBitmaps = [];
  var viewCanvas = null;
  var viewCtx = null;
  var lightMap = null;
  var raysV = [];
  var raysH = [];
  var rayLensV = [];
  var rayLensH = [];
  var cores = [];
  var raf = 0;
  var startStamp = 0;
  var fpsLast = 0;
  var fpsSamples = [];
  var reduced = false;
  var ready = false;

  var soundBtn;
  var muted = true;
  var audioCtx = null;
  var soundMaster = null;
  var soundNodes = [];

  function summarizeFps(samples) {
    if (!samples || !samples.length) return { n: 0 };
    var s = samples.slice().sort(function (a, b) { return a - b; });
    var sum = 0, i, mid = Math.floor(s.length / 2);
    for (i = 0; i < s.length; i++) sum += s[i];
    return {
      n: s.length,
      mean: Math.round(sum / s.length),
      median: Math.round(s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2),
      min: Math.round(s[0]),
      p5: Math.round(s[Math.min(s.length - 1, Math.floor(s.length * 0.05))])
    };
  }

  function clamp01(t) {
    return t < 0 ? 0 : t > 1 ? 1 : t;
  }

  function easeOutLock(t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    /* Smooth the start, then a longer silk settle. No overshoot.
       Lock times themselves are unchanged. */
    var s = t * t * (3 - 2 * t);
    return 1 - Math.pow(1 - s, 2.05);
  }

  function easeDraw(t) {
    return 1 - Math.pow(1 - t, 1.25);
  }

  /* GPU compositing: each ring is its own SVG layer, rotated with CSS
     transform (translateZ + rotate) instead of setAttribute on the
     original 15 groups. CX/CY stay the design centre of the viewBox. */
  function setRot(el, deg, z) {
    el.style.transform = "translateZ(" + (z || 0) + "px) rotate(" + Number(deg).toFixed(3) + "deg)";
  }

  function promoteLayers() {
    if (!svg || !wrap || wrap.querySelector(".luopan-layer-stack")) return;
    var ns = "http://www.w3.org/2000/svg";
    var stack = document.createElement("div");
    stack.className = "luopan-layer-stack";
    ringEls = RINGS.map(function (ring) {
      var g = svg.getElementById(ring.id);
      if (!g) throw new Error("Missing ring " + ring.id);
      g.removeAttribute("transform");
      var layer = document.createElementNS(ns, "svg");
      layer.setAttribute("viewBox", "0 0 1000 1000");
      layer.setAttribute("aria-hidden", "true");
      layer.setAttribute("focusable", "false");
      layer.classList.add("luopan-layer");
      layer.id = ring.id + "-plate";
      layer.appendChild(g);
      stack.appendChild(layer);
      return layer;
    });
    wrap.appendChild(stack);
    var tx = svg.getElementById("tianxin");
    if (tx && !wrap.querySelector(".luopan-tianxin")) {
      var overlay = document.createElementNS(ns, "svg");
      overlay.setAttribute("viewBox", "0 0 1000 1000");
      overlay.setAttribute("aria-hidden", "true");
      overlay.setAttribute("focusable", "false");
      overlay.classList.add("luopan-tianxin");
      overlay.appendChild(tx);
      wrap.appendChild(overlay);
    }
  }

  function rasterizeOne(svgEl, size) {
    return new Promise(function (resolve, reject) {
      var xml = new XMLSerializer().serializeToString(svgEl);
      if (xml.indexOf("xmlns") === -1) {
        xml = xml.replace("<svg", "<svg xmlns=\"http://www.w3.org/2000/svg\"");
      }
      var blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        canvas.className = "luopan-layer";
        canvas.setAttribute("aria-hidden", "true");
        if (svgEl.id) canvas.dataset.layer = svgEl.id;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(canvas);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("luopan layer raster failed"));
      };
      img.src = url;
    });
  }

  function rasterizeLayers() {
    if (viewCanvas && layerBitmaps.length) return Promise.resolve();
    if (!ringEls.length) return Promise.resolve();
    var css = (wrap.getBoundingClientRect().width || 520);
    var size = Math.min(720, Math.max(520, Math.round(css * 1.5)));
    return Promise.all(ringEls.map(function (el) { return rasterizeOne(el, size); })).then(function (canvases) {
      layerBitmaps = canvases;
      var stack = wrap.querySelector(".luopan-layer-stack");
      var i;
      if (stack) {
        for (i = 0; i < ringEls.length; i++) {
          if (ringEls[i] && ringEls[i].parentNode) ringEls[i].parentNode.removeChild(ringEls[i]);
        }
        stack.innerHTML = "";
        viewCanvas = document.createElement("canvas");
        viewCanvas.className = "luopan-view";
        viewCanvas.setAttribute("aria-hidden", "true");
        sizeViewCanvas(viewCanvas, size, css);
        viewCtx = viewCanvas.getContext("2d", { alpha: true });
        stack.appendChild(viewCanvas);
        lightMap = makeLightMap(size);
      }
      window.__luopanCompositor = "canvas";
    });
  }


  function makeLightMap(size) {
    var c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    var ctx = c.getContext("2d");
    var cx = size / 2;
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(cx, cx, cx - 1, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    /* World-fixed key from the upper-left; shadow side lower-right. */
    /* Key sits on the near (right-upper) side so the receding left
       outer ticks are not bleached. Peak is lower than the first t266 pass. */
    var key = ctx.createRadialGradient(size * 0.62, size * 0.22, size * 0.03, size * 0.56, size * 0.28, size * 0.72);
    key.addColorStop(0, "rgba(255, 246, 220, 0.11)");
    key.addColorStop(0.18, "rgba(239, 230, 210, 0.06)");
    key.addColorStop(0.48, "rgba(198, 161, 91, 0.03)");
    key.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = key;
    ctx.fillRect(0, 0, size, size);
    var shade = ctx.createRadialGradient(size * 0.16, size * 0.50, size * 0.04, size * 0.22, size * 0.52, size * 0.70);
    shade.addColorStop(0, "rgba(0, 0, 0, 0.42)");
    shade.addColorStop(0.55, "rgba(0, 0, 0, 0.16)");
    shade.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, size, size);
    return c;
  }

  function ensureVolumeChrome() {
    if (!wrap) return;
    if (!wrap.querySelector(".luopan-spec")) {
      var spec = document.createElement("div");
      spec.className = "luopan-spec";
      spec.setAttribute("aria-hidden", "true");
      wrap.appendChild(spec);
    }
    if (!wrap.querySelector(".luopan-slab")) {
      var slab = document.createElement("div");
      slab.className = "luopan-slab";
      slab.setAttribute("aria-hidden", "true");
      wrap.insertBefore(slab, wrap.firstChild);
    }
    var stage = wrap.closest(".luopan-stage");
    if (stage && !stage.querySelector(".luopan-ground")) {
      var ground = document.createElement("div");
      ground.className = "luopan-ground";
      ground.setAttribute("aria-hidden", "true");
      stage.appendChild(ground);
    }
  }


  /* Radial near-side wall outside the gold. Face bitmaps stay at
     `faceSize`; the view canvas grows by equal margins so the wall
     can be thicker than the old pad without shrinking the face or
     clipping the bottom arc into a chord. */
  function wallMetrics(faceSize, css) {
    css = css || 520;
    var pad = Math.max(16, Math.round(faceSize * 0.03));
    var faceR = faceSize / 2 - pad;
    var goldInset = Math.max(6, Math.round(pad * 0.55));
    var innerR = Math.max(0, faceR - goldInset);
    /* ~42 screen px at the bottom centre after CSS scale (520/faceSize)
       and scaleY(0.90). Clearly thicker than the 03:26 ~22px sliver,
       close to the 02:50 outer edge around y=657. */
    var wall = Math.round(42 / 0.90 * faceSize / css);
    var outerMax = innerR + wall;
    var margin = Math.max(0, Math.ceil(outerMax - faceSize / 2) + 2);
    var viewSize = faceSize + 2 * margin;
    return {
      pad: pad,
      faceR: faceR,
      goldInset: goldInset,
      innerR: innerR,
      wall: wall,
      margin: margin,
      viewSize: viewSize,
      faceSize: faceSize,
      css: css
    };
  }

  function sizeViewCanvas(canvas, faceSize, css) {
    var m = wallMetrics(faceSize, css);
    var cssSize = css * m.viewSize / faceSize;
    canvas.width = m.viewSize;
    canvas.height = m.viewSize;
    canvas.style.width = cssSize + "px";
    canvas.style.height = cssSize + "px";
    canvas.style.inset = "auto";
    canvas.style.right = "auto";
    canvas.style.bottom = "auto";
    canvas.style.left = "50%";
    canvas.style.top = "50%";
    canvas.style.marginLeft = (-cssSize / 2) + "px";
    canvas.style.marginTop = (-cssSize / 2) + "px";
    canvas.style.maxWidth = "none";
    canvas.style.maxHeight = "none";
  }

  function paintBottomWall(ctx, cx, cy, innerR, wall) {
    /* Bottom half only (0deg–180deg). Inner edge stays on the
       face gold at innerR along the whole arc, so the end does
       not open an inner near-black triangle. Outer edge is the
       03:39 radius innerR + wall*sqrt(sin θ), which already
       goes to 0 at the equator, so the wall tapers along the
       arc and meets innerR with no radial step and no separate
       hollow lip outside the outer gold. */
    var a0 = 0;
    var a1 = Math.PI;
    var steps = 200;
    var i, a, s, rOut;
    ctx.beginPath();
    for (i = 0; i <= steps; i++) {
      a = a0 + (a1 - a0) * (i / steps);
      s = Math.sin(a);
      if (s < 0) s = 0;
      rOut = innerR + wall * Math.sqrt(s);
      if (i === 0) ctx.moveTo(cx + rOut * Math.cos(a), cy + rOut * Math.sin(a));
      else ctx.lineTo(cx + rOut * Math.cos(a), cy + rOut * Math.sin(a));
    }
    for (i = steps; i >= 0; i--) {
      a = a0 + (a1 - a0) * (i / steps);
      ctx.lineTo(cx + innerR * Math.cos(a), cy + innerR * Math.sin(a));
    }
    ctx.closePath();
    /* One fill, left a little darker, no stacked disc edges and no
       mid-band dark arc. Stay in the antique-bronze range all the way
       to the outer edge so the band does not split. */
    var g = ctx.createLinearGradient(cx - innerR, cy, cx + innerR, cy);
    g.addColorStop(0, "rgb(86, 64, 32)");
    g.addColorStop(0.22, "rgb(98, 74, 36)");
    g.addColorStop(0.50, "rgb(108, 80, 40)");
    g.addColorStop(0.78, "rgb(98, 74, 36)");
    g.addColorStop(1, "rgb(90, 68, 32)");
    ctx.fillStyle = g;
    ctx.fill();
  }

  function paintCanvas(t) {
    if (!viewCtx || !layerBitmaps.length) return;
    var faceSize = layerBitmaps[0].width;
    var css = (wrap && (wrap.clientWidth || wrap.getBoundingClientRect().width)) || 520;
    var m = wallMetrics(faceSize, css);
    var viewSize = viewCanvas.width;
    var cx = viewSize / 2;
    var cy = viewSize / 2;
    var faceR = m.faceR;
    var faceD = faceR * 2;
    var innerR = m.innerR;
    var i, deg, faceOrigin;
    viewCtx.clearRect(0, 0, viewSize, viewSize);
    /* Near-black backing only inside the gold, concentric, no
       downward offset. Offset discs were leaking a dark arc outside
       the gold or through the wall. Tick gaps stay dark like 02:50. */
    viewCtx.save();
    viewCtx.beginPath();
    viewCtx.arc(cx, cy, innerR, 0, Math.PI * 2);
    viewCtx.closePath();
    viewCtx.fillStyle = "rgba(22, 16, 8, 0.98)";
    viewCtx.fill();
    viewCtx.restore();
    /* Radial bronze annulus along the bottom arc, inner edge on the
       gold, painted before the face so ticks are not covered. */
    paintBottomWall(viewCtx, cx, cy, innerR, m.wall);
    faceOrigin = cx - faceSize / 2;
    for (i = 0; i < layerBitmaps.length; i++) {
      deg = ringAngle(RINGS[i], t) * Math.PI / 180;
      viewCtx.save();
      viewCtx.translate(cx, cy);
      viewCtx.rotate(deg);
      viewCtx.drawImage(layerBitmaps[i], -faceR, -faceR, faceD, faceD);
      viewCtx.restore();
    }
    if (lightMap) {
      viewCtx.save();
      viewCtx.beginPath();
      /* Stay inside the gold so the overlay cannot cut a dark arc
         through the bronze wall in the face's transparent margin. */
      viewCtx.arc(cx, cy, Math.max(0, innerR - 1), 0, Math.PI * 2);
      viewCtx.clip();
      viewCtx.globalCompositeOperation = "overlay";
      viewCtx.drawImage(lightMap, faceOrigin, faceOrigin, faceSize, faceSize);
      viewCtx.restore();
    }
  }

  function ringAngle(ring, t) {
    if (t <= MOTION_START) return ring.start;
    if (t >= ring.lock) return 0;
    var u = easeOutLock((t - MOTION_START) / (ring.lock - MOTION_START));
    return ring.start + ring.dir * ring.travel * u;
  }

  function tianxinProgress(t, start) {
    if (t <= start) return 0;
    return easeDraw(clamp01((t - start) / TIANXIN_DRAW));
  }

  function applyTianxin(t) {
    var pv = tianxinProgress(t, TIANXIN_V_AT);
    var ph = tianxinProgress(t, TIANXIN_H_AT);
    var i;
    for (i = 0; i < raysV.length; i++) {
      raysV[i].style.strokeDasharray = String(rayLensV[i]);
      raysV[i].style.strokeDashoffset = String(rayLensV[i] * (1 - pv));
    }
    for (i = 0; i < raysH.length; i++) {
      raysH[i].style.strokeDasharray = String(rayLensH[i]);
      raysH[i].style.strokeDashoffset = String(rayLensH[i] * (1 - ph));
    }
    for (i = 0; i < cores.length; i++) {
      cores[i].style.opacity = String(pv);
    }
  }

  function apply(t) {
    if (t < 0) t = 0;
    if (t > DURATION) t = DURATION;
    var i, z;
    if (viewCtx && layerBitmaps.length) {
      paintCanvas(t);
    } else {
      for (i = 0; i < ringEls.length; i++) {
        z = (RINGS.length - i) * 1.6;
        setRot(ringEls[i], ringAngle(RINGS[i], t), z);
      }
    }
    applyTianxin(t);
  }

  function stopRaf() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function ensureAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function stopSound() {
    var i;
    if (soundMaster) {
      try { soundMaster.gain.cancelScheduledValues(0); } catch (e) {}
      soundMaster.gain.value = 0;
      try { soundMaster.disconnect(); } catch (e2) {}
      soundMaster = null;
    }
    for (i = 0; i < soundNodes.length; i++) {
      try { soundNodes[i].stop(); } catch (e3) {}
      try { soundNodes[i].disconnect(); } catch (e4) {}
    }
    soundNodes = [];
  }

  function track(node) {
    soundNodes.push(node);
    return node;
  }

  function makeNoiseBuffer(ctx, seconds, kind) {
    var n = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, n, ctx.sampleRate);
    var d = buf.getChannelData(0);
    var i, w, last = 0;
    for (i = 0; i < n; i++) {
      w = Math.random() * 2 - 1;
      if (kind === "brown") {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.2;
      } else {
        d[i] = w;
      }
    }
    return buf;
  }

  function scheduleClick(ctx, dest, when, index) {
    var freq = 1480 + index * 72;
    var osc = track(ctx.createOscillator());
    var oscGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    oscGain.gain.setValueAtTime(0.0001, when);
    oscGain.gain.exponentialRampToValueAtTime(0.16, when + 0.004);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.045);
    osc.connect(oscGain);
    oscGain.connect(dest);
    osc.start(when);
    osc.stop(when + 0.06);

    var noise = track(ctx.createBufferSource());
    noise.buffer = makeNoiseBuffer(ctx, 0.08, "white");
    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2100 + index * 40;
    bp.Q.value = 2.2;
    var nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, when);
    nGain.gain.exponentialRampToValueAtTime(0.12, when + 0.003);
    nGain.gain.exponentialRampToValueAtTime(0.0001, when + 0.028);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(dest);
    noise.start(when);
    noise.stop(when + 0.05);
  }

  function scheduleBell(ctx, dest, when) {
    var f0 = 277.18;
    var partials = [
      { ratio: 1.0,  amp: 0.22, decay: 2.45 },
      { ratio: 2.01, amp: 0.12, decay: 1.85 },
      { ratio: 2.76, amp: 0.07, decay: 1.40 },
      { ratio: 3.89, amp: 0.045, decay: 1.10 },
      { ratio: 5.14, amp: 0.028, decay: 0.85 },
      { ratio: 6.72, amp: 0.014, decay: 0.62 }
    ];
    var i, p, osc, g;
    for (i = 0; i < partials.length; i++) {
      p = partials[i];
      osc = track(ctx.createOscillator());
      g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = f0 * p.ratio;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(p.amp, when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + p.decay);
      osc.connect(g);
      g.connect(dest);
      osc.start(when);
      osc.stop(when + p.decay + 0.05);
    }

    var strike = track(ctx.createBufferSource());
    strike.buffer = makeNoiseBuffer(ctx, 0.12, "white");
    var sp = ctx.createBiquadFilter();
    sp.type = "bandpass";
    sp.frequency.value = 1800;
    sp.Q.value = 1.4;
    var sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, when);
    sg.gain.exponentialRampToValueAtTime(0.06, when + 0.006);
    sg.gain.exponentialRampToValueAtTime(0.0001, when + 0.09);
    strike.connect(sp);
    sp.connect(sg);
    sg.connect(dest);
    strike.start(when);
    strike.stop(when + 0.12);
  }

  function scheduleWhir(ctx, dest, t0) {
    var noise = track(ctx.createBufferSource());
    noise.buffer = makeNoiseBuffer(ctx, 9.2, "brown");
    var lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    lp.Q.value = 0.7;
    var hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 90;
    var nGain = ctx.createGain();
    nGain.gain.value = 0.055;

    var brass = track(ctx.createOscillator());
    var brass2 = track(ctx.createOscillator());
    brass.type = "sine";
    brass2.type = "sine";
    brass.frequency.value = 87;
    brass2.frequency.value = 90.5;
    var brassFilter = ctx.createBiquadFilter();
    brassFilter.type = "lowpass";
    brassFilter.frequency.value = 240;
    var bGain = ctx.createGain();
    bGain.gain.value = 0.028;

    var shimmer = track(ctx.createBufferSource());
    shimmer.buffer = makeNoiseBuffer(ctx, 9.2, "white");
    var shBp = ctx.createBiquadFilter();
    shBp.type = "bandpass";
    shBp.frequency.value = 2800;
    shBp.Q.value = 1.1;
    var shGain = ctx.createGain();
    shGain.gain.value = 0.012;

    var env = ctx.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.setValueAtTime(0, t0 + MOTION_START);
    env.gain.linearRampToValueAtTime(1, t0 + MOTION_START + 0.45);

    var i, t, level, still;
    for (i = 0; i < RINGS.length; i++) {
      t = RINGS[i].lock;
      still = RINGS.length - i - 1;
      level = still / RINGS.length;
      env.gain.linearRampToValueAtTime(Math.max(0.08, level), t0 + t);
    }
    env.gain.linearRampToValueAtTime(0, t0 + RINGS[RINGS.length - 1].lock + 0.18);

    noise.connect(hp);
    hp.connect(lp);
    lp.connect(nGain);
    nGain.connect(env);
    brass.connect(brassFilter);
    brass2.connect(brassFilter);
    brassFilter.connect(bGain);
    bGain.connect(env);
    shimmer.connect(shBp);
    shBp.connect(shGain);
    shGain.connect(env);
    env.connect(dest);

    noise.start(t0);
    noise.stop(t0 + 9.0);
    shimmer.start(t0);
    shimmer.stop(t0 + 9.0);
    brass.start(t0);
    brass.stop(t0 + 9.0);
    brass2.start(t0);
    brass2.stop(t0 + 9.0);
  }

  function playSound() {
    stopSound();
    if (muted) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    soundMaster = master;
    var t0 = ctx.currentTime;
    if (reduced) {
      scheduleBell(ctx, master, t0);
      return;
    }
    scheduleWhir(ctx, master, t0);
    var i;
    for (i = 0; i < RINGS.length; i++) {
      scheduleClick(ctx, master, t0 + RINGS[i].lock, i);
    }
    scheduleBell(ctx, master, t0 + BELL_AT);
  }

  function syncToggle() {
    if (!soundBtn) return;
    if (muted) {
      soundBtn.classList.add("is-muted");
      soundBtn.classList.remove("is-on");
      soundBtn.setAttribute("aria-pressed", "false");
      soundBtn.setAttribute("aria-label", "開啟音效");
      soundBtn.setAttribute("title", "開啟音效");
    } else {
      soundBtn.classList.remove("is-muted");
      soundBtn.classList.add("is-on");
      soundBtn.setAttribute("aria-pressed", "true");
      soundBtn.setAttribute("aria-label", "關閉音效");
      soundBtn.setAttribute("title", "關閉音效");
    }
  }

  function setMuted(next, replay) {
    muted = !!next;
    syncToggle();
    if (muted) {
      stopSound();
    } else if (replay) {
      play();
    }
  }

  function play() {
    stopRaf();
    if (reduced) {
      apply(DURATION);
      if (!muted) playSound();
      return;
    }
    startStamp = performance.now();
    fpsLast = 0;
    fpsSamples = [];
    function loop(now) {
      if (fpsLast) {
        var dt = now - fpsLast;
        if (dt > 0 && dt < 1000) fpsSamples.push(1000 / dt);
      }
      fpsLast = now;
      var t = (now - startStamp) / 1000;
      apply(t);
      if (t < DURATION) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
        apply(DURATION);
        window.__luopanFps = summarizeFps(fpsSamples);
      }
    }
    apply(0);
    playSound();
    raf = requestAnimationFrame(loop);
  }

  function bindSvg(root) {
    svg = root;
    ringEls = RINGS.map(function (ring) {
      var el = svg.getElementById(ring.id);
      if (!el) throw new Error("Missing ring " + ring.id);
      return el;
    });
    raysV = Array.prototype.slice.call(svg.querySelectorAll("#tianxin-v .tianxin-ray"));
    raysH = Array.prototype.slice.call(svg.querySelectorAll("#tianxin-h .tianxin-ray"));
    rayLensV = raysV.map(function (ray) { return ray.getTotalLength(); });
    rayLensH = raysH.map(function (ray) { return ray.getTotalLength(); });
    cores = Array.prototype.slice.call(svg.querySelectorAll(".tianxin-core"));
  }

  function initWithSvg(root) {
    bindSvg(root);
    promoteLayers();
    ensureVolumeChrome();
    ready = true;
    if (reduced) apply(DURATION);
    else apply(0);
    wrap.classList.add("is-ready");
    window.__luopanCompositor = "svg";
    window.__luopanReady = true;
    function startMotion() {
      if (window.__luopanOnReady) window.__luopanOnReady();
      if (!/capture=1/.test(location.search) && !reduced) play();
    }
    rasterizeLayers().then(function () {
      if (reduced) apply(DURATION);
      else apply(0);
      startMotion();
    }).catch(function (err) {
      console.error(err);
      startMotion();
    });
  }

  window.__luopanDuration = DURATION;
  window.__luopanPlay = play;
  window.__luopanSeek = function (t) {
    stopRaf();
    apply(Number(t) || 0);
  };
  window.__luopanSetMuted = function (next) {
    setMuted(!!next, false);
  };
  window.__luopanBellAt = BELL_AT;

  function bindMenu() {
    var btn = document.querySelector("header .menu");
    var drawer = document.getElementById("app-menu");
    if (!btn || !drawer) return;
    function close() {
      drawer.classList.remove("is-open");
      drawer.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
    }
    function open() {
      drawer.removeAttribute("hidden");
      drawer.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
    }
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "app-menu");
    btn.addEventListener("click", function () {
      if (drawer.classList.contains("is-open")) close();
      else open();
    });
    drawer.addEventListener("click", function (e) {
      if (e.target === drawer || e.target.closest("a")) close();
    });
  }

  function boot() {
    wrap = document.getElementById("luopan-wrap");
    if (!wrap) return;
    reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    wrap.setAttribute("title", "點擊重播定位");
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", "地天泰風水羅盤，點擊可重播定位動畫");
    wrap.tabIndex = 0;
    wrap.addEventListener("click", function () {
      if (ready) play();
    });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (ready) play();
      }
    });

    soundBtn = document.getElementById("luopan-sound-toggle");
    if (soundBtn) {
      syncToggle();
      soundBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (muted) setMuted(false, true);
        else setMuted(true, false);
      });
    }

    bindMenu();

    var existing = wrap.querySelector("#luopan-svg") || wrap.querySelector("svg");
    if (existing) {
      initWithSvg(existing);
      return;
    }

    fetch((window.DTT && DTT.luopanSvg) || "img/luopan-ditiantai.svg")
      .then(function (res) {
        if (!res.ok) throw new Error("luopan svg " + res.status);
        return res.text();
      })
      .then(function (markup) {
        wrap.insertAdjacentHTML("afterbegin", markup);
        var injected = wrap.querySelector("svg");
        if (!injected) throw new Error("luopan svg missing after inject");
        initWithSvg(injected);
      })
      .catch(function (err) {
        console.error(err);
        wrap.classList.add("is-ready");
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
