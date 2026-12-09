(function () {
  var cells = document.querySelectorAll('.fx-cell');
  var title = document.getElementById('fx-readout-title');
  var body = document.getElementById('fx-readout-body');
  var role = document.getElementById('fx-readout-role');
  var placeText = document.getElementById('fx-readout-place-text');
  var img = document.getElementById('fx-readout-img');
  if (!cells.length || !title || !body) return;

  function setBody(raw) {
    body.textContent = '';
    var parts = String(raw || '').split(/\n\n+/);
    parts.forEach(function (para) {
      var t = para.replace(/^\s+|\s+$/g, '');
      if (!t) return;
      var p = document.createElement('p');
      p.textContent = t;
      body.appendChild(p);
    });
  }

  function activate(cell) {
    cells.forEach(function (c) {
      var on = c === cell;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    title.textContent = cell.getAttribute('data-title') || '';
    if (role) role.textContent = cell.getAttribute('data-role') || '';
    if (placeText) placeText.textContent = cell.getAttribute('data-place') || '';
    if (img) {
      var emblem = cell.querySelector('img.fx-emblem');
      var src = (emblem && emblem.getAttribute('src')) || cell.getAttribute('data-img') || '';
      var alt = cell.getAttribute('data-img-alt') || '';
      if (src) {
        img.src = src;
        img.alt = alt;
        img.hidden = false;
      }
    }
    setBody(cell.getAttribute('data-text') || '');
  }

  cells.forEach(function (cell) {
    cell.addEventListener('mouseenter', function () { activate(cell); });
    cell.addEventListener('focus', function () { activate(cell); });
    cell.addEventListener('click', function () { activate(cell); });
  });

  var center = document.querySelector('.fx-cell[data-id="center"]');
  if (center) activate(center);
})();
