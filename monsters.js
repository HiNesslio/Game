// Original inked enemy rigs. Geometry lives in the character's local space,
// with the ground at y = 0. The caller mirrors this for right-facing attacks.
const drawMonster = (() => {
  const shapes = new Map();
  const ink = '#160f20',
    gold = '#eca342',
    brass = '#a75224',
    light = '#ffe99b';
  const armor = '#27243b',
    steel = '#534c68';
  const { sin, cos, PI, hypot, atan2, max, min } = Math;
  let c;

  function shape(d, fill, width = 0, stroke = ink) {
    let path = shapes.get(d);
    if (!path) shapes.set(d, (path = new Path2D(d)));
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (width) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(path);
    }
  }
  function line(d, color = ink, w = 1) {
    shape(d, null, w, color);
  }
  function dot(x, y, r, color, w = 0, stroke = ink) {
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (w) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function at(x, y, angle = 0, sx = 1, sy = sx) {
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    if (sx !== 1 || sy !== 1) c.scale(sx, sy);
  }
  function end() {
    c.restore();
  }
  function ring(x, y, r) {
    dot(x, y, r, null, 3.3);
    dot(x, y, r, null, 1.7, gold);
    dot(x - r * 0.65, y - r * 0.69, 0.87, light);
  }
  function stud(x, y, r) {
    dot(x, y, r, brass, 0.7);
    dot(x, y - r * 0.22, r * 0.78, gold);
    dot(x - r * 0.21, y - r * 0.49, r * 0.38, light);
  }
  function blend(a, b, k) {
    return a + (b - a) * k;
  }
  function ease(t) {
    t = max(0, min(1, t));
    return t * t * (3 - 2 * t);
  }

  function mane(boss, t) {
    const fur = boss ? '#a31925' : '#201629',
      shine = boss ? '#fb4722' : '#49304a';
    at(0, 0, 0, 1, 1 + 0.032 * sin(t * 5));
    shape(
      'M-23 -7 Q-26 -18 -16 -23 L-19 -29 Q-11 -28 -7 -25 L-10 -33 Q-1 -30 4 -24 Q12 -27 13 -32 Q15 -27 13 -24 Q24 -24 27 -30 Q27 -21 22 -19 Q37 -18 40 -24 Q39 -14 30 -11 Q39 -7 44 -11 Q43 -5 36 -4 Q43 -2 43 7 L36 4 Q34 9 42 15 Q33 15 28 11 L26 19 L16 12 L17 23 L6 17 L5 20 L-9 4Z',
      fur,
      2.7,
    );
    shape(
      'M-17 -27 Q-10 -26 -6 -22 L-8 -29 L2 -23 Q6 -21 12 -27 L7 -20 Q16 -22 24 -25 L17 -18 L28 -17 L36 -19 Q27 -12 17 -13 L21 -10 L9 -12 Q-1 -17 -15 -10Z',
      shine,
    );
    shape('M21 -11 Q29 -9 37 -9 L25 -5 L31 -4 L21 -3 L34 7 L27 5 L25 11 L14 -2Z', shine);
    if (boss) {
      line('M-3 -24 L4 -22 L13 -27 M20 -19 L29 -18 L35 -20 M-15 -25 L-11 -24', '#ffb941', 1.3);
    }
    end();
  }

  function horn(boss) {
    shape('M-8 0 Q-14 -12 -10 -32 Q-6 -14 5 -9 L7 -2 L1 2Z', boss ? '#e87d19' : '#f2c17d', 2.5);
    shape('M-10 -30 Q-9 -15 -2 -8 L-7 -6 Q-11 -13 -10 -30Z', boss ? '#ffef71' : '#fff6cf');
    shape('M-7 -2 L-9 -10 L-6 -8 L1 -11 L6 -7 L5 -3 L-2 1Z', boss ? '#9b3a20' : '#a74a33');
    line('M-8 -5 L3 -8 M-10 -12 L-6 -11', '#492020', 1);
  }
  function oniHead(boss, flash, t) {
    const skin = boss ? '#52425e' : '#da3131',
      blush = boss ? '#896879' : '#ff6140',
      shade = boss ? '#291f38' : '#8c1631';
    mane(boss, t);
    at(-18, -12, -0.42, 0.87, boss ? 1.46 : 0.86);
    horn(boss);
    end();
    // A heavy squared jaw, turned in three-quarter profile.
    shape(
      'M-25 -2 L-26 -10 Q-24 -20 -14 -21 Q2 -24 14 -15 L20 -8 L16 1 L18 6 L14 6 L10 16 L5 14 L-1 21 L-3 19 Q-9 24 -20 20 L-23 15 L-28 11 L-26 7 L-30 4Z',
      skin,
      2.5,
    );
    shape(
      'M12 -14 L6 -7 L9 1 L3 5 L5 11 L-8 16 L-22 14 L-20 20 L-10 20 L-1 17 L-1 19 L5 12 L9 14 L13 5 L16 4 L14 1 L18 -8Z',
      shade,
    );
    shape('M-24 -11 Q-19 -20 -7 -19 L-3 -17 L-10 -15 L3 -17 L0 -13 L-16 -8Z', blush);
    shape('M9 -6 Q17 -7 27 -13 Q25 0 12 4 L14 0 L9 0', skin, 2.1);
    shape('M12 -3 L23 -9 L19 -3 L15 -2 L14 1Z', shade);
    line('M11 -6 L24 -11', blush, 1);
    ring(17, 1, 3.2);
    // Black brows, recessed eyes, luminous pupils.
    shape(
      'M-25 -14 L-16 -6 L-17 0 L-22 2 L-25 -2Z M-14 -4 L1 -14 L11 -14 L5 -9 L7 -6 L2 0 L-7 3 L-15 0 L-12 -2Z',
      ink,
    );
    shape('M-24 -8 L-18 -4 L-18 -1 Q-23 2 -24 -8 M-12 -3 L3 -8 Q-1 4 -12 -1Z', '#ff8122');
    shape('M-23 -7 L-18 -4 Q-21 0 -23 -7 M-12 -3 L2 -7 Q-4 2 -12 -2Z', '#ffed68');
    shape('M-10 -2 L-6 -5 L-5 -2 L-8 -1Z', '#fffdea');
    if (flash > 0) {
      at(-6, -3.5, -0.09, flash);
      shape('M-36 0 L-4 -1 L0 -6 L2 -1 L20 0 L1 1 L-1 6 L-3 1Z', '#fffbc2');
      end();
    }
    shape('M-7 4 L5 -2 L2 3 L-4 6Z M-28 4 L-19 -4 L-15 0 L-12 4Z', blush);
    shape('M-25 4 L-20 3 L-18 5 L-16 2 L-12 2 L-14 5 L-24 6Z', ink);
    if (boss) ring(-19, 6, 3.5);
    // Saw-toothed grin and tusks.
    shape('M-27 10 Q-22 5 -13 7 Q-6 7 2 3 L0 8 L-6 13 L-17 17 L-24 14Z', ink, 1.7);
    shape(
      'M-25 10 L-22 8 L-20 12 L-18 8 L-14 11 L-13 8 L-7 8 L-10 13 L-15 15 L-19 14 L-21 12 L-23 13Z',
      '#ffedb0',
    );
    line('M-24 12 L-17 12 L-12 11 L-9 10', ink, 1.2);
    shape('M-10 14 Q-6 10 -7 4 Q-2 10 -4 13 L-9 16Z M-24 13 Q-30 12 -31 6 L-24 10Z', '#ffe5ac', 1.4);
    line('M-17 17 L-12 18', blush, 1.3);
    shape(
      'M-8 -22 L8 -25 L18 -18 L21 -10 L12 -4 L14 -12 L9 -10 L6 -17 L-1 -12 L0 -17 L-8 -13 L-4 -19Z',
      boss ? '#641926' : ink,
      1.4,
    );
    if (boss) {
      shape('M-16 -20 L-11 -24 L-10 -16 L-4 -18 L-12 -9 L-19 -17 L-15 -16Z', gold, 1.1);
      dot(-12, -15, 1.6, '#ffd', 0.8);
    }
    at(4, -14, -0.08, 1, boss ? 1.57 : 1);
    horn(boss);
    end();
    if (boss) {
      at(4, -14, -0.1);
      line('M-8 -5 L4 -8', gold, 2);
      end();
    }
  }

  function helmet(flash) {
    // Lamellar neck guard and sode, with a high crescent crest.
    shape(
      'M-17 -15 Q-8 -29 10 -21 L18 -13 L21 -4 L25 3 L22 3 L29 10 L25 11 L31 17 L17 19 L-7 12Z',
      '#3a2c53',
      2.5,
    );
    line('M2 -4 L23 2 M5 3 L27 10 M9 11 L28 16', ink, 2.5);
    line('M11 -4 L20 -1 M13 4 L23 8 M15 12 L24 15', '#ab81ba', 1.2);
    shape('M-23 -9 L4 -17 L14 -6 L9 9 L0 15 L-6 22 L-18 18 L-19 13 L-23 9Z', '#130f21', 2);
    shape('M-23 -3 L-18 -1 L-18 2 L-22 1Z M-13 -1 L3 -6 L-2 0 L-12 2Z', '#ed4588');
    line('M-11 0 L-1 -3 M-22 -2 L-20 0', '#fff3b4', 1.4);
    if (flash > 0) {
      at(-6, -2, -0.16, flash);
      shape('M-41 0 L-4 -1.2 L0 -7 L2 -1.2 L17 0 L1 1 L-1 6 L-3 1Z', '#fffbe5');
      end();
    }
    shape(
      'M-16 0 L-9 3 L0 2 L4 -3 L10 -3 L8 6 L2 5 L1 12 L-5 15 L-6 20 L-16 17 L-18 12 L-22 9 L-20 3Z',
      '#9e273d',
      1.6,
    );
    shape('M-19 4 L-16 1 L-13 3 L-12 6 L-7 4 L-2 4 L-9 7 L-18 8Z', '#ed5152');
    shape('M-19 9 L-5 8 L-1 6 L-5 13 L-16 14Z', ink);
    shape('M-20 11 L-25 6 L-23 13 L-19 14Z M-10 14 L-4 12 L-4 5 L-7 10Z', gold, 1.2);
    line('M-17 10 L-16 12 L-14 10 L-13 12 L-11 10', '#ffd893', 1);
    shape('M-24 -6 Q-23 -22 -8 -25 Q12 -29 19 -11 L9 -3 L2 -7 L-6 -4 L-20 -3Z', armor, 2.2);
    shape('M-20 -10 Q-17 -21 -7 -22 L-11 -11Z M-5 -21 L0 -12 L10 -13 L4 -21Z', steel);
    line('M-15 -14 L-14 -17 L-10 -20 M-1 -23 L8 -19', '#b8a3c3', 1.3);
    shape('M-31 -3 L-21 -10 L-7 -11 L2 -14 L16 -10 L7 -7 L3 3 L0 -5 L-10 -2Z', armor, 2);
    line('M-29 -4 L-8 -7 L4 -11 L13 -10', gold, 1.5);
    shape('M-15 -7 Q-32 -16 -30 -37 Q-22 -21 -13 -21 Q6 -20 18 -40 Q16 -13 -15 -7Z', gold, 2);
    shape('M-15 -11 L-26 -23 L-13 -18 Q6 -21 15 -34 Q8 -18 -15 -11Z', light);
    shape('M-15 -25 L-7 -14 L-15 -5 L-21 -14Z', brass, 1.8);
    shape('M-15 -21 L-10 -14 L-15 -9 L-18 -14Z', light);
    dot(-14.5, -14, 2.5, '#f23155', 0.9);
    stud(10, -6, 2.6);
  }
  function boot(far, guard, boss) {
    shape('M-8 -15 L7 -15 L7 -6 L10 -2 L5 0 L-14 0 L-15 -4 L-9 -8Z', far ? '#251a30' : '#3d3248', 2.4);
    shape('M-8 -9 L-4 -8 L-3 -4 L-13 -3Z', guard ? '#856699' : boss ? '#d6ab64' : '#ca3333');
    line('M-7 -12 L6 -10 M-5 -9 L6 -7 M-10 -6 L-1 -7', ink, 1.5);
    line('M-12 -2 L6 -2', gold, 1.1);
    if (!guard) line('M-11 -5 L-12 -4 M-7 -6 L-8 -4', '#ffd495', 1.4);
    if (guard) {
      shape('M-9 -18 L2 -23 L7 -20 L5 -9 L-7 -10Z', '#4e395d', 1.6);
      line('M-6 -15 L3 -17 M-6 -12 L3 -14', '#ca8aa4', 1);
    }
  }
  function leg(x, y, far, boss, guard) {
    const dx = x - (far ? -7 : 7),
      dy = y - 7;
    at(x - dx, 0, -atan2(dx, dy), guard ? 0.85 : 1, hypot(dx, dy) / 22);
    shape(
      'M-9 -4 L10 -4 L12 10 L10 11 L11 17 L6 21 L-6 22 L-13 16 L-11 13 L-13 9Z',
      far ? '#241525' : armor,
      2.4,
    );
    shape('M-10 5 L-5 9 L-1 8 L-3 11 L3 12 L-5 14 L-1 18 L-10 15 L-8 12 L-11 10Z', far ? '#443048' : steel);
    end();
    at(x, y);
    boot(far, guard, boss);
    end();
  }
  function plates(guard, boss) {
    shape(
      'M-15 -7 L13 -9 L17 -1 L21 5 L18 5 L24 13 L4 18 L-3 12 L-12 15 L-21 10Z',
      guard ? '#422c5b' : armor,
      2.4,
    );
    line('M-15 -2 L-6 0 L14 -3 M-17 3 L-7 5 L18 1 M-19 8 L-8 11 L20 7', ink, 2.1);
    line('M0 7 L16 4 M3 12 L18 9 M-17 5 L-8 8', guard ? '#ac81ce' : steel, 1.3);
    line('M-19 10 L-11 13 M4 16 L21 12', gold, 1.3);
    line('M10 0 L15 10 M6 1 L10 10', guard ? '#f75377' : '#d73f36', 1.7);
    shape('M-18 -8 L4 -9 L19 -12 L17 -4 L-17 0Z', '#af2638', 1.7);
    line('M-14 -7 L-4 -5 L13 -9', '#ff8751', 1.7);
    stud(-7, -4, boss ? 5 : 3.5);
  }

  function ribbon(guard, boss, t, m) {
    at(0, -8, -0.27 * m + 0.06 * cos(6 * t), 1 + 0.08 * sin(t * 3), 1);
    shape(
      'M3 1 Q20 -5 34 1 Q45 6 54 0 L50 6 L57 5 Q51 14 31 9 Q20 5 15 11 L7 6Z',
      guard ? '#633271' : '#af2335',
      2,
    );
    shape('M14 1 Q29 -1 36 3 Q47 7 52 3 Q45 10 32 5Z', guard ? '#b85095' : '#ff6038');
    end();
    if (guard || boss) {
      at(2, -33, cos(4 * t) * 0.065 - m * 0.28, boss ? 1.15 : 1);
      shape(
        'M-5 -6 Q23 -4 32 16 Q40 38 63 32 L55 43 L62 45 L46 50 L49 54 Q38 59 26 49 L23 55 Q8 46 6 25Z',
        guard ? '#342045' : '#871d31',
        2.5,
      );
      shape(
        'M7 0 Q23 6 36 29 Q43 41 56 37 Q34 54 23 23 Q28 47 38 52 Q22 48 15 25Z',
        guard ? '#764488' : '#ec3531',
      );
      line('M32 46 Q46 50 53 44 M48 45 L52 42', gold, 1.5);
      end();
    }
  }

  function torso(guard, boss, t) {
    shape('M-19 -28 L-5 -36 L16 -34 L25 -22 L15 -6 L-13 -3 L-19 -14Z', guard ? '#472e5a' : armor, 2.5);
    line('M-15 -24 L15 -27 M-14 -18 L19 -22 M-14 -11 L16 -15', steel, 2);
    line('M-16 -21 L18 -25 M-16 -14 L17 -18', ink, 2.5);
    line('M-9 -25 L-3 -7 M-3 -27 L3 -8', guard ? '#b74c92' : '#b62b38', 2.4);
    if (guard) {
      at(12, -35, -0.2 + sin(5 * t) * 0.08);
      shape('M-17 2 Q6 4 20 -8 Q30 -15 42 -10 L35 -9 L43 -5 Q33 -7 24 0 Q15 8 -10 10Z', '#ac233f', 2);
      line('M9 1 Q26 -12 35 -10', '#ed5466', 1.6);
      end();
      shape('M-21 -36 L18 -43 L14 -31 L-14 -26Z', '#752548', 2);
      line('M-18 -33 L11 -38', '#ff6361', 2);
    }
  }

  function shoulder(guard, boss) {
    if (boss) {
      shape('M-3 -6 L-2 -23 L6 -12 L16 -20 L14 -9 L25 -12 L20 -1 L29 2 L19 11 L1 9Z', gold, 2.1);
      shape('M1 -17 L6 -11 L12 -13 L13 -8 L22 -10 L17 0 L26 3 L18 7 L13 1Z', brass);
    }
    shape(
      'M-11 -7 Q-1 -16 11 -10 L16 -3 L14 -2 L20 4 L17 6 L20 10 Q12 16 -4 14 L-9 3Z',
      guard ? '#543667' : '#373347',
      2.2,
    );
    line('M-9 0 Q3 3 15 -3 M-5 6 Q7 8 17 4 M-2 11 Q7 14 18 9', ink, 2.1);
    shape('M-10 -7 Q-1 -16 11 -10 L13 -7 Q1 -9 -6 -3Z', guard ? '#955991' : '#716f89');
    line('M-9 -8 Q1 -14 11 -9 M-3 13 Q7 16 18 10', gold, 1.6);
    line('M1 0 L5 10 M5 -1 L9 9', guard ? '#ee668c' : '#de4333', 1.8);
    stud(-1, -5, 2.3);
    stud(10, -5, 1.6);
    if (boss) {
      at(6, 3, 0, 0.72);
      skull();
      end();
    }
  }
  function skull() {
    shape('M-5 9 L-5 5 L-11 2 L-9 -3 Q-10 -12 1 -13 Q12 -12 10 -3 L12 2 L6 5 L6 9Z', '#edd08d', 2.2);
    shape('M-9 -2 L-1 1 L-5 3 L-8 2Z M2 1 L9 -3 L8 2 L5 3Z M0 1 L2 5 L-1 5Z', ink);
    line('M-3 7 L-3 9 M0 7 L0 10 M3 7 L3 9', ink, 1.6);
  }

  function claw(guard, boss) {
    shape(
      'M9 -7 Q-4 -12 -11 -5 L-13 1 L-9 0 L-9 5 L-6 4 L-3 8 L3 5 L9 3Z',
      guard ? '#493456' : boss ? '#6f5676' : '#be2b39',
      2,
    );
    shape(
      'M-11 -5 Q-19 -4 -15 5 L-12 0 L-9 -2Z M-9 2 Q-14 4 -9 10 L-8 6 L-5 5Z M-4 6 L-4 11 L1 6Z',
      '#ffcd7f',
      1.6,
    );
    line('M-10 -1 L-6 -3 M-7 3 L-2 1', ink, 1.4);
  }
  function fist(guard, boss) {
    const body = guard ? '#4d3b61' : boss ? '#695373' : '#bf2933',
      shine = guard ? '#8e6095' : boss ? '#a98690' : '#f25533';
    shape('M-11 -3 L-7 -8 L-3 -8 L0 -10 L6 -8 L10 -4 L9 4 L5 8 L-6 9 L-10 6Z', body, 2);
    shape('M-9 -4 L-5 -7 L-3 -7 L-3 -3 L1 -8 L4 -7 L3 -2 L7 -5 L8 0 L4 4 L-6 4Z', shine);
    line('M-4 -7 L-6 1 L-4 4 L-2 4 L0 1 L1 -7 M0 1 L3 4 L5 2 L6 -4', ink, 1.3);
    shape('M-11 0 L-5 -2 L-2 1 L-3 4 L-8 4', body, 1.4);
    if (guard || boss) line('M-7 6 L4 5', gold, 1.4);
  }
  function arm(sx, sy, hx, hy, guard, boss, far) {
    const dx = hx - sx,
      dy = hy - sy,
      length = hypot(dx, dy);
    const ex = sx + dx * 0.46,
      ey = sy + dy * 0.48 + max(0, (44 - length) * 0.41);
    at(sx, sy, atan2(ey - sy, ex - sx), hypot(ex - sx, ey - sy) / 22, guard ? 0.86 : 1);
    shape(
      'M-6 -5 L3 -10 L18 -8 L24 -4 L25 6 L20 10 L12 9 L9 12 L0 10Z',
      guard ? '#3c254d' : boss ? '#614668' : '#ae2135',
      2.5,
    );
    shape('M6 -7 L16 -6 L13 -3 L17 -2 L10 0 L7 5 L3 -1Z', guard ? '#89598e' : boss ? '#997081' : '#ed4534');
    end();
    at(ex, ey, atan2(hy - ey, hx - ex), hypot(hx - ex, hy - ey) / 20, far ? 0.82 : 1);
    shape('M-5 -6 L0 -10 L15 -8 L17 -6 L17 6 L0 10 L-5 7Z', armor, 2.3);
    shape('M-3 -4 L-1 -8 L14 -6 L13 -2Z', steel);
    line('M3 -7 L3 8 M7 -7 L7 7', ink, 1.8);
    line('M0 -9 L0 9 M12 -7 L12 7', gold, 1.9);
    end();
  }

  function club() {
    shape('M-18 -6 L-64 -13 L-73 -9 L-74 8 L-67 12 L-18 6Z', '#343242', 2.6);
    shape('M-20 -5 L-64 -11 L-70 -8 L-66 -3 L-22 -2Z', '#777591');
    shape('M-65 6 L-21 3 L-21 6 L-64 11Z', ink);
    shape('M-70 -10 L-65 -12 L-65 11 L-71 9Z', brass, 1.7);
    line('M-69 -8 L-69 2 M-22 -6 L-22 4', gold, 2.3);
    line('M-62 -10 L-28 -5', '#c3b8b6', 1.5);
    for (let i = 0; i < 3; i++) {
      at(-58 + 13 * i, -9 + 1.4 * i, 0, 1 - i * 0.1);
      shape('M-4 0 L0 -8 L4 1 L0 3Z M-4 19 L0 25 L4 19 L0 17Z', '#80748a', 1.8);
      line('M-2 0 L0 -5', '#e7d8c7', 1.1);
      end();
      at(-55 + 12 * i, 0, 0, 1 - i * 0.1);
      shape('M-6 0 L0 -5 L5 0 L1 5Z', '#645b70', 1.8);
      shape('M-4 0 L0 -4 L4 0Z', '#eee5dd');
      end();
    }
  }
  function katana() {
    shape('M-16 -5 Q-90 -4 -124 -16 Q-119 -7 -103 -4 Q-74 3 -16 4Z', '#f9e9fb', 2.5);
    shape(
      'M-17 -4 Q-86 -3 -120 -13 Q-112 -6 -89 -4 L-83 -5 L-73 -3 L-62 -4 L-56 -2 L-45 -3 L-39 -1 L-16 0Z',
      '#8e6eaa',
    );
    line('M-117 -11 Q-92 -3 -43 -2 L-21 -2', '#ffc6eb', 1.3);
    shape('M-16 -12 L-11 -10 L-10 11 L-15 14 L-19 0Z', gold, 2.2);
    line('M-15 -9 L-14 1', light, 1.6);
    line('M-22 -3 L-22 3', gold, 4);
  }
  function axe() {
    shape('M-64 -6 L-66 -17 L-81 -12 L-86 -1 L-82 12 L-65 17 L-62 6 L-20 5 L-20 -5Z', armor, 2.4);
    shape(
      'M-60 -13 Q-68 -25 -49 -35 Q-87 -31 -94 -3 Q-97 16 -75 36 Q-85 20 -67 16 L-56 7 L-64 -1Z',
      '#503454',
      2.4,
    );
    shape('M-54 -33 Q-87 -28 -92 -4 Q-96 16 -79 31 Q-94 -12 -54 -33Z', gold);
    line('M-75 -24 Q-93 -11 -91 2', light, 1.5);
    shape('M-60 -21 L-49 -20 L-58 -11 L-46 -13 L-56 -2 L-65 2 L-58 -7 L-73 -6Z', brass, 2.2);
    line('M-67 -20 L-80 -10 L-77 -7 L-85 2 L-80 4 L-82 14', '#ff7436', 2.4);
    line('M-64 -18 L-78 -10 M-85 1 L-81 -3', '#fff380', 1.5);
    line('M-55 -4 L-55 4 M-49 -4 L-49 4 M-32 -3 L-32 3 M-22 -4 L-22 4', gold, 2.4);
    at(-65, 2, 0, 0.86);
    skull();
    end();
    ring(-48, 7, 3.5);
    ring(-45, 12, 3.2);
    ring(-40, 16, 3);
  }

  function weapon(guard, boss) {
    shape('M-24 -4 L23 -4 L23 4 L-24 4Z', '#651831', 2);
    line('M9 -3 L12 3 L15 -3 L18 3', gold, 1.5);
    shape('M20 -6 L25 -6 L27 0 L25 6 L20 6Z', gold, 1.8);
    if (guard) katana();
    else if (boss) axe();
    else club();
  }
  function fighter(type, t, m, wind, strike, hit, flash) {
    const guard = type === 'guard',
      boss = type === 'boss',
      walk = t * (boss ? 9 : 12),
      s = sin(walk) * m;
    const breath = sin(t * 4),
      tilt = wind * 0.2 - strike * 0.13 + hit * 0.32 - m * 0.09;
    const hips = (guard ? 42 : 31) + 2 * m * cos(walk * 2) + wind * 3 - strike * 4 + breath * 1.25;
    at(-4 * strike, -hips, 0);
    ribbon(guard, boss, t, m);
    leg(-17 - 14 * s - 4 * strike, hips - max(0, -cos(walk)) * 10 * m, true, boss, guard);
    leg(19 + 13 * s + 5 * strike, hips - max(0, cos(walk)) * 10 * m, false, boss, guard);
    at(0, 0, tilt);
    const y = guard ? -32 : -23;
    let ax = -33 - 7 * s - 9 * wind + 21 * strike,
      ay = y + 7 + 4 * breath + 7 * strike;
    arm(-14, y, ax, ay, guard, boss, true);
    at(ax, ay, 0.27 - wind * 0.5);
    claw(guard, boss);
    end();
    at(0, 0, 0, 1, guard ? 1.3 : boss ? 1.1 : 1);
    torso(guard, boss, t);
    end();
    plates(guard, boss);
    at(
      guard ? -8 : -14,
      (guard ? -55 : boss ? -45 : -39) + breath - 0.7 * s,
      0.025 * breath - tilt * 0.42,
      guard ? 1.02 : boss ? 1.14 : 1,
    );
    if (guard) helmet(flash);
    else oniHead(boss, flash, t);
    end();

    const radius = guard ? 36 : 32;
    const angle = (guard ? 2.25 : 2.38) + wind * 3.28 + 0.57 * strike - 0.12 * s;
    const sx = 14,
      sy = y + 4;
    const hx = sx + radius * cos(angle) - 14 * strike,
      hy = sy + radius * sin(angle) + 1.5 * breath;
    arm(sx, sy, hx, hy, guard, boss, false);
    at(sx + 3, sy - 2, -0.17 * wind + 0.07 * s, boss ? 1.22 : 1);
    shoulder(guard, boss);
    end();
    const idle = (guard ? -0.1 : boss ? 0.29 : 0.24) + 0.034 * breath + 0.07 * s;
    const wAngle = blend(idle, 2.28, wind) + strike * ((guard ? -0.24 : boss ? 0.18 : -0.13) - idle);
    at(hx, hy, wAngle);
    weapon(guard, boss);
    fist(guard, boss);
    end();
    end();
    end();
  }

  function foxfire() {
    shape('M-6 7 Q-14 -3 -3 -11 L-3 -7 Q6 -13 4 -22 Q14 -12 9 -4 L13 -8 Q13 6 4 9Z', '#116471', 1.8);
    shape('M-5 6 Q-11 1 -5 -6 L-4 -2 Q5 -8 7 -15 Q9 -6 6 1 L10 -1 Q7 9 -5 6Z', '#29ebcf');
    shape('M-3 5 Q-5 2 1 -3 L2 0 L5 -4 Q5 4 2 6Z', '#d4fff4');
  }
  function talisman(t) {
    at(0, 0, -0.5 + 0.15 * sin(t));
    shape('M-4 0 L4 -1 L6 12 L8 19 L1 23 L-3 13Z', '#f4cc8f', 1.6);
    line('M-2 4 L2 3 M-1 7 L3 6 M0 9 L2 14 L4 10 M2 17 L5 16', '#9f2530', 1.3);
    end();
  }
  function wisp(t, m, wind, strike, hit, flash) {
    at(
      0,
      -65 + 5.5 * sin(t * 3.7) - wind * 6,
      0.1 * cos(t * 3.7) - m * 0.17 + wind * 0.27 - strike * 0.37 + hit * 0.55,
    );
    const flick = sin(t * 6.5),
      swell = 1 + wind * 0.25;
    at(3, 2, 0.08 * cos(4 * t), swell);
    shape(
      'M-21 -11 Q-23 -30 -7 -30 L-11 -38 Q4 -32 4 -25 Q12 -26 17 -44 Q25 -35 22 -25 L37 -31 L31 -20 Q36 -17 46 -24 Q45 -12 36 -6 L43 -6 Q40 1 32 5 L38 8 L26 11 L24 20 L-15 20Z',
      '#193347',
      2.6,
    );
    shape(
      'M-18 -13 Q-17 -25 -3 -27 L-4 -31 Q7 -23 6 -20 Q17 -24 18 -39 Q24 -25 14 -18 L31 -26 L20 -11 Q27 -9 40 -19 Q37 -8 27 -6 L36 -4 L17 0Z',
      '#13a895',
    );
    shape('M-13 -16 Q2 -24 12 -20 L17 -29 Q19 -18 8 -15 L24 -20 L20 -12 L10 -4Z', '#38fdd8');
    at(6, 9, 0.14 * flick);
    shape(
      'M-19 -7 Q-26 7 -12 17 L-17 15 Q-13 25 4 32 L2 24 Q13 28 24 26 L18 21 Q31 22 37 15 Q25 18 21 10 Q29 13 36 8 Q17 4 19 -4Z',
      '#1c2440',
      2.4,
    );
    shape(
      'M-12 -1 Q-9 14 -2 18 L-2 12 Q5 22 18 24 Q10 20 12 12 Q20 18 30 17 Q20 15 20 6 L6 -1Z',
      '#0c766e',
    );
    shape('M-7 2 Q0 12 4 12 L1 5 L12 12 L10 2Z', '#30dfc0');
    end();
    end();
    at(29, 4 + 0.5 * flick, 0.85 + 0.17 * flick, 0.95 * swell);
    foxfire();
    end();
    at(-30, -1 + 4 * cos(4 * t), -0.24 + 0.16 * flick, 0.65 + wind * 0.7);
    foxfire();
    end();
    at(26, -17 + flick * 3, 1 - 0.1 * flick, 0.53 * swell);
    foxfire();
    end();
    at(8, 7);
    talisman(4 * t);
    end();
    // Strung prayer beads rock independently of the porcelain mask.
    at(4, -5, 0.12 * sin(5 * t));
    for (let i = 0; i < 10; i++) {
      const a = 0.24 + i * 0.24;
      const x = cos(a) * 25,
        y = sin(a) * 29;
      if (i % 3 === 1) stud(x, y, 4.4);
      else {
        dot(x, y, 4.2, '#352449', 1.7);
        dot(x - 0.9, y - 1, 2.4, '#595575');
        dot(x - 2, y - 1.5, 0.86, '#cdb1f0');
      }
    }
    ring(12, 24, 3.8);
    at(12, 27);
    talisman(5 * t + 0.7);
    end();
    end();
    at(-6, -4, 0.08 * sin(t * 3.2) - strike * 0.2);
    shape(
      'M-19 -6 L-24 -31 L-10 -20 L1 -19 L9 -15 L23 -28 L22 -8 L19 0 L23 6 L18 6 L19 10 L11 10 L5 17 L-8 23 L-17 16 L-20 8 L-25 9 L-22 5 L-25 3Z',
      '#95a9bd',
      2.5,
    );
    shape(
      'M-18 -5 L-22 -27 L-11 -18 L1 -18 L11 -13 L21 -25 L18 -12 L13 -5 L16 1 L9 8 L1 8 L4 12 L-8 21 L-14 13 L-19 6 L-22 6Z',
      '#fff0cb',
    );
    shape(
      'M-18 -11 L-20 -24 L-14 -14Z M10 -10 L19 -22 L16 -12Z M-11 -3 L-16 -11 L-11 -9 L-7 -16 L-5 -9 L1 -12Z M-3 8 L12 4 L4 9 L10 9 L0 13Z M-17 9 L-13 11 L-16 7 L-19 6Z',
      '#bd2340',
    );
    shape('M-20 -6 L-13 -1 L-14 6 L-19 4Z M-9 1 L6 -3 L13 -8 L10 1 L0 5 L-7 6Z', '#141426', 0.7);
    shape('M-7 2 L7 -2 L1 2 L-5 4Z M-18 -3 L-15 0 L-15 3Z', '#29fbe5');
    if (flash > 0) {
      at(-2, 2, -0.17, flash);
      shape('M-39 0 L-4 -2 L0 -8 L2 -2 L27 0 L1 2 L0 7 L-3 1Z', '#f6fff1');
      end();
    }
    shape('M-15 9 L-8 9 L-11 12Z M-15 13 L-10 15 L2 11 L-4 16 L-11 18Z', ink);
    end();
    end();
  }
  // A bronze demon mask and seven-point maple crest are repeated on the
  // warden's pauldrons and great blade.
  function maple(x, y, r, s, fire) {
    at(x, y, r, s);
    shape(
      'M0 10 L-9 12 L-7 8 L-17 5 L-13 3 L-20 -9 L-9 -6 L-10 -15 L-4 -8 L0 -24 L5 -9 L12 -16 L10 -6 L21 -10 L14 3 L18 5 L7 8 L9 12Z',
      fire ? '#ec371e' : '#c8581b',
      2.5,
    );
    shape(
      'M0 6 L-15 -5 L-5 0 L-8 -10 L0 0 L0 -21 L5 -4 L9 -10 L7 1 L17 -6 L9 4 L4 5 L6 10Z',
      fire ? '#ff9c1c' : '#ffc54c',
    );
    line('M0 -15 V7 M-14 -4 L0 5 L15 -4', light, 1.6);
    stud(0, 6, 4);
    end();
  }
  function mapleFace(t, flash, rage) {
    // Flared cheek plates, an ivory mane and tall antler-like fittings.
    at(9, -1, 0.06 * sin(4 * t));
    shape(
      'M-16 -13Q5 -23 19 -12 Q32 -3 42 -10 L37 0 L48 -2 Q39 11 32 11 Q36 16 42 15 L34 21 L38 26 L25 23 L24 30 L9 24Z',
      '#c26d42',
      2.4,
    );
    shape(
      'M-5 -12Q13 -20 20 -8L18 -7 Q30 3 39 -5 L32 3 L39 3 Q30 11 21 5 L31 13 L27 15 L32 20 L18 15 L20 24 L0 4Z',
      '#ffefb0',
    );
    end();
    shape(
      'M-31 -1 L-25 -15 L-17 -20 L14 -22 L28 -11 L37 12 L21 15 L9 9 L4 14 L-3 24 L-24 21 L-30 11 L-33 8Z',
      '#7b1d2c',
      2.8,
    );
    shape('M0 -6 L23 -11 L26 -6 L37 13 L21 13 L12 8 L12 2 L5 3Z', '#df5327', 1.9);
    line('M19 -8L22 -1L29 -2 M16 -4 L18 5 L31 4 M20 13L35 10', gold, 1.9);
    shape('M-29 -2 L-19 9 L-4 6 L1 11 L-6 19 L-22 20 L-26 15 L-29 11Z', '#bd4423');
    shape('M-28 6Q-19 11 -10 7L0 3 L-4 13 L-15 17 L-25 15Z', ink, 1.4);
    shape('M-26 10L-21 11L-22 14L-18 13L-15 15L-14 12L-11 14L-9 10L-6 11L-6 8 L-16 10Z', light);
    shape('M-27 16 Q-36 11 -34 0 Q-29 7 -23 9Z M-12 9 Q-6 9 -2 0 Q1 12 -10 17Z', '#fff6ca', 1.8);
    line('M-23 6 L-19 2 L-15 5 M-22 18L-16 19L-8 17', '#ffac48', 2);
    shape('M-30 -10L-21 -4L-22 2L-30 0Z M-19 -4 L6 -13 L0 0 L-12 4 L-18 2Z', ink);
    shape('M-30 -7 L-22 -3 L-23 0Z M-17 -1 L-2 -6 L-8 0 L-15 2Z', rage ? '#fffdf0' : '#fff369');
    if (flash || rage) {
      at(-11, -2, -0.12, flash + 0.52 * rage);
      shape('M-34 0 L-3 -1 L0 -6 L2 -1 L29 0 L1 2 L-1 6 L-3 1Z', '#fffbd1');
      end();
    }
    shape('M-37 -6L-30 -15Q-21 -34 3 -30Q23 -28 27 -11L17 -8L8 -1L0 -7L-18 -2Z', '#3a2633', 2.3);
    shape('M-30 -14 L-21 -25 L-3 -27 L-11 -14 L-18 -9Z M-2 -27 L14 -23 L21 -12 L7 -15Z', '#b13a1f');
    line('M-36 -7L-20 -11L-10 -9L4 -14L24 -10', gold, 2.5);
    shape(
      'M-15 -11 Q-35 -12 -40 -40 Q-32 -29 -23 -27 L-25 -37 L-11 -21 Q7 -25 14 -39 L13 -29 Q21 -30 29 -43 Q25 -16 -15 -11Z',
      brass,
      2.1,
    );
    line('M-36 -32Q-28 -18 -14 -17Q13 -20 24 -34', light, 2.6);
    maple(-15, -18, -0.05, 1.05, rage);
    stud(11, -6, 3.6);
    ring(18, 10, 4);
  }
  function mapleBlade(t, rage) {
    shape('M-24 -4 L30 -4 L32 -2 L32 4 L-24 4Z', '#8e2232', 2);
    line('M9 -3L14 3L19 -3L24 3 M30 -5V5', gold, 2.2);
    shape(
      'M-16 -12L-80 -14L-89 -19L-90 -14L-107 -17L-110 -12L-128 -18L-116 6L-93 15L-27 11L-17 6Z',
      '#301e32',
      2.5,
    );
    shape('M-126 -16L-117 5L-93 14L-26 10L-22 5L-52 6L-56 3L-66 6L-90 5L-106 1Z', '#fff1ab');
    shape(
      'M-108 -1L-83 3L-94 -5L-70 2L-80 -7L-55 -1L-65 -8L-33 -3L-27 2L-56 1L-64 5L-80 1Z',
      rage ? '#fffb71' : '#ff6a1c',
    );
    line('M-109 -11L-85 -8L-82 -10L-36 -9 M-111 6L-94 11L-72 10', gold, 1.6);
    shape('M-13 -20L-9 -6L-14 15L-21 19L-24 4L-22 -11Z', gold, 2);
    maple(-23, -1, -1.56, 0.68, true);
    at(31, 0, sin(5 * t) * 0.24);
    ring(1, 4, 4);
    shape('M0 8L7 15L9 33L1 27L-4 29L-1 16Z', '#ed3020', 1.8);
    line('M1 12L4 25', '#ffb728', 2);
    end();
  }
  function warden(t, m, wind, strike, hit, flash, rage) {
    const step = sin(t * 8) * m,
      breath = sin(t * 3.2),
      lean = 0.2 * wind - 0.17 * strike + 0.19 * hit - 0.08 * m,
      waist = 39 + 2 * breath + 2 * m * cos(16 * t) - 6 * wind - 4 * strike;
    at(0, 0, 0, 1.52, 1.32);
    at(-9 * strike, -waist);
    ribbon(false, true, t, m);
    leg(-19 - step * 13 - 5 * strike, waist - max(0, -cos(t * 8)) * 9 * m, true, true, false);
    leg(21 + step * 13 + 4 * strike, waist - max(0, cos(t * 8)) * 9 * m, false, true, false);
    at(0, 0, lean);
    const ax = -34 - 7 * step - 11 * wind + 18 * strike,
      ay = -24 + 2 * breath;
    arm(-15, -32, ax, ay, false, true, true);
    at(ax, ay, 0.16 - wind * 0.42);
    claw(false, true);
    end();
    at(0, 0, 0, 1.18, 1.3);
    torso(false, true, t);
    end();
    at(0, 0, 0, 1.23, 1.15);
    plates(false, true);
    end();
    maple(-5, -15, -0.2, 0.48, true);
    at(-8, -54 + breath, -0.4 * lean, 1.03);
    mapleFace(t, flash, rage);
    end();
    const angle = 2.3 + 3.28 * wind + 0.69 * strike - 0.09 * step,
      hx = 16 + 34 * cos(angle) - 6 * strike,
      hy = -28 + 34 * sin(angle) + 2 * breath;
    arm(16, -28, hx, hy, false, true, false);
    at(20, -31, 0.14 - 0.15 * wind, 1.3);
    shape('M-10 -5L4 -17L20 -23L19 -10L29 -14L24 -1L32 -2L21 14L-3 12Z', '#912034', 2);
    line('M15 -9L18 -18 M21 -2L26 -10 M20 9L28 1', '#ff8924', 2);
    shape('M-10 -7 Q0 -16 13 -11 L22 6 L20 11 L-5 13Z', '#a73823', 2.2);
    line('M-9 -3L15 -7 M-6 3L17 -2 M-4 9L21 4', ink, 2);
    line('M-8 -7Q-1 -14 12 -10 M-5 12L19 10', gold, 1.9);
    maple(6, 1, 0.13, 0.62, rage);
    end();
    at(hx, hy, blend(-0.095 + 0.03 * breath, 2.19, wind) + strike * 0.21);
    at(0, 0, 0, 0.78, 1);
    mapleBlade(t, rage);
    end();
    fist(false, true);
    end();
    end();
    end();
    end();
  }
  // Each tail is rooted behind the mask. The broad outer fans lift during the
  // spell's windup while the bead garland trails the motion of the head.
  function tail(rage) {
    shape(
      'M-10 12Q-53 -22 -21 -62L-23 -48Q-9 -59 -17 -83L-7 -76Q4 -96 1 -121Q37 -95 18 -61Q30 -65 34 -78Q38 -58 22 -40L32 -44Q31 -29 16 -22L21 -23L9 12Z',
      '#182549',
      3.1,
    );
    shape(
      'M-13 1Q-38 -14 -26 -43L-23 -38Q-1 -52 -13 -75L-5 -69Q9 -84 5 -113Q28 -90 11 -58L29 -67L17 -38L27 -39Q16 -33 5 -12L7 0Z',
      rage ? '#9d4bdb' : '#2266bd',
    );
    shape(
      'M-17 -2Q-29 -21 -23 -36L-19 -30Q-5 -45 -5 -63L0 -61Q12 -76 8 -106Q22 -81 8 -54L17 -58Q15 -40 5 -35L14 -36Q-2 -23 0 -10Z',
      rage ? '#ff8aed' : '#2feaff',
    );
    shape(
      'M-12 -9Q-20 -15 -19 -26L-15 -23Q-4 -37 3 -54L3 -44L10 -53Q11 -41 -3 -30Q-9 -21 -12 -9Z',
      '#ccfff7',
    );
    line('M3 -69Q12 -76 10 -94 M-18 -40L-14 -46', '#fff9ed', 2);
  }
  function oracle(t, m, wind, strike, hit, flash, rage) {
    const float = sin(t * 3),
      flick = sin(t * 5.2);
    at(10 + 5 * cos(2 * t) - 19 * strike, -85 + 6 * float - 8 * wind + 2 * hit, -0.03 * m);
    // The tail fan contains nine individually swaying plumes.
    for (let n = 4; n >= 0; n--) {
      for (const side of n ? [-1, 1] : [1]) {
        const angle = side * (n * 0.507 + 0.056 * cos(t * 3 + n) + 0.13 * strike - 0.11 * wind);
        at(
          12,
          7,
          angle,
          side * (0.86 + 0.06 * flick),
          0.84 + 0.078 * n + 0.03 * sin(t * 4 + n) + 0.063 * wind,
        );
        tail(rage);
        end();
      }
    }
    at(2, 0, 0.45 * wind + sin(t) * 0.1 + strike * 0.46);
    const rim = rage ? '#ffbeee' : '#bcfcff';
    dot(0, 0, 70, null, 6, ink);
    dot(0, 0, 70, null, 3, gold);
    dot(0, 0, 64, null, 1.8, rim);
    for (let i = 0; i < 12; i++) {
      at(0, 0, (i * PI) / 6);
      shape('M0 -60L-5 -70L0 -83L5 -70Z', gold, 1.7);
      dot(0, -70, 3, ink);
      dot(0, -71, 1.8, rim);
      end();
    }
    end();
    at(-8 - 5 * strike, -5 + 5 * sin(t * 3 - 0.7), 0.14 * wind - 0.16 * strike + 0.22 * hit + 0.03 * float);
    shape('M-48 17L-61 54L-41 45L-36 67L-17 55L0 68L26 51L46 57L48 39L65 43L50 12Z', '#253661', 3.8);
    line('M-54 48L-40 39L-34 57L-15 47L1 60L21 45L40 51L42 32L59 39', gold, 2.5);
    for (let i = 0; i < 15; i++) {
      const a = i * 0.206 + 0.13,
        x = cos(a) * 59,
        y = sin(a) * 53 + 1;
      if (!(i % 4)) stud(x, y, 9);
      else {
        dot(x, y, 8.7, '#231f43', 2.6);
        dot(x - 1, y - 2, 5, '#405383');
        dot(x - 3, y - 4, 2.6, rim);
      }
    }
    for (let side of [-1, 1]) {
      at(54 * side, 17, 0.3 * cos(t * 4), side * 1.55, 1.54);
      ring(0, 4, 5);
      at(0, 8, 0.57);
      talisman(4 * t);
      end();
      end();
    }
    at(-2, 58, 0.11 * sin(t * 3));
    shape('M0 -8L-11 6L0 20L11 6Z', gold, 2.6);
    shape('M0 -2L-6 6L0 14L6 6Z', rage ? '#ff4b92' : '#29edff', 1.7);
    end();
    // Gilded ivory fox mask with asymmetric openwork chevrons.
    shape(
      'M-44 -18 Q-59 -57 -54 -88L-18 -50L11 -47L58 -83L49 -31L43 -20L50 -3L45 14L29 16L33 23L16 20L8 40L-14 48L-29 35L-35 22L-49 19L-45 11L-52 12L-50 -7Z',
      '#94bde2',
      4.2,
    );
    shape(
      'M-42 -16L-52 -80L-18 -45L10 -44L53 -76L35 -25L39 -18L24 7L9 12L7 28L-15 43L-29 31L-33 13L-46 17L-43 8L-49 8L-46 -7Z',
      '#fff7dc',
    );
    shape('M-43 -27L-49 -70L-29 -42L-36 -41Z M20 -40L49 -68L30 -23L30 -37Z', '#cc244d');
    shape(
      'M-38 -19L-43 -34L-29 -21L-20 -27L-20 -11Z M-12 -13L5 -31L4 -22L25 -35L17 -21L34 -26L8 -10Z M-48 12L-30 8L-26 12L-38 19Z M-23 16L-26 26L-13 34L1 25L-6 21L-14 26Z M6 6L32 -1L45 -12L37 3L21 7L34 9L9 15Z',
      '#d01849',
    );
    shape('M-46 -16L-23 -7L-22 4L-32 5L-39 0Z M-15 0L15 -13L37 -19L24 -2L2 6L-7 6Z', ink, 1.8);
    shape('M-40 -9L-24 -4L-24 1L-32 -1Z M-10 1L23 -11L13 -2L-3 3Z', rage ? '#fe3093' : '#13dacb');
    line('M-30 -5L-26 -3 M-4 1L10 -4', '#fff', 2.8);
    shape('M-28 14L-21 10L-6 13L-16 21L-23 20Z M-21 33L-13 37L0 29L-9 41L-15 43Z', ink);
    // Phoenix brow ornament.
    shape(
      'M-9 -20L-30 -42L-37 -64L-22 -52L-18 -65L-11 -57L1 -78L5 -57L20 -65L17 -51L37 -58L24 -41Z',
      gold,
      3.1,
    );
    shape('M-10 -34L-24 -48L-15 -44L-15 -54L-9 -47L0 -68L-2 -44L16 -54L12 -44L25 -51Z', light);
    shape('M-9 -15L-22 -36L-6 -56L7 -34Z', brass, 2.8);
    shape('M-9 -23L-15 -36L-6 -49L1 -34Z', rage ? '#ff6fd1' : '#35ebff', 2.3);
    line('M-11 -35L-7 -43', '#fff', 2.5);
    if (flash > 0 || rage) {
      at(-6, -3, -0.11, flash + 0.5 * rage);
      shape('M-62 0L-7 -2L1 -11L3 -2L63 0L2 2L-2 9L-6 2Z', '#fff9e3');
      end();
    }
    end();
    end();
  }
  function fury(type, t) {
    at(0, -110);
    const color = type === 'warden' ? '#ff7216' : '#c751ff';
    for (let i = 0; i < 11; i++) {
      let q = (t * 0.96 + i * 0.179) % 1;
      const side = i % 2 ? -1 : 1;
      at(side * (76 + 31 * sin(1.3 * i) + 18 * q), 95 - q * 164, 0.23 * side);
      c.globalAlpha *= (1 - q) * 0.8;
      shape('M0 12L-7 0L3 -49L4 0Z', color);
      shape('M0 5L-3 0L3 -21L2 0Z', '#fff7b6');
      end();
    }
    end();
  }
  return function drawMonster(context, p) {
    c = context;
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    let { type, time: t = 0, move: m = 0, phase: mode = 'idle', progress: u = 0 } = p;
    const strike = mode === 'attack' ? ease(u / 0.32) * (1 - ease((u - 0.49) / 0.5)) : 0;
    const wind = mode === 'wind' ? ease(u / 0.8) : mode === 'attack' ? 1 - ease(u / 0.314) : 0;
    const hit = mode === 'hurt' ? sin(PI * (1 - u) * 0.76) : 0;
    const flash = mode === 'wind' ? ease((u - 0.38) / 0.37) : 0;
    if (mode === 'dead') {
      c.translate(20 * u, -15 * sin(PI * u));
      c.rotate(1.4 * ease(u));
      c.scale(1 - 0.2 * u, 1 - 0.38 * u);
    }
    if (type === 'boss') c.scale(1.72, 1.62);
    const rage = p.rage ? 1 : 0;
    if (rage && (type === 'warden' || type === 'oracle')) fury(type, t);
    if (type === 'warden') warden(t, m, wind, strike, hit, flash, rage);
    else if (type === 'oracle') oracle(t, m, wind, strike, hit, flash, rage);
    else if (type === 'wisp') wisp(t, m, wind, strike, hit, flash);
    else fighter(type, t, m, wind, strike, hit, flash);
    c.restore();
  };
})();
if (typeof window !== 'undefined') window.drawMonster = drawMonster;
