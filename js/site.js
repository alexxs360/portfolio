// Spraydosen in der Fusszeile: Klick sprüht eine kleine Farbwolke
(function () {
  var art = document.querySelector('.foot-art');
  if (!art) return;
  var colors = { 'dd-can1': '#a875f2', 'dd-can2': '#ffe02e', 'dd-can3': '#3fd69a' };
  art.querySelectorAll('.dd-can').forEach(function (can) {
    var key = Object.keys(colors).find(function (k) { return can.classList.contains(k); });
    can.addEventListener('click', function () {
      var box = art.getBoundingClientRect();
      var r = can.getBoundingClientRect();
      for (var i = 0; i < 3; i++) {
        var p = document.createElement('span');
        p.className = 'puff';
        p.style.setProperty('--c', colors[key]);
        p.style.left = (r.left - box.left + r.width / 2 + (Math.random() - .5) * 80) + 'px';
        p.style.top = (r.top - box.top + r.height / 2 + (Math.random() - .5) * 60) + 'px';
        p.style.animationDelay = (i * 0.08) + 's';
        art.appendChild(p);
        p.addEventListener('animationend', function () { this.remove(); });
      }
    });
  });
})();

// Knopf "Kopieren" neben der E-Mail-Adresse in der Fusszeile
(function () {
  if (!navigator.clipboard) return;
  document.querySelectorAll('.copy-mail').forEach(function (btn) {
    btn.hidden = false;
    var label = btn.textContent;
    var timer;
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.dataset.mail).then(function () {
        btn.textContent = 'Copied ✓';
        btn.classList.add('done');
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 2000);
      });
    });
  });
})();
