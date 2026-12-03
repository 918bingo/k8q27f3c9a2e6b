(function () {
  var cells = document.querySelectorAll('.fx-cell');
  var title = document.getElementById('fx-readout-title');
  var body = document.getElementById('fx-readout-body');
  if (!cells.length || !title || !body) return;

  function activate(cell) {
    cells.forEach(function (c) {
      var on = c === cell;
      c.classList.toggle('is-on', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    title.textContent = cell.getAttribute('data-title') || '';
    body.textContent = cell.getAttribute('data-text') || '';
  }

  cells.forEach(function (cell) {
    cell.addEventListener('mouseenter', function () { activate(cell); });
    cell.addEventListener('focus', function () { activate(cell); });
    cell.addEventListener('click', function () { activate(cell); });
  });

  var center = document.querySelector('.fx-cell[data-id="center"]');
  if (center) activate(center);
})();
