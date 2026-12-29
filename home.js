(function () {
  var $ = function (id) { return document.getElementById(id); };
  var MONEY = {
    EUR: ['€', 'euro'], GBP: ['£', 'pound'],
    USD: ['$', 'dollar'], CHF: ['CHF\u00a0', 'franc']
  };
  var pay = $('pay'), r1 = $('r1'), r2 = $('r2'), bar = document.querySelector('.bar');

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
  function money() {
    var c = cur(), m = MONEY[c];
    $('sym').textContent = m[0].trim();
    $('after').hidden = true;
    $('dl').href = 'downloads/monthwise-50-30-20-starter-' + c + '.zip';
    $('dl').textContent = 'Download the free ' + m[1] + ' budget';
    $('dlnote').textContent = (c === 'USD' ? 'For Excel, with a line for each paycheck.' : 'For Excel and Google Sheets.') +
      ' Light and dark versions with a filled-in example. No email needed.';
    draw();
  }

  pay.addEventListener('input', draw);
  pay.addEventListener('blur', function () { var n = amount(); if (n) pay.value = Math.round(n).toLocaleString('en-US'); draw(); });
  pay.addEventListener('keydown', function (e) { if (e.key === 'Enter') pay.blur(); });
  r1.addEventListener('input', function () { bar.classList.add('drag'); if (+r1.value > +r2.value) r2.value = r1.value; draw(); });
  r2.addEventListener('input', function () { bar.classList.add('drag'); if (+r2.value < +r1.value) r1.value = r2.value; draw(); });
  $('reset').addEventListener('click', function () { bar.classList.remove('drag'); r1.value = 50; r2.value = 80; draw(); });
  document.querySelectorAll('input[name=cur]').forEach(function (i) { i.addEventListener('change', money); });

  $('dl').addEventListener('click', function () {
    $('after').innerHTML = '<p><strong>Your free budget is downloading.</strong> It covers one month. The Annual Budget covers all 12, with a checklist for your monthly bills.</p><a class="buy" href="https://payhip.com/b/QTSZP">Annual Budget, €9.90</a>';
    $('after').hidden = cur() === 'CHF'; // the paid files have no franc version
  });

  bar.classList.add('ready');
  requestAnimationFrame(function () { requestAnimationFrame(money); });
})();
