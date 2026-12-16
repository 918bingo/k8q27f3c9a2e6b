(function () {
  var stage = document.getElementById("hc");
  if (!stage) return;
  var lang = (document.documentElement.lang || "").toLowerCase();
  var en = lang.indexOf("en") === 0;
  var base = "/k8q27f3c9a2e6b/" + (en ? "en" : "zh-hant");

  var copy = en ? {
    close: "Close",
    toolsTitle: "Oracles",
    toolsLead: "Choose an entrance. This is a directory, not a conclusion already drawn for you.",
    toolsMore: "Open Oracles",
    templeTitle: "Cyber Temple",
    templeLead: "Walk forward to the altar, if you like.",
    templeMore: "Enter Cyber Temple",
    langTitle: "Language",
    langLead: "Choose the language for this visit.",
    tools: [
      ["2027 Year of the Goat: Nine Palace Flying Stars", "Read the year chart", base + "/tools/feixing/"],
      ["2027 Year of the Goat: twelve zodiac fortunes", "Read your outline", base + "/tools/shengxiao/"],
      ["Four Pillars", "Cast the chart", base + "/tools/bazi/"],
      ["Six-line divination", "Begin a cast", base + "/tools/liuyao/"],
      ["Palmistry", "Start the checklist", base + "/tools/palmistry/"],
      ["Feng shui compass", "Enter", base + "/tools/compass/"]
    ],
    rites: ["Palms together", "Bow", "Wooden fish", "Prayer beads", "A wish", "Offering", "Sit quietly"],
    langs: [
      ["Traditional Chinese", "/k8q27f3c9a2e6b/zh-hant/"],
      ["English", "/k8q27f3c9a2e6b/en/"]
    ]
  } : {
    close: "關閉",
    toolsTitle: "術數工具",
    toolsLead: "先選一個入口。這裡是目錄，不是已經替你算完的結論。",
    toolsMore: "進入術數工具",
    templeTitle: "賽博拜廟",
    templeLead: "先往前走，到案前即可。",
    templeMore: "進入賽博拜廟",
    langTitle: "語言",
    langLead: "選擇這次要看的語言。",
    tools: [
      ["2027羊年九宮飛星", "查看年盤", base + "/tools/feixing/"],
      ["2027羊年十二生肖運程", "查看運程", base + "/tools/shengxiao/"],
      ["八字", "開始排盤", base + "/tools/bazi/"],
      ["六爻", "開始起卦", base + "/tools/liuyao/"],
      ["掌紋", "開始勾選", base + "/tools/palmistry/"],
      ["風水羅盤", "進入", base + "/tools/compass/"]
    ],
    rites: ["合掌", "跪拜", "木魚", "佛珠", "許願", "供奉", "靜坐"],
    langs: [
      ["繁體中文", "/k8q27f3c9a2e6b/zh-hant/"],
      ["English", "/k8q27f3c9a2e6b/en/"]
    ]
  };

  var openState = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function detailHtml(kind) {
    var title, lead, body, moreHref, moreText;
    if (kind === "tools") {
      title = copy.toolsTitle;
      lead = copy.toolsLead;
      body = '<ul class="hc-expand-list">' + copy.tools.map(function (item) {
        return '<li><a href="' + item[2] + '"><strong>' + esc(item[0]) + '</strong><span>' + esc(item[1]) + '</span></a></li>';
      }).join("") + "</ul>";
      moreHref = base + "/tools/";
      moreText = copy.toolsMore;
    } else if (kind === "temple") {
      title = copy.templeTitle;
      lead = copy.templeLead;
      body = '<div class="hc-expand-chips">' + copy.rites.map(function (item) {
        return "<span>" + esc(item) + "</span>";
      }).join("") + "</div>";
      moreHref = base + "/sanctum/";
      moreText = copy.templeMore;
    } else {
      title = copy.langTitle;
      lead = copy.langLead;
      body = '<ul class="hc-expand-list">' + copy.langs.map(function (item) {
        return '<li><a href="' + item[1] + '"><strong>' + esc(item[0]) + "</strong></a></li>";
      }).join("") + "</ul>";
      moreHref = "";
      moreText = "";
    }
    return '<div class="hc-expand-inner">' +
      '<div class="hc-expand-head"><div><h2>' + esc(title) + '</h2><p class="hc-expand-lead">' + esc(lead) + '</p></div>' +
      '<button type="button" class="hc-expand-close">' + esc(copy.close) + "</button></div>" +
      body +
      (moreHref ? '<a class="hc-expand-more" href="' + moreHref + '">' + esc(moreText) + "</a>" : "") +
      "</div>";
  }

  function targetBox(kind, from) {
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var mobile = vw <= 480;
    var width = kind === "lang" ? Math.min(mobile ? vw - 24 : 360, vw - 24) : Math.min(mobile ? vw - 24 : 460, vw - 24);
    var height = kind === "lang" ? (mobile ? 250 : 270) : kind === "temple" ? (mobile ? Math.min(430, vh - 28) : 390) : (mobile ? Math.min(vh - 28, 620) : Math.min(vh - 48, 560));
    var left, top;
    if (kind === "lang") {
      left = Math.max(12, vw - width - (mobile ? 12 : 18));
      top = Math.max(12, from.top);
    } else if (kind === "tools") {
      left = mobile ? 12 : Math.max(12, from.left);
      top = Math.max(12, from.bottom - height);
    } else {
      left = mobile ? 12 : Math.min(vw - width - 12, from.right - width);
      top = Math.max(12, from.bottom - height);
    }
    if (top + height > vh - 12) top = Math.max(12, vh - height - 12);
    return { left: left, top: top, width: width, height: height };
  }


  function topAnchor(kind, from, to) {
    var vh = window.innerHeight;
    to.top = Math.max(12, from.bottom - to.height);
    if (to.top + to.height > vh - 12) to.top = Math.max(12, vh - to.height - 12);
  }

  function place(el, box, radius) {
    el.style.left = box.left + "px";
    el.style.top = box.top + "px";
    el.style.width = box.width + "px";
    el.style.height = box.height + "px";
    el.style.borderRadius = radius;
  }

  function closePanel() {
    if (!openState || openState.closing) return;
    var state = openState;
    state.closing = true;
    var panel = state.panel;
    var from = state.source.getBoundingClientRect();
    panel.classList.remove("is-open");
    panel.classList.add("is-closing");
    place(panel, { left: from.left, top: from.top, width: from.width, height: from.height }, state.radius);
    var done = function () {
      if (panel.parentNode) panel.parentNode.removeChild(panel);
      state.source.classList.remove("hc-source-hidden");
      state.source.setAttribute("aria-expanded", "false");
      state.source.focus({ preventScroll: true });
      if (openState === state) openState = null;
    };
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) done();
    else window.setTimeout(done, 440);
  }

  function openPanel(source, kind) {
    if (openState) closePanel();
    var from = source.getBoundingClientRect();
    var radius = getComputedStyle(source).borderRadius || "999px";
    var panel = document.createElement("div");
    panel.className = "hc-expand";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.innerHTML = detailHtml(kind);
    document.body.appendChild(panel);
    place(panel, { left: from.left, top: from.top, width: from.width, height: from.height }, radius);
    source.classList.add("hc-source-hidden");
    source.setAttribute("aria-expanded", "true");
    openState = { panel: panel, source: source, radius: radius, closing: false };
    var to = targetBox(kind, from);
    var inner = panel.querySelector(".hc-expand-inner");
    if (inner) {
      var prevPanelH = panel.style.height;
      var prevInnerH = inner.style.height;
      var prevW = panel.style.width;
      var prevTrans = panel.style.transition;
      panel.style.transition = "none";
      panel.style.width = to.width + "px";
      panel.style.height = "auto";
      inner.style.height = "auto";
      var needed = Math.ceil(inner.getBoundingClientRect().height) + 2;
      panel.style.width = prevW;
      panel.style.transition = prevTrans;
      panel.style.height = prevPanelH;
      inner.style.height = prevInnerH;
      var maxH = window.innerHeight - 24;
      to.height = Math.min(maxH, Math.max(needed, 160));
      if (kind !== "lang") topAnchor(kind, from, to);
      else if (to.top + to.height > window.innerHeight - 12) to.top = Math.max(12, window.innerHeight - to.height - 12);
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        place(panel, to, "16px");
        panel.classList.add("is-open");
        var closeBtn = panel.querySelector(".hc-expand-close");
        if (closeBtn) closeBtn.focus({ preventScroll: true });
      });
    });
    panel.querySelector(".hc-expand-close").addEventListener("click", closePanel);
  }

  function bind(selector, kind) {
    var el = stage.querySelector(selector);
    if (!el) return;
    el.setAttribute("aria-haspopup", "dialog");
    el.setAttribute("aria-expanded", "false");
    el.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button === 1) return;
      ev.preventDefault();
      openPanel(el, kind);
    });
  }

  bind(".hc-lang", "lang");
  bind(".hc-corner-l", "tools");
  bind(".hc-corner-r", "temple");

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closePanel();
  });
})();
