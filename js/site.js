// Knopf "Kopieren" neben der E-Mail-Adresse in der Fusszeile
(function () {
  if (!navigator.clipboard) return;
  document.querySelectorAll('.copy-mail').forEach(function (btn) {
    btn.hidden = false;
    var label = btn.textContent;
    var timer;
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.dataset.mail).then(function () {
        btn.textContent = 'Kopiert ✓';
        btn.classList.add('done');
        clearTimeout(timer);
        timer = setTimeout(function () { btn.textContent = label; btn.classList.remove('done'); }, 2000);
      });
    });
  });
})();
