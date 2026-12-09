/* wuse-placement-t266
   Attire: hide four pillars / method note; button opens a demo-purchase modal;
   result (element + explanation) appears only after a confirmed demo purchase.
   Placement: howto stays under the form button; button opens a demo-purchase
   modal; purchase is by space name + home-seat degree. No real payment. */
(function () {
  var EN = !!(document.documentElement.lang && document.documentElement.lang.toLowerCase().indexOf("en") === 0)
    || !!(document.body && document.body.classList.contains("lang-en"))
    || (location.pathname.indexOf("/k8q27f3c9a2e6b/en/") === 0);

  var COPY = EN ? {
    outfitBtn: "Your attribute",
    outfitTitle: "Open your attribute",
    outfitLead: "Choose a plan: One day US$2.99 · 7 days US$13.93 (US$1.99/day) · One month US$29.99",
    outfitLegal: "This order is for a virtual product: digital content, not a physical item. After purchase, refunds are not available. Please confirm your plan before continuing.",
    plansOutfit: [
      { id: "day", name: "One day", price: "US$2.99" },
      { id: "week", name: "7 days", price: "US$13.93", note: "US$1.99/day" },
      { id: "month", name: "One month", price: "US$29.99" }
    ],
    placeTitle: "Personal wealth placement",
    placeLead: "One position US$59.99; choose 3 positions, 17% off the unit price; choose every position, 30% off.",
    placeSingle: "A single-position purchase opens only the space you select. It does not unlock every space.",
    placeLegal: "This order is for a virtual product: digital content, not a physical item. After purchase, refunds are not available.",
    plansPlace: [
      { id: "one", name: "One position", price: "US$59.99" },
      { id: "three", name: "Three positions", price: "US$149.38", note: "17% off the unit price; US$49.79 × 3" },
      { id: "all", name: "Every position", price: "30% off the unit price" }
    ],
    pickLeadOne: "Choose the space this purchase opens (name and home-seat degree):",
    pickLeadThree: "Choose the three spaces you are buying. Each needs a space name and a home-seat degree:",
    pickLeadAll: "Enter a home-seat degree for every space listed below. Each space needs its own degree before demo purchase:",
    slotLabel: "Space",
    fieldSpace: "Space",
    fieldDeg: "Home-seat degree",
    confirm: "Demo purchase",
    cancel: "Close",
    needOrient: "First choose a home-seat degree, then continue.",
    needSpace: "Please choose a space name and enter a home-seat degree.",
    needThree: "Please enter a space name and a home-seat degree for each of the three spaces.",
    needDistinct: "Please choose three different spaces.",
    needAllDegrees: "Please enter a home-seat degree for every listed space before demo purchase.",
    notPurchased: "This space is not in your purchase, so the paid result is not shown.",
    closeAria: "Close"
  } : {
    outfitBtn: "你的屬性",
    outfitTitle: "開啟你的屬性",
    outfitLead: "請選擇方案：單日 US$2.99；每天 US$1.99，按 7 天收取 US$13.93；包月 US$29.99",
    outfitLegal: "本訂單為虛擬產品，購買的是數位內容使用權，不是實體商品。完成訂購後不接受退款申請。請確認方案後再繼續。",
    plansOutfit: [
      { id: "day", name: "單日", price: "US$2.99" },
      { id: "week", name: "每週／7 天", price: "US$13.93", note: "US$1.99/天" },
      { id: "month", name: "包月", price: "US$29.99" }
    ],
    placeTitle: "個人催財吉位",
    placeLead: "單項位置 US$59.99；選 3 項，在單項價格上減 17%；選全部位置，減 30%。",
    placeSingle: "單項付費只開啟你所選的那一個空間，不會因此解鎖全部空間。",
    placeLegal: "本訂單為虛擬產品，購買的是數位內容使用權，不是實體商品。完成訂購後不接受退款申請。",
    plansPlace: [
      { id: "one", name: "單項位置", price: "US$59.99" },
      { id: "three", name: "選 3 項位置", price: "US$149.38", note: "單項減 17%；US$49.79 × 3" },
      { id: "all", name: "選全部位置", price: "單項減 30%" }
    ],
    pickLeadOne: "請選擇本單要開啟的空間（名稱與本位度數）：",
    pickLeadThree: "請選擇要購買的三個空間，各填空間名稱與本位度數：",
    pickLeadAll: "請為下列每一個空間填入本位度數。演示購買前，每個空間都必須有度數：",
    slotLabel: "空間",
    fieldSpace: "空間名稱",
    fieldDeg: "本位度數",
    confirm: "演示購買",
    cancel: "關閉",
    needOrient: "請先填入本位度數，再繼續。",
    needSpace: "請先選擇空間名稱，並填入本位度數。",
    needThree: "請為三個空間分別填入名稱與本位度數。",
    needDistinct: "請選擇三個不同的空間。",
    needAllDegrees: "演示購買前，請為列出的每一個空間填入本位度數。",
    notPurchased: "此空間不在本次購買之中，故不顯示付費結果。",
    closeAria: "關閉"
  };

  var state = {
    outfitPaid: false,
    placePlan: null,
    spaces: [],
    places: { home: false, wealth: false, avoid: false }
  };

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "className") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
      else if (k === "value") n.value = attrs[k];
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  function buildModal(id) {
    var modal = el("div", { className: "t266-modal", id: id, hidden: "hidden", role: "dialog", "aria-modal": "true" });
    var back = el("div", { className: "t266-modal-backdrop" });
    var dialog = el("div", { className: "t266-modal-dialog" });
    modal.appendChild(back);
    modal.appendChild(dialog);
    document.body.appendChild(modal);
    back.addEventListener("click", function () { closeModal(modal); });
    modal.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); closeModal(modal); }
    });
    return { modal: modal, dialog: dialog };
  }

  function closeModal(modal) {
    modal.hidden = true;
    modal.setAttribute("hidden", "hidden");
  }

  function openModal(modal) {
    modal.hidden = false;
    modal.removeAttribute("hidden");
    var focus = qs("button, [tabindex], .t266-plan, select, input", modal);
    if (focus && focus.focus) focus.focus();
  }

  function renderPlans(container, plans, selected, onPick) {
    container.innerHTML = "";
    plans.forEach(function (p) {
      var btn = el("button", {
        className: "t266-plan" + (selected === p.id ? " is-on" : ""),
        type: "button",
        role: "radio",
        "aria-checked": selected === p.id ? "true" : "false",
        "data-id": p.id
      });
      btn.appendChild(el("span", { className: "t266-plan-name", text: p.name }));
      btn.appendChild(el("span", { className: "t266-plan-price", text: p.price + (p.note ? " · " + p.note : "") }));
      btn.addEventListener("click", function () { onPick(p.id); });
      container.appendChild(btn);
    });
  }

  /* ——— Attire / 五色 ——— */
  function rewriteElementLine() {
    var line = document.getElementById("result-pillar");
    var meta = document.getElementById("result-meta");
    if (!line) return;
    var raw = line.textContent || "";
    var element = "";
    var mtxt = (meta && meta.textContent) || "";
    if (/^金/.test(mtxt)) element = "金";
    else if (/^木/.test(mtxt)) element = "木";
    else if (/^水/.test(mtxt)) element = "水";
    else if (/^火/.test(mtxt)) element = "火";
    else if (/^土/.test(mtxt)) element = "土";
    else if (/^Metal/i.test(mtxt)) element = "Metal";
    else if (/^Wood/i.test(mtxt)) element = "Wood";
    else if (/^Water/i.test(mtxt)) element = "Water";
    else if (/^Fire/i.test(mtxt)) element = "Fire";
    else if (/^Earth/i.test(mtxt)) element = "Earth";
    if (!element) return;
    if (/^日柱\s+/.test(raw)) {
      line.textContent = raw.replace(/^日柱\s+\S+\s*·/, element + " ·");
    } else if (/^Day\s+/.test(raw)) {
      // Day Xin Wei · Xin (Yin Metal) · Solar → Metal · Xin (Yin Metal) · Solar
      line.textContent = raw.replace(/^Day\s+[^·]+·/, element + " ·");
    } else if (raw.indexOf(element + " ·") !== 0 && !/^(金|木|水|火|土|Metal|Wood|Water|Fire|Earth)\s*·/.test(raw)) {
      line.textContent = element + " · " + raw.replace(/^日柱\s+/, "").replace(/^Day\s+/, "");
    }
  }

  function setupOutfit() {
    if (!document.body.classList.contains("elements-template")) return;
    var btn = document.getElementById("submit-btn");
    if (btn) btn.textContent = COPY.outfitBtn;

    var box = buildModal("t266-outfit-modal");
    box.modal.setAttribute("aria-labelledby", "t266-outfit-title");
    var chosen = "day";
    var plansEl = el("div", { className: "t266-plans", role: "radiogroup" });
    function paint() { renderPlans(plansEl, COPY.plansOutfit, chosen, function (id) { chosen = id; paint(); }); }
    paint();
    var bodyEl = el("div", { className: "t266-modal-body" });
    bodyEl.appendChild(el("h2", { id: "t266-outfit-title", text: COPY.outfitTitle }));
    bodyEl.appendChild(el("p", { text: COPY.outfitLead }));
    bodyEl.appendChild(plansEl);
    box.dialog.appendChild(bodyEl);
    var foot = el("div", { className: "t266-modal-footer" });
    foot.appendChild(el("p", { className: "t266-modal-legal", text: COPY.outfitLegal }));
    var actions = el("div", { className: "t266-modal-actions" });
    var ok = el("button", { className: "t266-confirm", type: "button", text: COPY.confirm });
    var cancel = el("button", { className: "t266-cancel", type: "button", text: COPY.cancel });
    actions.appendChild(ok);
    actions.appendChild(cancel);
    foot.appendChild(actions);
    box.dialog.appendChild(foot);
    cancel.addEventListener("click", function () { closeModal(box.modal); });
    ok.addEventListener("click", function () {
      state.outfitPaid = true;
      document.body.classList.add("t266-outfit-paid");
      closeModal(box.modal);
      var card = document.getElementById("result-card");
      if (card) { card.hidden = false; card.removeAttribute("hidden"); }
      rewriteElementLine();
      if (card && card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (btn) {
      btn.addEventListener("click", function () {
        window.setTimeout(function () {
          if (state.outfitPaid) {
            rewriteElementLine();
            return;
          }
          var err = document.getElementById("form-error");
          if (err && !err.hidden && (err.textContent || "").trim()) return;
          var card = document.getElementById("result-card");
          if (card) { card.hidden = true; card.setAttribute("hidden", "hidden"); }
          openModal(box.modal);
        }, 0);
      });
    }
  }

  /* ——— Placement / 擺水 ——— */
  function moveHowto() {
    var btn = document.getElementById("submit-btn");
    if (!btn) return;
    var existing = qs(".panel .usage-panel.t266-howto-slot, .panel .t266-howto-slot");
    if (existing) {
      var flag = qs(".preview-flag", existing);
      if (flag) flag.hidden = true;
      return;
    }
    var section = qs("section.usage-notes");
    if (!section) return;
    var panel = qs(".usage-panel", section) || section;
    panel.classList.add("t266-howto-slot");
    var flag = qs(".preview-flag", panel);
    if (flag) flag.hidden = true;
    btn.insertAdjacentElement("afterend", panel);
    if (section.parentNode) section.parentNode.removeChild(section);
  }

  function parseDegValue(raw) {
    raw = String(raw == null ? "" : raw).trim().replace("°", "");
    if (!raw) return null;
    var n = Number(raw);
    if (!isFinite(n)) return null;
    n = n % 360;
    if (n < 0) n += 360;
    return n;
  }

  function parseHomeDeg() {
    var input = document.getElementById("home-input");
    if (!input) return null;
    return parseDegValue(input.value);
  }

  function degEqual(a, b) {
    if (a == null || b == null) return false;
    var d = Math.abs(((a - b + 180) % 360 + 360) % 360 - 180);
    return d < 0.05;
  }

  function currentSpaceId() {
    var sel = document.getElementById("space-input");
    return sel ? String(sel.value || "") : "";
  }

  function optionLabel(sel, value) {
    if (!sel) return "";
    var i, o;
    for (i = 0; i < sel.options.length; i++) {
      o = sel.options[i];
      if (o.value === value) return (o.textContent || "").trim();
    }
    return "";
  }

  function currentUnlocked() {
    if (state.placePlan === "all") {
      return { home: true, wealth: true, avoid: true };
    }
    if (!state.spaces || !state.spaces.length) {
      return { home: false, wealth: false, avoid: false };
    }
    var id = currentSpaceId();
    var deg = parseHomeDeg();
    var i, s;
    for (i = 0; i < state.spaces.length; i++) {
      s = state.spaces[i];
      if (s.id === id && degEqual(s.deg, deg)) {
        return { home: true, wealth: true, avoid: true };
      }
    }
    return { home: false, wealth: false, avoid: false };
  }

  function fillPlacementResult() {
    if (typeof BaiShui === "undefined" || !BaiShui.compute) return;
    var home = parseHomeDeg();
    if (home == null) return;
    var placeInput = document.getElementById("place-input");
    var placeVal = null;
    if (placeInput && String(placeInput.value || "").trim()) {
      var pn = parseDegValue(placeInput.value);
      if (pn != null) placeVal = pn;
    }
    var r = BaiShui.compute(home, placeVal);
    function set(id, text) {
      var n = document.getElementById(id);
      if (n) n.textContent = text;
    }
    var homeName = r.homeName || r.homeShort || "";
    var riceName = r.riceName || "";
    var avoidNames = (r.avoidNames || []).join(EN ? ", " : "、");
    var homeDeg = (typeof r.homeDeg === "number") ? (Math.round(r.homeDeg * 10) / 10 + "°") : "";
    var riceDeg = (typeof r.riceCenter === "number") ? (Math.round(r.riceCenter * 10) / 10 + "° ±15") : "";
    set("result-home", (homeName + (homeDeg ? " · " + homeDeg : "")).trim());
    set("result-rice", (riceName + (riceDeg ? " · " + riceDeg : "")).trim());
    set("result-avoid", avoidNames);
    qsa("#result-card .kv").forEach(function (row) {
      if (row.querySelector("#result-home")) row.setAttribute("data-t266-pos", "home");
      if (row.querySelector("#result-rice")) row.setAttribute("data-t266-pos", "wealth");
      if (row.querySelector("#result-avoid")) row.setAttribute("data-t266-pos", "avoid");
    });
    var card = document.getElementById("result-card");
    if (card) {
      card.hidden = false;
      card.removeAttribute("hidden");
      card.classList.remove("dtt-result-locked");
    }
    var ph = document.getElementById("dtt-result-placeholder");
    if (ph) ph.hidden = true;
  }

  function applyLayerPolicy() {
    state.places = currentUnlocked();
    var u = state.places;
    document.body.classList.toggle("t266-place-paid", !!(u.home || u.wealth || u.avoid));
    document.body.classList.toggle("t266-pos-home", !!u.home);
    document.body.classList.toggle("t266-pos-wealth", !!u.wealth);
    document.body.classList.toggle("t266-pos-avoid", !!u.avoid);
    if (!u.wealth) {
      var rice = document.getElementById("rice-layer");
      if (rice) rice.innerHTML = "";
    }
    if (!u.avoid) {
      var av = document.getElementById("avoid-layer");
      if (av) av.innerHTML = "";
      qsa("#marks text").forEach(function (tx) {
        var s = tx.textContent || "";
        if (s.indexOf("忌") >= 0 || /avoid/i.test(s) || /Do not/i.test(s)) {
          if (tx.parentNode) tx.parentNode.removeChild(tx);
        }
      });
    }
    if (!u.home && !u.wealth && !u.avoid) {
      var card = document.getElementById("result-card");
      var ph = document.getElementById("dtt-result-placeholder");
      if (state.placePlan || (state.spaces && state.spaces.length)) {
        if (card) {
          card.hidden = false;
          card.removeAttribute("hidden");
        }
        if (ph) {
          ph.hidden = false;
          ph.removeAttribute("hidden");
        }
        qsa("#result-home, #result-rice, #result-avoid").forEach(function (n) { n.textContent = ""; });
      }
      return;
    }
    fillPlacementResult();
    var mail = document.getElementById("dtt-email-draft");
    if (mail) {
      if (u.home && u.wealth && u.avoid) mail.classList.remove("t266-email-hidden");
      else mail.classList.add("t266-email-hidden");
    }
    var cap = document.getElementById("compass-caption");
    if (cap && !(u.home && u.wealth && u.avoid)) {
      cap.textContent = EN
        ? "The position you purchased is marked on the compass."
        : "已購買的位置已在羅盤上標出。";
    }
  }

  function applySpaceToForm(slot) {
    var sel = document.getElementById("space-input");
    var input = document.getElementById("home-input");
    if (sel && slot.id) {
      sel.value = slot.id;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (input && slot.deg != null) {
      input.value = String(slot.deg);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }
    var presets = document.getElementById("presets");
    if (presets) {
      qsa("button[data-deg]", presets).forEach(function (b) {
        var d = Number(b.getAttribute("data-deg"));
        b.classList.toggle("is-on", degEqual(d, slot.deg));
        b.setAttribute("aria-pressed", degEqual(d, slot.deg) ? "true" : "false");
      });
    }
  }

  function cloneSpaceSelect(selected) {
    var src = document.getElementById("space-input");
    var sel = el("select", { className: "t266-ctrl", "aria-label": COPY.fieldSpace });
    if (src) {
      sel.innerHTML = src.innerHTML;
    } else {
      sel.appendChild(el("option", { value: "", text: EN ? "Choose a space" : "請選擇空間" }));
    }
    sel.value = selected || "";
    return sel;
  }

  function presetButtons() {
    var src = document.getElementById("presets");
    var items = [];
    if (src) {
      qsa("button[data-deg]", src).forEach(function (b) {
        items.push({ deg: Number(b.getAttribute("data-deg")), label: (b.textContent || "").trim() });
      });
    }
    if (!items.length) {
      var fallback = EN
        ? [["N",0],["NE",45],["E",90],["SE",135],["S",180],["SW",225],["W",270],["NW",315]]
        : [["北",0],["東北",45],["東",90],["東南",135],["南",180],["西南",225],["西",270],["西北",315]];
      items = fallback.map(function (p) { return { label: p[0], deg: p[1] }; });
    }
    return items;
  }

  function listedSpaceOptions() {
    var src = document.getElementById("space-input");
    var out = [];
    if (!src) return out;
    Array.prototype.slice.call(src.options || []).forEach(function (o) {
      var id = String(o.value || "");
      if (!id) return;
      out.push({ id: id, name: String(o.textContent || "").trim() });
    });
    return out;
  }

  function ensureMultiHost() {
    var card = document.getElementById("result-card");
    if (!card) return null;
    var host = document.getElementById("t266-multi-results");
    if (!host) {
      host = el("div", { id: "t266-multi-results", className: "t266-multi-results" });
      card.appendChild(host);
    }
    return host;
  }

  function formatPlacementTriple(r) {
    var homeName = r.homeName || r.homeShort || "";
    var riceName = r.riceName || "";
    var avoidNames = (r.avoidNames || []).join(EN ? ", " : "、");
    var homeDeg = (typeof r.homeDeg === "number") ? (Math.round(r.homeDeg * 10) / 10 + "°") : "";
    var riceDeg = (typeof r.riceCenter === "number") ? (Math.round(r.riceCenter * 10) / 10 + "° ±15") : "";
    return {
      home: (homeName + (homeDeg ? " · " + homeDeg : "")).trim(),
      wealth: (riceName + (riceDeg ? " · " + riceDeg : "")).trim(),
      avoid: avoidNames
    };
  }

  function renderPurchasedSpaceBlocks(spaces) {
    var host = ensureMultiHost();
    var card = document.getElementById("result-card");
    var ph = document.getElementById("dtt-result-placeholder");
    var grid = card ? card.querySelector(".result-grid") : null;
    if (ph) { ph.hidden = true; ph.setAttribute("hidden", "hidden"); }
    if (grid) { grid.hidden = true; grid.setAttribute("hidden", "hidden"); }
    if (card) {
      card.hidden = false;
      card.removeAttribute("hidden");
      card.classList.remove("dtt-result-locked");
    }
    if (!host) return;
    host.innerHTML = "";
    host.hidden = false;
    host.removeAttribute("hidden");
    if (typeof BaiShui === "undefined" || !BaiShui.compute) return;
    (spaces || []).forEach(function (space) {
      if (!space || space.deg == null) return;
      var r = BaiShui.compute(space.deg);
      var triple = formatPlacementTriple(r);
      var block = el("div", { className: "t266-space-result" });
      var title = space.name || space.id || (EN ? "Space" : "空間");
      block.appendChild(el("h3", { className: "t266-space-result-title", text: title }));
      block.appendChild(el("p", { className: "t266-space-result-deg", text: (EN ? "Home-seat degree: " : "本位度數：") + (Math.round(space.deg * 10) / 10) + "°" }));
      var list = el("div", { className: "t266-space-result-grid" });
      [["home", EN ? "Home seat" : "本位", triple.home],
       ["wealth", EN ? "Wealth position" : "財位", triple.wealth],
       ["avoid", EN ? "Positions to avoid" : "忌位", triple.avoid]].forEach(function (row) {
        var kv = el("div", { className: "kv", "data-t266-pos": row[0] });
        kv.appendChild(el("div", { className: "k", text: row[1] }));
        kv.appendChild(el("div", { className: "v", text: row[2] }));
        list.appendChild(kv);
      });
      block.appendChild(list);
      host.appendChild(block);
    });
    if (card && card.scrollIntoView) card.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setupPlacement() {
    if (!document.body.classList.contains("placement-template")) return;
    moveHowto();
    document.querySelectorAll("#dtt-result-placeholder, #baishui-paywall p, #dtt-paid-gate p").forEach(function (node) {
      var s = node.textContent || "";
      s = s.replace(/價格待公佈[；;]?/g, "").replace(/The price will be announced[.;]?\s*/gi, "");
      s = s.replace(/\s{2,}/g, " ").replace(/\s+([。\.])/g, "$1").trim();
      if (s) node.textContent = s;
    });

    var box = buildModal("t266-place-modal");
    box.modal.setAttribute("aria-labelledby", "t266-place-title");
    var plan = "one";
    var slots = [
      { id: "", deg: "" },
      { id: "", deg: "" },
      { id: "", deg: "" }
    ];
    var plansEl = el("div", { className: "t266-plans", role: "radiogroup" });
    var subWrap = el("div", { className: "t266-sub" });
    var err = el("p", { className: "t266-modal-note", id: "t266-place-err" });
    err.hidden = true;

    function prefillSlot0FromForm() {
      var sel = document.getElementById("space-input");
      var deg = parseHomeDeg();
      slots[0].id = sel && sel.value ? sel.value : "";
      slots[0].deg = deg == null ? "" : String(deg);
    }

    function readSlot(i, wrap) {
      var sel = qs("select", wrap);
      var input = qs("input", wrap);
      slots[i].id = sel ? String(sel.value || "") : "";
      slots[i].deg = input ? String(input.value || "") : "";
    }

    function paintSub() {
      subWrap.innerHTML = "";
      subWrap.hidden = false;
      var opts = listedSpaceOptions();
      var presets = presetButtons();
      if (plan === "all") {
        while (slots.length < opts.length) slots.push({ id: "", deg: "" });
        slots.length = opts.length;
        opts.forEach(function (opt, i) {
          slots[i].id = opt.id;
          if (slots[i].deg == null) slots[i].deg = "";
        });
        subWrap.appendChild(el("p", { className: "t266-pick-lead", text: COPY.pickLeadAll }));
        opts.forEach(function (opt, idx) {
          var slot = el("div", { className: "t266-slot" });
          slot.appendChild(el("p", { className: "t266-slot-title", text: opt.name }));
          var rowFields = el("div", { className: "t266-slot-row" });
          var degField = el("div", { className: "t266-field" });
          degField.appendChild(el("label", { text: COPY.fieldDeg }));
          var inp = el("input", {
            className: "t266-ctrl",
            type: "text",
            inputmode: "decimal",
            autocomplete: "off",
            "aria-label": COPY.fieldDeg,
            value: slots[idx].deg || ""
          });
          degField.appendChild(inp);
          rowFields.appendChild(degField);
          slot.appendChild(rowFields);
          var row = el("div", { className: "t266-slot-presets" });
          presets.forEach(function (p) {
            var on = slots[idx].deg !== "" && degEqual(parseDegValue(slots[idx].deg), p.deg);
            var b = el("button", {
              className: "t266-preset" + (on ? " is-on" : ""),
              type: "button",
              "data-deg": String(p.deg),
              text: p.label
            });
            b.addEventListener("click", function () {
              slots[idx].deg = String(p.deg);
              slots[idx].id = opt.id;
              inp.value = String(p.deg);
              paintSub();
            });
            row.appendChild(b);
          });
          slot.appendChild(row);
          inp.addEventListener("input", function () {
            slots[idx].id = opt.id;
            slots[idx].deg = String(inp.value || "");
          });
          subWrap.appendChild(slot);
        });
        return;
      }
      subWrap.appendChild(el("p", { className: "t266-pick-lead", text: plan === "three" ? COPY.pickLeadThree : COPY.pickLeadOne }));
      var count = plan === "three" ? 3 : 1;
      while (slots.length < count) slots.push({ id: "", deg: "" });
      var i;
      for (i = 0; i < count; i++) {
        (function (idx) {
          var slot = el("div", { className: "t266-slot" });
          var title = plan === "three" ? (COPY.slotLabel + " " + (idx + 1)) : COPY.slotLabel;
          slot.appendChild(el("p", { className: "t266-slot-title", text: title }));
          var rowFields = el("div", { className: "t266-slot-row" });
          var spaceField = el("div", { className: "t266-field" });
          spaceField.appendChild(el("label", { text: COPY.fieldSpace }));
          var sel = cloneSpaceSelect(slots[idx].id);
          spaceField.appendChild(sel);
          rowFields.appendChild(spaceField);
          var degField = el("div", { className: "t266-field" });
          degField.appendChild(el("label", { text: COPY.fieldDeg }));
          var inp = el("input", {
            className: "t266-ctrl",
            type: "text",
            inputmode: "decimal",
            autocomplete: "off",
            "aria-label": COPY.fieldDeg,
            value: slots[idx].deg
          });
          inp.value = slots[idx].deg || "";
          degField.appendChild(inp);
          rowFields.appendChild(degField);
          slot.appendChild(rowFields);
          var row = el("div", { className: "t266-slot-presets" });
          presets.forEach(function (p) {
            var on = slots[idx].deg !== "" && degEqual(parseDegValue(slots[idx].deg), p.deg);
            var b = el("button", {
              className: "t266-preset" + (on ? " is-on" : ""),
              type: "button",
              "data-deg": String(p.deg),
              text: p.label
            });
            b.addEventListener("click", function () {
              slots[idx].deg = String(p.deg);
              inp.value = String(p.deg);
              paintSub();
            });
            row.appendChild(b);
          });
          slot.appendChild(row);
          sel.addEventListener("change", function () { readSlot(idx, slot); });
          inp.addEventListener("input", function () { readSlot(idx, slot); });
          subWrap.appendChild(slot);
        })(i);
      }
    }

    function paintPlans() {
      renderPlans(plansEl, COPY.plansPlace, plan, function (id) { plan = id; paintPlans(); paintSub(); });
    }
    paintPlans();
    paintSub();

    var bodyEl = el("div", { className: "t266-modal-body" });
    bodyEl.appendChild(el("h2", { id: "t266-place-title", text: COPY.placeTitle }));
    bodyEl.appendChild(el("p", { text: COPY.placeLead }));
    bodyEl.appendChild(el("p", { text: COPY.placeSingle }));
    bodyEl.appendChild(plansEl);
    bodyEl.appendChild(subWrap);
    box.dialog.appendChild(bodyEl);
    var foot = el("div", { className: "t266-modal-footer" });
    foot.appendChild(el("p", { className: "t266-modal-legal", text: COPY.placeLegal }));
    var actions = el("div", { className: "t266-modal-actions" });
    var ok = el("button", { className: "t266-confirm", type: "button", text: COPY.confirm });
    var cancel = el("button", { className: "t266-cancel", type: "button", text: COPY.cancel });
    actions.appendChild(ok);
    actions.appendChild(cancel);
    foot.appendChild(err);
    foot.appendChild(actions);
    box.dialog.appendChild(foot);
    cancel.addEventListener("click", function () { closeModal(box.modal); });

    function collectedSlots() {
      var out = [];
      var sel = document.getElementById("space-input");
      var i, id, deg, name, count;
      if (plan === "all") {
        var opts = listedSpaceOptions();
        for (i = 0; i < opts.length; i++) {
          id = opts[i].id;
          deg = parseDegValue(slots[i] ? slots[i].deg : "");
          name = opts[i].name;
          out.push({ id: id, name: name, deg: deg });
        }
        return out;
      }
      count = plan === "three" ? 3 : 1;
      for (i = 0; i < count; i++) {
        id = String(slots[i].id || "");
        deg = parseDegValue(slots[i].deg);
        name = optionLabel(sel, id);
        out.push({ id: id, name: name, deg: deg });
      }
      return out;
    }

    function validateAndCollect() {
      var rows = collectedSlots();
      var i;
      if (plan === "all") {
        for (i = 0; i < rows.length; i++) {
          if (!rows[i].id || rows[i].deg == null) {
            return { ok: false, msg: COPY.needAllDegrees };
          }
        }
        return { ok: true, spaces: rows };
      }
      for (i = 0; i < rows.length; i++) {
        if (!rows[i].id || rows[i].deg == null) {
          return { ok: false, msg: plan === "three" ? COPY.needThree : COPY.needSpace };
        }
      }
      if (plan === "three") {
        var seen = {};
        for (i = 0; i < rows.length; i++) {
          if (seen[rows[i].id]) return { ok: false, msg: COPY.needDistinct };
          seen[rows[i].id] = true;
        }
      }
      return { ok: true, spaces: rows };
    }

    function unlockChosen(spaces) {
      state.placePlan = plan;
      state.spaces = spaces || [];
      state.places = { home: true, wealth: true, avoid: true };
      document.body.classList.add("t266-place-paid");
      document.body.classList.add("t266-pos-home");
      document.body.classList.add("t266-pos-wealth");
      document.body.classList.add("t266-pos-avoid");
      closeModal(box.modal);
      if (spaces && spaces[0]) applySpaceToForm(spaces[0]);
      renderPurchasedSpaceBlocks(spaces);
      document.dispatchEvent(new CustomEvent("dtt-placement-unlocked", {
        detail: { t266: true, multi: true, plan: plan, spaces: state.spaces, places: state.places }
      }));
      window.setTimeout(function () {
        applyLayerPolicy();
        renderPurchasedSpaceBlocks(state.spaces);
      }, 0);
      window.setTimeout(function () { renderPurchasedSpaceBlocks(state.spaces); }, 80);
    }

    ok.addEventListener("click", function () {
      var v = validateAndCollect();
      if (!v.ok) {
        err.textContent = v.msg;
        err.hidden = false;
        err.removeAttribute("hidden");
        return;
      }
      err.hidden = true;
      unlockChosen(v.spaces);
    });

    function alreadyUnlockedHere() {
      return !!(state.placePlan && state.spaces && state.spaces.length);
    }

    var btn = document.getElementById("submit-btn");
    if (btn) {
      btn.addEventListener("click", function (e) {
        if (alreadyUnlockedHere()) {
          window.setTimeout(applyLayerPolicy, 0);
          return;
        }
        e.preventDefault();
        e.stopImmediatePropagation();
        var formErr = document.getElementById("form-error");
        if (state.placePlan === "one" || state.placePlan === "three") {
          /* Current form is not one of the purchased spaces. */
          if (formErr) {
            formErr.textContent = COPY.notPurchased;
            formErr.hidden = false;
            formErr.removeAttribute("hidden");
          }
          applyLayerPolicy();
          return;
        }
        if (formErr) { formErr.hidden = true; formErr.textContent = ""; }
        prefillSlot0FromForm();
        paintSub();
        err.hidden = true;
        err.textContent = "";
        openModal(box.modal);
      }, true);
    }

    function onFormChange() {
      window.setTimeout(applyLayerPolicy, 0);
    }
    var spaceSel = document.getElementById("space-input");
    var homeInp = document.getElementById("home-input");
    if (spaceSel) spaceSel.addEventListener("change", onFormChange);
    if (homeInp) {
      homeInp.addEventListener("input", onFormChange);
      homeInp.addEventListener("change", onFormChange);
    }
    document.addEventListener("dtt-orientation-changed", function () {
      window.setTimeout(applyLayerPolicy, 0);
    });
    document.addEventListener("dtt-placement-unlocked", function () {
      window.setTimeout(applyLayerPolicy, 0);
    });
  }

  function boot() {
    setupOutfit();
    setupPlacement();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
