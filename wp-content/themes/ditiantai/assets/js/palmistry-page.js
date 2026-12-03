/**
 * Palmistry page helpers only. Calculation is done by the in-house PHP engine
 * on submit. This script does not upload, capture, or send a photograph,
 * and it does not call an outside service.
 *
 * Observation-date <select> fields are kept for form submit and day clamping.
 * A custom list (same visual as the shared year/month/day row) is layered on
 * so the open panel stays inside the day column.
 */
(function () {
  function syncFeature(block) {
    var disabled = false;
    var states = block.querySelectorAll(".palm-states input[type=radio]");
    var i;
    for (i = 0; i < states.length; i++) {
      if (states[i].checked && (states[i].value === "未见" || states[i].value === "不清")) {
        disabled = true;
        break;
      }
    }
    var attrs = block.querySelector(".palm-attrs");
    if (!attrs) {
      return;
    }
    attrs.classList.toggle("is-disabled", disabled);
    var inputs = attrs.querySelectorAll("input");
    for (i = 0; i < inputs.length; i++) {
      inputs[i].disabled = disabled;
    }
  }


  function daysInMonth(year, month) {
    return new Date(year, month, 0).getDate();
  }

  function syncDateDays() {
    var yearEl = document.getElementById("palm-year");
    var monthEl = document.getElementById("palm-month");
    var dayEl = document.getElementById("palm-day");
    if (!yearEl || !monthEl || !dayEl) {
      return;
    }
    var y = parseInt(yearEl.value, 10);
    var m = parseInt(monthEl.value, 10);
    if (!y || !m) {
      return;
    }
    var max = daysInMonth(y, m);
    var cur = parseInt(dayEl.value, 10);
    var i;
    var opt;
    for (i = 0; i < dayEl.options.length; i++) {
      opt = dayEl.options[i];
      var d = parseInt(opt.value, 10);
      var invalid = d > max;
      opt.disabled = invalid;
      opt.hidden = invalid;
    }
    if (cur > max) {
      dayEl.value = String(max);
    }
    if (typeof dayEl._palmRender === "function") {
      dayEl._palmRender();
    }
  }

  var openWrap = null;

  function closePalmSelects() {
    if (!openWrap) return;
    openWrap.classList.remove("is-open");
    var btn = openWrap.querySelector(".palm-select-btn");
    if (btn) btn.setAttribute("aria-expanded", "false");
    openWrap = null;
  }

  function openPalmSelect(wrap) {
    if (openWrap === wrap) {
      closePalmSelects();
      return;
    }
    closePalmSelects();
    wrap.classList.add("is-open");
    var btn = wrap.querySelector(".palm-select-btn");
    if (btn) btn.setAttribute("aria-expanded", "true");
    openWrap = wrap;
    var selected = wrap.querySelector(".palm-option.is-selected");
    var list = wrap.querySelector(".palm-select-list");
    if (selected && list) {
      var top = selected.offsetTop - (list.clientHeight / 2) + (selected.offsetHeight / 2);
      list.scrollTop = Math.max(0, top);
    }
  }

  function enhanceYmdSelects() {
    var row = document.querySelector(".palm-ymd");
    if (!row || row.getAttribute("data-enhanced") === "1") {
      return;
    }
    row.setAttribute("data-enhanced", "1");

    if (!document._dttPalmSelectBound) {
      document._dttPalmSelectBound = true;
      document.addEventListener("click", function (e) {
        if (openWrap && !openWrap.contains(e.target)) closePalmSelects();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closePalmSelects();
      });
    }

    var selects = row.querySelectorAll("select");
    var i;
    for (i = 0; i < selects.length; i++) {
      enhanceOne(selects[i]);
    }
  }

  function enhanceOne(sel) {
    var wrap = document.createElement("div");
    wrap.className = "palm-select";
    wrap.setAttribute("data-field", sel.id);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "palm-select-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    if (sel.getAttribute("aria-label")) {
      btn.setAttribute("aria-label", sel.getAttribute("aria-label"));
    }

    var panel = document.createElement("div");
    panel.className = "palm-select-panel";
    panel.setAttribute("role", "listbox");
    var list = document.createElement("div");
    list.className = "palm-select-list";
    panel.appendChild(list);

    function render() {
      list.innerHTML = "";
      var selected = sel.options[sel.selectedIndex];
      btn.textContent = selected ? selected.text : "";
      var j;
      for (j = 0; j < sel.options.length; j++) {
        (function (opt) {
          if (opt.hidden || opt.disabled) return;
          var item = document.createElement("button");
          item.type = "button";
          item.className = "palm-option" + (opt.selected ? " is-selected" : "");
          item.setAttribute("role", "option");
          item.setAttribute("data-value", opt.value);
          item.textContent = opt.text;
          item.addEventListener("click", function (e) {
            e.stopPropagation();
            sel.value = item.getAttribute("data-value");
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            render();
            closePalmSelects();
          });
          list.appendChild(item);
        })(sel.options[j]);
      }
    }

    sel._palmRender = render;
    sel.addEventListener("change", render);
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      render();
      openPalmSelect(wrap);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!wrap.classList.contains("is-open")) openPalmSelect(wrap);
      }
    });

    sel.classList.add("palm-native");
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn);
    wrap.appendChild(panel);
    wrap.appendChild(sel);
    render();
  }

  function bind() {
    var form = document.getElementById("palm-form");
    if (!form) {
      return;
    }
    var blocks = form.querySelectorAll(".palm-feat");
    var i;
    for (i = 0; i < blocks.length; i++) {
      (function (block) {
        syncFeature(block);
        block.addEventListener("change", function () {
          syncFeature(block);
        });
      })(blocks[i]);
    }
    enhanceYmdSelects();
    var yearEl = document.getElementById("palm-year");
    var monthEl = document.getElementById("palm-month");
    if (yearEl && monthEl) {
      syncDateDays();
      yearEl.addEventListener("change", syncDateDays);
      monthEl.addEventListener("change", syncDateDays);
    }
    var result = document.getElementById("palm-result");
    if (result) {
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind);
  } else {
    bind();
  }
})();
