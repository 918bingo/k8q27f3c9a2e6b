(function () {
  var cfg = window.DTT_ADMIN || {};
  var form = document.getElementById("dtt-admin-form");
  if (!form) return;

  var notice = document.getElementById("dtt-translate-notice");
  var button = document.getElementById("dtt-translate-all");

  function pairName(zhName) {
    if (!zhName || zhName.slice(-3) !== "_zh") return "";
    return zhName.slice(0, -3) + "_en";
  }

  function field(name) {
    return form.querySelector("[name='" + name + "']");
  }

  function showNotice(msg, isErr) {
    if (!notice) return;
    notice.textContent = msg || "";
    notice.hidden = !msg;
    notice.classList.toggle("err", !!isErr);
    notice.classList.toggle("is-on", !!msg);
  }

  function collectPairs(force) {
    var zhFields = form.querySelectorAll("input[name$='_zh'], textarea[name$='_zh']");
    var items = [];
    Array.prototype.forEach.call(zhFields, function (zhEl) {
      var enName = pairName(zhEl.name);
      var enEl = enName ? field(enName) : null;
      if (!enEl) return;
      var zh = (zhEl.value || "").trim();
      if (!zh) return;
      var en = enEl.value || "";
      var auto = enEl.getAttribute("data-auto") || "";
      if (!force) {
        if (en.trim() !== "" && en !== auto) return;
      }
      items.push({ id: enName, text: zh, enEl: enEl });
    });
    return items;
  }

  function applyItems(reqItems, resItems) {
    var byId = {};
    (resItems || []).forEach(function (row) {
      if (row && row.id) byId[row.id] = row;
    });
    var filled = 0;
    reqItems.forEach(function (item) {
      var row = byId[item.id];
      if (!row || !row.ok) return;
      var text = row.text == null ? "" : String(row.text);
      item.enEl.value = text;
      item.enEl.setAttribute("data-auto", text);
      filled++;
    });
    return filled;
  }

  function postTranslate(items, done) {
    var url = cfg.translateUrl || "/daily-admin/translate";
    var payload = {
      items: items.map(function (it) { return { id: it.id, text: it.text }; })
    };
    if (cfg.action) payload.action = cfg.action;
    if (cfg.nonce) payload.nonce = cfg.nonce;

    var headers = { "Content-Type": "application/json", "Accept": "application/json" };
    var body = JSON.stringify(payload);

    // WordPress admin-ajax prefers form encoding for the action field.
    if (cfg.action) {
      headers = { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8", "Accept": "application/json" };
      var params = new URLSearchParams();
      params.set("action", cfg.action);
      params.set("nonce", cfg.nonce || "");
      params.set("items", JSON.stringify(payload.items));
      body = params.toString();
    }

    fetch(url, { method: "POST", headers: headers, body: body, credentials: "same-origin" })
      .then(function (res) {
        return res.text().then(function (raw) {
          var data = null;
          try { data = raw ? JSON.parse(raw) : null; } catch (e) { data = null; }
          if (!res.ok) {
            var msg = (data && (data.data && data.data.message || data.message)) || "無法連上翻譯服務，請檢查網絡後再試，或自行填寫英文。";
            throw new Error(msg);
          }
          return data;
        });
      })
      .then(function (data) {
        var pack = data && (data.data || data);
        if (pack && pack.success && pack.data) pack = pack.data;
        done(null, pack || {});
      })
      .catch(function (err) {
        done(err || new Error("無法連上翻譯服務，請檢查網絡後再試，或自行填寫英文。"));
      });
  }

  function runTranslate(force) {
    var items = collectPairs(!!force);
    if (!items.length) {
      showNotice(force
        ? "沒有可翻譯的中文。請先在中文欄填寫內容。"
        : "", false);
      return;
    }
    if (button) button.disabled = true;
    showNotice("正在按中文翻譯英文…", false);
    postTranslate(items, function (err, pack) {
      if (button) button.disabled = false;
      if (err) {
        showNotice(err.message || "無法連上翻譯服務，請檢查網絡後再試，或自行填寫英文。英文欄未改動。", true);
        return;
      }
      var filled = applyItems(items, pack.items || []);
      var errMsg = pack.error || "";
      if (errMsg && !filled) {
        showNotice(errMsg, true);
      } else if (errMsg) {
        showNotice("已譯出 " + filled + " 條。" + errMsg, true);
      } else {
        showNotice("已按中文譯入英文 " + filled + " 條。你仍可再改英文。", false);
      }
    });
  }

  var blurTimer = null;
  form.addEventListener("focusout", function (e) {
    var t = e.target;
    if (!t || !t.name || t.name.slice(-3) !== "_zh") return;
    clearTimeout(blurTimer);
    blurTimer = setTimeout(function () { runTranslate(false); }, 220);
  });

  if (button) {
    button.addEventListener("click", function (e) {
      e.preventDefault();
      clearTimeout(blurTimer);
      runTranslate(true);
    });
  }
})();
