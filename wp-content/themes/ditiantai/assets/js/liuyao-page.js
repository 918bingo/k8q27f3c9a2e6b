(function () {
  "use strict";

  function boot() {
    var el = document.getElementById("dtt-liuyao-boot");
    if (!el) return { lang: "zh" };
    try {
      return JSON.parse(el.textContent || "{}");
    } catch (e) {
      return { lang: "zh" };
    }
  }

  var CFG = boot();
  var isEn = CFG.lang === "en";
  var current = null;
  var casting = false;
  var session = null; /* { result, nextIndex } for a stepwise 銅錢法 / 蓍草法 cast */
  var motionState = "unknown"; /* unknown | granted | denied | none */

  var ritual = document.getElementById("liuyao-ritual");
  var alt = document.getElementById("liuyao-alt");
  var intro = document.getElementById("liuyao-intro");
  var reading = document.getElementById("liuyao-reading");
  var turtle = document.getElementById("liuyao-turtle");
  var progressEl = document.getElementById("cast-progress");
  var ritualYao = document.getElementById("ritual-yao");
  var announce = document.getElementById("hex-announce");
  var viewBtn = document.getElementById("view-hex");
  var questionEl = document.getElementById("liuyao-question");
  var actionLabel = document.getElementById("turtle-action-label");

  function question() {
    return questionEl ? String(questionEl.value || "").trim() : "";
  }

  function seedValue() {
    var el = document.getElementById("cast-seed");
    return el ? String(el.value || "").trim() : "";
  }

  function play(kind) {
    var src = CFG.audio && CFG.audio[kind];
    if (!src) return;
    try {
      var a = new Audio(src);
      a.volume = 0.55;
      var p = a.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }


  /* t321b: client-engine fallback when /wp-admin/admin-ajax.php is missing
     (static GitHub Pages) or the response is not a successful JSON payload. */
  var localEngine = null;
  function getLocalEngine() {
    if (localEngine) return localEngine;
    if (!window.DttLiuyao || !window.DttLiuyao.Engine || !window.DTT_HEXAGRAMS_ZH || !window.DTT_HEXAGRAMS_EN) {
      return null;
    }
    localEngine = new window.DttLiuyao.Engine(window.DTT_HEXAGRAMS_ZH, window.DTT_HEXAGRAMS_EN);
    return localEngine;
  }

  function localTokenEncode(state) {
    try {
      return "local." + btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    } catch (e) {
      return "local.";
    }
  }

  function localTokenDecode(token) {
    token = String(token || "");
    if (token.indexOf("local.") !== 0) return null;
    try {
      return JSON.parse(decodeURIComponent(escape(atob(token.slice(6)))));
    } catch (e) {
      return null;
    }
  }

  function normalizeStepMethod(method) {
    method = String(method || "coin");
    if (method === "turtle" || method === "shell" || method === "") return "coin";
    return "coin";
  }

  function collectedSessionLines() {
    var out = [];
    if (!session || !session.lines) return out;
    var i;
    for (i = 0; i < session.lines.length; i++) {
      if (session.lines[i] == null || session.lines[i] === "") continue;
      out.push(Number(session.lines[i]));
    }
    return out;
  }

  function localLineStep(fields) {
    var engine = getLocalEngine();
    if (!engine) {
      return { ok: false, error: isEn ? "The hexagram could not be completed. Please try again." : "這次起卦未能完成，請再試一次。" };
    }
    fields = fields || {};
    var lang = isEn ? "en" : "zh";
    var tokenState = localTokenDecode(fields.token);
    var lines = [];
    var seed = "";
    var method = "coin";
    var q = fields.question ? String(fields.question) : "";
    if (tokenState && tokenState.lines) {
      lines = tokenState.lines.slice();
      seed = tokenState.seed ? String(tokenState.seed) : "";
      method = normalizeStepMethod(tokenState.method);
      if (!q && tokenState.question) q = String(tokenState.question);
    } else {
      lines = collectedSessionLines();
      seed = fields.seed ? String(fields.seed) : ((session && session.localSeed) ? String(session.localSeed) : "");
      method = normalizeStepMethod((session && session.method) || fields.method || "coin");
    }
    if (lines.length >= 6) {
      return { ok: false, error: isEn ? "The six lines are already complete." : "六爻已完成。" };
    }
    var rng;
    if (seed) {
      rng = new window.DttLiuyao.Rng(seed);
      var i;
      for (i = 0; i < lines.length; i++) {
        engine.throwOne(rng, method);
      }
    } else {
      rng = new window.DttLiuyao.Rng(null);
    }
    var value = engine.throwOne(rng, method);
    lines.push(value);
    var index = lines.length;
    var names = { 1: "初爻", 2: "二爻", 3: "三爻", 4: "四爻", 5: "五爻", 6: "上爻" };
    var info = {
      position: index,
      name: lang === "en" ? ("Line " + index) : names[index],
      value: value,
      yang: value === 7 || value === 9,
      moving: value === 6 || value === 9,
      kind: engine.lineKindLabel(value, lang)
    };
    var nextState = { seed: seed, method: method, lines: lines, question: q, lang: lang };
    if (session) session.localSeed = seed;
    var out = {
      ok: true,
      done: index >= 6,
      index: index,
      line: value,
      line_info: info,
      token: localTokenEncode(nextState),
      method: method,
      method_label: engine.methodLabel(method, lang)
    };
    if (index >= 6) {
      var result = engine.interpret(lines, {
        method: method,
        seed: seed || null,
        lang: lang,
        question: q
      });
      result.method_label = out.method_label;
      out.result = result;
    }
    return out;
  }

  function localCastResult(fields) {
    var engine = getLocalEngine();
    if (!engine) {
      return { ok: false, error: isEn ? "The hexagram could not be completed. Please try again." : "這次起卦未能完成，請再試一次。" };
    }
    fields = fields || {};
    var lang = isEn ? "en" : "zh";
    var result = engine.cast({
      method: "coin",
      seed: fields.seed || null,
      lang: lang,
      question: fields.question || ""
    });
    result.method_label = engine.methodLabel("coin", lang);
    return result;
  }

  function readJsonResponse(res) {
    return res.text().then(function (text) {
      var json = null;
      try {
        json = JSON.parse(text);
      } catch (e) {
        json = null;
      }
      return { httpOk: res.ok, json: json };
    });
  }


  function postCast(fields) {
    fields.lang = isEn ? "en" : "zh";
    if (!fields.question) fields.question = question();
    var ajax = CFG.ajax;
    if (!ajax) {
      ajax = (window.location.pathname || "") + (window.location.search || "");
      if (ajax.indexOf("?") === -1) ajax += "?";
      // Isolated preview uses action=cast on the same script.
    }
    var body = new URLSearchParams();
    if (CFG.nonce) body.set("nonce", CFG.nonce);
    body.set("action", "dtt_liuyao_cast");
    Object.keys(fields).forEach(function (k) {
      if (fields[k] !== undefined && fields[k] !== null && fields[k] !== "") {
        body.set(k, String(fields[k]));
      }
    });
    var url = CFG.ajax || (window.location.pathname + window.location.search);
    // Preview.php also accepts POST action=cast as an alias.
    if (!CFG.ajax) {
      body.set("action", "cast");
    }
    function fallbackCast() {
      var local = localCastResult(fields);
      if (!local || !local.ok) {
        throw new Error((local && local.error) || "cast failed");
      }
      return local;
    }
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
      body: body.toString()
    }).then(readJsonResponse).then(function (got) {
      if (!got.httpOk || !got.json || !got.json.ok) {
        return fallbackCast();
      }
      return got.json;
    }).catch(function () {
      return fallbackCast();
    });
  }


  function postLine(fields) {
    fields = fields || {};
    fields.lang = isEn ? "en" : "zh";
    if (!fields.question) fields.question = question();
    var body = new URLSearchParams();
    if (CFG.nonce) body.set("nonce", CFG.nonce);
    body.set("action", CFG.ajax ? "dtt_liuyao_line" : "line");
    Object.keys(fields).forEach(function (k) {
      if (fields[k] !== undefined && fields[k] !== null && fields[k] !== "") {
        body.set(k, String(fields[k]));
      }
    });
    var url = CFG.ajax || (window.location.pathname + window.location.search);
    function fallbackLine() {
      var local = localLineStep(fields);
      if (!local || !local.ok) {
        throw new Error((local && local.error) || "line failed");
      }
      return local;
    }
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
      body: body.toString()
    }).then(readJsonResponse).then(function (got) {
      if (!got.httpOk || !got.json || !got.json.ok) {
        return fallbackLine();
      }
      return got.json;
    }).catch(function () {
      return fallbackLine();
    });
  }

  function absorbStep(res) {
    if (!session) session = { nextIndex: 0, lines: [], line_info: [], method: "coin" };
    session.token = res.token || session.token;
    session.method = res.method || session.method || "coin";
    var i = (res.index || (session.lines.length + 1)) - 1;
    if (i < 0) i = 0;
    session.lines[i] = res.line;
    session.line_info[i] = res.line_info;
    if (res.done && res.result) {
      session.result = res.result;
      session.complete = true;
    } else {
      session.result = session.result || {};
      session.result.lines = session.lines;
      session.result.line_info = session.line_info;
      session.result.method = session.method;
      if (res.method_label) session.result.method_label = res.method_label;
    }
  }

  function clearRitualBoard() {
    var rows = document.querySelectorAll("#ritual-yao [data-line]");
    rows.forEach(function (row) {
      row.classList.remove("is-yang", "is-yin", "is-moving");
      row.classList.add("is-empty");
      var name = row.querySelector(".yao-name");
      if (name) name.textContent = "";
    });
    document.querySelectorAll(".ritual-coin").forEach(function (c, i) {
      c.classList.remove("is-in", "is-pop", "is-flying");
      c.classList.toggle("is-heads", i === 1);
      c.classList.toggle("is-tails", i !== 1);
    });
    if (turtle) {
      turtle.classList.remove("is-rotating");
      turtle.classList.remove("is-shaking");
    }
    if (progressEl) {
      progressEl.classList.add("is-hidden");
      progressEl.textContent = "";
    }
    if (ritualYao) ritualYao.classList.add("is-hidden");
    if (announce) {
      announce.classList.add("is-hidden");
      announce.textContent = "";
    }
    if (viewBtn) viewBtn.classList.add("is-hidden");
    if (actionLabel) actionLabel.classList.remove("is-hidden");
    if (ritual) {
      ritual.classList.remove("is-casting");
      ritual.classList.remove("is-yao");
      ritual.classList.remove("is-awaiting");
      if (ritual.dataset) ritual.dataset.yaoCount = "0";
    }
    setActionText(defaultAction(), true);
  }

  function defaultAction() {
    return isEn ? "Tap the turtle shell to cast" : "點擊龜殼卜卦";
  }

  function isTouchCast() {
    try {
      if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return true;
    } catch (e) {}
    return "ontouchstart" in window;
  }

  function advertiseShake() {
    return motionState === "granted" && isTouchCast();
  }

  function nextAction() {
    if (advertiseShake()) {
      return isEn ? "Shake or tap again for the next line" : "再搖一次或點按龜殼，續出下一爻";
    }
    return isEn ? "Tap again for the next line" : "再點龜殼，續出下一爻";
  }

  function setActionText(text, show) {
    var span = actionLabel ? actionLabel.querySelector(".action-text") : null;
    if (span && text) span.textContent = text;
    if (actionLabel) {
      if (show) actionLabel.classList.remove("is-hidden");
      else actionLabel.classList.add("is-hidden");
    }
  }

  function setShakeHint() {
    var el = document.getElementById("shake-hint");
    if (!el) return;
    var text;
    if (motionState === "denied" || motionState === "none") {
      text = isEn
        ? "Motion could not be used. Tap the shell once for each line."
        : "未能使用搖動感應，請點按龜殼，一點一爻。";
    } else if (advertiseShake()) {
      text = isEn
        ? "Shake the phone once for each line, or tap the shell."
        : "搖動手機一次出一爻，也可點按龜殼。";
    } else {
      text = isEn
        ? "On a phone, shake the device once for each line. If there is no sensor or permission is denied, tap the shell instead — one tap per line."
        : "在手機上，可搖動裝置逐次出爻；無感應器或未授權時，改為點按龜殼，一點一爻。";
    }
    el.textContent = text;
  }

  function timings() {
    return prefersReducedMotion()
      ? { inStagger: 80, inFlight: 200, shake: 180, pop: 200, settle: 80, line: 120, ingest: 160, after: 200 }
      : { inStagger: 350, inFlight: 700, shake: 350, pop: 400, settle: 160, line: 250, ingest: 350, after: 400 };
  }

  function paintLine(listSel, index1, info) {
    var row = document.querySelector(listSel + ' [data-line="' + index1 + '"]');
    if (!row) return;
    row.classList.remove("is-empty", "is-yang", "is-yin", "is-moving");
    row.classList.add(info.yang ? "is-yang" : "is-yin");
    if (info.moving) row.classList.add("is-moving");
    var name = row.querySelector(".yao-name");
    if (name) name.textContent = info.kind || "";
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* 3 heads = 9, 2 heads + 1 tail = 8, 1 head + 2 tails = 7, 3 tails = 6.
     Faces agree with the engine toss (line value). Inscriptions are the coin pattern. */
  function facesForValue(v) {
    var heads = (v === 6 || v === 7 || v === 8 || v === 9) ? (v - 6) : 0;
    return [heads > 0, heads > 1, heads > 2];
  }

  function setCoinFaces(valuesHeads) {
    document.querySelectorAll(".ritual-coin").forEach(function (c, i) {
      var heads = !!valuesHeads[i];
      c.classList.toggle("is-heads", heads);
      c.classList.toggle("is-tails", !heads);
    });
  }

  function drawCoinsIn(stagger, flight) {
    var coins = document.querySelectorAll(".ritual-coin");
    /* Video order: right, centre, left. */
    var order = [2, 1, 0];
    order.forEach(function (idx, i) {
      window.setTimeout(function () {
        play("coin");
        if (coins[idx]) {
          coins[idx].classList.remove("is-pop");
          coins[idx].classList.add("is-in");
        }
      }, i * stagger);
    });
    return wait(stagger * 2 + flight + 60);
  }

  function popCoinsOut(value, flight) {
    var heads = facesForValue(value);
    setCoinFaces(heads);
    document.querySelectorAll(".ritual-coin").forEach(function (c) {
      c.classList.remove("is-in");
      c.classList.add("is-pop");
    });
    play("coin");
    return wait(flight);
  }

  function shakeShell(ms) {
    if (turtle) {
      turtle.classList.remove("is-shaking");
      void turtle.offsetWidth;
      turtle.classList.add("is-shaking");
    }
    play("shell");
    return wait(ms).then(function () {
      if (turtle) turtle.classList.remove("is-shaking");
    });
  }

  function showAnnounce(result) {
    current = result;
    var p = result.primary || {};
    var label = isEn
      ? ((p.compound || p.name || "") + " (" + p.number + ")")
      : ((p.compound || p.name || "") + "（第" + p.number + "卦）");
    if (announce) {
      announce.textContent = label;
      announce.classList.remove("is-hidden");
    }
    if (progressEl) progressEl.classList.add("is-hidden");
    if (viewBtn) viewBtn.classList.remove("is-hidden");
    setActionText(defaultAction(), false);
    if (turtle) {
      turtle.classList.remove("is-rotating");
      turtle.classList.remove("is-shaking");
    }
    if (ritual) {
      ritual.classList.remove("is-awaiting");
      if (ritual.dataset) ritual.dataset.yaoCount = "6";
    }
    try {
      if (viewBtn && viewBtn.scrollIntoView) {
        viewBtn.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    } catch (e) {}
    casting = false;
  }

  /* Numeric / specified-line replay may still skip or shorten the ritual. */
  function runRitualSkip(result) {
    current = result;
    clearRitualBoard();
    if (ritual) ritual.classList.add("is-casting");
    if (ritualYao) ritualYao.classList.remove("is-hidden");
    var i;
    for (i = 0; i < 6; i++) {
      var info0 = (result.line_info && result.line_info[i]) || {
        yang: result.lines[i] === 7 || result.lines[i] === 9,
        moving: result.lines[i] === 6 || result.lines[i] === 9,
        kind: ""
      };
      paintLine("#ritual-yao", i + 1, info0);
    }
    if (progressEl) {
      progressEl.classList.remove("is-hidden");
      progressEl.textContent = isEn ? "Casting (6/6)" : "卜卦中 (6/6)";
    }
    if (actionLabel) actionLabel.classList.add("is-hidden");
    showAnnounce(result);
    return Promise.resolve();
  }

  /* One 爻 only. The next line waits for a click or a shake. */
  function playOneLine(result, index, isFirst) {
    var T = timings();
    var n = index + 1;
    var info = (result.line_info && result.line_info[index]) || {
      yang: result.lines[index] === 7 || result.lines[index] === 9,
      moving: result.lines[index] === 6 || result.lines[index] === 9,
      kind: "",
      value: result.lines[index]
    };
    var value = info.value != null ? info.value : result.lines[index];
    if (progressEl) {
      progressEl.classList.remove("is-hidden");
      progressEl.textContent = isEn ? ("Casting (" + n + "/6)") : ("卜卦中 (" + n + "/6)");
    }
    setActionText(nextAction(), false);
    if (ritual) {
      ritual.classList.add("is-casting");
      ritual.classList.remove("is-awaiting");
    }
    if (ritualYao) ritualYao.classList.remove("is-hidden");

    var chain = isFirst
      ? drawCoinsIn(T.inStagger, T.inFlight).then(function () {
          if (ritual) ritual.classList.add("is-yao");
        })
      : drawCoinsIn(Math.min(T.inStagger, 160), T.ingest);

    return chain
      .then(function () { return shakeShell(T.shake); })
      .then(function () { return popCoinsOut(value, T.pop); })
      .then(function () { return wait(T.settle); })
      .then(function () {
        paintLine("#ritual-yao", n, info);
        if (ritual && ritual.dataset) ritual.dataset.yaoCount = String(n);
        return wait(T.line);
      });
  }

  function enterAwaiting() {
    casting = false;
    lastShake = Date.now();
    if (ritual) ritual.classList.add("is-awaiting");
    setActionText(nextAction(), true);
    setShakeHint();
  }

  function beginStepwise(result) {
    current = result;
    session = { result: result, nextIndex: 0, method: result.method || "coin" };
    clearRitualBoard();
    if (ritual) ritual.classList.add("is-casting");
    if (ritualYao) ritualYao.classList.remove("is-hidden");
    if (progressEl) {
      progressEl.classList.remove("is-hidden");
      progressEl.textContent = isEn ? "Casting (1/6)" : "卜卦中 (1/6)";
    }
    return playNextLine();
  }

  function playNextLine() {
    if (!session) return Promise.resolve();
    if (casting) return Promise.resolve();
    var i = session.nextIndex;
    if (i >= 6) return Promise.resolve();
    if (!session.line_info || !session.line_info[i]) {
      return requestNextLine();
    }
    if (!session.result) {
      session.result = { lines: session.lines, line_info: session.line_info, method: session.method };
    }
    casting = true;
    var isFirst = (i === 0);
    return playOneLine(session.result, i, isFirst).then(function () {
      session.nextIndex = i + 1;
      if (session.nextIndex >= 6) {
        return wait(timings().after).then(function () {
          if (session && session.result && session.complete) {
            showAnnounce(session.result);
          }
          session = null;
        });
      }
      enterAwaiting();
    }).catch(function () {
      casting = false;
      if (progressEl) {
        progressEl.classList.remove("is-hidden");
        progressEl.textContent = isEn
          ? "The hexagram could not be completed. Please try again."
          : "這次起卦未能完成，請再試一次。";
      }
    });
  }

  function requestNextLine() {
    if (!session || casting) return Promise.resolve();
    casting = true;
    if (progressEl) {
      progressEl.classList.remove("is-hidden");
      progressEl.textContent = isEn ? "Casting" : "起卦中";
    }
    var fields = { method: session.method || "coin" };
    if (session.token) fields.token = session.token;
    if (seedValue() && !session.token) fields.seed = seedValue();
    return postLine(fields).then(function (res) {
      absorbStep(res);
      casting = false;
      return playNextLine();
    }).catch(function () {
      casting = false;
      if (progressEl) {
        progressEl.classList.remove("is-hidden");
        progressEl.textContent = isEn
          ? "The hexagram could not be completed. Please try again."
          : "這次起卦未能完成，請再試一次。";
      }
    });
  }

  function blockHtml(title, bodyHtml) {
    return '<h3>' + title + '</h3>' + bodyHtml;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hexText(hex, kind) {
    if (!hex) return "";
    var title;
    if (kind === "primary") title = isEn ? "Primary hexagram" : "本卦";
    else if (kind === "changed") title = isEn ? "Changed hexagram" : "變卦";
    else title = kind;
    var trig = isEn
      ? ("Lower " + hex.lower + " (" + hex.lower_nature + ") · Upper " + hex.upper + " (" + hex.upper_nature + ")")
      : ("下卦" + hex.lower + "（" + hex.lower_nature + "），上卦" + hex.upper + "（" + hex.upper_nature + "）");
    var html = '<p class="hex-classic">' + esc(hex.compound) + (isEn ? " (" + hex.number + ")" : "（第" + hex.number + "卦）") + "</p>";
    html += "<p>" + esc(trig) + "</p>";
    html += "<p class=\"hex-classic\">" + esc(hex.judgment) + "</p>";
    html += "<p class=\"hex-classic\">" + esc(hex.image) + "</p>";
    if (hex.basic_reading) {
      html += "<div class=\"hex-basic\"><p class=\"hex-basic-label\">" + esc(isEn ? "Basic reading" : "基本解析") + "</p><p>" + esc(hex.basic_reading) + "</p></div>";
    }
    return blockHtml(title, html);
  }

  function renderReading(result) {
    current = result;
    window.dttLiuyaoResult = result;
    document.getElementById("reading-time").textContent = isEn
      ? ((result.time && result.time.label_en) || "")
      : ((result.time && result.time.label_zh) || "");
    var qBox = document.getElementById("reading-question");
    if (result.question) {
      qBox.textContent = (isEn ? "Question: " : "所問：") + result.question;
      qBox.classList.remove("is-hidden");
    } else {
      qBox.textContent = "";
      qBox.classList.add("is-hidden");
    }
    var method = result.method_label || result.method || "";
    document.getElementById("reading-method").textContent = method;
    var p = result.primary || {};
    document.getElementById("primary-title").textContent = isEn
      ? ((p.compound || "") + " (" + p.number + ")")
      : ((p.compound || "") + "（第" + p.number + "卦）");
    (result.line_info || []).forEach(function (info) {
      paintLine("#yao-list", info.position, info);
    });
    document.getElementById("hex-primary").innerHTML = hexText(p, "primary");

    var guide = result.guide || {};
    var focus = result.focus || [];
    var ghtml = "<p>" + esc(guide.text || "") + "</p>";
    if (guide.attribution) ghtml += '<p class="hint">' + esc(guide.attribution) + "</p>";
    focus.forEach(function (item) {
      var label = "";
      if (item.kind === "line") {
        label = isEn
          ? ((item.hex === "changed" ? "Changed hexagram, " : "Primary, ") + (item.type || ("line " + item.position)))
          : ((item.hex === "changed" ? "變卦" : "本卦") + (item.type ? item.type : ""));
      } else if (item.kind === "use") {
        label = isEn ? "Special line" : "用九／用六";
      } else {
        label = isEn
          ? (item.hex === "changed" ? "Judgment of the changed hexagram" : "Judgment of the primary hexagram")
          : (item.hex === "changed" ? "變卦卦辭" : "本卦卦辭");
      }
      ghtml += '<div class="focus-item"><strong>' + esc(label) + "</strong> " + esc(item.text || "") + "</div>";
    });
    document.getElementById("hex-guide").innerHTML = blockHtml(isEn ? "How this page reads the moving lines" : "動爻讀法", ghtml);

    var ch = document.getElementById("hex-changed");
    if (result.changed) {
      ch.innerHTML = hexText(result.changed, "changed");
      ch.classList.remove("is-hidden");
    } else {
      ch.innerHTML = "<p>" + esc(isEn ? "There is no changed hexagram." : "沒有變卦。") + "</p>";
    }

    function derivedLine(hex, zh, en) {
      if (!hex) return "";
      var name = isEn ? (hex.compound + " (" + hex.number + ")") : (hex.compound + "（第" + hex.number + "卦）");
      return "<p><strong>" + esc(isEn ? en : zh) + "</strong> " + esc(name) + "</p>";
    }
    document.getElementById("hex-derived").innerHTML = blockHtml(
      isEn ? "Related figures" : "互卦、錯卦、綜卦",
      derivedLine(result.mutual, "互卦", "Mutual hexagram") +
        derivedLine(result.opposite, "錯卦", "Opposite hexagram") +
        derivedLine(result.reverse, "綜卦", "Reversed hexagram")
    );
    document.getElementById("reading-disclaimer").textContent = result.disclaimer || "";
  }

  function showReading() {
    if (ritual) ritual.classList.add("is-hidden");
    if (alt) alt.classList.add("is-hidden");
    if (intro) intro.classList.add("is-hidden");
    if (reading) {
      reading.classList.remove("is-hidden");
      try { reading.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    }
    if (current) renderReading(current);
  }

  function isStepwiseMethod(method, ritualOpts) {
    var skip = ritualOpts && ritualOpts.skipCoins;
    if (skip) return false;
    return method === "coin" || method === "yarrow" || !method;
  }

  function startCast(fields, ritualOpts) {
    if (casting) return;
    fields = fields || { method: "coin" };
    var method = fields.method || "coin";
    if (isStepwiseMethod(method, ritualOpts) && session && session.nextIndex < 6) {
      playNextLine();
      return;
    }
    if (seedValue() && (method === "coin" || method === "yarrow")) {
      fields.seed = seedValue();
    }
    if (!isStepwiseMethod(method, ritualOpts)) {
      casting = true;
      postCast(fields).then(function (result) {
        return runRitualSkip(result);
      }).catch(function () {
        casting = false;
        if (progressEl) {
          progressEl.classList.remove("is-hidden");
          progressEl.textContent = isEn
            ? "The hexagram could not be completed. Please try again."
            : "這次起卦未能完成，請再試一次。";
        }
      });
      return;
    }
    /* Coin / 蓍草法: request only the first 爻. Later gestures request the next one. */
    session = { nextIndex: 0, lines: [], line_info: [], method: method, token: null, complete: false };
    clearRitualBoard();
    if (ritual) ritual.classList.add("is-casting");
    if (progressEl) {
      progressEl.classList.remove("is-hidden");
      progressEl.textContent = isEn ? "Casting" : "起卦中";
    }
    requestNextLine();
  }

  function onUserCastGesture() {
    if (casting) return;
    if (viewBtn && !viewBtn.classList.contains("is-hidden")) return;
    if (session && session.nextIndex < 6) {
      playNextLine();
      return;
    }
    startCast({ method: "coin" });
  }

  function resetAll() {
    current = null;
    window.dttLiuyaoResult = null;
    casting = false;
    session = null;
    clearRitualBoard();
    if (reading) reading.classList.add("is-hidden");
    if (ritual) ritual.classList.remove("is-hidden");
    if (intro) intro.classList.remove("is-hidden");
    if (alt) alt.classList.remove("is-hidden");
    var paidForm = document.getElementById("liuyao-paid-form");
    var paidDone = document.getElementById("liuyao-paid-done");
    if (paidForm) paidForm.classList.add("is-hidden");
    if (paidDone) paidDone.classList.add("is-hidden");
    var gate = document.getElementById("dtt-liuyao-paid-gate");
    if (gate) gate.classList.remove("is-hidden");
  }

  if (turtle) {
    turtle.addEventListener("click", function () {
      enableShake();
      onUserCastGesture();
    });
  }
  if (viewBtn) {
    viewBtn.addEventListener("click", showReading);
  }
  var resetBtn = document.getElementById("liuyao-reset");
  if (resetBtn) resetBtn.addEventListener("click", resetAll);

  document.querySelectorAll(".alt-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (casting) return;
      var method = form.getAttribute("data-method") || "coin";
      var fields = { method: method };
      if (method === "number") {
        fields.upper = form.upper.value;
        fields.lower = form.lower.value;
        fields.changing = form.changing.value;
      }
      if (method === "lines") {
        fields.lines = form.lines.value;
      }
      if (form.seed && form.seed.value) fields.seed = form.seed.value;
      var skip = (method === "lines" || method === "number");
      startCast(fields, { skipCoins: skip });
    });
  });

  /* One shake produces one 爻. No sensor or a denied permission falls back to tap. */
  var lastShake = 0;
  var motionListening = false;
  function onMotion(ev) {
    if (casting || !ritual || ritual.classList.contains("is-hidden")) return;
    var acc = ev.accelerationIncludingGravity || ev.acceleration;
    if (!acc) return;
    var mag = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
    var now = Date.now();
    if (mag > 24 && now - lastShake > 1200) {
      lastShake = now;
      onUserCastGesture();
    }
  }
  function listenMotion() {
    if (motionListening) return;
    motionListening = true;
    window.addEventListener("devicemotion", onMotion);
  }
  function enableShake() {
    if (!window.DeviceMotionEvent) {
      if (motionState !== "none") {
        motionState = "none";
        setShakeHint();
        if (ritual && ritual.classList.contains("is-awaiting")) setActionText(nextAction(), true);
      }
      return;
    }
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      DeviceMotionEvent.requestPermission().then(function (state) {
        if (state === "granted") {
          motionState = "granted";
          listenMotion();
        } else {
          motionState = "denied";
        }
        setShakeHint();
        if (ritual && ritual.classList.contains("is-awaiting")) setActionText(nextAction(), true);
      }).catch(function () {
        motionState = "denied";
        setShakeHint();
        if (ritual && ritual.classList.contains("is-awaiting")) setActionText(nextAction(), true);
      });
      return;
    }
    motionState = "granted";
    listenMotion();
    setShakeHint();
  }
  /* Non-iOS devices can listen immediately; a missing sensor still leaves tap available. */
  if (!window.DeviceMotionEvent) {
    motionState = "none";
    setShakeHint();
  } else if (typeof DeviceMotionEvent.requestPermission !== "function") {
    listenMotion();
    if (isTouchCast()) {
      motionState = "granted";
      setShakeHint();
    }
  }

  window.dttLiuyaoPage = {
    getResult: function () { return current; },
    startCast: startCast,
    reset: resetAll,
    playNextLine: playNextLine,
    getSession: function () { return session; },
    isCasting: function () { return casting; }
  };
})();
