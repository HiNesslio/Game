'use strict';

const roomsPerChapter = 6,
  finalRoom = areas.length * roomsPerChapter - 1;
const chapter = () => Math.floor(room / roomsPerChapter),
  stage = () => room % roomsPerChapter;
const sample = (a) => a[Math.floor(Math.random() * a.length)];
function shuffled(a) {
  const copy = [...a];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

Object.assign(types, {
  l: { type: 'lancer', hp: 125, range: 225, speed: 142, power: 14, wind: 0.68, h: 174, gold: 8 },
  v: { type: 'bat', hp: 75, range: 360, speed: 214, power: 11, wind: 0.64, h: 158, gold: 6 },
  m: { type: 'shaman', hp: 103, range: 690, speed: 110, power: 11, wind: 0.9, h: 169, gold: 10 },
  f: { type: 'bomber', hp: 111, range: 735, speed: 104, power: 16, wind: 0.72, h: 142, gold: 9 },
  s: { type: 'shield', hp: 157, range: 129, speed: 128, power: 16, wind: 0.78, h: 172, gold: 12 },
});
// Each formation is a combat puzzle. Never roll an entire group of ranged foes.
const formations = [
  ['oow', 'ovo', 'ool', 'lvw', 'gow', 'ogl', 'ovv'],
  ['glo', 'olvf', 'vso', 'slw', 'ggv', 'lwm', 'fvo', 'svo', 'ogm', 'olv'],
  ['glvf', 'slvm', 'vgwf', 'slof', 'llgf', 'osmw', 'vglw', 'gslv', 'sgmo', 'vvlm', 'vgsl'],
];
const modes = ['掃蕩', '懸賞', '伏擊', '夜行', '破陣', '頭目'];
const wavesPerRoom = [3, 3, 3, 4, 4, 1, 3, 4, 4, 4, 5, 1, 4, 4, 5, 5, 5, 1];
let assaultTimer = 0,
  bountyTime = 0,
  captain = null,
  mission = 0,
  bombs = [],
  midReward = false;
function rollWaves() {
  assaultTimer = 8;
  bountyTime = 0;
  captain = null;
  bombs = [];
  midReward = false;
  mission = hero.plan[room];
  if (bosses[room]) return ['b'];
  const pool = formations[chapter()];
  if (stage() === 0) hero.formations = [];
  const waves = [];
  for (let n = 0; n < wavesPerRoom[room] + Number(elite) + Number(hero.hard); n++) {
    if (!hero.formations.length) hero.formations = shuffled(pool);
    // On a rotation boundary, use formations not yet seen in this room first.
    const at = hero.formations.findIndex((s) => !waves.includes(s));
    waves.push(hero.formations.splice(Math.max(0, at), 1)[0]);
  }
  if (!room) {
    hero.formations = shuffled(pool.filter((line) => !['oow', 'ovo', 'ool'].includes(line)));
    return hero.hard ? ['oow', 'ovo', 'ool', 'lvw'] : ['oow', 'ovo', 'ool'];
  }
  if (room === 1) waves[0] = 'lov';
  if (room === 2) waves[0] = 'gow';
  if (room === 3) waves[0] = 'svo';
  if (room === 4) waves[0] = 'fol';
  if (room === 6) waves[0] = 'gom';
  if (mission === 4) waves[waves.length - 1] = ['gsl', 'sgmw', 'gsfm'][chapter()];
  const used = new Set();
  return waves.map((line, i) => {
    if (used.has(line))
      line = sample(pool.filter((p) => !used.has(p) && !waves.slice(i + 1).includes(p))) || line;
    used.add(line);
    return line;
  });
}
function makeEnemy(key, x, y, i, reinforcement = false) {
  const chief = key === 'b',
    spec = chief ? bosses[room] : types[key];
  const factor = 1 + room * 0.096 + (elite ? 0.17 : 0) + (hero.hard ? 0.19 : 0);
  const max = chief ? spec.hp : Math.round(spec.hp * factor * (reinforcement ? 0.73 : 1));
  return {
    ...spec,
    chief,
    x,
    y,
    max,
    hp: max,
    power: Math.round(
      spec.power * (chief ? 1 : 1 + chapter() * 0.17 + (elite ? 0.12 : 0)) * (hero.hard ? 1.21 : 1),
    ),
    face: x > hero.x ? -1 : 1,
    phase: 'idle',
    move: 0,
    progress: 0,
    cd: 0.46 + i * 0.34 + (reinforcement ? 0.46 : 0),
    recovery: (1 - 0.09 * chapter()) * (elite ? 0.86 : 1) * (hero.hard ? 0.83 : 1),
    knock: 0,
    blink: 0,
    ice: 0,
    burn: 0,
    offset: rand(0, 5),
    turn: 0,
  };
}
function spawnWave(append = false) {
  const line = wave || room ? shuffled(lines[wave]) : [...lines[wave]];
  const side = hero.x > W * 0.5 ? -1 : 1;
  const fresh = line.map((key, i) => {
    let x = room ? [0.51, 0.622, 0.731, 0.425][i] : [0.48, 0.647, 0.568][i];
    let y = [0.697, 0.766, 0.645, 0.8][i];
    if (key === 'b') {
      x = 0.69;
      y = 0.69;
    } else if (wave || mission === 2) {
      x = side > 0 ? 0.59 + i * 0.106 : 0.41 - i * 0.106;
      if (
        (mission === 2 || (i === 1 && chapter() > 0)) &&
        i % 2 === 1 &&
        hero.x > W * 0.18 &&
        hero.x < W * 0.82
      )
        x = side > 0 ? 0.086 + (i - 1) * 0.055 : 0.914 - (i - 1) * 0.055;
      y = rand(0.65, 0.8);
      fx('pillar', x * W, y * H, 0.46, { c: '#f86d2a' });
    }
    return makeEnemy(key, x * W, y * H, i);
  });
  enemies = append ? [...enemies, ...fresh] : fresh;
  assaultTimer = 8 - chapter() * 0.65;
  if ((mission === 1 && wave === lines.length - 1) || (mission === 4 && wave === lines.length - 1)) {
    captain = fresh.find((e) => ['guard', 'shield', 'lancer'].includes(e.type)) || fresh[0];
    captain.captain = true;
    captain.hp = captain.max = Math.round(captain.hp * (mission === 1 ? 1.9 : 2.25));
    captain.power += 4;
    bountyTime = mission === 1 ? 14 : 0;
  }
  if (wave) {
    snd.play('warning');
    notifyUser(
      bountyTime
        ? '限時擊破金冠敵人　+60 金'
        : captain
          ? '擊破金冠，解除護陣'
          : '增援來襲　' + (wave + 1) + ' / ' + lines.length,
    );
  }
}
function missionStep(dt) {
  if (bountyTime > 0) bountyTime = Math.max(0, bountyTime - dt);
  if (
    mission === 3 &&
    wave + 1 < lines.length &&
    !needEssence() &&
    (assaultTimer -= dt) <= 0 &&
    nearest() &&
    enemies.length + lines[wave + 1].length <= 6
  ) {
    wave++;
    spawnWave(true);
  }
  const chief = enemies.find((e) => e.chief && e.hp > 0);
  if (chief && !chief.summoned && chief.hp <= chief.max * 0.5) {
    chief.summoned = true;
    const adds = ['vl', 'vf', 'slv'][chapter()];
    [...adds].forEach((key, i) => {
      const e = makeEnemy(key, [0.12, 0.86, 0.72][i] * W, [0.745, 0.666, 0.815][i] * H, i, true);
      enemies.push(e);
      fx('pillar', e.x, e.y, 0.58, { c: '#ff4539' });
    });
    notifyUser('頭目召喚援軍');
  }
  for (const z of bombs) {
    z.age += dt;
    if (z.age < z.duration) continue;
    fx('impact', z.x, z.y, 0.38, { c: '#ff7028', dir: 1, r: z.r });
    fx('ring', z.x, z.y, 0.38, { c: '#ff4727', r: z.r });
    snd.play('enemy');
    if (Math.hypot(hero.x - z.x, (hero.y - z.y) * 2.6) < z.r) hurt(z.damage, Math.sign(hero.x - z.x) || 1);
  }
  bombs = bombs.filter((z) => z.age < z.duration);
}
function needEssence() {
  return !midReward && !wave && [0, 3].includes(stage());
}
function nextWave() {
  if (needEssence()) {
    midReward = true;
    rollSeals();
    snd.play('learn');
    openMenu('essence');
    return;
  }
  wave++;
  spawnWave();
}
function pickEnemyMove(e) {
  if (e.type === 'bat') e.mode = 'dive';
  if (e.type === 'bomber') e.mode = 'bomb';
  if (e.type === 'shaman') {
    e.patient = enemies
      .filter((o) => o !== e && o.hp > 0 && o.hp < o.max && !o.chief)
      .sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    e.mode = e.patient && e.turn % 2 === 1 ? 'mend' : 'orb';
  }
}
function specialAttack(e) {
  if (e.mode === 'mend') {
    const o = e.patient;
    if (!o || o.hp <= 0) return;
    const n = Math.min(o.max - o.hp, Math.ceil(o.max * 0.23));
    o.hp += n;
    pop(o, '+' + n, '#7cffbf');
    fx('ring', o.x, o.y, 0.4, { c: '#7cffbf', r: 99 });
  } else if (e.mode === 'bomb') {
    bombs.push({
      x: e.tx,
      y: e.ty,
      origin: e.x,
      originY: e.y,
      r: 154,
      damage: e.power,
      age: 0,
      duration: 0.78,
    });
  } else if (e.mode === 'dive') {
    const from = e.x;
    e.x = e.tx + e.face * 38;
    e.y = e.ty;
    fx('draw', (from + e.x) / 2, e.y, 0.25, {
      r: Math.abs(from - e.x) / 2 + 50,
      c: '#ce70ff',
      dir: e.face,
    });
    if (Math.hypot(hero.x - e.tx, (hero.y - e.ty) * 1.5) < 105) hurt(e.power, e.face, e);
  }
}
function swingConnects(e) {
  const dx = (hero.x - e.x) * e.face;
  return dx >= -28 && dx < e.range && Math.abs(hero.y - e.y) < 63;
}
function incoming(e) {
  if (e.ice > 0 || !['swing', 'rush', 'dive', 'blink'].includes(e.mode)) return false;
  if (e.mode === 'swing' && !swingConnects(e)) return false;
  if (e.mode === 'dive' && Math.hypot(hero.x - e.tx, (hero.y - e.ty) * 1.5) >= 105) return false;
  if (e.mode === 'blink' && Math.hypot(hero.x - e.tx, (hero.y - e.ty) * 2.6) >= 180) return false;
  if (
    e.mode === 'rush' &&
    (Math.abs(hero.x - (e.x + e.tx) / 2) > Math.abs(e.tx - e.x) / 2 + 81 ||
      Math.abs(hero.y - (e.y + e.ty) / 2) >= 75)
  )
    return false;
  if (e.phase === 'attack') return !e.struck;
  return e.phase === 'wind' && (1 - e.progress) * e.duration < (e.chief ? 0.065 : 0.125);
}
function parry() {
  const h = hero;
  if (h.parryCD > 0 || !['idle', 'attack', 'charge'].includes(h.phase)) return;
  started = true;
  h.parryCD = 1.02;
  h.chain = 0;
  h.follow = false;
  h.knock = 0;
  h.pursuit = 0;
  h.iframe = 0;
  phase(h, 'parry', 0.23);
  snd.play('charge');
}
function deflect(attacker, projectile) {
  const h = hero;
  const target = attacker?.hp > 0 ? attacker : nearest();
  if (target) aimAt(target);
  h.counterTarget = target;
  frostReturn();
  if (h.moves.has('reflect')) h.echoes.push({ type: 'storm', school: 2, wait: 0.23, amount: 80 * h.magic });
  h.parries++;
  h.energy = Math.min(100, h.energy + 24);
  h.link = 1.85;
  h.parryCD = 0.46;
  h.iframe = 0.49;
  h.combo = 2;
  h.riposte = false;
  flash = 0.135;
  shake = 7;
  freeze = 0.092;
  fx('clash', h.x + h.face * 48, h.y - 75, 0.36, { c: '#ffe082' });
  burst(h.x + h.face * 49, h.y - 68, '#fff49c', 25);
  snd.play('parry');
  if (projectile && target) {
    // Queue the returned bolt outside Array.filter's current iteration.
    h.echoes.push({ type: 'arrow', target, amount: 84 * h.power, school: h.school, wait: 0.025 });
  }
  if (attacker?.hp > 0 && !projectile) {
    attacker.ice = 0;
    attacker.broken = 2.4;
    phase(attacker, 'hurt', attacker.chief ? 0.44 : 0.98);
    attacker.cd = 0.38;
  }
  if (h.moves.has('mirror')) {
    heal(5);
    h.artCD = 0;
  }
  if (h.weapon === 'katana') {
    h.origin = h.x;
    h.originY = h.y;
    h.destination = h.x + 450 * h.face;
    h.destinationY = target?.y ?? h.y;
    h.trail = 0;
    h.level = 3;
    phase(h, 'art', 0.48);
    snd.play('art', 2);
    notifyUser(projectile ? '居合・返矢' : '居合・斷月');
  } else {
    phase(h, 'riposte', 0.36);
    notifyUser(projectile ? '彈反・返矢' : '彈反・破勢');
  }
}
function riposte(h) {
  if (h.struck || h.progress < 0.36) return;
  h.struck = true;
  if (h.weapon === 'bow') {
    fireArrow(h.counterTarget?.hp > 0 ? h.counterTarget : nearest(), {
      art: true,
      school: h.school,
      amount: 104 * h.power,
    });
    return;
  }
  const dual = h.weapon === 'dual',
    range = dual ? 226 : 323;
  fx(dual ? 'spin' : 'draw', h.x, h.y, 0.29, { c: '#ffe37d', dir: h.face, r: range });
  for (const e of enemies)
    if (e.hp > 0 && Math.hypot(h.x - e.x, 1.6 * (h.y - e.y)) < range)
      hit(e, (dual ? 85 : 133) * h.power, 250, 'counter');
  if (dual)
    h.echoes.push({
      type: 'spin',
      x: h.x,
      y: h.y,
      range,
      wait: 0.15,
      school: h.school,
      amount: 65 * h.power,
    });
}
