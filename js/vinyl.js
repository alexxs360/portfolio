// Schallplatte: neigt sich leicht in Richtung Maus
(function () {
  var tilt = document.querySelector('.vinyl-tilt');
  if (!tilt || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover)').matches) return;
  var frame;
  window.addEventListener('mousemove', function (e) {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      var x = e.clientX / window.innerWidth - 0.5;
      var y = e.clientY / window.innerHeight - 0.5;
      tilt.style.setProperty('--rx', (x * 14).toFixed(2) + 'deg');
      tilt.style.setProperty('--ry', (-y * 10).toFixed(2) + 'deg');
    });
  }, { passive: true });
})();
