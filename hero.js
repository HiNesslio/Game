// Ink and cel-shaded swordsman. All dimensions are relative to the planted feet.
(function () {
  'use strict';
  const ink = '#100f1c',
    shadow = '#1b1a2b',
    steel = '#393952',
    glint = '#676784';
  const gilt = '#eaa44c',
    gold = '#ffdf87',
    rust = '#9c4923';
  const red = '#e61c1b',
    wine = '#8b0b22',
    hot = '#ff6030';
  const white = '#fffcef',
    ash = '#a6abc2',
    cool = '#6d718f';
  const { sin, cos, atan2, hypot, PI } = Math;
  const clamp = (a) => Math.min(1, Math.max(0, a));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(t, a, b) {
    t = clamp((t - a) / (b - a));
    return t * t * (3 - 2 * t);
  }
  // Paths shared between the portrait, the theatre and moving limbs.
  const parts = new Map();
  function art(c) {
    function draw(d, fill, stroke, width) {
      let p = d;
      if (typeof d === 'string') {
        p = parts.get(d);
        if (!p) parts.set(d, (p = new Path2D(d)));
      }
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = width;
        c.stroke(p);
      }
    }
    return {
      f: (fill, d) => draw(d, fill),
      p: (fill, d, width = 2.45, stroke = ink) => draw(d, fill, stroke, width),
      l: (color, width, d) => draw(d, null, color, width),
      dot: (color, x, y, r) => {
        c.beginPath();
        c.arc(x, y, r, 0, 2 * PI);
        c.fillStyle = color;
        c.fill();
      },
      at: (x, y, r = 0, sx = 1, sy = 1) => {
        c.save();
        c.translate(x, y);
        if (r) c.rotate(r);
        if (sx !== 1 || sy !== 1) c.scale(sx, sy);
      },
      end: () => c.restore(),
    };
  }

  function pony(a, t, v) {
    const { p, f, l, at, end } = a;
    at(-19, -16, 0.09 * sin(t * 3.9) + 0.065 * sin(t * 9) * v - 0.1 * v);
    p(
      white,
      'M2 5 Q-15 5 -19 2 L-17 6 Q-24 4 -31 0 Q-41 -5 -56 2 Q-48 -10 -38 -11 Q-48 -12 -52 -8 Q-43 -19 -29 -18 L-35 -22 Q-14 -24 1 -9 L-1 -14 Q5 -9 2 5Z',
    );
    f(
      ash,
      'M1 3 Q-10 0 -17 -6 L-12 -1 L-24 -5 Q-35 -10 -49 -2 Q-45 -6 -36 -9 Q-44 -9 -47 -7 Q-34 -16 -13 -7 L-20 -13 Q-5 -9 1 -5Z',
    );
    f(
      cool,
      'M0 4 Q-6 5 -15 2 L-11 2 L-21 -1 L-19 3 Q-32 -7 -44 -3 Q-31 -9 -19 -3 L-22 -7 L-9 -1 L-12 -5 L1 -2Z',
    );
    f(ink, 'M-29 -19 Q-16 -17 -9 -10 L-14 -12 Q-21 -17 -29 -19 M-59 -3 Q-51 -16 -37 -16 Q-49 -14 -59 -3');
    p(red, 'M-6 -11 L1 -13 L6 -1 L-4 5 L-10 0Z', 1.8);
    l(gold, 1.6, 'M-6 0L-2 -9');
    end();
  }

  // Head centred on the cheek, with the eyes angled towards the opponent.
  function head(c, a) {
    const { p, f, l, dot } = a;
    p('#bb6344', 'M-20 -10 L13 -17 L20 -4 L20 3 L23 7 L21 10 L19 18 L12 22 L-13 14Z');
    f('#ffbd77', 'M-2 0 L19 -5 L19 4 L22 7 L12 9 L0 6Z');
    f('#803932', 'M-12 3 L12 -4 L4 8 L2 13 L-14 7Z');
    // Sharp brow, amber light and one white-hot reflection.
    p(ink, 'M3 -4 L19 1 L16 5 Q11 9 7 6Z', 1.25);
    c.save();
    c.shadowBlur = 5;
    c.shadowColor = '#ff5600';
    f('#ff5a00', 'M4 -2 L18 2 L16 5 Q7 9 4 -2Z');
    f('#ffcf39', 'M6 0 L17 2 Q16 5 12 5 Q8 5 6 0Z');
    c.restore();
    f('#fffee6', 'M11 1 L16 2 L15 4 L13 5Z');
    f('#5e1b09', 'M13.6 1.7 L15.6 2.1 L14.4 4.9Z');
    dot(white, 11, 2.4, 0.95);
    l(ink, 1.1, 'M5 -4 L19 1 M10 8 L4 6');
    p(shadow, 'M-11 5 L3 9 L14 9 L21 6 L23 9 L20 18 L15 22 L-5 18 L-14 10Z', 1.9);
    f(steel, 'M-6 8 L10 11 L21 8 L19 11 L9 14 L12 12Z');
    f(ink, 'M3 12 L15 15 L21 9 L19 17 L14 21 L-3 17Z');
    f(gilt, 'M20 10 L19 14 L15 18 L16 15 L9 14 L16 14Z M10 16 L14 17 L13 19Z');
    // Layered white locks. Reserve the lower right for the eye.
    p(
      ash,
      'M-16 16 L-24 12 L-21 9 L-30 4 L-24 1 L-34 -6 L-25 -7 L-31 -17 L-22 -14 L-25 -24 L-16 -20 L-12 -30 L-6 -25 L0 -33 L3 -27 Q11 -31 18 -29 L13 -23 Q22 -24 29 -21 L23 -17 L32 -13 L25 -11 L29 -4 L23 -6 L24 1 L13 -6 L1 0 L-8 8 L-10 15 L-13 11Z',
      2.6,
    );
    f(
      cool,
      'M-31 -5 L-17 -5 L-23 -13 L-3 -6 L7 -12 L10 -5 L-5 6 L-10 14 L-14 8 L-16 13 L-20 10 L-17 6 L-27 5 L-20 1Z',
    );
    f(ink, 'M-26 4 L-13 2 L-18 10 L-13 6 L-10 13 L-8 7 L-4 8 L5 -8 L-14 -1Z');
    p(
      '#e1e1e7',
      'M-21 -3 L-26 -11 L-20 -8 L-25 -21 L-15 -17 L-11 -29 L-7 -21 L1 -30 L1 -25 L14 -28 L9 -22 L24 -22 L17 -17 L30 -13 L22 -11 L27 -4 L13 -9 L16 -3 L11 -5 L5 4 L4 -2 L-3 10 L-4 3 L-10 9 L-7 0 L-16 4 L-13 -2 L-19 0Z',
      1.6,
    );
    f(
      white,
      'M-24 -20 L-12 -14 L-11 -24 L-8 -20 L0 -29 L0 -24 L13 -27 L7 -20 L22 -21 L15 -16 L28 -13 L17 -12 L22 -7 L8 -13 L6 -8 L4 -12 L0 -6 L-1 -10 L-7 -7 L-6 -11 L-16 -7 L-14 -12 L-19 -9Z',
    );
    f(
      ash,
      'M-5 1 L3 -7 L0 1 L8 -8 L6 1 L4 -4 L-2 7 L-2 1 L-9 7Z M14 -16 L22 -13 L16 -13 L24 -6 L11 -12 L13 -6 L7 -7 L10 -12 L3 -6 L6 -14 L9 -12Z',
    );
    f(
      ink,
      'M-25 -18 L-17 -11 L-20 -12Z M-7 -23 L-9 -16 L-10 -21Z M-1 -20 L9 -25 L4 -21Z M-18 -1 L-6 -7 L-9 -4Z M-3 1 L6 -9 L2 -2Z M14 -16 L25 -18 L19 -16Z M19 -10 L13 -13 L16 -10Z M11 -8 L7 -1 L8 -6Z',
    );
    // Ear and a small hanging talisman.
    p('#ce7240', 'M-8 4 Q-16 -3 -14 6 Q-10 14 -6 10Z', 1.6);
    f('#753439', 'M-12 4 Q-9 4 -9 9Z');
    p(gold, 'M-10 9 L-8 11 L-10 14 L-12 11Z', 1.2);
    l(gilt, 1.5, 'M-10 13 L-11 18');
    f(red, 'M-11 16 L-10 23 L-15 21Z');
  }

  function wrap(a) {
    const { p, f } = a;
    p(wine, 'M-21 6 L-25 0 L-22 -7 L-10 -4 L8 -2 L18 -6 L20 -3 L17 4 L18 7 L9 12 L-9 8 L-16 10Z', 2.1);
    f(red, 'M-21 4 L-16 0 L-23 -3 L-22 -6 L9 -1 L18 -5 L17 0 L9 5 L-12 2 L1 6Z');
    f(hot, 'M-22 -6 L8 -2 L-4 -1 L-11 -1Z M5 0 L18 -5 L16 -2Z M-18 0 L9 5 L-8 3Z');
    f('#620b1b', 'M-19 5 L9 7 L17 4 L8 10Z');
  }

  function tails(a, t, v) {
    const { p, f, at, end } = a;
    at(-8, -39, 0.1 - 0.048 * cos(5 * t) + 0.055 * v * sin(13 * t), 1 + v * 0.12, 1);
    // Split raw silk with hand cut ends.
    at(-17, -4, 0.04 * cos(t * 4) + 0.05 * v);
    p(wine, 'M-3 6 Q-25 14 -50 -5 Q-67 -18 -88 -11 L-76 -21 L-96 -16 Q-78 -32 -54 -20 L-20 -6 L2 -3Z');
    f(red, 'M-9 -2 Q-20 5 -43 -6 Q-57 -16 -74 -17 Q-55 -21 -45 -13Z');
    end();
    p(
      red,
      'M7 -5 Q-7 -12 -18 -9 Q-33 -8 -50 -22 Q-65 -34 -83 -32 Q-95 -30 -115 -41 Q-113 -35 -102 -31 L-116 -32 L-101 -26 L-123 -22 Q-104 -17 -89 -20 Q-73 -24 -59 -12 Q-34 12 -14 7 L6 4Z',
    );
    f(
      wine,
      'M-6 1 Q-27 5 -53 -17 Q-64 -27 -83 -26 Q-105 -26 -115 -23 Q-101 -19 -85 -22 Q-70 -25 -56 -11 Q-30 13 -10 4Z M-32 -5 L-12 -6 L-18 -2Z',
    );
    f(
      hot,
      'M-106 -35 Q-90 -28 -72 -30 Q-62 -30 -47 -18 Q-67 -28 -80 -27 Q-92 -25 -106 -35Z M-52 -18 Q-28 -6 -14 -8 Q-29 -2 -52 -18Z',
    );
    end();
  }

  function sword(c, a, t, fire) {
    const { p, f, l, dot } = a;
    p(steel, 'M-25 -3 L19 -4 L20 4 L-23 3 L-26 6 L-33 3 L-33 -3 L-26 -6Z');
    f(gilt, 'M-32 -3 L-26 -5 L-23 -2 L-26 4 L-32 2Z M-21 -3 L-18 -3 L-18 3 L-21 3Z');
    f(ink, 'M-30 -1 L-27 -3 L-25 0 L-28 2Z');
    l('#b73224', 2, 'M-17 -3L-14 3M-12 -3L-9 3M-7 -3L-4 3M-2 -3L1 3 M3 -3 L6 3 M8 -3L11 3');
    // Distinct cleaver with a clipped point and one long polished edge.
    p(
      '#313146',
      'M14 -11 L28 -15 L101 -15 L105 -12 L108 -15 L126 -15 L152 -17 L143 0 L136 7 L136 12 L85 12 L82 10 L77 12 L43 12 L40 16 L26 12 L16 8Z',
      3.1,
    );
    f('#11101d', 'M20 -10 L116 -11 L142 -14 L133 -4 L128 -3 L126 7 L61 8 L46 6 L34 11 L16 4Z');
    f(
      '#51506e',
      'M50 -10 L77 -10 L74 -8 L64 -8 L78 -6 L90 -10 L120 -11 L107 -6 L119 -6 L124 -8 L138 -11 L127 -5 L95 -5 L72 -3 L51 -6Z',
    );
    f(
      '#817d91',
      'M20 -10 L29 -15 L101 -15 L104 -12 L114 -14 L131 -14 L151 -16 L131 -10 L69 -9 L71 -11 L38 -8Z',
    );
    f(
      white,
      'M23 -10 L29 -15 L101 -15 L100 -14 L69 -13 L64 -11 L61 -13 L50 -10Z M114 -14 L150 -16 L139 -13 L123 -13 L109 -11Z',
    );
    f('#3b3a51', 'M30 8 L72 8 L76 6 L113 7 L125 3 L125 -3 L144 -10 L134 4 L134 10 L84 10 L80 8 L45 10Z');
    f(
      '#f2d49b',
      'M128 0 L135 -5 L150 -15 L141 -1 L135 4 L136 10 L127 10 L132 8 L133 3 L142 -9Z M55 10 L79 9 L76 11 L48 11Z M90 10 L119 10 L106 11Z',
    );
    const flare =
      'M23 -2 L49 -6 L44 -2 L68 -1 L57 1 L69 1 L79 -2 L117 -2 L137 -9 L116 1 L125 2 L90 2 L76 6 L81 2 L65 3 L49 6 L53 3 L24 6Z';
    c.save();
    c.shadowColor = fire;
    c.shadowBlur = 5 + sin(t * 5) * 1.6;
    f(fire, flare);
    c.restore();
    f(
      '#fff4b4',
      'M26 0 L44 -4 L40 0 L58 -1 L41 2 L44 3 L25 3Z M57 3 L85 -1 L112 0 L85 1 L80 3 L82 1Z M113 0 L128 -5 L119 -1Z',
    );
    f(ink, 'M83 -2 L88 -3 L83 0Z M60 6 L71 1 L65 6Z M100 -4 L103 -1 L95 -3Z');
    // Gold and black dragon hilt, glowing jewel.
    p(
      rust,
      'M9 -5 L8 -14 L3 -22 L17 -18 L23 -13 L42 -11 L34 -6 L31 -6 L21 -1 L32 4 L43 9 L24 9 L14 15 L12 22 L6 14 L8 6Z',
      2.6,
    );
    f(
      gilt,
      'M5 -21 L15 -17 L21 -11 L40 -11 L30 -8 L18 -8 L12 -15 L11 -6 L11 -12Z M7 13 L14 7 L36 8 L22 9 L12 18Z',
    );
    f(gold, 'M5 -21 L16 -16 L20 -11 L14 -14 L12 -13Z M24 -11 L40 -11 L34 -9 L21 -9Z M8 14 L14 13 L12 19Z');
    p('#282239', 'M7 -6 L15 -10 L27 -2 L30 0 L19 4 L15 9 L6 6Z', 1.5);
    p(gold, 'M7 0 L15 -8 L25 -1 L16 7Z', 1.3);
    f(ink, 'M10 0 L16 -5 L21 -1 L16 5Z');
    dot(fire, 15.7, 0, 3.1);
    dot(white, 15, -0.5, 1.4);
  }

  // A hand-painted four-point glint expands once the charge reaches its cue.
  function glintAt(a, x, y, power, t, color) {
    if (power < 0.01) return;
    const pulse = power * (0.86 + 0.14 * sin(t * 16));
    a.at(x, y, -0.15, pulse, pulse);
    a.f(color + '59', 'M-28 0L-5 -4L0 -20L5 -4L28 0L5 4L0 20L-5 4Z');
    a.f(white, 'M-24 0L-2 -1.9L0 -16L2 -1.9L24 0L2 1.9L0 16L-2 1.9Z');
    a.dot(white, 0, 0, 3.4);
    a.dot(gold, -9, -6, 1.5);
    a.dot(gold, 9, 7, 1.8);
    a.end();
  }

  function katana(a, fire, sheathed = false) {
    const { p, l, f, dot } = a;
    // Woven grip and silver hamon along the curved edge.
    p(shadow, 'M-32 -5 L11 -4 L11 4 L-32 5Z');
    f(red, 'M-27 0 L-23 -4 L-19 0 L-23 4Z M-18 0 L-14 -4 L-10 0 L-14 4Z M-9 0 L-5 -4 L-1 0 L-5 4Z');
    f(gold, 'M-32 -4 L-28 -4 L-28 4 L-32 4Z M4 -4 L9 -4 L9 4 L4 4Z');
    if (!sheathed) {
      p('#595a80', 'M12 -6 Q81 -5 128 -18 Q122 -8 111 -4 Q78 5 12 6Z', 2.8);
      f('#c9d8ff', 'M22 -1 Q81 -2 124 -15 L117 -10 Q88 -2 48 1 L27 3Z');
      f(white, 'M21 2 Q83 2 119 -12 L125 -16 Q121 -7 104 -3 Q70 5 20 6Z');
      f(ink, 'M21 -5 Q75 -4 112 -13 L93 -8 L102 -8 L72 -4 L81 -4 L57 -1 L61 -3 L21 1Z');
      f(fire, 'M18 -5 L44 -4 L40 -2 L65 -4 L59 -2 L95 -8 L86 -5 L111 -11 Q86 -3 45 0 L47 -2 L18 2Z');
      l(white, 1.25, 'M50 -4 L45 1 M93 -11 L90 -5');
      p(gilt, 'M12 -6 L24 -6 L20 5 L12 6Z', 1.8);
      f(gold, 'M14 -5 L22 -5 L20 -1 L14 1Z');
    }
    p(rust, 'M6 -10 L12 -14 L17 -10 L14 -5 L14 6 L16 10 L11 14 L6 10 L8 4 L8 -5Z');
    l(gold, 2.1, 'M7 -9 L11 -12 L15 -10 M8 9 L11 12 L14 10 M10 -6 L10 6');
    dot(ink, 11, 0, 4);
    dot(fire, 11, 0, 2.65);
    dot(white, 10, -1, 0.95);
  }

  function scabbard(a) {
    const { p, f, l } = a;
    p(shadow, 'M12 -5 Q-57 -5 -107 -14 L-113 -9 L-110 -4 Q-59 7 12 5Z');
    f(steel, 'M7 -3 Q-54 -3 -101 -11 L-101 -8 Q-66 -2 7 1Z');
    f(
      gilt,
      'M-111 -9 L-107 -13 L-100 -12 L-103 -4 L-109 -5Z M-99 -11 L-96 -11 L-99 -4 L-101 -4Z M-47 -5 L-43 -5 L-46 3 L-50 2Z',
    );
    l(gold, 1.7, 'M-109 -9 L-105 -11 L-103 -10 M-95 -10 L-70 -7');
    f(gilt, 'M-92 -6 L-85 -8 L-81 -5 L-65 -4 L-71 -2 L-84 -4 Z M-62 -4 L-59 -5 L-55 -3 L-60 -2Z');
    l(wine, 2, 'M-70 -7 L-72 0 M-66 -7 L-68 0');
    p(wine, 'M-45 -5 L-34 -7 L-29 5 L-43 7 L-38 13 L-59 19 L-50 10 L-54 12Z', 1.9);
    f(red, 'M-43 -4 L-36 -6 L-34 -3 L-44 2 L-48 11 L-54 15Z');
  }

  function shortBlade(a, fire) {
    const { p, f, l, dot } = a;
    p(wine, 'M-18 -3 L10 -4 L11 4 L-18 3Z');
    l(gold, 2.4, 'M-16 -2 L-16 2 M-12 -2 L-9 2');
    p(steel, 'M9 -6 L26 -9 L24 -6 L48 -9 L46 -6 L80 -14 L74 -3 L55 6 L23 10 L10 4Z', 2.8);
    f('#9697be', 'M26 -8 L24 -4 L42 -7 L40 -3 L75 -12 L63 -5 L41 -1 L33 -3 L27 1 L18 -2Z');
    f(ink, 'M16 -3 L40 -5 L35 -1 L76 -11 L61 -3 L38 5 L24 6Z');
    f(white, 'M19 3 L35 6 L38 3 L49 3 L66 -3 L78 -12 L73 -3 L55 6 L23 10Z');
    f(fire, 'M15 -3 L31 0 L44 -3 L41 0 L69 -7 L57 -1 L34 4 L35 1 L27 5Z');
    f('#fff0b9', 'M17 -1 L30 2 L24 2Z M41 1 L59 -2 L48 1Z');
    p(gilt, 'M4 -13 L14 -11 L22 -5 L16 -1 L25 10 L11 8 L3 15 L7 4 L8 -6Z', 2);
    f(rust, 'M8 -10 L17 -6 L11 0 L16 5 L8 9 L10 2Z');
    l(gold, 1.45, 'M6 -12 L14 -9 M8 10 L12 6 L19 8');
    dot(ink, 12, 0, 4.7);
    dot(fire, 12, 0, 3);
    dot(white, 11, -1, 1.25);
  }

  function quiver(a) {
    const { p, f, l, at, end } = a;
    at(-16, -11, -1.14, 0.82, 0.94);
    for (let j = -1; j <= 1; j++) {
      at(j * 6, -32 + j * 4, 0.14 * j);
      l(ink, 5, 'M0 8 L0 -44');
      l(gold, 2, 'M0 8 L0 -44');
      p(red, 'M-4 -44 L0 -41 L4 -44 L4 -33 L0 -24 L-4 -33Z', 1.9);
      l('#ffd496', 1.5, 'M0 -41 L0 -27');
      end();
    }
    p(shadow, 'M-9 8 L-14 -43 L14 -43 L9 8Z');
    f(steel, 'M0 6 L-3 -40 L10 -40 L3 6Z');
    p(rust, 'M-14 -47 L14 -47 L14 -39 L0 -34 L-14 -39Z', 1.9);
    l(gold, 2, 'M-12 -44 L12 -44 M-10 -13 L10 -13 M-10 -17 L10 -17');
    p(gilt, 'M-8 -28 L0 -34 L8 -28 L0 -21Z', 1.5);
    f(ink, 'M-4 -28 L0 -31 L4 -28 L0 -24Z');
    end();
  }

  // A matched pair of recurve limbs, each hinged around its grip.
  function limb(a, fire) {
    const { p, f, l, dot } = a;
    p(
      steel,
      'M-4 -6 L-6 -20 L-17 -39 L-25 -47 L-26 -58 L-21 -67 L-19 -55 L-11 -48 L-12 -52 L1 -38 L10 -20 L5 -4Z',
      2.7,
    );
    f(gilt, 'M-24 -55 L-21 -64 L-20 -54 L-14 -47 L-18 -45 L-24 -50Z M-17 -41 L-12 -46 L-8 -42 L-13 -36Z');
    f(gold, 'M-23 -56 L-21 -61 L-20 -54 L-18 -50 L-21 -51Z M-17 -41 L-13 -45 L-12 -43 L-15 -40Z');
    f('#79769f', 'M-9 -47 L1 -37 L9 -19 L5 -14 L-1 -31Z');
    f(ink, 'M-13 -37 L-10 -40 L4 -24 L1 -10 L-3 -16 L-4 -27Z');
    f(fire, 'M-9 -40 L3 -26 L-1 -27 L5 -18 L-2 -21 L-2 -28Z');
    l(white, 1.5, 'M-4 -33 L0 -28');
    p(gilt, 'M-6 -6 L-9 -16 L-4 -12 L4 -16 L13 -25 L11 -13 L5 -8 L5 -5Z', 1.9);
    f(rust, 'M-6 -11 L4 -11 L10 -17 L9 -14 L4 -9 L-4 -8Z');
    f(gold, 'M5 -15 L11 -22 L10 -18 L6 -13Z');
    dot(ink, 1, -13, 5);
    dot(fire, 1, -13, 3.4);
    dot(white, 0, -14, 1.5);
  }

  function arrow(a, fire) {
    const { p, f, l } = a;
    l(ink, 4.6, 'M-4 0 L71 0');
    l(gold, 2, 'M-4 0 L71 0');
    p(red, 'M-7 -5 L5 -5 L13 0 L5 5 L-7 5 L-4 0Z', 1.8);
    l(white, 1.3, 'M-6 0 L12 0');
    p(fire, 'M60 -7 L80 0 L60 7 L63 0Z', 2);
    f(white, 'M64 -4 L78 0 L65 0Z');
    l(gilt, 2.1, 'M59 -2 L59 2 M55 -2 L55 2');
  }

  function armor(a) {
    const { p, f, l, dot } = a;
    p(shadow, 'M-17 -28 L-11 -40 L12 -42 L25 -29 L22 -20 L17 -6 L26 6 L-20 12 L-13 -5Z', 3);
    f(steel, 'M-10 -34 L8 -36 L20 -31 L24 -26 L9 -25 L4 -20 L-4 -22 L-5 -27Z');
    f(ink, 'M24 -25 L17 -16 L7 -19 L2 -14 L-7 -18 L-4 -24 L8 -22Z M-11 -13 L4 -7 L14 -9 L12 4 L-14 3Z');
    l(glint, 1.3, 'M-3 -29 L8 -25 L20 -27 M-4 -18 L7 -15 L19 -18');
    p(gilt, 'M-3 -35 L4 -25 L24 -32 L23 -25 L4 -19 L-8 -26Z', 1.7);
    f(rust, 'M-6 -29 L4 -22 L23 -28 L20 -25 L4 -20Z');
    // Flared thigh plates.
    p(shadow, 'M-15 -10 L18 -11 L30 1 L23 7 L20 4 L14 17 L-5 15 L-9 8 L-15 14 L-33 11 L-25 1Z');
    f(steel, 'M-14 -6 L-10 -3 L-16 11 L-29 10Z M-4 -6 L15 -6 L14 12 L0 13Z M15 -5 L25 -2 L28 2 L23 5Z');
    l(ink, 2, 'M-22 3 L-10 6 M-18 -1 L-9 1 M-6 6 L17 5 M-5 1 L17 0');
    l(gilt, 1.6, 'M-30 10 L-16 13 L-13 9 M-4 11 L-2 14 L12 14 L16 10 M23 5 L28 1');
    dot(gilt, 10, 8, 1.15);
    dot(gilt, 1, 9, 1.15);
    p(wine, 'M-18 -15 L-5 -12 L18 -15 L21 -7 L7 -3 L-19 -6Z', 2);
    f(red, 'M-18 -13 L-7 -11 L17 -14 L18 -11 L3 -7 L-15 -8Z');
    l(hot, 1.5, 'M-11 -10 L8 -10 L15 -12');
    p(gilt, 'M-1 -10 L6 -15 L12 -9 L6 -3Z', 1.9);
    f(ink, 'M3 -10 L6 -12 L10 -9 L6 -6Z');
    dot(gold, 6, -9.5, 1.5);
  }

  function shoulder(a) {
    const { p, f, l, dot } = a;
    p(steel, 'M-12 -4 L0 -9 L10 -4 L6 7 L8 11 L-6 16 L-16 11 L-14 5 L-17 3Z');
    f(ink, 'M4 -4 L5 1 L-8 7 L-16 3 L-14 8 L-6 11 L5 6 L7 10 L-7 15 L-14 11 L-8 5 L-5 -1Z');
    l(gilt, 1.7, 'M-14 9 L-7 12 L6 8');
    p(shadow, 'M-17 1 L-13 -7 L-4 -11 L6 -8 L11 -1 L-6 6Z', 1.9);
    f(steel, 'M-15 0 L-12 -6 L-4 -10 L6 -7 L-6 -1 L-7 4Z');
    f(glint, 'M-13 -5 L-4 -10 L5 -7 L-5 -6 L-9 -3Z');
    l(gilt, 1.9, 'M-15 1 L-7 4 L9 -1');
    p(gold, 'M-9 -2 L-5 -7 L0 -5 L-3 1Z', 1.1);
    dot(ink, -5, -3, 1.4);
    dot(gold, 3, -4, 1.15);
  }

  function arm(a, x, y, hx, hy, sign, elbow) {
    const { p, f, l, at, end } = a;
    let dx = hx - x,
      dy = hy - y,
      len = Math.max(1, hypot(dx, dy));
    let offset = sign * Math.sqrt(Math.max(0, 18 * 18 - len * len * 0.25));
    let ex = (x + hx) * 0.5 - (dy * offset) / len,
      ey = (y + hy) * 0.5 + (dx * offset) / len;
    if (elbow) [ex, ey] = elbow;
    at(x, y, atan2(ey - y, ex - x), hypot(ex - x, ey - y) / 18, 1);
    p(shadow, 'M-4 -8 L10 -9 L22 -6 L24 3 L16 9 L12 7 L6 9 L-4 5Z');
    f(steel, 'M3 -7 L12 -7 L8 -1 L20 -5 L10 2 L-3 1Z');
    end();
    at(ex, ey, atan2(hy - ey, hx - ex), hypot(hy - ey, hx - ex) / 18, 1);
    p(steel, 'M-4 -9 L4 -7 L13 -7 L18 -6 L18 6 L1 8 L-5 6Z', 2.3);
    f(ink, 'M-3 1 L8 -3 L6 0 L16 -4 L16 4 L2 7 L-3 6Z');
    l(glint, 1.5, 'M0 -5 L3 -2 L8 -3');
    l(gilt, 2, 'M9 -5 L12 5 M-1 -6 L-2 4');
    end();
  }

  function glove(a, x, y, r) {
    const { p, f, l, at, end } = a;
    at(x, y, r);
    p('#343145', 'M-6 -4 L-3 -7 L6 -6 L8 -2 L7 5 L0 7 L-6 4Z', 2.2);
    f(ink, 'M-6 1 L-1 -1 L7 2 L6 5 L-1 6Z');
    l(glint, 1.6, 'M-2 -5 L3 -4 L4 -2');
    l(gilt, 1.35, 'M-3 1 L-3 4 M1 1 L1 4 M4 1 L4 3');
    end();
  }

  function leg(a, x, y, fx, fy, lean, far) {
    const { p, f, l, at, end } = a;
    let dx = fx - x,
      dy = fy - y,
      bend = Math.sqrt(Math.max(12, 25 * 25 - (dx * dx + dy * dy) / 4));
    let kx = (x + fx) * 0.5 + bend * lean,
      ky = (y + fy) * 0.5 - 0.3 * dx * lean;
    at(x, y, atan2(ky - y, kx - x), hypot(kx - x, ky - y) / 25, far ? 0.9 : 1);
    p(shadow, 'M-6 -10 L8 -14 L14 -12 L22 -12 L30 -6 L31 3 L26 12 L23 10 L15 14 L4 12 L-6 10Z', 2.6);
    f(steel, 'M-2 -10 L10 -12 L19 -8 L24 -9 L16 -4 L26 1 L12 -1 L3 -5Z');
    f(ink, 'M-1 0 L16 2 L13 6 L24 3 L16 11 L0 10Z');
    end();
    at(kx, ky, atan2(fy - ky, fx - kx), hypot(fx - kx, fy - ky) / 23, 1);
    p('#2a2839', 'M0 -9 L14 -6 L23 -6 L23 6 L12 7 L0 9 L-6 4 L-4 -5Z', 2.5);
    f(ink, 'M-4 2 L12 -2 L9 2 L17 -2 L21 5 L11 5 L0 7Z');
    f(glint, 'M-2 -8 L10 -6 L2 -5 L-3 -4Z');
    l(gilt, 1.65, 'M4 -7 L8 0 L6 7 M16 -5 L17 5');
    end();
    at(fx, fy, fy < -10 ? 0.31 : 0);
    p(ink, 'M-6 -3 L6 -3 L10 1 L16 3 L17 6 L-7 6Z', 1.9);
    f(steel, 'M3 -1 L8 1 L14 3 L9 3 L4 2 L-4 3Z');
    l(gilt, 1.45, 'M-5 -1 L3 0 L5 2');
    end();
  }

  function drawPortrait(c) {
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const a = art(c);
    c.translate(-8, -4);
    c.scale(1.57, 1.57);
    pony(a, 0, 0);
    head(c, a);
    a.at(-5, 20, -0.19, 1.36, 1.25);
    wrap(a);
    a.end();
    c.restore();
  }

  function torso(c, a, t, run, lean, drive, breath) {
    armor(a);
    face(c, a, t, run, lean, drive, breath);
  }

  function face(c, a, t, run, lean, drive, breath) {
    // Face is kept stable while the shoulders pitch.
    a.at(11, -57, -lean * 0.65 + drive * 0.17 + 0.03 * breath);
    pony(a, t, run);
    head(c, a);
    a.end();
    a.at(6, -37, -0.03);
    wrap(a);
    a.end();
  }

  function frontArm(a, x, y, drive, wind, elbow) {
    const sx = -8 + 15 * drive,
      sy = -28;
    arm(a, sx, sy, x, y, 1, elbow);
    a.at(sx, sy, -0.12 - 0.45 * wind + 0.24 * drive);
    shoulder(a);
    a.end();
  }

  // The end of the guard is frame zero of both possible follow-throughs.
  // Brace, opening and cut are weights in a single blend with the resting pose.
  function guardPose(phase, u) {
    if (phase === 'parry') {
      const snap = ease(u, 0, 0.25);
      return {
        brace: 0.87 + 0.13 * snap,
        open: 0,
        cut: 0,
        snap: sin(PI * snap),
        flash: 0.52 + 0.63 * sin(PI * u),
        counter: false,
      };
    }
    if (phase === 'recoil') {
      const loose = ease(u, 0, 0.31);
      return {
        brace: 1 - loose,
        open: loose * (1 - ease(u, 0.46, 0.99)),
        cut: 0,
        snap: 0,
        flash: 0.52 * (1 - ease(u, 0, 0.14)),
        counter: false,
      };
    }
    if (phase === 'riposte') {
      const strike = ease(u, 0.055, 0.36);
      return {
        brace: 1 - strike,
        open: 0,
        cut: strike * (1 - ease(u, 0.59, 0.98)),
        snap: 0,
        flash: 0.52 * (1 - ease(u, 0, 0.18)),
        counter: true,
      };
    }
    return null;
  }

  // Amber edge and sparks stay pinned to the blocking surface as the hand moves.
  function guardLight(a, x, y, g, t) {
    const k = g.flash;
    a.at(x, y, 0, k, k);
    a.f('#ffbe3a88', 'M-11 -41 Q15 -2 -9 39 Q6 -2 -11 -41Z');
    a.f('#fff0af', 'M-4 -31 Q9 -4 -4 28 Q4 -5 -4 -31Z M12 -8 L27 -27 L17 -10Z M11 10 L24 20 L14 9Z');
    glintAt(a, 2, 0, 1.25, t, '#ffc538');
    a.end();
  }

  function archer(q, aim) {
    const { c, a, t, u, attack, color, wind, drive, lean, run, breath, dash, local } = q;
    const g = q.guard;
    const quick = g?.counter;
    const draw = quick
      ? ease(u, 0, 0.23)
      : q.special
        ? q.charge
          ? ease(u, 0, 0.8)
          : 1
        : attack
          ? ease(u, 0, 0.37)
          : 0;
    const release = quick
      ? ease(u, 0.23, 0.36)
      : q.special
        ? q.charge
          ? 0
          : ease(u, 0.28, 0.36)
        : attack
          ? ease(u, 0.44, 0.51)
          : 0;
    const follow = q.charge ? 0 : attack || quick ? ease(u, 0.57, 0.97) : 0;
    const pull = draw - release;
    const hold = draw - follow;
    // Brace the recurves in both hands, then slide the front hand to the string.
    const brace = quick ? 1 - draw : (g?.brace ?? 0);
    const open = g?.open ?? 0;
    const angle = mix(mix(0.3 + dash * 0.54 - 0.03 * breath, aim, hold), -0.05, brace) + 0.75 * open - lean;
    const [gx, gy] = local(
      55 + 5 * run + brace * 4 + drive * (quick ? 10 : 0) - 29 * open,
      -60 - 5 * hold + breath + Math.max(0, aim) * 18 * hold + 12 * open,
    );
    // Flex both recurves back under tension, then let the string oscillate.
    const flex = 0.185 * pull;
    const tipX = -24 * cos(flex) - 55 * sin(flex);
    const tipY = (55 * cos(flex) - 24 * sin(flex)) * 0.91;
    const recoil = u - (quick || q.special ? 0.36 : 0.51);
    const oscillation = release * 5 * sin(recoil * 70) * Math.exp(-13 * recoil);
    const nock = tipX - 4 - 22 * pull + oscillation;
    const hand = nock - 31 * (release - follow);
    const hx = gx + hand * cos(angle) * (1 - brace) - 14 * sin(angle) * brace - 38 * open,
      hy = gy + hand * sin(angle) * (1 - brace) + 14 * cos(angle) * brace + 21 * open;
    quiver(a);
    arm(a, 15, -29, gx, gy, 1);
    armor(a);
    a.at(gx, gy, angle);
    c.beginPath();
    c.moveTo(tipX, -tipY);
    c.lineTo(nock, 0);
    c.lineTo(tipX, tipY);
    c.strokeStyle = ink;
    c.lineWidth = 3.4;
    c.stroke();
    c.strokeStyle = gold;
    c.lineWidth = 1.4;
    c.stroke();
    for (const sign of [-1, 1]) {
      a.at(0, 0, 0, 1, sign * 0.91);
      c.rotate(-flex);
      limb(a, color);
      a.end();
    }
    a.p(shadow, 'M-4 -9 L5 -9 L5 9 L-4 9Z');
    a.end();
    glove(a, gx, gy, angle);
    face(c, a, t, run, lean, drive, breath);
    const arrowVisible = g
      ? (quick && u < 0.36) || ((g.brace === 0 || quick) && u > 0.78)
      : !attack || q.charge || u < (q.special ? 0.36 : 0.44) || u > 0.78;
    if (arrowVisible) {
      a.at(gx + nock * cos(angle), gy + nock * sin(angle), angle);
      if ((attack || g) && !q.charge && u > 0.78) c.globalAlpha *= ease(u, 0.78, 0.96);
      if (quick && u < 0.36) c.globalAlpha *= draw;
      arrow(a, color);
      if (quick || q.special) glintAt(a, 72, 0, q.spark, t, color);
      a.end();
    }
    frontArm(a, hx, hy, 0, wind, [
      2 - 27 * hold + 20 * brace - 24 * open,
      -10 - 14 * hold + 6 * sin(angle),
    ]);
    glove(a, hx, hy, angle);
    if (g?.flash) {
      a.at(gx, gy, -lean);
      guardLight(a, 11, -15, g, t);
      a.end();
    }
  }

  // The guard and hilt point forward on the belt. During the draw the edge
  // comes out of the scabbard toward the viewer before sweeping into profile.
  function iaijutsu(q) {
    const { c, a, t, u, color, wind, drive, lean, run, breath, local, charge, spark } = q;
    const g = q.guard;
    const open = g?.open ?? 0;
    const seat = g?.brace ?? (charge ? ease(u, 0, 0.31) : 1);
    const pull = charge || g ? 0 : ease(u, 0.12, 0.36);
    const returnToGuard = g || charge ? 0 : ease(u, 0.67, 1);
    const sheathed = seat * (1 - pull);
    const ready = seat * (1 - returnToGuard);
    const follow = charge || g ? 0 : ease(u, 0.36, 0.53) - returnToGuard;
    const [sx, sy] = local(-6 - 13 * pull, -43 + 6 * wind);
    const sheathAngle = 0.14 - lean - 0.1 * drive + 0.04 * breath;
    const sheathX = mix(-1, sx, ready);
    const sheathY = mix(-8, sy, ready);
    // Axial foreshortening hides the edge at the instant of sheathing.
    const projected = cos(PI * (1 - sheathed));
    const bladeHidden = projected >= 0;
    const angle = mix(-0.44 + 0.045 * breath, 0.11 + 0.17 * follow, ready) + open * 0.87 - lean;
    const [gx, gy] = local(
      mix(30, 16 + 35 * pull, ready) - 5 * open,
      mix(-52 + 1.4 * breath, -41 + 6 * wind - 11 * pull + 4 * follow, ready) + 9 * open,
    );
    const [hx, hy] = local(
      mix(15, -4 - 23 * pull, ready) - 41 * open,
      mix(-45, -43 + 6 * wind, ready) + 4 * open,
    );
    arm(a, 15, -29, hx, hy, 1);
    torso(c, a, t, run, lean, drive, breath);
    a.at(sheathX, sheathY, sheathAngle);
    scabbard(a);
    a.p(gilt, 'M7 -6L13 -6L13 6L7 6Z', 1.4);
    a.end();
    glove(a, hx, hy, sheathAngle);
    frontArm(a, gx, gy, drive, wind);
    a.at(gx, gy, angle, (bladeHidden ? -1 : 1) * Math.max(0.08, Math.abs(projected)), 1);
    katana(a, color, bladeHidden);
    glintAt(a, 11, -7, spark, t, color);
    if (!charge && !g) glintAt(a, 116, -12, 1 - ease(Math.abs(u - 0.36), 0, 0.095), t, color);
    a.end();
    glove(a, gx, gy, angle);
    if (g?.flash) {
      a.at(gx, gy, -lean);
      guardLight(a, 32, -4, g, t);
      a.end();
    }
    if (spark > 0) {
      a.at(11, -57, -lean * 0.65 + drive * 0.17 + 0.03 * breath);
      glintAt(a, 17, 3, spark * 0.72, t, color);
      a.end();
    }
  }

  function swordsman(q) {
    if (q.special || q.guard) return iaijutsu(q);
    const { c, a, t, u, attack, color, wind, drive, lean, run, breath, dash, local, heavy, backhand } = q;
    const ready = attack ? ease(u, 0, 0.215) : 0;
    const reset = attack ? ease(u, 0.64, 0.99) : 0;
    const strike = attack ? (backhand ? ease(u, 0.397, 0.64) : ease(u, 0.23, 0.49)) : 0;
    const rest = -0.44 + 0.045 * breath + 0.24 * dash + 0.15 * run;
    let rotation = rest,
      x = 30 + 8 * run,
      y = -52 + 1.4 * breath,
      reach = 1;
    if (attack) {
      if (heavy) {
        // Turn the blade into depth on the draw, then thrust through the dash.
        const draw = ease(u, 0.22, 0.425);
        rotation = mix(rest, -2.99, ready);
        rotation = mix(rotation, 0.13, draw);
        reach = 1 - 0.86 * (sin(ready * PI) ** 2 + sin(draw * PI) ** 2);
        x = mix(x, mix(-8, 48, draw), ready - reset);
        y = mix(y, mix(-44, -52, draw), ready - reset);
      } else {
        const high = backhand ? strike : 1 - strike;
        rotation = mix(rest, mix(0.315, -2.25, high), ready);
        x = mix(x, mix(42, 4, high), ready - reset);
        y = mix(y, mix(-52, -101, high), ready - reset);
      }
      rotation = mix(rotation, rest, reset);
    }
    const angle = rotation - lean;
    const [gx, gy] = local(x, y);
    const hx = gx - 16 * cos(angle),
      hy = gy - 16 * sin(angle);
    a.at(-1, -8, 0.14 - lean - 0.1 * drive + 0.04 * breath);
    scabbard(a);
    a.end();
    arm(a, 15, -29, gx, gy, 1);
    torso(c, a, t, run, lean, drive, breath);
    frontArm(a, hx, hy, drive, wind);
    a.at(gx, gy, angle, reach, 1);
    katana(a, color);
    a.end();
    glove(a, gx, gy, angle);
    glove(a, hx, hy, angle);
  }

  function paired(q) {
    const { c, a, t, u, attack, color, wind, drive, lean, run, breath, dash, local, heavy, backhand } = q;
    // Local screen-space grips and absolute blade angles for the two hands.
    const near = [-26 - 7 * run, -47 + breath, -2.91 - 0.35 * dash + 0.05 * breath, 1];
    const far = [40 + run * 4, -54 - 2 * breath, -0.69 + 0.77 * dash + 0.05 * breath, 1];
    function move(hand, x, y, angle, length, k) {
      hand[0] = mix(hand[0], x, k);
      hand[1] = mix(hand[1], y, k);
      hand[2] = mix(hand[2], angle, k);
      hand[3] = mix(hand[3], length, k);
    }
    let turned = false;
    if (q.guard) {
      // A crossed guard opens into a scissor cut in opposite directions.
      const g = q.guard,
        k = g.brace + g.cut;
      const angleShift = g.counter ? ease(u, 0.36, 0.53) : 0;
      move(near, 37 + 15 * g.cut, -77 + 37 * g.cut, 0.73 - (0.93 + 0.33 * angleShift) * g.cut, 1, k);
      move(far, 38 + 18 * g.cut, -40 - 30 * g.cut, -0.6 + (0.97 + 0.18 * angleShift) * g.cut, 1, k);
      move(near, -44, -49, -2.53, 1, g.open);
      move(far, 25, -47, 0.64, 1, g.open);
      near[3] -= 0.75 * sin(k * PI) ** 2;
    } else if (q.special) {
      // Draw the two weapons wide, then wrap the arms around the axis twice.
      const sweep = q.charge ? 0 : clamp((u - 0.2) / 0.64);
      const turn = sweep * 4 * PI;
      const width = cos(turn),
        depth = sin(turn);
      const r = atan2(0.24 * depth, width);
      const projected = hypot(width, 0.24 * depth);
      const mature = q.charge ? ease(u, 0, 0.72) : 1 - ease(u, 0.84, 1);
      const tension = q.charge ? mature : 1 - ease(u, 0.06, 0.2);
      const a1 = r > -0.03 ? r - PI : r + PI;
      move(near, -42 * width, -52 - 9 * depth - 18 * tension, a1 + 0.32 * tension, projected, mature);
      move(far, 42 * width, -52 + 9 * depth + 15 * tension, r + 0.37 * tension, projected, mature);
      turned = width < 0;
    } else if (attack) {
      const k = ease(u, 0, 0.23) - ease(u, 0.67, 1);
      if (heavy) {
        // Opposite blades orbit on the same horizontal plane.
        const theta = PI * (2 * clamp((u - 0.15) / 0.58) - 1);
        const dx = cos(theta),
          dy = sin(theta);
        const projected = hypot(dx, 0.25 * dy);
        const r = atan2(0.25 * dy, dx);
        const amount = ease(u, 0, 0.15) - ease(u, 0.73, 0.99);
        move(near, 39 * dx, -54 + 9 * dy, r - (theta > 0 ? 2 * PI : 0), projected, amount);
        move(far, -39 * dx, -54 - 9 * dy, r + (theta > 0 ? -PI : PI), projected, amount);
        turned = dx > 0.1;
      } else if (backhand) {
        const up = ease(u, 0.395, 0.63);
        move(far, 47 - 24 * up, -54 - 43 * up, 0.36 - 2.48 * up, 1, k);
        move(near, -33, -45, -2.54, 1, k);
      } else {
        const down = ease(u, 0.23, 0.49);
        move(near, -12 + 53 * down, -83 + 30 * down, -2.35 + 2.72 * down, 1, k);
        move(far, 29, -46, 0.35, 0.92, k);
        near[3] -= 0.76 * sin(PI * ease(u, 0.67, 1)) ** 2;
      }
    }
    const [fx, fy] = local(far[0], far[1]);
    const [nx, ny] = local(near[0], near[1]);
    function blade(x, y, pose) {
      const angle = pose[2] - lean;
      a.at(x, y, angle, pose[3], 1);
      shortBlade(a, color);
      if (q.special || q.guard?.counter) glintAt(a, 70, -7, q.spark * 0.77, t, color);
      a.end();
      glove(a, x, y, angle);
    }
    arm(a, turned ? -13 : 15, -29, fx, fy, 1);
    blade(fx, fy, far);
    a.at(0, 0, 0, turned ? -1 : 1, 1);
    torso(c, a, t, run, lean, drive, breath);
    a.end();
    frontArm(a, nx, ny, drive, wind);
    blade(nx, ny, near);
    if (q.guard?.flash) {
      a.at(nx, ny, -lean);
      guardLight(a, 39, 22, q.guard, t);
      a.end();
    }
  }

  function drawHero(c, options) {
    const {
      time: t = 0,
      move: v = 0,
      phase = 'idle',
      progress: u = 0,
      combo = 0,
      color = '#ff6319',
      weapon = 'great',
      aim = 0,
    } = options;
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const a = art(c);
    const { at, end } = a;
    const dash = phase === 'dash' ? sin(PI * u) : 0;
    const hurt = phase === 'hurt' ? sin(PI * Math.sqrt(u)) : 0;
    const guard = guardPose(phase, u);
    const charge = phase === 'charge';
    const special = charge || phase === 'art';
    const spark = guard
      ? guard.counter
        ? 1 - ease(Math.abs(u - 0.36), 0, 0.18)
        : 0
      : charge
        ? 0.18 + 0.82 * ease(u, 0.6, 1)
        : special
          ? 1 - ease(u, 0.05, 0.23)
          : 0;
    const attack = special || phase === 'attack' || phase === 'skill';
    const backhand = !special && attack && combo === 1 && phase !== 'skill';
    const heavy = special || (attack && (combo === 2 || phase === 'skill'));
    const swing = special ? (charge ? 0 : ease(u, 0.12, 0.36)) : attack ? ease(u, 0.23, 0.51) : 0;
    const recover = charge ? 0 : attack ? ease(u, 0.64, 0.99) : 0;
    const wind = guard
      ? guard.brace
      : special
        ? charge
          ? ease(u, 0, 0.65)
          : 1 - swing
        : attack
          ? ease(u, 0, 0.21) * (1 - swing)
          : 0;
    const drive = guard ? guard.cut : swing * (1 - recover),
      run = v * (1 - 0.54 * (drive + wind));
    const stride = sin(t * 16.5),
      rise = cos(t * 16.5);
    const breath = sin(t * 3.6) * (1 - run);
    const open = guard?.open ?? 0;
    const x = (guard ? 12 : 6) * drive - 4 * wind + 3 * dash - 4 * hurt - 8 * open;
    const crouch = guard
      ? wind * (weapon === 'katana' ? 9 : 6) + guard.snap * 2
      : special
        ? wind * (weapon === 'katana' ? 9 : weapon === 'dual' ? 7 : 2)
        : 0;
    const y =
      -37 +
      crouch -
      3 * open +
      breath * 1.45 +
      (2.1 - 3.1 * rise * rise) * run +
      (heavy ? 7 : 4) * drive +
      9 * dash;
    // Stance and hip counter-rotation.
    const lunge = weapon === 'katana' && heavy ? drive * 0.29 : 0;
    const lean =
      crouch * 0.059 +
      0.21 * run +
      0.62 * dash +
      0.24 * drive -
      0.19 * wind -
      0.28 * hurt +
      lunge -
      0.3 * open;
    const footX = mix(28 + drive * 9 + crouch * 0.8 - 6 * open, 32 * stride, run);
    leg(a, x + 9, y, footX, -7 - Math.max(0, rise) * run * 14, 0.98, true);
    leg(a, x - 10, y, -footX - 8 - 8 * dash, -7 + Math.min(0, rise) * run * 14, 0.22, false);
    at(x, y, lean);
    at(0, 0, -lean * 0.85);
    tails(a, t, run);
    end();

    if (weapon === 'bow' || weapon === 'katana' || weapon === 'dual') {
      // Hit positions stay fixed in the world while the torso pitches.
      const local = (gx, gy) => [
        (gx - x) * cos(lean) + (gy - y) * sin(lean),
        (gy - y) * cos(lean) - (gx - x) * sin(lean),
      ];
      const pose = {
        c,
        a,
        t,
        u,
        attack,
        charge,
        special,
        guard,
        spark,
        color,
        wind,
        drive,
        lean,
        run,
        breath,
        dash,
        local,
        heavy,
        backhand,
      };
      if (weapon === 'bow') archer(pose, aim);
      if (weapon === 'katana') swordsman(pose);
      if (weapon === 'dual') paired(pose);
      end();
      c.restore();
      return;
    }

    // The tip accelerates through the hit, then turns in depth on recovery.
    const rest = -2.715 - 0.02 * breath - lean - 0.08 * run + 0.13 * run * rise - 0.21 * dash;
    let gripX = -20 - run * 5,
      gripY = -3 + run * 2,
      angle = rest,
      length = 1;
    if (guard) {
      // Brace the broad side of the blade, then drive the point through the opening.
      const k = guard.brace + guard.cut;
      const follow = guard.counter ? ease(u, 0.36, 0.57) * guard.cut : 0;
      gripX = mix(gripX, 33, k) + 14 * guard.cut + 28 * open;
      gripY = mix(gripY, -16, k) - 15 * guard.cut + 8 * follow + 5 * open;
      angle = mix(rest, -1.31 - lean, k) + 1.42 * guard.cut + 0.18 * follow - 0.5 * open;
      length = 1 - 0.21 * guard.brace - 0.58 * sin(k * PI) ** 2;
    } else if (special) {
      const windup = charge ? ease(u, 0, 0.76) : 1;
      const swingAngle = mix(-2.16, 0.38, swing);
      gripX += 12 * wind + 51 * drive + 11 * sin(PI * swing);
      gripY -= 49 * wind + 21 * sin(PI * swing) + 15 * drive;
      angle = mix(rest, swingAngle - lean, windup);
      angle = mix(angle, rest + 2 * PI, recover);
      length = 1 - 0.84 * sin(PI * recover) ** 2;
    } else if (attack) {
      if (backhand) {
        const turn = ease(u, 0, 0.25);
        const up = ease(u, 0.38, 0.66);
        const through = turn - up;
        gripX = mix(gripX, 31, through) + 18 * up * (1 - recover);
        gripY -= 9 * through + 54 * up * (1 - recover);
        angle = mix(rest, 0.16 - lean, turn) - 1.97 * up;
        angle = mix(angle, rest, recover);
        length = 1 - 0.82 * Math.pow(sin(PI * turn), 2);
      } else {
        const lift = sin(PI * swing);
        gripX += 5 * wind + 48 * drive + 7 * lift;
        gripY -= (heavy ? 43 : 33) * wind + 21 * lift + (heavy ? 19 : 24) * drive;
        angle = rest + wind * (heavy ? 0.88 : 0.23) + swing * (0.22 - rest - lean);
        angle = mix(angle, rest + PI * 2, recover);
        length = 1 - 0.84 * Math.pow(sin(PI * recover), 2);
      }
    }

    let offX = 39 + run * 6 * (stride - 0.5) - 13 * dash;
    let offY = -20 - 4 * run * rise + 2 * breath;
    if (guard) {
      offX += 6 * open;
      offY += 14 * open;
    }
    const together = guard
      ? guard.brace + guard.cut
      : special
        ? Math.min(1, drive + wind)
        : drive * 0.8 * (backhand ? 0 : 1);
    offX = mix(offX, gripX - 14 * cos(angle), together);
    offY = mix(offY, gripY - 14 * sin(angle), together);
    arm(a, 15, -29, offX, offY, 1);
    glove(a, offX, offY, 0.4);
    torso(c, a, t, run, lean, drive, breath);
    frontArm(a, gripX, gripY, drive, wind);
    at(gripX, gripY, angle, length, 1);
    sword(c, a, t, color);
    if (special || guard?.counter) glintAt(a, 128, -8, spark, t, color);
    end();
    glove(a, gripX, gripY, angle + PI);
    if (guard?.flash) {
      at(gripX + 50 * length * cos(angle), gripY + 50 * length * sin(angle), -lean);
      guardLight(a, 14, 0, guard, t);
      end();
    }
    end();
    c.restore();
  }

  window.drawHero = drawHero;
  window.drawPortrait = drawPortrait;
})();
