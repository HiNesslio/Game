// Travelling smith, drawn in a 320 x 320 local frame with no background.
(() => {
  'use strict';
  const ink = '#1b101d',
    deep = '#351c26',
    coffee = '#59302d',
    rust = '#942f20';
  const fur = '#db4922',
    orange = '#ff762c',
    cream = '#fff1c5',
    peach = '#f3b06a';
  const bronze = '#99461e',
    gold = '#fca938',
    light = '#ffed92';
  const iron = '#2b273b',
    steel = '#615e7d',
    gleam = '#c1d3d7';
  const jade = '#0f636e',
    sea = '#16a590',
    blue = '#223953';
  const paths = new Map();
  const { sin, cos, PI } = Math;
  function ease(t, start, end) {
    const a = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return a * a * (3 - 2 * a);
  }
  window.drawMerchant = function drawMerchant(c, time = 0) {
    const t = time,
      cycle = t % 2.8,
      puff = sin(t * 3);
    // The hand, impact flash and sparks share the same moment of contact.
    const raise = ease(cycle, 0.45, 0.88) - ease(cycle, 0.88, 1.02);
    const hit = ease(cycle, 0.87, 1.02) - ease(cycle, 1.13, 1.62);
    const flash = Math.max(0, 1 - Math.abs(cycle - 1.03) * 10);
    const blink = 1 - Math.max(0, 1 - Math.abs(cycle - 1.03) * 12, 1 - Math.abs(cycle - 2.24) * 18);
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    function draw(d, color, width = 0, stroke = ink) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      const p = paths.get(d);
      if (color) {
        c.fillStyle = color;
        c.fill(p);
      }
      if (width) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke(p);
      }
    }
    function oval(x, y, rx, ry, color, width = 0, stroke = ink) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
      c.fillStyle = color;
      c.fill();
      if (width) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    function line(x, y, xx, yy, color, w) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(xx, yy);
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    function at(x, y, r = 0, sx = 1, sy = sx) {
      c.save();
      c.translate(x, y);
      if (r) c.rotate(r);
      if (sx !== 1 || sy !== 1) c.scale(sx, sy);
    }
    function end() {
      c.restore();
    }
    function both(fn) {
      fn();
      at(0, 0, 0, -1, 1);
      fn();
      end();
    }
    function stud(x, y, r = 3) {
      oval(x, y, r, r, bronze, 1.5);
      oval(x, y - 0.6, r * 0.8, r * 0.75, gold);
      oval(x - r * 0.16, y - r * 0.45, r * 0.49, r * 0.32, light);
    }
    function bloom(x, y, r, core, mid) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, core);
      g.addColorStop(0.37, mid);
      g.addColorStop(1, '#fe6b1100');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function star(x, y, r, a = 0) {
      at(x, y, a, r);
      draw('M0 -1Q.07 -.07 .76 0Q.05 .09 0 1Q-.07 .09 -.76 0Q-.06 -.08 0 -1', '#fffad3');
      end();
    }
    function flame(x, y, r, phase) {
      const flick = sin(t * 14 + phase);
      at(x, y, 0.15 * sin(t * 7 + phase), r, r * (1 + 0.09 * flick));
      draw(
        'M-11 -4Q-16 -16 -6 -25Q-8 -17 -3 -17Q3 -23 -2 -42Q9 -35 8 -21Q14 -22 15 -27Q20 -11 10 -2L4 1Z',
        '#f83a17',
      );
      draw('M-8 -3Q-12 -9 -8 -18L-5 -13Q3 -16 3 -29Q7 -23 6 -14L13 -17Q13 -5 6 -2Z', '#ff9c14');
      draw('M-4 -2L-6 -10L-1 -8L4 -18L6 -11L10 -11L6 -1Z', '#fff590');
      end();
    }
    function weapon(x, y, r) {
      at(x, y, r);
      draw('M-7 -49L-5 -124L6 -124L8 -49Z', coffee, 3);
      draw(
        'M-8 -58L-8 -69L7 -79L6 -68ZM-6 -77L-6 -89L7 -99L6 -88ZM-6 -96L-6 -108L6 -117L6 -106Z',
        jade,
        1.5,
      );
      draw('M-8 -122L-6 -130L6 -130L8 -122L6 -117L-6 -117Z', gold, 3);
      draw('M-6 -128L5 -128L7 -125L-3 -125Z', light);
      draw('M-19 -48L-16 -57Q0 -63 16 -57L19 -48L4 -43L-4 -43Z', bronze, 3);
      draw('M-14 -55Q0 -59 14 -55L16 -51L0 -54L-16 -51Z', gold);
      draw('M-12 32L-11 -45L9 -45L6 32Z', steel, 3);
      draw('M-10 -34L8 -40L8 -31L-10 -26ZM-11 -14L6 -20L6 -16L-11 -9Z', gold);
      stud(0, -52, 4);
      end();
    }
    oval(3, 119, 138, 24, '#0904175e');
    oval(11, 119, 113, 16, '#09041782');
    // The smith's tail curls behind the arm and sweeps in a slow arc.
    at(-28, 81, 0.048 * sin(t * 2.7));
    draw('M5 17Q-57 41 -96 7Q-124 -19 -114 -76Q-106 -96 -88 -92Q-71 -89 -72 -59Q-73 -12 -22 -26Z', rust, 5);
    draw(
      'M-99 -89Q-73 -92 -75 -57Q-76 -21 -45 -24Q-19 -19 -8 8Q-102 7 -113 -52Q-115 -78 -105 -83Z',
      orange,
    );
    draw(
      'M-114 -67Q-93 -80 -75 -64L-73 -48Q-88 -62 -114 -48ZM-111 -31Q-97 -45 -71 -36L-62 -25Q-89 -27 -103 -11ZM-90 9Q-90 -10 -66 -24L-51 -21Q-71 -6 -69 19Z',
      coffee,
    );
    draw('M-113 -70Q-110 -94 -90 -89Q-80 -87 -77 -72Q-94 -79 -113 -70Z', cream);
    end();
    weapon(86, 64, 0.42);
    weapon(93, 59, 0.14);
    // Portable forge, bronze vents and hot coals.
    at(105, 66);
    bloom(2, -46, 51, '#ff7c14ba', '#ed421a77');
    draw('M-35 -17L41 -18L32 2L30 39L-32 44Z', iron, 4);
    draw('M-29 -2L31 -8L30 4L-27 10ZM-34 33L33 28L33 37L-33 43Z', bronze, 3);
    for (let i = 0; i < 3; i++) {
      const x = i * 15 - 13,
        y = 19 - i;
      oval(x, y, 5.3, 9, ink);
      oval(x, y, 3.2, 6.7, '#ff521c');
      oval(x, y + 2, 2, 4.7, light);
    }
    oval(1, -16, 39, 10, bronze, 4);
    oval(2, -18, 31, 7, '#ed2814');
    for (let i = 0; i < 5; i++) flame(-22 + i * 11, -15, 0.68 + 0.52 * sin((PI * i) / 4), i * 1.45);
    draw('M-37 -14Q10 -1 40 -17L38 -9Q7 6 -34 -6Z', gold, 2);
    bloom(5, -29, 32, '#ffdd5166', '#fd341742');
    for (let i = 0; i < 8; i++) {
      const d = (i * 0.173 + t * 0.64) % 1;
      oval(
        -18 + i * 5 + sin(5 * d + i) * 8,
        -19 - d * 66,
        1.7 * (1 - d),
        4 * (1 - d),
        i % 2 ? light : orange,
      );
    }
    end();
    // Indigo work coat, leather bib and scarf knot.
    at(0, 4 + puff * 1.3 + hit * 4);
    draw('M-60 82Q-72 44 -54 8L-40 -9H42L60 7Q79 30 63 76L49 98H-51Z', blue, 5);
    draw('M-61 74Q-66 44 -53 18L-31 29L-23 71ZM40 72L51 15L62 18L67 39L62 73Z', jade, 2);
    draw('M-45 6L0 35L42 0L29 -15H-31Z', iron, 3);
    draw('M-39 4L5 29L-1 37L-46 13ZM33 -1L42 6L-14 46L-20 34Z', sea, 3);
    draw('M-54 55L-37 44L-31 15H31L37 44L58 55L50 96H-51Z', coffee, 4);
    draw('M-37 44L-31 15H31L37 44L55 55V66Q11 38 -42 62L-48 55Z', '#88432b');
    draw('M-39 16L-30 4L-18 32L-27 37ZM26 32L18 27L35 3L42 15Z', bronze, 3);
    stud(-25, 30, 4);
    stud(25, 30, 4);
    draw('M-51 -8Q-56 11 -21 16L4 24Q27 19 42 12L49 -8Z', '#891529', 4);
    draw('M-47 -1Q-14 14 40 1Q31 10 5 13Q-17 17 -47 -1Z', '#f13f25');
    draw('M0 14L11 22L1 32L-9 22Z', gold, 2);
    draw('M0 18L5 22L0 27L-4 22Z', light);
    // Right sleeve holds the tongs while the paw follows the billet.
    draw('M44 23Q66 0 79 22L93 42L74 67L48 55Z', jade, 4);
    draw('M74 24L79 29L59 47L53 43Z', sea);
    draw('M68 28L91 45L84 60L59 42Z', iron, 3);
    end();
    // Ears, cheek tufts and the headband tails.
    at(0, -58 + puff * 2.3 + hit * 8, -0.055 + 0.021 * sin(2 * t) + hit * 0.1);
    at(-61, -37, -0.1 + 0.08 * sin(t * 5));
    draw('M0 -4Q-24 -22 -48 -12L-36 -8L-49 1Q-30 -5 -6 10Z', jade, 3.2);
    draw('M-2 1Q-24 6 -34 22L-22 18L-24 27Q-4 17 4 9Z', sea, 3.2);
    draw('M-32 -10L-28 -11L-24 -3L-28 -2ZM-19 9L-11 5L-8 13L-13 17Z', gold);
    end();
    both(() => {
      at(53, -49, 0.18 + 0.05 * sin(t * 3));
      draw('M-29 3Q-10 -31 12 -29Q29 -22 21 22L10 32Z', cream, 4.5);
      draw('M-21 1Q0 -27 13 -22Q24 -7 15 19Z', peach);
      draw('M-14 4Q1 -19 11 -17Q20 -1 12 17Z', coffee, 2.8);
      draw('M-8 5L8 -10L8 0L13 -2L12 15Z', '#dd6955');
      end();
    });
    draw(
      'M-66 -26Q-47 -64 -9 -60L3 -67L6 -61L19 -64L15 -58Q51 -54 66 -25L68 -9L77 10L69 10L78 25L62 26L67 34L46 38Q30 55 1 56Q-32 54 -46 39L-64 36L-61 29L-79 27L-70 14L-78 13L-68 -4Z',
      rust,
      5,
    );
    draw('M-66 -25Q-42 -57 -7 -58L3 -64L5 -58L16 -62L10 -55Q48 -51 64 -28L65 6L50 25L-50 34L-69 6Z', fur);
    draw('M-51 -38Q-32 -52 -7 -54L4 -60L5 -54L12 -57L8 -51L26 -48Q-20 -48 -55 -31Z', orange);
    both(() => {
      draw('M43 -18L64 -26L68 -2L73 6L65 4L75 21L60 20L63 29L44 34L27 46L13 37Q48 22 43 -18Z', peach);
      draw('M44 -19L61 -23L68 1L62 -1L71 16L58 14L61 24L34 32L26 26L41 8Z', cream);
      draw('M16 18Q13 -1 33 -8Q45 -7 47 10Q46 31 29 38L19 38L9 27Z', rust);
      draw('M21 12Q34 -3 42 0L42 14L26 31L17 25Z', coffee);
      draw('M50 -6L57 2L53 3L57 11L43 20Q51 10 50 -6Z', '#fffbed');
      draw('M44 17L53 15L47 21L38 24Z', '#ee8056');
      draw('M11 -5Q14 -20 31 -18Q39 -15 33 -9Q30 -5 16 -3Z', cream, 1.7, rust);
      // A blink narrows the eyes around their own centre, leaving the fur stationary.
      at(25, 7, 0, 1, 0.11 + 0.89 * blink);
      oval(0, 0, 9.3, 11.8, ink, 1.7);
      oval(0.5, 4, 5.6, 5.4, '#914322');
      oval(0, 6, 4.1, 2.4, gold);
      oval(-2.8, -4.3, 3.2, 3.4, '#fffde3');
      oval(3.2, 0.2, 1.2, 1.2, '#ffebb1');
      end();
    });
    draw('M-27 33Q-29 18 -13 15L0 5L12 15Q29 16 28 33Q20 49 0 50Q-20 49 -27 33Z', peach);
    draw('M-26 30Q-26 18 -11 17L0 10L11 17Q25 17 26 29L16 37L0 46L-15 40Z', cream);
    draw('M-10 17Q1 12 11 17Q7 27 0 26Q-6 25 -10 17Z', ink, 1.5);
    oval(-2, 18, 4, 1.7, '#926772');
    draw('M-11 32Q0 29 10 32Q0 51 -11 32Z', deep, 2.5);
    draw('M-4 37Q1 33 6 37Q1 43 -4 37Z', '#ff6f74');
    draw('M-17 29Q-8 37 0 26Q10 37 17 29', null, 2.6);
    draw('M-68 -33Q-5 -50 67 -37L68 -19Q-4 -33 -65 -16Z', jade, 4);
    draw('M-64 -31Q-2 -47 65 -35L65 -29Q-7 -39 -62 -23Z', sea);
    both(() => {
      draw('M26 -37L34 -38L29 -27L23 -28ZM38 -36L43 -36L39 -27L34 -27Z', cream);
    });
    draw('M-16 -31L-2 -47L15 -34L1 -18Z', gold, 3.2);
    draw('M-11 -32L-2 -42L9 -34L0 -24Z', iron);
    draw('M-5 -32L0 -39L1 -33L5 -35L2 -29L-2 -28Z', light);
    at(70, -2, 0.18 * sin(t * 3.4));
    draw('M-1 2L1 14', null, 3, bronze);
    draw('M-4 11L4 11L8 29L1 26L-5 30Z', '#e92e23', 2.3);
    stud(0, 2, 5);
    stud(0, 10, 3);
    end();
    end();
    // Forging block, bands and glowing unfinished blade.
    at(-14, 74);
    draw('M-47 52L-43 23L35 21L43 51L32 59H-36Z', coffee, 4);
    draw('M-40 24L-35 51L23 52L32 29Z', '#874125');
    draw('M-44 45H40L42 52H-44Z', steel, 2.7);
    stud(-35, 49);
    stud(29, 49);
    draw('M-58 -3H43V13L25 16Q12 24 24 30L38 33L42 40H-47L-43 32Q-24 33 -28 16Q-54 16 -69 -1Z', iron, 4);
    draw('M-61 1L39 -1V10L19 13Q10 14 7 23L-18 21L-28 12L-51 10Z', steel);
    draw('M-38 32H28L35 36H-41Z', steel);
    draw('M-67 -2H45V5H-55Z', gleam, 2.5);
    draw('M-11 11L-3 17L-12 26L-20 18Z', gold, 2);
    draw('M-10 15L-7 17L-12 22L-16 18Z', light);
    end();
    line(30, 69, 88, 47, ink, 8);
    line(30, 68, 88, 47, steel, 3);
    line(29, 62, 87, 70, ink, 8);
    line(30, 62, 87, 69, gleam, 3);
    stud(42, 64, 4);
    draw('M-56 64L-33 57L33 61L37 70L-40 71Z', '#e63c0b', 2.5);
    draw('M-52 65L-31 60L32 63L32 67L-36 68Z', '#ffae12');
    draw('M-44 65L-26 61L15 64L-23 66Z', '#ffffbd');
    bloom(-24, 65, 57, '#ff92054f', '#ff5a0929');
    at(71, 52);
    draw('M-14 0Q-16 -12 3 -10Q24 -9 16 15Q13 24 -1 18Q-12 20 -15 10Z', deep, 3.6);
    draw('M-12 -2Q0 -13 13 -3Q0 -4 -12 3Z', '#99412b');
    draw('M-10 5L-7 13M-2 6L1 16M6 4L9 13', null, 2);
    end();
    // The left paw hinges at the shoulder. At full swing the steel face meets the sword.
    const hx = -91 + 8 * hit - 5 * raise,
      hy = 11 + 31 * hit - 12 * raise + 2 * puff;
    at(-49, 24, Math.atan2(hy - 24, hx + 49));
    draw('M-3 -15Q16 -29 37 -15V15Q16 26 -3 15Z', jade, 4);
    draw('M4 -10L23 -17L30 -10L18 -11Z', sea);
    draw('M24 -20H35V18H24Z', iron, 3);
    draw('M28 -18H30V15H28Z', gold);
    end();
    at(hx, hy, -0.5 - 0.25 * raise + 2.07 * hit);
    draw('M-6 -53H6V27L0 31L-7 27Z', coffee, 3.5);
    draw('M-4 -50H0V25H-4Z', '#d06a32');
    draw('M-7 -26L7 -31V-26L-7 -21ZM-7 -10L6 -16V-11L-7 -5ZM-7 21H6V26H-7Z', gold, 1.5);
    draw('M-20 -61L-15 -68L-10 -65H12L18 -68L23 -63V-40L18 -36L11 -40H-14L-20 -38L-24 -44V-58Z', iron, 4.3);
    draw('M-21 -58L-16 -64L14 -62L18 -65L21 -61L20 -56L-14 -53L-21 -50Z', steel);
    draw('M-21 -57L-16 -64L-5 -62L-17 -60L-20 -53ZM18 -63L21 -60V-46L18 -44Z', gleam);
    draw('M-7 -65H7V-40H-7Z', bronze, 2.7);
    draw('M-5 -64H5V-43H-4Z', gold);
    stud(0, -53, 4);
    end();
    at(hx, hy, hit * 0.25);
    draw('M-13 13Q-25 7 -16 -12Q-9 -23 4 -11Q16 -15 17 -4Q19 6 11 8Q3 21 -13 13Z', deep, 3.5);
    draw('M-18 -3Q-12 -21 3 -9L12 -10L14 -6L-5 -7L-15 2Z', '#a24a31');
    draw('M-4 -9L-9 -1L-4 6L11 8M-4 -1L14 1', null, 2.5);
    end();
    // Bottles and stacked coins at the edge of the stall.
    at(95, 101);
    draw('M-22 18L-18 4L-9 -4L-8 -24H9L10 -3L21 5L23 18L13 25H-12Z', '#143444', 3);
    draw('M-18 16Q-16 -3 4 1Q17 3 18 17L11 22H-8Z', sea);
    draw('M-16 15Q-14 5 -3 4Q-10 9 -9 17Z', '#adffbb');
    draw('M-6 -17V-27H7V-17Z', bronze, 2);
    draw('M-10 -19H11L11 -13H-10Z', gold, 2);
    draw('M-9 -9L11 -12L13 -5L-10 -3Z', '#ed2f2a', 2);
    draw('M-4 6H2V11H8V16H2V21H-4V16H-9V11H-4Z', light);
    end();
    for (const [x, y, count] of [
      [-104, 109, 3],
      [-74, 122, 2],
      [53, 119, 4],
      [71, 127, 2],
    ]) {
      for (let i = 0; i < count; i++) {
        const yy = y - i * 6;
        oval(x, yy, 17, 6.7, bronze, 2.7);
        oval(x, yy - 3, 16, 5, gold, 1.7, bronze);
        oval(x, yy - 4, 13, 3.7, light);
        oval(x, yy - 4, 7, 2.5, bronze);
      }
    }
    star(52, 93, 5 + sin(t * 4) * 3);
    star(-113, 89, 5 + cos(t * 4) * 3);
    if (flash > 0) {
      at(0, 0);
      c.globalAlpha *= flash;
      bloom(-30, 63, 78, '#fffec7', '#ffb31b85');
      star(-30, 63, 31 * flash, -0.23);
      end();
    }
    const age = cycle - 1.02;
    if (age >= 0 && age < 0.54) {
      for (let i = 0; i < 15; i++) {
        const a = -0.25 - i * 0.196,
          v = 95 + sin(13 * i) * 52 + 45;
        const x = -30 + v * age * cos(a),
          y = 63 + v * age * sin(a) + 177 * age * age;
        at(x, y, a + age);
        c.globalAlpha *= 1 - age / 0.54;
        oval(0, 0, 4 + cos(i) * 2, 1.5, i % 2 ? light : orange);
        end();
      }
    }
    c.restore();
  };
})();
