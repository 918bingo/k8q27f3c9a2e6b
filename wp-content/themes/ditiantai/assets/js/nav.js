(function () {
  var btn = document.querySelector("header .menu") || document.getElementById("menu-btn");
  var menu = document.getElementById("app-menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", function () {
    var open = menu.classList.toggle("is-open");
    if (open) menu.removeAttribute("hidden");
    else menu.setAttribute("hidden", "");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  menu.addEventListener("click", function (e) {
    if (e.target === menu) {
      menu.classList.remove("is-open");
      menu.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
    }
  });
})();

/* 2026-12-17: choice lists. Homepage (#hc) and 賽博拜廟 are not part of this. */
(function () {
  if (!document.body) return;
  if (document.body.classList.contains("sanctum-template")) return;
  if (document.getElementById("hc")) return;
  if (document.getElementById("dtt-choice-expand-js")) return;
  var s = document.createElement("script");
  s.id = "dtt-choice-expand-js";
  s.src = "/k8q27f3c9a2e6b/wp-content/themes/ditiantai/assets/js/choice-expand-20261217.js?ver=20261217c";
  document.body.appendChild(s);
})();
