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
