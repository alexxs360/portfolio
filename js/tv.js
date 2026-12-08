// Röhrenfernseher auf der Startseite: Kanäle wechseln, ein- und ausschalten
(function () {
  var tv = document.querySelector('.tv');
  if (!tv) return;
  var screen = tv.querySelector('.tv-screen');
  var osd = tv.querySelector('.tv-osd');
  var power = tv.querySelector('[data-act="power"]');
  var channels = tv.querySelectorAll('.ch');
  var count = channels.length;
  var ch = 1;
  var osdTimer;

  function showOsd(text) {
    osd.textContent = text;
    tv.classList.add('show-osd');
    clearTimeout(osdTimer);
    osdTimer = setTimeout(function () { tv.classList.remove('show-osd'); }, 1800);
  }

  function setChannel(n) {
    ch = ((n - 1 + count) % count) + 1;
    tv.dataset.ch = ch;
    channels.forEach(function (el, i) {
      var active = i + 1 === ch;
      el.setAttribute('aria-hidden', active ? 'false' : 'true');
      el.querySelectorAll('a').forEach(function (a) { a.tabIndex = active ? 0 : -1; });
    });
    // kurzes Rauschen beim Umschalten
    tv.classList.remove('switching');
    void screen.offsetWidth;
    tv.classList.add('switching');
    showOsd('CH 0' + ch);
  }

  tv.addEventListener('animationend', function (e) {
    if (e.animationName === 'tv-switch') tv.classList.remove('switching');
  });

  tv.querySelector('.tv-buttons').addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var on = tv.dataset.on === 'true';
    var act = btn.dataset.act;
    if (act === 'power') {
      tv.dataset.on = on ? 'false' : 'true';
      power.setAttribute('aria-pressed', on ? 'false' : 'true');
      if (!on) showOsd('CH 0' + ch);
      return;
    }
    if (!on) return;
    if (act === 'next') setChannel(ch + 1);
    if (act === 'prev') setChannel(ch - 1);
    if (act === 'info') showOsd('AF-TV · CH 0' + ch + ' · ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }));
  });
})();
