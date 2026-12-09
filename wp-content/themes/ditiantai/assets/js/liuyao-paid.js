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
  var checkout = document.getElementById("liuyao-checkout");
  var openBtn = document.getElementById("liuyao-unlock-btn");
  var confirmBtn = document.getElementById("liuyao-confirm-pay");
  var cancelBtn = document.getElementById("liuyao-cancel-pay");
  var form = document.getElementById("liuyao-paid-form");
  var done = document.getElementById("liuyao-paid-done");
  var gate = document.getElementById("dtt-liuyao-paid-gate");
  var errBox = document.getElementById("liuyao-unlock-error");
  var formErr = document.getElementById("paid-error");
  var paidOk = false;
  var chosenTopic = "";

  function showErr(el, msg) {
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      el.classList.add("is-hidden");
      return;
    }
    el.hidden = false;
    el.classList.remove("is-hidden");
    el.textContent = msg;
  }

  function selectedTopic() {
    var picked = document.querySelector('input[name="liuyao_topic"]:checked');
    return picked ? String(picked.value || "") : "";
  }

  function openCheckout() {
    if (!checkout) return;
    var result = window.dttLiuyaoResult;
    if (!result) {
      showErr(errBox, isEn ? "Please complete a hexagram first." : "請先完成起卦。");
      return;
    }
    var topic = selectedTopic();
    if (!topic) {
      showErr(errBox, isEn ? "Please choose one consultation topic first." : "請先選擇一個諮詢主題。");
      return;
    }
    chosenTopic = topic;
    showErr(errBox, "");
    var item = document.getElementById("liuyao-checkout-item");
    if (item) {
      item.textContent = isEn
        ? ("Paid consultation for a closer reading (topic: " + topic + "), with this session's hexagram attached.")
        : ("詳情付費諮詢（主題：" + topic + "），並附上本次卦象。");
    }
    checkout.hidden = false;
    document.body.classList.add("dtt-checkout-open");
  }

  function closeCheckout() {
    if (!checkout) return;
    checkout.hidden = true;
    document.body.classList.remove("dtt-checkout-open");
  }

  function confirmPay() {
    var topic = selectedTopic() || chosenTopic;
    if (!topic) {
      showErr(errBox, isEn ? "Please choose one consultation topic first." : "請先選擇一個諮詢主題。");
      closeCheckout();
      return;
    }
    chosenTopic = topic;
    paidOk = true;
    closeCheckout();
    if (gate) gate.classList.add("is-hidden");
    if (form) {
      form.classList.remove("is-hidden");
      var q = document.getElementById("paid-question");
      var src = document.getElementById("liuyao-question");
      if (q && src && !q.value) q.value = src.value || "";
      try { form.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    }
    var note = document.getElementById("liuyao-paid-topic-note");
    if (!note && form) {
      note = document.createElement("p");
      note.id = "liuyao-paid-topic-note";
      note.className = "dtt-liuyao-topic-note";
      form.insertBefore(note, form.firstChild);
    }
    if (note) {
      note.textContent = isEn
        ? ("Demo payment confirmed for topic: " + chosenTopic + ".")
        : ("已確認演示支付，諮詢主題：" + chosenTopic + "。");
    }
  }

  function snapshot() {
    var r = window.dttLiuyaoResult || {};
    return {
      request_id: r.request_id || "",
      method: r.method || "",
      lines: r.lines || [],
      moving: r.moving || [],
      primary: r.primary ? { number: r.primary.number, compound: r.primary.compound, name: r.primary.name } : null,
      changed: r.changed ? { number: r.changed.number, compound: r.changed.compound, name: r.changed.name } : null,
      time: r.time || null,
      question: r.question || "",
      topic: chosenTopic || selectedTopic() || ""
    };
  }

  function submitRequest(ev) {
    ev.preventDefault();
    if (!paidOk) {
      showErr(formErr, isEn ? "Please confirm the demo payment first." : "請先確認演示支付。");
      return;
    }
    var body = new URLSearchParams();
    if (CFG.nonce) body.set("nonce", CFG.nonce);
    body.set("action", CFG.ajax ? "dtt_liuyao_paid" : "paid");
    body.set("lang", isEn ? "en" : "zh");
    body.set("name", (document.getElementById("paid-name") || {}).value || "");
    body.set("contact", (document.getElementById("paid-contact") || {}).value || "");
    body.set("question", (document.getElementById("paid-question") || {}).value || "");
    body.set("topic", chosenTopic || selectedTopic() || "");
    var snap = snapshot();
    body.set("request_id", snap.request_id);
    body.set("hexagram", JSON.stringify(snap));
    if (snap.lines && snap.lines.length) body.set("lines", snap.lines.join(","));
    var url = CFG.ajax || (window.location.pathname + window.location.search);
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
      body: body.toString()
    }).then(function (res) { return res.json(); }).then(function (json) {
      if (!json || !json.ok) {
        showErr(formErr, (json && json.error) || (isEn ? "The request could not be stored." : "這次請求未能保存。"));
        return;
      }
      showErr(formErr, "");
      if (form) form.classList.add("is-hidden");
      if (done) {
        done.classList.remove("is-hidden");
        var msg = json.message || "";
        if (chosenTopic) {
          msg = (isEn
            ? ("Topic: " + chosenTopic + ". ")
            : ("主題：" + chosenTopic + "。")) + msg;
        }
        done.textContent = msg;
      }
    }).catch(function () {
      showErr(formErr, isEn ? "The request could not be stored. Please try again." : "這次請求未能保存，請再試一次。");
    });
  }

  if (openBtn) openBtn.addEventListener("click", openCheckout);
  if (confirmBtn) confirmBtn.addEventListener("click", confirmPay);
  if (cancelBtn) cancelBtn.addEventListener("click", closeCheckout);
  if (checkout) {
    checkout.addEventListener("click", function (e) {
      if (e.target === checkout) closeCheckout();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeCheckout();
  });
  if (form) form.addEventListener("submit", submitRequest);
})();
