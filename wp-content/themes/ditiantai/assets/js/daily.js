// Diet history UI now lives in civil-calendar.js (date-aware in Beijing time).
(function () {
  "use strict";
  var grid = document.getElementById("diet-hist-grid");
  if (!grid) return;
  var KEY = "dtt-diet-opened-v1";
  var opened = [];
  try {
    opened = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(opened)) opened = [];
  } catch (e) {
    opened = [];
  }
  function markOpened(ymd) {
    if (opened.indexOf(ymd) === -1) {
      opened.push(ymd);
      try { localStorage.setItem(KEY, JSON.stringify(opened)); } catch (e2) {}
    }
    var card = grid.querySelector('[data-date="' + ymd + '"]');
    if (card) card.classList.add("was-opened");
  }
  opened.forEach(function (ymd) {
    var card = grid.querySelector('[data-date="' + ymd + '"]');
    if (card) card.classList.add("was-opened");
  });
  function show(ymd) {
    grid.querySelectorAll(".diet-hist-card").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-date") === ymd ? "true" : "false");
      btn.classList.toggle("is-on", btn.getAttribute("data-date") === ymd);
    });
    document.querySelectorAll(".diet-hist-panel").forEach(function (panel) {
      var on = panel.getAttribute("data-date") === ymd;
      panel.hidden = !on;
      panel.classList.toggle("is-hidden", !on);
    });
    if (ymd) markOpened(ymd);
  }
  grid.addEventListener("click", function (ev) {
    var btn = ev.target.closest(".diet-hist-card");
    if (!btn) return;
    var ymd = btn.getAttribute("data-date");
    if (btn.getAttribute("aria-pressed") === "true") {
      show(null);
      return;
    }
    show(ymd);
  });
})();
