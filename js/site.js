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

// Startseite: Menüpunkt des Abschnitts hervorheben, der gerade oben im Bild ist
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"], .nav-cta[href^="#"]'));
  var items = links.map(function (a) {
    return { link: a, el: document.getElementById(a.getAttribute('href').slice(1)) };
  }).filter(function (i) { return i.el; });
  if (!items.length) return;
  // Reihenfolge wie auf der Seite
  items.sort(function (x, y) { return x.el.getBoundingClientRect().top - y.el.getBoundingClientRect().top; });
  var ticking = false;
  function update() {
    ticking = false;
    var line = window.innerHeight * 0.3;
    var current = items[0];
    items.forEach(function (i) {
      // Oberkante des Inhalts, ohne den Innenabstand des Abschnitts
      var top = i.el.getBoundingClientRect().top + parseFloat(getComputedStyle(i.el).paddingTop || 0);
      if (top <= line) current = i;
    });
    // ganz unten: Kontakt
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = items.filter(function (i) { return i.el.id === 'contact'; })[0] || current;
    }
    items.forEach(function (i) {
      var on = i === current;
      if (i.link.classList.contains('nav-cta')) i.link.classList.toggle('is-current', on);
      else if (on) i.link.setAttribute('aria-current', 'true');
      else i.link.removeAttribute('aria-current');
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
