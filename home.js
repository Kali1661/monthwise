(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MONEY = {
    EUR: ['€', 'euro', 'light'], GBP: ['£', 'pound', 'light'],
    USD: ['$', 'dollar', 'us-light'], CHF: ['CHF\u00a0', 'franc', 'light']
  };
  var pay = $('pay'), r1 = $('r1'), r2 = $('r2'), bar = document.querySelector('.bar'), dark = false;

  function cur() { return document.querySelector('input[name=cur]:checked').value; }
  // Accepts 3450, 3,450, 3 450, 3.450 and 3450,50.
  function amount() {
    var s = pay.value.replace(/[^\d.,]/g, '').replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) && n > 0 ? Math.min(n, 9999999) : 0;
  }
  function show(n) { return MONEY[cur()][0] + Math.round(n).toLocaleString('en-US'); }

  function draw() {
    var a = +r1.value, b = +r2.value, n = amount();
    var parts = [a, b - a, 100 - b];
    var needs = Math.round(n * a / 100), wants = Math.round(n * parts[1] / 100);
    var sums = [needs, wants, Math.max(0, Math.round(n) - needs - wants)];
    if (!parts[2]) { sums[1] += sums[2]; sums[2] = 0; }
    $('b1').style.width = parts[0] + '%';
    $('b2').style.width = parts[1] + '%';
    for (var i = 0; i < 3; i++) {
      $('p' + (i + 1)).textContent = parts[i] + '%';
      $('a' + (i + 1)).textContent = show(sums[i]);
    }
    r1.setAttribute('aria-valuetext', 'Needs ' + parts[0] + ' percent');
    r2.setAttribute('aria-valuetext', 'Wants ' + parts[1] + ' percent, savings ' + parts[2] + ' percent');
    // When both handles meet at the right edge, keep the left one reachable.
    r1.style.zIndex = a > 50 ? 2 : 1; r2.style.zIndex = a > 50 ? 1 : 2;
  }
  function picture() {
    var us = cur() === 'USD';
    $('shot').src = 'img/starter-' + (us ? 'us-' : '') + (dark ? 'dark' : 'light') + '.jpg';
    $('shot').height = us ? 1179 : 1433;
    $('shot').className = us ? 'us' : '';
    $('theme').textContent = dark ? 'Show it in light mode' : 'Show it in dark mode';
    $('theme').setAttribute('aria-pressed', dark);
  }
  function money() {
    var c = cur(), m = MONEY[c];
    $('sym').textContent = m[0].trim();
    $('dl').href = 'downloads/monthwise-50-30-20-starter-' + c + '.zip';
    $('dl').textContent = 'Download the free ' + m[1] + ' budget';
    $('dlnote').textContent = (c === 'USD' ? 'For Excel, with a line for each paycheck.' : 'For Excel and Google Sheets.') +
      ' Light and dark versions with a filled-in example. No email needed.';
    $('freepage').href = c === 'USD' ? 'free-paycheck-budget-spreadsheet.html' : 'free-budget-spreadsheet.html';
    picture(); draw();
  }

  pay.addEventListener('input', draw);
  pay.addEventListener('blur', function () { var n = amount(); if (n) pay.value = Math.round(n).toLocaleString('en-US'); draw(); });
  pay.addEventListener('keydown', function (e) { if (e.key === 'Enter') pay.blur(); });
  r1.addEventListener('input', function () { bar.classList.add('drag'); if (+r1.value > +r2.value) r2.value = r1.value; draw(); });
  r2.addEventListener('input', function () { bar.classList.add('drag'); if (+r2.value < +r1.value) r1.value = r2.value; draw(); });
  $('reset').addEventListener('click', function () { bar.classList.remove('drag'); r1.value = 50; r2.value = 80; draw(); });
  document.querySelectorAll('input[name=cur]').forEach(function (i) { i.addEventListener('change', money); });
  $('theme').addEventListener('click', function () { dark = !dark; picture(); });

  var tabs = [].slice.call(document.querySelectorAll('[role=tab]'));
  function open(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { open(t); });
    t.addEventListener('keydown', function (e) {
      var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); open(tabs[(i + step + tabs.length) % tabs.length], true); }
    });
  });

  bar.classList.add('ready');
  requestAnimationFrame(function () { requestAnimationFrame(money); });
})();
