// A lacquered travelling coffer. The hinge, lid segments and straps share
// the same projection, so the inside of the lid emerges as it swings back.
(() => {
  'use strict';
  const ink = '#1b0f1d',
    dark = '#432131',
    red = '#ba2422',
    hot = '#fa5340';
  const brass = '#bd5c18',
    bronze = '#76301e',
    gold = '#fcb53f',
    light = '#fff19a';
  const { sin, cos, PI } = Math;
  const clamp = (u) => Math.max(0, Math.min(1, u));
  const paths = new Map();
  const profile = [
    [0, 0],
    [0, 10],
    [0.06, 22],
    [0.17, 31],
    [0.33, 37],
    [0.51, 39],
    [0.71, 36],
    [0.9, 26],
    [1, 13],
    [1, 0],
  ];

  window.drawChest = function drawChest(c, progress = 0, time = 0) {
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const u = clamp(progress);
    const angle = (1 - (1 - u) ** 3) * 1.47 + sin(PI * u) * sin(PI * 2.6 * u) * 0.095;
    const open = clamp((angle - 0.34) / 0.73);
    const shimmer = sin(time * 3.4);
    function finish(fill, width, stroke) {
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (width) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function poly(points, fill, width = 0, stroke = ink) {
      c.beginPath();
      for (const point of points) c.lineTo(...point);
      c.closePath();
      finish(fill, width, stroke);
    }
    function path(d, fill, width = 0, stroke = ink) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      const p = paths.get(d);
      if (fill) {
        c.fillStyle = fill;
        c.fill(p);
      }
      if (width) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke(p);
      }
    }
    function oval(x, y, r, ry, color, line = 0, stroke = ink) {
      c.beginPath();
      c.ellipse(x, y, r, ry, 0, 0, 2 * PI);
      finish(color, line, stroke);
    }
    function glow(x, y, r, inner, outer) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, inner);
      g.addColorStop(0.42, outer);
      g.addColorStop(1, '#ff750000');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function stud(x, y, r = 3) {
      oval(x, y, r, r, bronze, 1.5);
      oval(x - 0.2, y - 0.7, r * 0.79, r * 0.76, gold);
      oval(x - r * 0.22, y - r * 0.4, r * 0.39, r * 0.35, light);
    }
    function star(x, y, r) {
      c.save();
      c.translate(x, y);
      c.scale(r, r);
      path('M0 -1 Q.08 -.12 .68 0 Q.07 .08 0 1 Q-.08 .07 -.68 0 Q-.08 -.1 0 -1', '#fffdd0');
      c.restore();
    }
    function mirror(fn) {
      c.save();
      fn();
      c.scale(-1, 1);
      fn();
      c.restore();
    }
    // Wide shadow and a restrained breathing halo behind the wood.
    oval(0, 52, 110, 16, '#08051469');
    oval(-10, 53, 85, 11, '#080514ac');
    glow(0, -12, 122 + 6 * shimmer, '#ffb83375', '#ff741326');
    c.save();
    c.transform(1, 0.052, 0, 1, -20, -4);
    function surface(x, z, h) {
      return [x + z * 33, -h - z * 24];
    }
    const lid = profile.map(([z, h]) => [
      1 - (1 - z) * cos(angle) + (h / 65) * sin(angle),
      65 * (1 - z) * sin(angle) + h * cos(angle),
    ]);
    const left = -81,
      right = 81;
    const fromLid = (x, i) => surface(x, ...lid[i]);
    const rightEnd = lid.map((_, i) => fromLid(right, i));
    // The opening edge of the lid occludes the interior until it clears the rim.
    if (u > 0) path('M-81 -2L-48 -26 114 -26 81 -2Z', ink);
    // Curved end cap.
    poly(rightEnd, dark, 5);
    poly(rightEnd, bronze, 2, gold);
    const center = surface(
      81,
      1 - 0.5 * cos(angle) + 0.2 * sin(angle),
      32.5 * sin(angle) + 13 * cos(angle),
    );
    poly(
      rightEnd.map(([x, y]) => [center[0] * 0.25 + x * 0.75, center[1] * 0.25 + y * 0.75]),
      '#80191f',
      2,
    );
    poly(
      rightEnd.map(([x, y]) => [center[0] * 0.52 + x * 0.48, center[1] * 0.52 + y * 0.48]),
      '#411322',
    );
    stud(...center, 4.5);
    const facets = [
      '#761621',
      '#af2022',
      '#d43224',
      '#f64927',
      '#ff7840',
      '#d83d29',
      '#91222a',
      '#67121f',
      '#430f21',
    ];
    // Draw only the convex roof strips facing the viewer.
    const paintStrip = (i, x0, x1, fill, width = 0, stroke = ink) => {
      poly([fromLid(x0, i), fromLid(x1, i), fromLid(x1, i + 1), fromLid(x0, i + 1)], fill, width, stroke);
    };
    for (let i = 0; i < lid.length - 1; i++) {
      const y = fromLid(0, i)[1],
        next = fromLid(0, i + 1)[1];
      if (next > y) continue;
      paintStrip(i, left, right, facets[i], 2.2);
      for (const x of [-80, -55, 0, 55, 80]) {
        const w = x === 0 ? 5 : 7;
        paintStrip(i, x - w, x + w, ink, 1);
        paintStrip(
          i,
          x - w + 2,
          x + w - 2,
          [brass, gold, gold, light, light, gold, brass, bronze, brass][i],
        );
        paintStrip(i, x - w + 2, x - w + 4, i < 5 ? light : brass);
        paintStrip(i, x + w - 4, x + w - 2, bronze);
        if (Math.abs(x) === 55 && i === 1 && y - next > 7) {
          const a = fromLid(x, i),
            b = fromLid(x, i + 1);
          stud((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2.8);
        }
      }
    }
    // Rolled gold rim at the opening edge of the lid.
    c.save();
    c.translate(...fromLid(0, 0));
    path('M-85 -7L85 -7 85 1 -85 1Z', gold, 2.8);
    path('M-83 -5H83', null, 1.6, light);
    path('M-82 -2H82', null, 2, brass);
    c.restore();
    if (open > 0) {
      const [x1, y1] = fromLid(0, 0),
        [x2, y2] = fromLid(0, lid.length - 1);
      c.save();
      c.transform(1, 0, (x2 - x1) / 58, (y2 - y1) / 58, x1, y1);
      path('M-82 0H82V58H-82Z', bronze, 4);
      path('M-77 3H77V55H-77Z', gold, 1.8);
      path('M-72 8H72V52H-72Z', dark, 3);
      path('M-62 11H62L68 19V47H-68V19Z', '#7d1726', 1.3, brass);
      mirror(() => {
        path('M38 26L47 17 61 17 61 28 53 28 53 22 49 22 49 30 63 30', null, 2.3, brass);
      });
      path('M0 11L21 28 0 46 -21 28Z', bronze, 2, gold);
      path('M0 17L12 28 0 39 -12 28Z', gold);
      c.restore();
    }
    // Body has a recessed black interior, red lacquer panels and brass corner plates.
    path('M81 1L114 -24 114 34 81 60Z', '#5a1320', 4);
    path('M86 5L109 -12 109 28 86 47Z', '#8e2021', 2);
    path('M82 55L112 31 112 20 82 43Z', brass, 2);
    path('M111 -15L111 35 105 40 105 -10Z', bronze, 2);
    path('M83 4L115 -20 115 -28 83 -4Z', gold, 2.2);
    path('M85 0L113 -21', null, 2, brass);
    path('M88 13L103 2 104 15 89 27Z', bronze, 2);
    path('M90 20Q84 40 100 28Q108 20 102 10', null, 7);
    path('M90 20Q84 40 100 28Q108 20 102 10', null, 3.8, gold);
    stud(90, 18, 3);
    stud(102, 9, 3);
    if (open > 0) {
      path('M-81 -2L-48 -26 114 -26 81 -2Z', gold, 2);
      path('M-69 -5L-46 -22 101 -22 78 -5Z', ink);
      c.save();
      c.globalAlpha *= open;
      path('M-66 -6L-45 -21 99 -21 76 -6Z', '#ffa925');
      c.restore();
    }
    // Feet and front boards.
    mirror(() => {
      path('M49 49H80V65H54L49 60Z', dark, 3);
      path('M55 52H78V62H59L55 59Z', brass);
      path('M59 57H74', null, 2, light);
    });
    path('M-82 0H82V56H-82Z', '#7c161f', 4);
    path('M-79 5H78V46H-79Z', red);
    for (const y of [11, 29, 46]) {
      c.save();
      c.translate(0, y);
      path('M-78 0H78', null, 3, '#651123');
      path('M-78 2H78', null, 1.7, hot);
      path('M-38 6L-25 5M-47 10L-32 8M30 6L43 5', null, 1.2, '#8f1b21');
      c.restore();
    }
    path('M-84 46H84V56H-84Z', brass, 2.7);
    path('M-81 49H81', null, 2.2, light);
    path('M-85 0H85V9H-85Z', gold, 3);
    path('M-83 2H83', null, 2, light);
    path('M-83 7H83', null, 2, brass);
    mirror(() => {
      path('M45 -2H65V54H47V26L40 18Z', bronze, 2.5);
      path('M49 0H62V52H51V25L44 17Z', gold);
      path('M47 16L51 3 56 3 52 16 56 23 53 45 52 24Z', light);
      path('M57 48L58 27 61 21V48Z', brass);
      path('M69 1H85V56H64L66 41 74 35 74 18 68 13Z', gold, 3);
      path('M83 4V53H67L69 44 77 37V8Z', brass);
      path('M70 43L75 38 74 50 69 50Z', light);
      stud(55, 13, 3.6);
      stud(56, 44, 3.6);
      stud(77, 8);
      stud(78, 48);
      path('M24 27L35 17 45 27 35 37Z', dark, 1.7, brass);
      path('M31 27L35 22 39 27 35 32Z', gold);
    });
    // The gold oni escutcheon remains attached to the box as the lid lifts.
    c.save();
    c.translate(0, 15 + open * 8);
    path('M-25 -12L-16 -20H16L25 -12 22 12 11 30H-11L-22 12Z', dark, 4);
    path('M-20 -13L0 -23 20 -13 25 7 9 28H-9L-25 7Z', brass, 2);
    path('M0 -19L14 -12 19 2 13 13 0 20 -13 13 -19 2 -14 -12Z', gold, 2);
    mirror(() => {
      path('M7 -12Q23 -16 29 -32Q31 -15 19 -4L14 -1Z', gold, 3);
      path('M11 -11Q24 -17 28 -28Q26 -14 17 -8Z', light);
      path('M7 -11L16 -6 24 -10 20 4 13 9 20 7 13 17 10 11 2 7Z', brass, 2);
      path('M2 -5L20 -10 15 1 8 4 4 2Z', ink);
      path('M6 -3L16 -7 12 0 8 1Z', u ? '#fffaab' : '#ff5835');
      path('M2 -7L13 -15 21 -12 6 -6Z', light);
      path('M1 9L9 4 18 5 11 12 8 19 5 13Z', gold, 1.5);
      path('M10 12L15 11 13 21Z', '#fff7c8', 1.2);
    });
    path('M0 -22L6 -14 0 -6 -6 -14Z', '#ea2430', 2);
    path('M0 -19L3 -15 -2 -14Z', light);
    path('M0 -2L6 7 0 10 -6 7Z', gold, 1.6);
    path('M-8 15Q0 9 8 15L6 25H-6Z', ink, 1.8);
    path('M-4 17L0 20 4 17 3 23H-3Z', gold);
    c.restore();
    c.restore();
    // Backlit coins and light shafts in the opening, with four-point glints.
    if (open > 0) {
      c.save();
      c.globalAlpha *= open;
      glow(-4, -25, 121, '#ffef9eee', '#ffa62075');
      for (let i = 0; i < 11; i++) {
        const a = -1.1 + i * 0.22 + 0.038 * sin(time + i * 3);
        const r = 65 + 25 * sin(5 * i + time * 2),
          w = 0.045 + 0.031 * cos(i * 4);
        const x = -11 + i * 1.3;
        poly(
          [
            [x, -14],
            [x + sin(a - w) * r, -16 - cos(a - w) * r],
            [x + sin(a + w) * r, -16 - cos(a + w) * r],
          ],
          '#ffea8e67',
        );
      }
      for (let i = 0; i < 12; i++) {
        const x = -69 + i * 12,
          y = -12 + sin(i * 2.5) * 3;
        oval(x, y, 9, 5, brass, 1.2, bronze);
        oval(x, y - 2, 9, 4, gold, 1, light);
        oval(x, y - 3, 5, 1.4, light);
      }
      glow(-4, -21, 73, '#ffffe8', '#ffe65eaf');
      oval(-3, -19, 60, 5, '#fffdd8b0');
      c.restore();
    }
    for (let i = 0; i < 13; i++) {
      const k = (time * (0.44 + i * 0.009) + i * 0.618) % 1,
        side = i % 2 ? -1 : 1;
      const x = side * (22 + 86 * ((i * 0.643) % 1) + 14 * k),
        y = 32 - (79 + 59 * open) * k;
      const r = sin(PI * k) * (i % 3 === 0 ? 7 : 3) * (open + 0.41);
      c.save();
      c.globalAlpha *= sin(PI * k);
      star(x, y, r);
      c.restore();
    }
    star(-70, -19 - open * 11, 4 + 3 * shimmer);
    star(58, 8, 5 - 3 * shimmer);
    c.restore();
  };
})();
