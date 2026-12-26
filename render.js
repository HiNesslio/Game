'use strict';
const canvas = $('#world'),
  ctx = canvas.getContext('2d', { alpha: false }),
  ui = $('#ui'),
  pi = Math.PI;
const maps = [1, 2, 3].map((i) => {
  let img = new Image();
  img.src = 'assets/' + i + '.webp';
  return img;
});
const leaves = Array.from({ length: 38 }, () => ({
  x: Math.random(),
  y: Math.random(),
  k: rand(2, 9),
  f: rand(0.7, 2),
}));
const leafShape = new Path2D('M0 5L-9 1L-5 0L-10 -6L-3 -4L0 -12L3 -4L9 -7L6 0L10 0L1 5L0 9Z');
let scale = 1;
// Uniform UI scaling preserves touch targets while the arena expands for wide displays.
function resize() {
  if (innerWidth <= innerHeight) {
    if (started && !menu && !delay) openMenu('pause');
    return;
  }
  const w = W,
    h = H;
  scale = Math.min(innerWidth / 1130, innerHeight / 720);
  W = innerWidth / scale;
  H = innerHeight / scale;
  if (hero) {
    const locations = [
      hero,
      ...enemies,
      ...shots,
      ...bombs,
      ...ghosts,
      ...particles,
      ...hero.echoes.filter((e) => e.x != null),
    ];
    if (hazard) locations.push(hazard);
    for (let e of locations) {
      e.x *= W / w;
      if (e.origin != null) e.origin *= W / w;
      e.y *= H / h;
      if (e.originY != null) e.originY *= H / h;
      if (e.destination != null) {
        e.destination *= W / w;
        e.destinationY *= H / h;
      }
      if (e.tx != null) {
        e.tx *= W / w;
        e.ty *= H / h;
      }
    }
  }
  ui.style.cssText =
    'width:' +
    W +
    'px;height:' +
    H +
    'px;transform:scale(' +
    scale +
    ');--safeL:calc(env(safe-area-inset-left,0px) / ' +
    scale +
    ' + 9px);--safeR:calc(env(safe-area-inset-right,0px) / ' +
    scale +
    ' + 9px)';
  let res = Math.min(devicePixelRatio, 2100 / innerWidth, 1260 / innerHeight);
  canvas.width = Math.round(innerWidth * res);
  canvas.height = Math.round(innerHeight * res);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  if (hero && menu) draw();
}
function fx(kind, x, y, life, extra) {
  particles.push({ kind, x, y, life, t: 0, vx: 0, vy: 0, ...extra });
}
function burst(x, y, c, n) {
  for (let i = 0; i < n; i++) {
    let a = rand(0, pi * 2),
      v = rand(100, 550);
    fx('spark', x, y, rand(0.19, 0.43), {
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 70,
      c: i % 3 ? c : '#fff7a9',
    });
  }
}
function pop(e, label, c, crit = false) {
  fx('text', e.x + rand(-17, 17), e.y - (e.h || 180), 0.78, { label, c, crit, vy: -86, vx: rand(-25, 25) });
}
function oval(x, y, w, h, col, edge, line = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, pi * 2);
  ctx.fillStyle = col;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = line;
    ctx.stroke();
  }
}
function glow(x, y, size, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, size);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = g;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);
}
function arc(x, y, r, begin, end, c, width, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha *= clamp(alpha, 0, 1);
  for (let k = 0; k < 3; k++) {
    let radius = r - k * 4;
    ctx.beginPath();
    for (let i = 0; i <= 32; i++) {
      const a = begin + ((end - begin) * i) / 32;
      ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
    }
    for (let i = 32; i >= 0; i--) {
      const a = begin + ((end - begin) * i) / 32,
        l = radius - ([1, 0.48, 0.15][k] * width * Math.sin((i / 32) * 2.7) * i) / 32;
      ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    }
    ctx.closePath();
    ctx.fillStyle = [c + '88', c, '#fffbd1'][k];
    ctx.fill();
  }
  ctx.restore();
}
function ambient(front) {
  const stage = chapter();
  for (let l of leaves) {
    if (l.k > 7 !== front) continue;
    let x = W * ((l.x + time * 0.052 * l.f) % 1) + 24 * Math.sin(l.f * time),
      y = H * ((l.y + time * l.f * (stage ? -0.076 : 0.052) + 1000) % 1);
    ctx.save();
    ctx.translate(x, y);
    if (!stage) {
      ctx.rotate(l.x * 50 + time * l.f * 2);
      ctx.scale(l.k * 0.105, l.k * 0.104 * Math.cos(l.y * 50 + time * 3));
      ctx.fillStyle = l.k > 7 ? '#e83113ed' : l.k > 4 ? '#d01a0cdf' : '#ffae44';
      ctx.fill(leafShape);
    } else {
      glow(0, 0, l.k * 2, stage === 1 ? '#47edffca' : '#ff6913');
      oval(0, 0, 1, l.k * 0.38, '#ffefa1');
    }
    ctx.restore();
  }
}
function warning(e) {
  let { x, y, progress: p, face: f } = e;
  if (e.mode === 'mend') {
    if (!e.patient?.hp) return;
    const o = e.patient;
    ctx.save();
    ctx.strokeStyle = '#8dffcc';
    ctx.lineWidth = 4;
    ctx.setLineDash([13, 8]);
    ctx.lineDashOffset = -time * 54;
    ctx.beginPath();
    ctx.moveTo(x, y - 96);
    ctx.quadraticCurveTo((x + o.x) / 2, Math.min(y, o.y) - 214, o.x, o.y - 75);
    ctx.stroke();
    glow(o.x, o.y - 70, 37, '#40de9a');
    ctx.restore();
    return;
  }
  if (e.mode === 'dive' || e.mode === 'bomb') {
    const r = e.mode === 'dive' ? 105 : 154,
      v = e.mode === 'dive' ? 70 : 59;
    oval(e.tx, e.ty, r, v, '#ff28124c', '#ff6329', 4);
    oval(e.tx, e.ty, r * p, v * p, '#ff531845', '#ffd18e', 2);
    return;
  }
  if (e.mode === 'rush') {
    const l = Math.min(x, e.tx) - 81,
      w = Math.abs(e.tx - x) + 162,
      top = (y + e.ty) / 2 - 75;
    ctx.fillStyle = '#ff271346';
    ctx.fillRect(l, top, w, 150);
    ctx.strokeStyle = '#ffc16c';
    ctx.lineWidth = 3;
    ctx.strokeRect(l, top, w, 150);
    ctx.fillStyle = '#ff441b64';
    ctx.fillRect(f > 0 ? l : l + w * (1 - p), top, w * p, 150);
    return;
  }
  if (e.mode === 'spread') {
    const a = Math.atan2(e.ty - y, e.tx - x);
    ctx.save();
    ctx.translate(x, y - 58);
    ctx.rotate(a);
    for (let i = -2; i <= 2; i++) {
      const d = 440 * p;
      ctx.strokeStyle = '#6bffff99';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(i * 0.21) * d, Math.sin(i * 0.21) * d);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (e.mode === 'orb') {
    glow(x + f * 41, y - 59, 26 + 22 * p, '#24f7d4');
    oval(x + f * 41, y - 59, 4 + 10 * p, 4 + 10 * p, '#e1fff7');
    return;
  }
  let r = e.range * 0.6,
    ry = 58,
    tx = x + f * r * 0.74,
    ty = y;
  if (e.mode === 'rain' || e.mode === 'blink') {
    r = e.mode === 'blink' ? 180 : 110;
    ry = r / 2.6;
    tx = e.tx;
    ty = e.ty;
  }
  if (e.mode === 'nova') {
    r = 323;
    ry = r / 2.6;
    tx = x;
  }
  oval(tx, ty, r, ry, '#ff112739', '#ff4427', 3);
  oval(tx, ty, r * p, ry * p, '#ff372464', '#ffb449', 2);
}
// Composite a tinted silhouette once per character. Applying a filter to
// hundreds of individual painted paths is expensive on software renderers.
const spriteLayer = document.createElement('canvas');
spriteLayer.width = 690;
spriteLayer.height = 540;
const ink = spriteLayer.getContext('2d');
function paintSprite(player, e, ghost) {
  const tinted = e.blink > 0.02 || e.ice > 0 || ghost;
  const c = tinted ? ink : ctx;
  if (tinted) {
    c.clearRect(0, 0, 690, 540);
    c.save();
    c.translate(345, 350);
  }
  if (player) drawHero(c, { ...e, time, color: school().color });
  else drawMonster(c, { ...e, time: e.ice > 0 ? 0 : time + e.offset });
  if (tinted) {
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = e.ice > 0 ? '#89efffb0' : ghost ? '#8deaff8c' : '#fff5cfa6';
    c.fillRect(-345, -350, 690, 540);
    c.restore();
    ctx.drawImage(spriteLayer, -345, -350);
  }
}
function artGlow(e) {
  const p = e.progress,
    c = school().color;
  if (e.phase === 'charge') {
    const gold = artLevel() === 3;
    ctx.save();
    ctx.translate(0, -58);
    for (let i = 0; i < 12; i++) {
      const f = (time * 1.5 + i * 0.38) % 1,
        a = (i * pi) / 6,
        dist = 36 + (1 - f) * 91;
      const x = Math.cos(a) * dist,
        y = Math.sin(a) * dist * 0.7;
      ctx.strokeStyle = gold ? '#fff18d' : c;
      ctx.lineWidth = 2.5;
      ctx.globalAlpha = 1 - f;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(0.8 * x, 0.8 * y);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#181122';
    ctx.fillRect(-54, -162, 108, 13);
    if (e.weapon === 'bow') {
      ctx.fillStyle = '#ffb61b';
      ctx.fillRect(1, -160, 30, 9);
    }
    ctx.fillStyle = gold ? '#ffffaa' : c;
    ctx.fillRect(-51, -160, Math.min(102, e.weapon === 'bow' ? 100 * e.chargeTime : 102 * p), 9);
  } else if (e.phase === 'art') {
    if (e.weapon === 'great' && p > 0.12 && p < 0.62)
      arc(9, -55, 206, -2.46, Math.min(0.37, -2.46 + (p - 0.12) * 12), c, 108, (0.62 - p) * 4);
    if (e.weapon === 'dual' && p > 0.2 && p < 0.85) {
      ctx.save();
      ctx.translate(0, -52);
      ctx.scale(1, 0.24);
      for (let i of [0, pi]) arc(0, 0, 151, i + p * 19 - 2.86, i + p * 19, c, 58, 1);
      ctx.restore();
    }
    if (e.weapon === 'bow') glow(60, -67, 48, c + '99');
  }
}
function weaponTrail(e) {
  const p = e.progress,
    c = school().color;
  const reverse = e.combo === 1,
    heavy = e.combo === 2;
  if (e.weapon === 'bow') {
    if (p < 0.61) glow(64, -65, (heavy ? 54 : 28) * Math.sin((Math.PI * p) / 0.62), c + 'cc');
    return;
  }
  if (heavy && e.weapon === 'dual') {
    if (p < 0.21 || p > 0.81) return;
    ctx.save();
    ctx.translate(0, -52);
    ctx.scale(1, 0.24);
    const a = (p - 0.44) * 11;
    for (let i of [0, pi]) arc(0, 0, 137, a + i - 2.95, a + i, c, 56, Math.sin(((p - 0.21) / 0.6) * pi));
    ctx.restore();
    return;
  }
  if (heavy && e.weapon === 'katana') {
    if (p < 0.25 || p > 0.78) return;
    ctx.save();
    ctx.globalAlpha *= Math.sin(((p - 0.25) / 0.53) * pi);
    ctx.rotate(-0.04);
    for (let i = 0; i < 3; i++) {
      const d = [19, 10, 3][i];
      ctx.beginPath();
      ctx.moveTo(-225, -55);
      ctx.lineTo(67, -55 - d);
      ctx.lineTo(213, -55);
      ctx.lineTo(26, -55 + d);
      ctx.closePath();
      ctx.fillStyle = [c + '66', c, '#fff8ce'][i];
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  const k = clamp((p - (reverse ? 0.39 : 0.24)) / 0.26, 0, 1);
  const a = reverse ? 0.29 : -2.43,
    b = reverse ? -2.2 : 0.3;
  const radius = e.weapon === 'dual' ? 120 : e.weapon === 'katana' ? 155 : heavy ? 199 : 179;
  if (k > 0 && p < 0.83)
    arc(
      12,
      -54,
      radius,
      a + (b - a) * clamp((p - 0.52) * 3, 0, 1),
      a + (b - a) * k,
      c,
      e.weapon === 'great' ? (heavy ? 86 : 58) : 36,
      (0.83 - p) * 5,
    );
}
const arrowHead = new Path2D('M15 0L-9 -8L-5 0L-9 8Z');
const arrowTail = new Path2D('M-48 0L-64 -7L-77 -7L-69 0L-77 7L-64 7Z');
function drawArrow(s) {
  ctx.save();
  ctx.translate(s.x, s.y - 65);
  ctx.rotate(Math.atan2(s.vy, s.vx));
  const c = schools[s.school].color;
  const length = s.heavy ? 199 : 110;
  const paint = ctx.createLinearGradient(-length, 0, 6, 0);
  paint.addColorStop(0, c + '00');
  paint.addColorStop(0.86, c + 'e0');
  paint.addColorStop(1, '#fffbd0');
  ctx.beginPath();
  ctx.moveTo(-length, 0);
  ctx.lineTo(-8, s.heavy ? 12 : 6);
  ctx.lineTo(10, 0);
  ctx.lineTo(-8, s.heavy ? -12 : -6);
  ctx.fillStyle = paint;
  ctx.fill();
  ctx.fillStyle = '#26111e';
  ctx.fillRect(-70, -3, 70, 6);
  ctx.fillStyle = '#ffebb0';
  ctx.fillRect(-70, -1, 70, 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#26111e';
  ctx.fillStyle = c;
  ctx.fill(arrowTail);
  ctx.stroke(arrowTail);
  glow(0, 0, s.heavy ? 36 : 19, c);
  ctx.fillStyle = '#fffde9';
  ctx.fill(arrowHead);
  ctx.stroke(arrowHead);
  ctx.restore();
}
function actor(e, ghost = false) {
  let player = e.type === 'hero',
    p = e.progress,
    f = e.face;
  const s = (player ? 1.16 : e.chief ? 1.02 : e.type === 'wisp' ? 1.21 : 1.09) + (e.y / H - 0.71) * 0.58;
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.phase === 'dead') ctx.globalAlpha = 1 - p;
  if (ghost) ctx.globalAlpha = e.life * 1.85;
  ctx.scale(s * f * (player ? 1 : -1), s);
  if (player) {
    if (e.iframe > 0 && e.phase === 'idle' && Math.sin(time * 38) > 0) ctx.globalAlpha = 0.52;
    paintSprite(true, e, ghost);
    if (!ghost) artGlow(e);
    if (!ghost && (e.phase === 'attack' || e.phase === 'skill')) weaponTrail(e);
  } else {
    paintSprite(false, e, ghost);
    if (e.phase === 'attack' && e.mode === 'swing' && p < 0.6)
      arc(-6, -48, e.range / s, 4.9, 4.9 - 2.08 * clamp(p * 3.4, 0, 1), '#ff3c18', 49, (0.6 - p) * 4);
  }
  ctx.restore();
}
function enemyHUD(e) {
  if (!e.hp) return;
  let y = e.y - e.h,
    x = e.x;
  if (e.brittle > 0) {
    ctx.save();
    ctx.translate(x, y - 16);
    ctx.rotate(pi / 4);
    ctx.fillStyle = '#bafaff';
    ctx.strokeStyle = '#3189d9';
    ctx.lineWidth = 3;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.strokeRect(-7, -7, 14, 14);
    ctx.restore();
  }
  if (e.burn > 0) glow(x, e.y - 55, 68, '#ff540892');
  if (e.ice > 0) oval(x, e.y - e.h * 0.41, 54, e.h * 0.47, '#6adcff69', '#c0ffff');
  if (!e.chief) {
    let w = e.type === 'guard' ? 85 : 65;
    ctx.fillStyle = '#1d101a';
    ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 10);
    ctx.fillStyle = '#ed3126';
    ctx.fillRect(x - w / 2, y, (w * e.hp) / e.max, 6);
    ctx.fillStyle = '#ff8f57';
    ctx.fillRect(x - w / 2, y, (w * e.hp) / e.max, 2);
  }
  if (e.captain) {
    ctx.save();
    ctx.translate(x, y - 5);
    ctx.fillStyle = '#ffbe2f';
    ctx.strokeStyle = '#421211';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-26, -25);
    ctx.lineTo(-11, -15);
    ctx.lineTo(0, -31);
    ctx.lineTo(11, -15);
    ctx.lineTo(26, -25);
    ctx.lineTo(20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    oval(0, -11, 4, 6, '#d7351e');
    ctx.restore();
  }
  if (incoming(e)) {
    ctx.save();
    ctx.translate(x + e.face * 44, y + 40);
    glow(0, 0, 66, '#ff9d07');
    ctx.fillStyle = '#fffce2';
    ctx.beginPath();
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4,
        r = j % 2 === 0 ? 43 : 7;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.fill();
    ctx.restore();
  }
  if (e.phase === 'wind' && !e.ice) {
    ctx.save();
    ctx.font = 'italic 1000 38px Arial';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#690722';
    ctx.fillStyle = '#fff38b';
    ctx.strokeText('!', x - 6, y - 10);
    ctx.fillText('!', x - 6, y - 10);
    ctx.restore();
  }
}
function effect(p) {
  let u = p.t / p.life;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = Math.min(1, 2 - 2 * u);
  switch (p.kind) {
    case 'clash': {
      ctx.rotate(0.37 * u);
      glow(0, 0, 125 * (1 - u), '#ffe557');
      for (let n = 0; n < 8; n++) {
        ctx.rotate(pi / 4);
        const len = (n % 2 ? 90 : 152) * Math.sqrt(u);
        ctx.beginPath();
        ctx.moveTo(len * u * 0.6, 0);
        ctx.lineTo(len * 0.69, -10 * (1 - u));
        ctx.lineTo(len, 0);
        ctx.lineTo(len * 0.69, 10 * (1 - u));
        ctx.fillStyle = n % 2 ? p.c : '#fff';
        ctx.fill();
      }
      break;
    }
    case 'draw': {
      ctx.translate(0, -69);
      ctx.scale(p.dir, 1);
      ctx.rotate(-0.08);
      for (const i of [-1, 0, 1]) {
        ctx.save();
        ctx.rotate(i * 0.11);
        const w = p.r * (0.85 + 0.15 * u);
        oval(0, 0, w, (i ? 4 : 16) * (1 - u), p.c + 'aa');
        oval(0, 0, w, 3 * (1 - u), '#fffee7');
        ctx.restore();
      }
      break;
    }
    case 'impact': {
      ctx.scale(p.dir, 1);
      for (let i = -4; i < 5; i++) {
        const a = i * 0.3,
          d = p.r * 0.65 * Math.sqrt(u);
        ctx.fillStyle = i % 2 ? p.c : '#ffe898';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(d * Math.sin(a), -d * Math.cos(a) * (i % 2 ? 0.59 : 1));
        ctx.lineTo(25 + i * 10, 0);
        ctx.fill();
      }
      break;
    }
    case 'familiar': {
      glow(0, -67, 60, p.c);
      arc(0, -67, 65, -pi, 1, p.c, 31, 1 - u);
      break;
    }
    case 'spin':
      ctx.translate(0, -51);
      ctx.scale(1, 0.28);
      for (const a of [0, pi])
        arc(0, 0, p.r * (0.65 + 0.35 * u), a - 2.85 - u * 6, a - u * 6, p.c, 48, 1 - u);
      break;
    case 'cut':
      ctx.translate(0, -64);
      ctx.rotate(-0.2);
      oval(0, 0, p.r, 14 * (1 - u), p.c + 'aa');
      oval(0, 0, p.r, 4 * (1 - u), '#fffcde');
      break;
    case 'spark':
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillStyle = p.c;
      ctx.fillRect(-22 * (1 - u), -1.7, 22 * (1 - u), 3.4);
      break;
    case 'text':
      ctx.textAlign = 'center';
      ctx.font = 'italic 1000 ' + (p.crit ? 48 : 34) + 'px Arial';
      ctx.scale(1 + 0.4 * Math.exp(-10 * u), 1 + 0.4 * Math.exp(-10 * u));
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#241422';
      ctx.strokeText(p.label, 0, 0);
      ctx.fillStyle = p.c;
      ctx.fillText(p.label, 0, 0);
      break;
    case 'coin': {
      let k = u * u * u;
      ctx.translate((W - 295 - p.x) * k, (48 - p.y) * k + u * u * 98);
      oval(0, 0, 10, 10, '#ffae11', '#fff494', 3);
      break;
    }
    case 'ring': {
      let r = p.r * Math.sqrt(u);
      oval(0, 0, r, r * 0.34, p.c + '44', p.c, 9);
      oval(0, 0, r * 0.97, r * 0.33, '#fff0', '#fff9d1', 3);
      break;
    }
    case 'pillar':
      for (let i = -2; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 29 - 27, 0);
        ctx.lineTo(i * 50, -(180 + Math.cos(i * 3) * 73) * Math.sin(u * pi));
        ctx.lineTo(i * 29 + 30, 0);
        ctx.fillStyle = i % 2 ? p.c + 'c9' : '#fff7bcbb';
        ctx.fill();
      }
      break;
    case 'bolt':
      ctx.beginPath();
      ctx.moveTo(0, 0);
      for (let i = 1; i < 15; i++) ctx.lineTo(rand(-40, 40), -i * 60);
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 19;
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'white';
      ctx.stroke();
      break;
  }
  ctx.restore();
}
function draw() {
  let bg = maps[chapter()];
  ctx.save();
  if (shake > 0) ctx.translate(rand(-shake, shake), rand(-shake, shake));
  const bw = Math.max(W, H * 1.9);
  if (bg.naturalWidth) ctx.drawImage(bg, (W - bw) / 2 - 10, -10, bw + 20, H + 20);
  else {
    ctx.fillStyle = '#261822';
    ctx.fillRect(-12, -12, W + 24, H + 24);
  }
  if (elite || mission === 3) {
    ctx.fillStyle = elite ? '#96132923' : '#101e553f';
    ctx.fillRect(-15, -15, W + 30, H + 30);
  }
  ambient(false);
  let list = [...enemies, hero].sort((a, b) => a.y - b.y);
  if (hazard) drawSeal(hazard);
  for (const b of bombs) drawSeal(b);
  if (mission === 4 && captain?.hp > 0) {
    for (const e of enemies)
      if (e !== captain && e.hp > 0) {
        ctx.strokeStyle = '#ffc43a9c';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(captain.x, captain.y);
        ctx.lineTo(e.x, e.y);
        ctx.stroke();
        oval(e.x, e.y, 68, 16, '#ff9f002e', '#ffdc7a', 2);
      }
  }
  for (let e of enemies) if (e.phase === 'wind' && !e.ice) warning(e);
  for (let e of list) {
    let r = e.chief ? 102 : e.type === 'wisp' ? 36 : 64;
    oval(e.x, e.y, r, 14, '#100c1b68');
    oval(e.x, e.y, r * 0.73, 9, '#160e1c99');
  }
  if (hero.spirit) {
    const x = hero.x - hero.face * 99,
      y = hero.y - 88 + Math.sin(time * 4) * 9;
    glow(x, y - 25, 46, '#60ffff');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-hero.face * 0.39, 0.39);
    drawMonster(ctx, { type: 'wisp', time, move: 0, phase: 'idle', progress: 0 });
    ctx.restore();
  }
  for (let g of ghosts) actor(g, true);
  for (let e of list) actor(e);
  for (let s of shots) {
    if (s.arrow) drawArrow(s);
    else if (s.wave) {
      ctx.save();
      ctx.translate(s.x, s.y - 61);
      ctx.scale(Math.sign(s.vx), 1);
      arc(-90, 0, 95, -1.17, 1.17, school().color, 48, 1);
      ctx.restore();
    } else {
      glow(s.x, s.y - 58, 46, '#16edca');
      oval(s.x, s.y - 58, 15, 15, '#16dcca', '#18152d', 3);
      oval(s.x, s.y - 58, 9, 9, '#feffed');
    }
  }
  for (const b of bombs) {
    const f = b.age / b.duration;
    const x = b.origin * (1 - f) + b.x * f,
      y = (b.originY - 110) * (1 - f) + b.y * f - 162 * Math.sin(pi * f);
    glow(x, y, 39, '#ff8326');
    oval(x, y, 17, 19, '#301b2c', '#ffd676', 3);
    ctx.fillStyle = '#ea4625';
    ctx.fillRect(x - 15, y - 4, 30, 9);
    glow(x + 3, y - 23, 17, '#ffdd25');
    oval(x + 3, y - 23, 4, 5, '#ffffc9');
  }
  for (let e of enemies) enemyHUD(e);
  for (let p of particles) effect(p);
  ambient(true);
  if (flash || fade) {
    ctx.globalAlpha = fade || Math.abs(flash);
    ctx.fillStyle = fade ? '#100d19' : flash > 0 ? '#fffcdc' : '#ff1922';
    ctx.fillRect(-15, -15, W + 30, H + 30);
  }
  ctx.restore();
}

function drawSeal(z) {
  const p = z.age / z.duration,
    col = z.thunder ? '#bc6fff' : '#ff391f';
  ctx.save();
  ctx.translate(z.x, z.y);
  ctx.scale(1, 1 / 2.6);
  const r = z.r;
  oval(0, 0, r, r, col + '50', '#fff7bd', 4);
  oval(0, 0, r * p, r * p, col + '91', col, 6);
  ctx.rotate(p * pi);
  for (let n = 0; n < 8; n++) {
    ctx.rotate(pi / 4);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath();
    ctx.moveTo(0, r - 33);
    ctx.lineTo(11, r - 6);
    ctx.lineTo(-11, r - 6);
    ctx.fill();
  }
  ctx.restore();
}
