(function () {
  'use strict';

  var COPY = {
    zh: {
      progress: function (index, name, total) {
        return '正在起第 ' + index + ' 爻（' + name + '），共 ' + total + ' 爻';
      },
      doneProgress: '六爻已齊',
      enableOk: '搖一搖已開啟。請逐次搖動手機，一次只出一爻。',
      enableNeedGesture: '請先點「開啟搖一搖」，以授權動作感應器。',
      denied: '未取得動作感應器權限，因此無法以搖一搖出爻。請改用「改用點按出一爻」，一次一爻。',
      noSensor: '這個瀏覽器沒有動作感應器，或系統未提供加速度資料。請改用「改用點按出一爻」，一次一爻。',
      insecure: '此頁不是安全來源（需要 HTTPS 或 localhost）。部分手機，尤其 iOS Safari，可能不提供動作感應器。請改用「改用點按出一爻」，一次一爻。',
      motionSilent: '已授權，但尚未收到搖動資料。請再搖一次；若仍無反應，請改用「改用點按出一爻」。',
      alreadyDone: '六爻已齊，可向下看本卦與變卦。',
      cooldown: '請稍候再搖，一次搖動只出一爻。',
      announce: function (hex) {
        return hex.symbol + ' ' + hex.compound + '　第 ' + hex.number + ' 卦';
      },
      primary: '本卦',
      changed: '變卦',
      mutual: '互卦',
      opposite: '錯卦',
      reverse: '綜卦',
      moving: '動爻',
      noneMoving: '無動爻',
      guide: '讀法',
      focus: '所重之文',
      judgment: '卦辭',
      image: '象辭',
      seedLabel: '種子',
      methodLabel: '方法',
      timeLabel: '時間',
      noChange: '無變卦（沒有動爻）。',
      paidDone: '這只是預覽演示，不會收款，不會寄信，也不會儲存任何付款資料。本預覽不會寄出郵件。',
      fallbackWhy: ''
    },
    en: {
      progress: function (index, name, total) {
        return 'Casting ' + name + ' (' + index + ' of ' + total + ')';
      },
      doneProgress: 'All six lines are complete',
      enableOk: 'Shake is on. Shake the phone once for each line.',
      enableNeedGesture: 'Tap "Enable shake" first so the motion sensor can be authorised.',
      denied: 'Motion permission was not granted, so shake cannot be used. Use "Tap to cast one line" instead - one tap per line.',
      noSensor: 'This browser has no motion sensor, or the system is not sending acceleration data. Use "Tap to cast one line" instead - one tap per line.',
      insecure: 'This page is not a secure context (HTTPS or localhost is required). Some phones, especially iOS Safari, may not expose the motion sensor. Use "Tap to cast one line" instead - one tap per line.',
      motionSilent: 'Permission is granted, but no shake data has arrived yet. Shake again; if nothing happens, use "Tap to cast one line".',
      alreadyDone: 'The six lines are complete. Scroll down for the reading.',
      cooldown: 'Please wait; one shake casts only one line.',
      announce: function (hex) {
        return hex.symbol + ' ' + hex.compound + '  ·  No. ' + hex.number;
      },
      primary: 'Primary hexagram',
      changed: 'Changed hexagram',
      mutual: 'Mutual',
      opposite: 'Opposite',
      reverse: 'Reversed',
      moving: 'Moving lines',
      noneMoving: 'No moving lines',
      guide: 'How to read',
      focus: 'Passages in focus',
      judgment: 'Judgment',
      image: 'Image',
      seedLabel: 'Seed',
      methodLabel: 'Method',
      timeLabel: 'Time',
      noChange: 'There is no changed hexagram (no moving lines).',
      paidDone: 'This is only a preview demonstration. It will not charge you, will not send email, and will not store any payment details. This preview will not send an email.',
      fallbackWhy: ''
    }
  };

  var LINE_ZH = { 1: '初爻', 2: '二爻', 3: '三爻', 4: '四爻', 5: '五爻', 6: '上爻' };
  var SHAKE_THRESHOLD = 14;
  var SHAKE_COOLDOWN_MS = 1100;
  var MOTION_WAIT_MS = 4000;

  var lang = (document.documentElement.getAttribute('data-lang') === 'en') ? 'en' : 'zh';
  var t = COPY[lang];
  var engine = null;
  var method = 'coin';
  var sessionSeed = '';
  var question = '';
  var lines = [];
  var started = false;
  var shakeOn = false;
  var lastAcc = null;
  var cooldownUntil = 0;
  var motionTimer = null;
  var receivedMotion = false;

  function $(id) { return document.getElementById(id); }


  var audioUnlocked = false;
  var audioPlaying = false;

  function isFileProtocol() {
    return location.protocol === 'file:';
  }

  function resumeAudioContext() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!window.__dttAudioCtx) window.__dttAudioCtx = new Ctx();
        if (window.__dttAudioCtx.state === 'suspended') {
          window.__dttAudioCtx.resume().catch(function () {});
        }
      }
    } catch (e) {}
  }

  function unlockAudio() {
    resumeAudioContext();
    if (audioUnlocked || audioPlaying) return;
    ['audio-coin', 'audio-shell'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      try {
        el.volume = 0.55;
        el.muted = true;
        var p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(function () {
            if (audioPlaying) {
              el.muted = false;
              return;
            }
            try {
              el.pause();
              el.currentTime = 0;
            } catch (e2) {}
            el.muted = false;
            audioUnlocked = true;
          }).catch(function () {
            el.muted = false;
          });
        } else {
          try { el.pause(); el.currentTime = 0; } catch (e3) {}
          el.muted = false;
          audioUnlocked = true;
        }
      } catch (e) {
        try { el.muted = false; } catch (e4) {}
      }
    });
  }

  function playSound(kind) {
    try {
      audioPlaying = true;
      audioUnlocked = true;
      resumeAudioContext();
      var el = $(kind === 'shell' ? 'audio-shell' : 'audio-coin');
      if (!el) return;
      el.muted = false;
      el.volume = 0.55;
      try { el.pause(); } catch (e1) {}
      try { el.currentTime = 0; } catch (e2) {}
      var p = el.play();
      if (p && typeof p.then === 'function') {
        p.catch(function () {});
      }
    } catch (e) {}
  }

  /* Website liuyao-page.js plays coin.wav on coin animation and shell.wav on
     turtle-shell shake (both fire in one stepwise line). This mobile page only
     offers the three-coin method; per the brief, map by gesture:
     tap / 改用點按出一爻 -> liuyao-coin.wav; 搖一搖 -> liuyao-shell.wav.
     Audio failure must never abort a line. */
  function playCastSound(source) {
    playSound(source === 'shake' ? 'shell' : 'coin');
  }

  function isPreludeOpen() {
    var el = $('dtt-liuyao-prelude');
    return !!(el && el.classList.contains('is-open'));
  }

  function closePrelude() {
    var el = $('dtt-liuyao-prelude');
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('hidden', 'hidden');
    document.body.classList.remove('is-liuyao-prelude-open');
    unlockAudio();
  }

  function bindPrelude() {
    var closeBtn = $('prelude-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        // Close only. Do not request motion permission here — that stays
        // on the later user gesture for「開啟搖一搖」.
        closePrelude();
      });
    }
    document.addEventListener('keydown', function (ev) {
      if (!isPreludeOpen()) return;
      var key = ev.key || ev.code;
      if (key === 'Escape' || key === 'Esc') {
        ev.preventDefault();
        closePrelude();
      }
    }, true);
    if (closeBtn && isPreludeOpen()) {
      try { closeBtn.focus(); } catch (e) {}
    }
  }

  function lineName(i) {
    return lang === 'en' ? ('Line ' + i) : LINE_ZH[i];
  }

  function randomSeed() {
    var bytes = new Uint8Array(8);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (var i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
    return Array.prototype.map.call(bytes, function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function setStatus(msg) {
    var el = $('status');
    if (el) el.textContent = msg || '';
  }

  function currentMethod() {
    return 'coin';
  }

  function lockSetup() {
    document.body.classList.add('is-casting');
    document.querySelectorAll('#seed, #question').forEach(function (el) {
      el.disabled = true;
    });
  }

  function ensureSession() {
    if (started) return;
    method = currentMethod();
    question = ($('question') && $('question').value || '').trim();
    if (question.length > 200) question = question.slice(0, 200);
    var typed = ($('seed') && $('seed').value || '').trim();
    sessionSeed = typed || randomSeed();
    if ($('seed') && !typed) $('seed').value = sessionSeed;
    lines = [];
    started = true;
    lockSetup();
    $('ritual-yao').classList.remove('is-hidden');
    $('cast-progress').classList.remove('is-hidden');
    updateProgress();
  }

  function updateProgress() {
    var n = lines.length;
    if (n >= 6) {
      $('cast-progress').textContent = t.doneProgress;
      return;
    }
    var next = n + 1;
    $('cast-progress').textContent = t.progress(next, lineName(next), 6);
  }

  function paintYao() {
    for (var i = 1; i <= 6; i++) {
      var row = document.querySelector('.ritual-yao-row[data-line="' + i + '"]');
      if (!row) continue;
      row.classList.remove('is-empty', 'is-yang', 'is-yin', 'is-moving');
      var v = lines[i - 1];
      var nameEl = row.querySelector('.yao-name');
      if (v == null) {
        row.classList.add('is-empty');
        if (nameEl) nameEl.textContent = '';
        continue;
      }
      var yang = DttLiuyao.isYangValue(v);
      row.classList.add(yang ? 'is-yang' : 'is-yin');
      if (DttLiuyao.isMovingValue(v)) row.classList.add('is-moving');
      if (nameEl) nameEl.textContent = '';
    }
  }

  function facesForValue(v) {
    // 3 = heads (obverse / 字), 2 = tails (reverse / 背)
    if (v === 9) return ['heads', 'heads', 'heads'];
    if (v === 6) return ['tails', 'tails', 'tails'];
    if (v === 8) return ['heads', 'heads', 'tails'];
    if (v === 7) return ['tails', 'tails', 'heads'];
    return ['tails', 'heads', 'tails'];
  }

  function paintCoins(value) {
    if (method !== 'coin' || value == null) return;
    var faces = facesForValue(value);
    document.querySelectorAll('.ritual-coin').forEach(function (el, i) {
      el.classList.remove('is-heads', 'is-tails');
      el.classList.add(faces[i] === 'heads' ? 'is-heads' : 'is-tails');
    });
  }

  function shakeShell() {
    var shell = $('turtle-shell');
    if (!shell) return;
    shell.classList.remove('is-shaking');
    void shell.offsetWidth;
    shell.classList.add('is-shaking');
  }

  function throwOne(source) {
    if (isPreludeOpen()) return;
    if (!engine) return;
    if (lines.length >= 6) {
      setStatus(t.alreadyDone);
      return;
    }
    ensureSession();
    var rng = new DttLiuyao.Rng(sessionSeed);
    for (var i = 0; i < lines.length; i++) {
      engine.throwOne(rng, method);
    }
    var value = engine.throwOne(rng, method);
    lines.push(value);
    paintYao();
    paintCoins(value);
    shakeShell();
    playCastSound(source);
    updateProgress();
    if (lines.length >= 6) {
      showResult();
    }
  }

  function showResult() {
    var result = engine.interpret(lines, {
      method: method,
      seed: sessionSeed,
      lang: lang,
      question: question
    });
    var announce = $('hex-announce');
    announce.textContent = t.announce(result.primary);
    announce.classList.remove('is-hidden');
    var box = $('result');
    box.innerHTML = renderResult(result);
    box.classList.remove('is-hidden');
    document.body.classList.add('is-done');
    $('btn-enable').disabled = true;
    $('btn-fallback').disabled = true;
    $('btn-again').classList.remove('is-hidden');
    var gate = $('dtt-liuyao-paid-gate');
    if (gate) {
      gate.classList.remove('is-hidden');
      gate.hidden = false;
    }
    window.dttLiuyaoResult = result;
    setStatus('');
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hexBlock(title, hex) {
    if (!hex) return '';
    return (
      '<div class="hex-block">' +
        '<p class="section-label">' + esc(title) + '</p>' +
        '<h2>' + esc(hex.symbol + ' ' + hex.compound) + '</h2>' +
        '<p class="hex-meta">' + esc((lang === 'en' ? 'No. ' : '第 ') + hex.number + (lang === 'en' ? '' : ' 卦') + ' · ' + hex.name + (hex.pinyin ? ' · ' + hex.pinyin : '')) + '</p>' +
        '<p class="section-label">' + esc(t.judgment) + '</p>' +
        '<p class="judgment">' + esc(hex.judgment) + '</p>' +
        (hex.image ? ('<p class="section-label">' + esc(t.image) + '</p><p class="image">' + esc(hex.image) + '</p>') : '') +
        (hex.basic_reading ? ('<p class="section-label">' + esc(lang === 'en' ? 'Basic reading' : '基本解析') + '</p><p class="basic-reading">' + esc(hex.basic_reading) + '</p>') : '') +
      '</div>'
    );
  }

  function renderResult(r) {
    var movingLabel = r.moving.length
      ? r.moving.map(function (p) { return lineName(p); }).join(lang === 'en' ? ', ' : '、')
      : t.noneMoving;
    var focusHtml = (r.focus || []).map(function (f) {
      var label = f.kind === 'line'
        ? (lineName(f.position) + (f.type ? ' · ' + f.type : ''))
        : (f.kind === 'use' ? (lang === 'en' ? 'Use' : '用九／用六') : t.judgment);
      var which = f.hex === 'changed' ? t.changed : t.primary;
      return '<p class="focus-text"><strong>' + esc(which + ' · ' + label) + '</strong><br>' + esc(f.text || '') + '</p>';
    }).join('');
    var related = '';
    if (r.mutual || r.opposite || r.reverse) {
      related = '<div class="related">' +
        (r.mutual ? '<div>' + esc(t.mutual) + '<br>' + esc(r.mutual.compound) + '</div>' : '') +
        (r.opposite ? '<div>' + esc(t.opposite) + '<br>' + esc(r.opposite.compound) + '</div>' : '') +
        (r.reverse ? '<div>' + esc(t.reverse) + '<br>' + esc(r.reverse.compound) + '</div>' : '') +
        '</div>';
    }
    var q = r.question ? '<p class="meta-line">' + esc((lang === 'en' ? 'Question: ' : '所問：') + r.question) + '</p>' : '';
    return (
      hexBlock(t.primary, r.primary) +
      (r.changed ? hexBlock(t.changed, r.changed) : ('<p class="section-label">' + esc(t.changed) + '</p><p class="judgment">' + esc(t.noChange) + '</p>')) +
      '<p class="section-label">' + esc(t.moving) + '</p><p class="judgment">' + esc(movingLabel) + '</p>' +
      '<p class="section-label">' + esc(t.guide) + '</p>' +
      '<p class="guide-text">' + esc(r.guide.text) + '</p>' +
      '<p class="guide-attr">' + esc(r.guide.attribution) + '</p>' +
      '<p class="section-label">' + esc(t.focus) + '</p>' + focusHtml +
      related +
      q +
      '<p class="meta-line">' + esc(t.methodLabel + '：' + r.method_label) + '</p>' +
      '<p class="meta-line">' + esc(t.seedLabel + '：' + (r.seed || '')) + '</p>' +
      '<p class="meta-line">' + esc(t.timeLabel + '：' + (lang === 'en' ? r.time.label_en : r.time.label_zh)) + '</p>' +
      '<p class="disclaimer">' + esc(r.disclaimer) + '</p>'
    );
  }

  // Patch method_label into interpret result at render time
  var _interpret = null;

  /* The tap button stays visible beside Enable shake after the
     prelude is closed. This helper only updates the status text. */
  function showFallback(reason) {
    if (reason) setStatus(reason);
  }

  function insecureContext() {
    return !(window.isSecureContext) || isFileProtocol();
  }

  function hasMotionApi() {
    return typeof window.DeviceMotionEvent !== 'undefined';
  }

  function onMotion(ev) {
    receivedMotion = true;
    if (motionTimer) {
      clearTimeout(motionTimer);
      motionTimer = null;
    }
    if (!shakeOn || lines.length >= 6) return;
    var acc = ev.acceleration && ev.acceleration.x != null
      ? ev.acceleration
      : ev.accelerationIncludingGravity;
    if (!acc || acc.x == null) return;
    var now = Date.now();
    var magDelta;
    if (lastAcc) {
      var dx = acc.x - lastAcc.x;
      var dy = acc.y - lastAcc.y;
      var dz = acc.z - lastAcc.z;
      magDelta = Math.sqrt(dx * dx + dy * dy + dz * dz);
    } else {
      magDelta = 0;
    }
    lastAcc = { x: acc.x, y: acc.y, z: acc.z };
    if (now < cooldownUntil) return;
    if (magDelta >= SHAKE_THRESHOLD) {
      cooldownUntil = now + SHAKE_COOLDOWN_MS;
      throwOne('shake');
    }
  }

  function listenMotion() {
    window.addEventListener('devicemotion', onMotion, { passive: true });
    shakeOn = true;
    if (motionTimer) clearTimeout(motionTimer);
    motionTimer = setTimeout(function () {
      if (!receivedMotion) showFallback(t.motionSilent);
    }, MOTION_WAIT_MS);
  }

  function enableShake() {
    if (isPreludeOpen()) return;
    unlockAudio();
    ensureSession();
    if (!hasMotionApi()) {
      showFallback(t.noSensor);
      return;
    }
    if (insecureContext()) {
      showFallback(t.insecure);
      // Still try to listen: Android localhost / some browsers may work; iOS often will not.
    }
    var DME = window.DeviceMotionEvent;
    if (typeof DME.requestPermission === 'function') {
      DME.requestPermission().then(function (state) {
        if (state === 'granted') {
          listenMotion();
          setStatus(t.enableOk);
          if (insecureContext()) showFallback(t.insecure);
        } else {
          showFallback(t.denied);
        }
      }).catch(function () {
        showFallback(t.denied);
      });
      return;
    }
    listenMotion();
    setStatus(t.enableOk);
    if (insecureContext()) showFallback(t.insecure);
  }


  function bindPaidGate() {
    var box = $('dtt-liuyao-virtual-confirm');
    var btn = $('liuyao-unlock-btn');
    var err = $('liuyao-unlock-error');
    var checkout = $('liuyao-checkout');
    var confirmBtn = $('liuyao-confirm-pay');
    var cancelBtn = $('liuyao-cancel-pay');
    var gate = $('dtt-liuyao-paid-gate');
    var done = $('liuyao-paid-done');
    if (!box || !btn) return;

    var hint = lang === 'en'
      ? 'Please confirm that this order is for a virtual product and that refunds are not available after purchase.'
      : '請先確認本訂單為虛擬產品，完成訂購後不接受退款。';

    function confirmed() {
      return !!box.checked;
    }

    function showHint(on) {
      if (!err) return;
      if (!on) {
        err.hidden = true;
        err.classList.add('is-hidden');
        err.textContent = '';
        return;
      }
      err.hidden = false;
      err.classList.remove('is-hidden');
      err.textContent = hint;
    }

    function syncButton() {
      var ok = confirmed();
      btn.classList.toggle('is-awaiting-confirm', !ok);
      if (ok) {
        btn.removeAttribute('aria-disabled');
        showHint(false);
      } else {
        btn.setAttribute('aria-disabled', 'true');
      }
    }

    function openCheckout() {
      if (!checkout) return;
      if (!window.dttLiuyaoResult) {
        if (err) {
          err.hidden = false;
          err.classList.remove('is-hidden');
          err.textContent = lang === 'en' ? 'Please complete a hexagram first.' : '請先完成起卦。';
        }
        return;
      }
      checkout.hidden = false;
      checkout.classList.remove('is-hidden');
      document.body.classList.add('dtt-checkout-open');
    }

    function closeCheckout() {
      if (!checkout) return;
      checkout.hidden = true;
      checkout.classList.add('is-hidden');
      document.body.classList.remove('dtt-checkout-open');
    }

    function confirmPay() {
      closeCheckout();
      if (gate) {
        gate.classList.add('is-hidden');
        gate.hidden = true;
      }
      if (done) {
        done.classList.remove('is-hidden');
        done.hidden = false;
        done.textContent = t.paidDone;
      }
    }

    box.checked = false;
    box.autocomplete = 'off';
    syncButton();
    box.addEventListener('change', syncButton);

    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;
      var hit = target.closest('#liuyao-unlock-btn');
      if (!hit) return;
      if (confirmed()) {
        openCheckout();
        ev.preventDefault();
        return;
      }
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
      showHint(true);
      try { box.focus(); } catch (e) {}
    }, true);

    document.addEventListener('click', function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;
      if (!target.closest('#liuyao-confirm-pay')) return;
      if (confirmed()) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }, true);

    if (confirmBtn) confirmBtn.addEventListener('click', function () {
      if (!confirmed()) return;
      confirmPay();
    });
    if (cancelBtn) cancelBtn.addEventListener('click', closeCheckout);
    if (checkout) {
      checkout.addEventListener('click', function (e) {
        if (e.target === checkout) closeCheckout();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeCheckout();
    });
  }

  function bind() {
    if (!window.DttLiuyao || !window.DTT_HEXAGRAMS_ZH || !window.DTT_HEXAGRAMS_EN) {
      setStatus(lang === 'en' ? 'Engine data failed to load.' : '引擎資料未能載入。');
      return;
    }
    engine = new DttLiuyao.Engine(window.DTT_HEXAGRAMS_ZH, window.DTT_HEXAGRAMS_EN);
    var originalInterpret = engine.interpret.bind(engine);
    engine.interpret = function (ls, meta) {
      var r = originalInterpret(ls, meta);
      r.method_label = engine.methodLabel(r.method, lang);
      return r;
    };

    bindPrelude();
    bindPaidGate();

    $('btn-enable').addEventListener('click', enableShake);
    $('btn-fallback').addEventListener('click', function () {
      if (isPreludeOpen()) return;
      if (lines.length >= 6) return;
      throwOne('tap');
    });
    $('btn-again').addEventListener('click', function () {
      location.reload();
    });

    if (!hasMotionApi()) {
      showFallback(t.noSensor);
    } else if (insecureContext()) {
      showFallback(t.insecure);
    }

    // Screenshot / demo helper: ?seed=...&demo=step|result&lines=3
    var params = new URLSearchParams(location.search);
    var demo = params.get('demo');
    var seedParam = params.get('seed');
    if (seedParam && $('seed')) $('seed').value = seedParam;
    if (demo === 'step' || demo === 'result') {
      closePrelude();
      var count = demo === 'result' ? 6 : Math.max(1, Math.min(5, parseInt(params.get('lines') || '3', 10)));
      ensureSession();
      for (var i = 0; i < count; i++) throwOne('tap');
    }

    // Desktop verification of the same shake path:
    // window.__dttSimulateShake()
    window.__dttSimulateShake = function () {
      if (isPreludeOpen()) return;
      var ev = {
        acceleration: { x: 30, y: 12, z: -8 },
        accelerationIncludingGravity: { x: 30, y: 12, z: 1.8 }
      };
      if (!lastAcc) {
        lastAcc = { x: 0, y: 0, z: 0 };
      }
      shakeOn = true;
      onMotion(ev);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
