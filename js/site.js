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

// Startseite: Menüpunkt des sichtbaren Abschnitts hervorheben
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"], .nav-cta[href^="#"]'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var map = {};
  links.forEach(function (a) {
    var el = document.getElementById(a.getAttribute('href').slice(1));
    if (el) map[el.id] = a;
  });
  var ids = Object.keys(map);
  var visible = {};
  function update() {
    var current = ids.filter(function (id) { return visible[id]; })[0];
    // ganz oben: Home, ganz unten: Kontakt
    if (window.scrollY < 80 && map.home) current = 'home';
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) current = 'contact';
    if (!current) return;
    links.forEach(function (a) {
      var on = map[current] === a;
      if (a.classList.contains('nav-cta')) a.classList.toggle('is-current', on);
      else if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
    update();
  }, { rootMargin: '-40% 0px -55% 0px' });
  ids.forEach(function (id) { io.observe(document.getElementById(id)); });
  window.addEventListener('scroll', update, { passive: true });
})();
