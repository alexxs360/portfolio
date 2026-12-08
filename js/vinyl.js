// Schallplatte: frei drehbar (Maus/Finger) mit Schwung und berechnetem Licht.
// Eine feste Lichtquelle oben links bestimmt Glanzstreifen, Helligkeit und Schatten.
(function () {
  var wrap = document.querySelector('.vinyl');
  var tilt = wrap && wrap.querySelector('.vinyl-tilt');
  if (!tilt) return;
  var shadow = wrap.querySelector('.vinyl-shadow');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- kleine Quaternion-Mathematik ----
  function qMul(a, b) {
    return [
      a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
      a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
      a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
      a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]
    ];
  }
  function qAxis(x, y, z, ang) {
    var l = Math.hypot(x, y, z) || 1, s = Math.sin(ang / 2);
    return [Math.cos(ang / 2), x / l * s, y / l * s, z / l * s];
  }
  function qNorm(q) { var l = Math.hypot(q[0], q[1], q[2], q[3]); return q.map(function (v) { return v / l; }); }
  function qSlerp(a, b, t) {
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
    if (d < 0) { b = b.map(function (v) { return -v; }); d = -d; }
    if (d > 0.9995) return qNorm(a.map(function (v, i) { return v + (b[i] - v) * t; }));
    var th = Math.acos(d), s = Math.sin(th);
    var wa = Math.sin((1 - t) * th) / s, wb = Math.sin(t * th) / s;
    return a.map(function (v, i) { return v * wa + b[i] * wb; });
  }
  function qMat(q) { // 3x3, Zeilen
    var w = q[0], x = q[1], y = q[2], z = q[3];
    return [
      [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]
    ];
  }
  var D = Math.PI / 180;
  // Ausgangslage wie im CSS: rotateX(22) rotateY(-16) rotateZ(-6)
  var q0 = qMul(qMul(qAxis(1, 0, 0, 22 * D), qAxis(0, 1, 0, -16 * D)), qAxis(0, 0, 1, -6 * D));
  var q = q0.slice();

  // Licht (Bildschirm-Koordinaten: x rechts, y unten, z zum Betrachter)
  var L = (function () { var v = [-0.45, -0.75, 0.6], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (c) { return c / l; }); })();
  var H = (function () { var v = [L[0], L[1], L[2] + 1], l = Math.hypot(v[0], v[1], v[2]); return v.map(function (c) { return c / l; }); })();

  function render() {
    var m = qMat(q);
    tilt.style.transform = 'matrix3d(' + [
      m[0][0], m[1][0], m[2][0], 0,
      m[0][1], m[1][1], m[2][1], 0,
      m[0][2], m[1][2], m[2][2], 0,
      0, 0, 0, 1
    ].map(function (v) { return v.toFixed(5); }).join(',') + ')';

    // Normale der Vorderseite (Rückseite = Gegenrichtung)
    var n = [m[0][2], m[1][2], m[2][2]];
    var nl = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    var nh = n[0] * H[0] + n[1] * H[1] + n[2] * H[2];
    var front = n[2] >= 0;
    var diffuse = Math.max(0, front ? nl : -nl);
    var spec = Math.max(0, front ? nh : -nh);

    // Halbvektor in die Ebene der Platte projizieren -> Richtung des Glanzstreifens auf den Rillen
    var hx = m[0][0] * H[0] + m[1][0] * H[1] + m[2][0] * H[2];
    var hy = m[0][1] * H[0] + m[1][1] * H[1] + m[2][1] * H[2];
    var ang = Math.atan2(hy, hx) / D + 90; // conic-gradient: 0deg = oben, im Uhrzeigersinn
    var inPlane = Math.min(1, Math.hypot(hx, hy) * 1.6);

    var st = tilt.style;
    st.setProperty('--sa', ang.toFixed(1) + 'deg');
    st.setProperty('--sheen', (0.35 + 0.65 * inPlane).toFixed(3));
    st.setProperty('--sab', (-ang).toFixed(1) + 'deg'); // Rückseite ist gespiegelt
    st.setProperty('--shade', (0.55 * (1 - Math.max(0, nl))).toFixed(3));
    st.setProperty('--shade-b', (0.55 * (1 - Math.max(0, -nl))).toFixed(3));
    st.setProperty('--gxb', (50 - hx * 40).toFixed(1) + '%');
    st.setProperty('--glow', (0.35 * Math.pow(spec, 6)).toFixed(3));
    st.setProperty('--gx', (50 + hx * 40).toFixed(1) + '%');
    st.setProperty('--gy', (50 + hy * 40).toFixed(1) + '%');

    // Schatten: Umriss der Platte, vom Licht weg auf den Hintergrund geworfen
    if (shadow) {
      shadow.style.transform = 'translate(' + (-L[0] * 16).toFixed(1) + '%,' + (-L[1] * 16).toFixed(1) + '%) matrix(' +
        [m[0][0], m[1][0], m[0][1], m[1][1], 0, 0].map(function (v) { return v.toFixed(4); }).join(',') + ')';
      shadow.style.opacity = (0.55 + 0.45 * Math.abs(m[2][2])).toFixed(3);
    }
  }

  render();

  // ---- Musik: Klick (oder Enter/Leertaste) öffnet den Spotify-Player ----
  var col = wrap.closest('.vinyl-col');
  var player = col && col.querySelector('.vinyl-player');
  var frame = player && player.querySelector('.vinyl-player-frame');
  var hintText = col && col.querySelector('.vinyl-hint-text');
  var url = col ? (col.getAttribute('data-spotify') || '').trim() : '';
  function embedSrc(u) {
    var m = u.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|show)\/([A-Za-z0-9]+)/);
    return m ? 'https://open.spotify.com/embed/' + m[1] + '/' + m[2] + '?utm_source=generator&theme=0' : '';
  }
  function setOpen(open) {
    if (!player) return;
    if (open && !frame.firstChild) {
      var src = embedSrc(url);
      if (!src) return;
      var f = document.createElement('iframe');
      f.src = src; f.title = 'Spotify player'; f.loading = 'lazy';
      f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
      frame.appendChild(f);
    }
    player.hidden = !open;
    col.classList.toggle('is-open', open);
    wrap.setAttribute('aria-expanded', open ? 'true' : 'false');
    wrap.setAttribute('aria-label', open ? 'Hide music player' : 'Play music');
    if (hintText) hintText.textContent = open ? 'Press play in the player' : 'Click the record to play music';
  }
  if (url && player) {
    wrap.addEventListener('vinyl:tap', function () { setOpen(player.hidden); });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(player.hidden); }
    });
    player.querySelector('.vinyl-player-close').addEventListener('click', function () { setOpen(false); wrap.focus(); });
  } else {
    wrap.removeAttribute('role'); wrap.removeAttribute('tabindex'); wrap.removeAttribute('aria-label');
    wrap.removeAttribute('aria-controls'); wrap.removeAttribute('aria-expanded');
    wrap.setAttribute('aria-hidden', 'true'); wrap.style.cursor = 'grab';
  }

  if (reduce) {
    if (url && player) wrap.addEventListener('click', function () { setOpen(player.hidden); });
    return;
  }

  // ---- Ziehen mit Schwung ----
  var dragging = false, lastX = 0, lastY = 0, lastT = 0, vx = 0, vy = 0, idle = 0, running = false;
  var SENS = 0.6 * D; // Grad pro Pixel

  function rotateBy(dx, dy) {
    var ang = Math.hypot(dx, dy) * SENS;
    if (ang < 1e-5) return;
    q = qNorm(qMul(qAxis(-dy, dx, 0, ang), q));
  }

  function loop(t) {
    if (!dragging) {
      if (Math.abs(vx) + Math.abs(vy) > 0.02) {
        rotateBy(vx, vy);
        vx *= 0.94; vy *= 0.94;
        idle = t;
      } else if (t - idle > 1200) {
        q = qSlerp(q, idlePose(t), 0.03); // sanft zurück in die Eigenbewegung
      }
    }
    render();
    if (visible || dragging) requestAnimationFrame(loop);
    else running = false;
  }
  function start() { if (!running) { running = true; requestAnimationFrame(loop); } }

  // Eigenbewegung: langsames, ruhiges Schwenken um die Ausgangslage
  function idlePose(t) {
    var s = t / 1000;
    var yaw = s * 18 * D + Math.sin(s * 0.42) * 12 * D; // eine ganze Drehung in 20 s
    var pitch = Math.sin(s * 0.33 + 1.3) * 14 * D;
    var roll = Math.sin(s * 0.21 + 0.6) * 5 * D;
    return qMul(qMul(qMul(qAxis(0, 1, 0, yaw), qAxis(1, 0, 0, pitch)), qAxis(0, 0, 1, roll)), q0);
  }

  // nur animieren, solange die Platte sichtbar ist
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (visible) start();
    }).observe(wrap);
  }
  idle = -1e9;
  q = idlePose(performance.now());
  start();

  var downX = 0, downY = 0, downT = 0;
  wrap.addEventListener('pointerdown', function (e) {
    downX = e.clientX; downY = e.clientY; downT = performance.now();
    dragging = true; vx = vy = 0;
    lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
    wrap.classList.add('is-dragging');
    wrap.setPointerCapture(e.pointerId);
    start();
  });
  wrap.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY, now = performance.now();
    rotateBy(dx, dy);
    var dt = Math.max(8, now - lastT);
    vx = dx / dt * 16; vy = dy / dt * 16; // Pixel pro Frame
    lastX = e.clientX; lastY = e.clientY; lastT = now;
  });
  function end() {
    if (!dragging) return;
    dragging = false; idle = performance.now();
    wrap.classList.remove('is-dragging');
    if (performance.now() - lastT > 80) { vx = vy = 0; }
  }
  wrap.addEventListener('pointerup', function (e) {
    var moved = Math.hypot(e.clientX - downX, e.clientY - downY);
    var quick = performance.now() - downT < 400;
    end();
    if (moved < 6 && quick) wrap.dispatchEvent(new CustomEvent('vinyl:tap'));
  });
  wrap.addEventListener('pointercancel', end);
})();
