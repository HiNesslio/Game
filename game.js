'use strict';
const $ = (s) => document.querySelector(s),
  clamp = (v, min, max) => Math.max(min, Math.min(max, v)),
  rand = (a, b) => a + Math.random() * (b - a);
const schools = [
  {
    name: '赤炎流',
    skill: '焚天斬',
    color: '#ff6319',
    icon: '',
    desc: '第三擊點燃敵人',
    effect: '烈火橫掃四周，持續灼燒',
  },
  {
    name: '寒霜流',
    skill: '冰封陣',
    color: '#64e6ff',
    icon: 'frost',
    desc: '受到傷害減少 14%',
    effect: '凍結敵人 3 秒，頭目 1 秒',
  },
  {
    name: '雷鳴流',
    skill: '千雷閃',
    color: '#c38aff',
    icon: 'thunder',
    desc: '攻速 +12%，二階閃避落雷',
    effect: '召喚落雷，劈向全場敵人',
  },
];
// All four styles share attack upgrades, elemental schools and a three-hit chain.
schools.push({
  name: '無屬性',
  skill: '尚未覺醒',
  color: '#f6c96c',
  icon: 'sealed',
  desc: '首波後獲取元素',
  effect: '',
});
const weapons = {
  great: {
    name: '大刀',
    style: '重擊',
    detail: '大範圍橫掃',
    finisher: '重斬擊退敵人',
    duration: [0.38, 0.36, 0.55],
    damage: [26, 28, 49],
    reach: 229,
    push: 115,
    pace: 167,
  },
  bow: {
    name: '弓箭',
    style: '遠射',
    detail: '自動瞄準最近敵人',
    finisher: '強箭貫穿敵陣',
    duration: [0.45, 0.42, 0.61],
    damage: [28, 29, 45],
    reach: Infinity,
    push: 69,
    pace: 210,
  },
  katana: {
    name: '太刀',
    style: '突進',
    detail: '快速拔刀斬',
    finisher: '踏前拔刀重斬',
    duration: [0.3, 0.28, 0.48],
    damage: [20, 20, 39],
    reach: 196,
    push: 73,
    pace: 187,
  },
  dual: {
    name: '雙刀',
    style: '速攻',
    detail: '近身高速連斬',
    finisher: '迴旋斬擊兩側',
    duration: [0.19, 0.18, 0.31],
    damage: [17, 17, 32],
    reach: 146,
    push: 38,
    pace: 235,
  },
};
const followUps = {
  great: ['裂地斬', '重擊震開四周敵人'],
  bow: ['穿雲箭', '向敵群連射三支箭'],
  katana: ['殘月斬', '突進後留下一道追斬'],
  dual: ['雙旋舞', '前後兩側連續迴旋斬'],
};
const finishers = [
  ['燎原', '在目標位置爆發烈焰，擴大攻擊範圍'],
  ['碎冰', '下一擊粉碎冰霜，追加傷害並回復生命'],
  ['雷暴', '落雷後追加第二輪全場雷擊'],
];
const areas = ['紅楓山門', '月影竹林', '鬼王殿'];
let wave, lines;
const types = {
  o: { type: 'oni', hp: 89, range: 126, speed: 130, power: 10, wind: 0.69, h: 143, gold: 7 },
  g: { type: 'guard', hp: 188, range: 174, speed: 112, power: 16, wind: 0.8, h: 176, gold: 13 },
  w: { type: 'wisp', hp: 67, range: 610, speed: 98, power: 9, wind: 0.88, h: 137, gold: 8 },
};
const upgrades = [
  { name: '破軍', icon: 0, rank: 0, tag: '武器', desc: '武器傷害 +25%', apply: () => (hero.power += 0.25) },
  { name: '疾風', icon: 1, rank: 0, tag: '攻速', desc: '攻擊速度 +15%', apply: () => (hero.speed += 0.15) },
  {
    name: '回春',
    icon: 2,
    rank: 0,
    tag: '生命',
    desc: '生命上限 +30，回復 50',
    apply: () => {
      hero.max += 30;
      heal(50);
    },
  },
  {
    name: '飲血',
    icon: 3,
    rank: 1,
    tag: '吸血',
    desc: '命中回血，按武器攻速調整',
    apply: () => hero.drain++,
  },
  {
    name: '聚靈',
    icon: 4,
    rank: 0,
    tag: '刀氣',
    desc: '刀氣回復速度 +50%',
    apply: () => (hero.regen += 0.5),
  },
  { name: '天罰', icon: 5, rank: 1, tag: '絕技', desc: '絕技傷害 +50%', apply: () => (hero.magic += 0.5) },
  {
    name: '追影',
    icon: 6,
    rank: 0,
    tag: '閃避',
    desc: '閃避冷卻縮短 25%',
    apply: () => (hero.haste *= 0.75),
  },
  { name: '絕命', icon: 7, rank: 0, tag: '暴擊', desc: '暴擊機率 +15%', apply: () => (hero.crit += 0.15) },
  { name: '劍氣', icon: 8, rank: 2, tag: '追擊', desc: '第三擊發射貫穿劍氣', apply: () => hero.wave++ },
  {
    name: '鐵壁',
    icon: 9,
    rank: 1,
    tag: '防禦',
    desc: '每次受傷減少 3 點',
    apply: () => (hero.armor += 3),
  },
  { name: '爆裂', icon: 10, rank: 1, tag: '暴擊', desc: '暴擊引爆周圍敵人', apply: () => hero.blast++ },
  {
    name: '返魂',
    icon: 11,
    rank: 2,
    tag: '復活',
    desc: '倒下時復活，回復 50%',
    apply: () => hero.revive++,
  },
  { name: '血痕', icon: 3, rank: 1, tag: '流血', desc: '武器命中後流血 2 秒', apply: () => hero.bleed++ },
  {
    name: '逆鱗',
    icon: 9,
    rank: 1,
    tag: '反擊',
    desc: '閃避成功時反擊最近敵人',
    apply: () => hero.counterHit++,
  },
  {
    name: '狐靈',
    icon: 4,
    rank: 2,
    tag: '召喚',
    desc: '召喚狐靈，每 1.9 秒出擊',
    apply: () => hero.spirit++,
  },
];
let W = 1280,
  H = 720,
  hero,
  enemies,
  shots,
  particles,
  ghosts,
  room,
  time = 0,
  elapsed,
  delay,
  started,
  menu = '',
  kills,
  combo,
  record,
  comboTime,
  freeze = 0,
  shake = 0,
  flash = 0,
  fade = 0;
let save = { gold: 0, blade: 0, runs: 0, wins: 0, hp: 0, fx: true, music: true, best: 0 };
try {
  Object.assign(save, JSON.parse(localStorage.getItem('oniV1')));
} catch {}
delete save.weapon;
delete save.school;
function store() {
  try {
    localStorage.setItem('oniV1', JSON.stringify(save));
  } catch {}
}
const school = () => schools[hero.school];
const keys = new Set(),
  pad = { x: 0, y: 0, attack: false, buffer: 0 };
function stopInput() {
  keys.clear();
  pad.x = pad.y = pad.buffer = 0;
  pad.attack = false;
  clearPointers();
}
function vector() {
  let x =
    pad.x +
    Number(keys.has('d') || keys.has('arrowright')) -
    Number(keys.has('a') || keys.has('arrowleft'));
  let y =
    pad.y + Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
  const n = Math.max(1, Math.hypot(x, y));
  return [x / n, y / n];
}
function reset(hard = false) {
  const max = 120 + save.hp * 4;
  hero = {
    hard,
    hp: max,
    max,
    power: 1 + save.blade * 0.03,
    speed: 1,
    crit: 0.1,
    armor: 0,
    drain: 0,
    blast: 0,
    revive: 0,
    regen: 1,
    energy: 100,
    magic: 1,
    haste: 1,
    wave: 0,
    pots: 2,
    perks: [],
    type: 'hero',
    weapon: 'great',
    gear: null,
    school: 3,
    seals: [0, 0, 0],
    moves: new Set(),
    parries: 0,
    forge: 0,
    tonics: 0,
    earned: 0,
    spent: 0,
    formations: [],
    plan: [0, 1, 2, 3, 4, 5, ...shuffled([0, 1, 2, 3, 4]), 5, ...shuffled([0, 1, 2, 3, 4]), 5],
    drainBank: 0,
    bleed: 0,
    counterHit: 0,
    spirit: 0,
    finds: Math.random() < 0.5 ? ['katana', 'bow', 'dual'] : ['katana', 'dual', 'bow'],
  };
  elite = false;
  treasure = null;
  syncWeapon();
  syncSchool();
  kills = elapsed = record = 0;
  enter(0);
}
function enter(index) {
  room = index;
  delay = combo = comboTime = freeze = shake = flash = 0;
  started = false;
  approach = room === 0 ? 2.8 : 2;
  shots = [];
  particles = [];
  ghosts = [];
  stopInput();
  Object.assign(hero, {
    x: W * 0.294,
    y: H * 0.708,
    face: 1,
    move: 0,
    phase: 'idle',
    progress: 0,
    combo: 0,
    chain: 0,
    pursuit: 0,
    finisher: 0,
    link: 0,
    follow: false,
    linked: false,
    skillSchool: 0,
    echoes: [],
    artCD: 0,
    chargeTime: 0,
    spiritTimer: 0,

    aim: 0,
    iframe: 0,
    cd: 0,
    knock: 0,
    blink: 0,
    energy: room === 0 ? 0 : Math.max(35, hero.energy),
  });
  hero.parryCD = 0;
  hero.elementCD = 0;
  hero.surge = 0;
  hero.lastDash = false;
  hero.counterTarget = null;
  wave = 0;
  hazard = null;
  hazardDelay = 2.6;
  lines = rollWaves();
  spawnWave();
  snd.boss(!!bosses[room]);
  updateStage();
}
function phase(a, name, duration) {
  a.phase = name;
  a.duration = duration;
  a.progress = 0;
  a.struck = false;
}
function limit(a) {
  a.x = clamp(a.x, 60, W - 60);
  a.y = clamp(a.y, H * 0.64, H * 0.845);
}
function heal(v) {
  hero.hp = Math.min(hero.max, hero.hp + v);
}
function action(name) {
  if (menu || delay || hero.hp <= 0) return;
  const h = hero;
  if (name === 'parry' || (name === 'art' && h.weapon === 'katana')) return parry();
  if (['parry', 'recoil', 'riposte'].includes(h.phase) && name !== 'heal') return;
  if (name === 'art') {
    startArt();
    return;
  }
  if (name === 'heal') {
    if (!h.pots || h.hp === h.max) return notifyUser(h.pots ? '生命已滿' : '回復藥已用盡');
    let amount = Math.min(h.max - h.hp, Math.round(h.max * 0.45));
    h.pots--;
    heal(amount);
    pop(h, '+' + amount, '#94ff95');
    burst(h.x, h.y - 45, '#59ff66', 18);
    snd.play('heal');
    return;
  }
  if (name === 'attack') {
    started = true;
    pad.buffer = 0.24;
  }
  if (name === 'dash' && h.phase === 'art' && !h.struck) return;
  if (name === 'dash' && h.cd <= 0 && (h.phase !== 'skill' || h.struck)) {
    const [x, y] = vector();
    started = true;
    h.dx = x || y ? x : h.face;
    h.dy = y;
    if (x) h.face = Math.sign(x);
    h.pursuit = 0.92;
    h.follow = false;
    h.cd = 1.26 * h.haste;
    h.iframe = 0.35;
    h.knock = 0;
    h.chain = 0;
    phase(h, 'dash', 0.215);
    snd.play('dash');
    h.trail = 0;
    if (h.moves.has('mirage'))
      shots.push({ wave: true, x: h.x, y: h.y, vx: h.face * 810, vy: 0, hit: new Set(), amount: 51 });
    if (h.moves.has('shade'))
      h.echoes.push({
        type: 'spin',
        x: h.x,
        y: h.y,
        range: 212,
        wait: 0.32,
        school: h.school,
        amount: 49 * h.power,
      });
    h.reflected = false;
    h.zapped = new Set();
  }
  if (name === 'skill' && h.phase !== 'skill' && (h.phase !== 'art' || h.struck)) {
    if (h.school === 3) return notifyUser('擊退首波，獲取元素');
    if (h.energy < 100) return notifyUser('刀氣不足，普攻命中可回復');
    started = true;
    h.skillSchool = hero.school;
    h.linked = h.link > 0;
    h.pursuit = h.link = 0;
    h.follow = false;
    h.energy = 0;
    h.iframe = 0.78;
    h.knock = 0;
    h.chain = 0;
    h.combo = 2;
    phase(h, 'skill', 0.69);
    snd.play('skill');
  }
}
function nearest() {
  let target,
    best = Infinity;
  for (let e of enemies)
    if (e.hp > 0) {
      let d = Math.hypot(e.x - hero.x, 2 * (e.y - hero.y));
      if (d < best) {
        best = d;
        target = e;
      }
    }
  return target;
}
function aimAt(target) {
  const dx = target.x - hero.x,
    dy = target.y - hero.y;
  hero.face = Math.sign(dx) || hero.face;
  hero.aim = clamp(Math.atan2(dy, Math.abs(dx)), -0.53, 0.53);
}
function swing() {
  const h = hero,
    e = nearest(),
    stats = weapons[h.weapon];
  if (!e) return;
  if (h.weapon === 'bow') aimAt(e);
  else {
    const [x] = vector();
    // Between swings the player can steer a lunge, even while holding attack.
    const toward = Math.sign(e.x - h.x) || h.face;
    h.face = Math.abs(e.x - h.x) < 282 || Math.abs(x) < 0.1 ? toward : Math.sign(x);
  }
  h.follow = h.pursuit > 0;
  h.pursuit = 0;
  h.combo = h.follow ? 2 : h.chain > 0 ? (h.combo + 1) % 3 : 0;
  const duration =
    stats.duration[h.combo] /
    (h.speed +
      (h.seals[2] ? 0.12 + (h.seals[2] === 4 ? 0.12 : 0) : 0) +
      (h.weapon === 'dual' ? Math.min(0.32, combo * 0.02) : 0));
  phase(h, 'attack', duration);
  h.chain = duration + 0.45;
  h.trail = 0;
  h.origin = h.x;
  pad.buffer = 0;
  if (h.weapon !== 'bow') snd.play(h.weapon === 'great' ? 'swing' : h.weapon, h.combo);
}
function fireArrow(target = nearest(), extra = null) {
  const h = hero;
  if (!target) return;
  if (!extra) aimAt(target);
  const dy = target.y - h.y,
    dx = target.x - h.x;
  const angle = Math.atan2(dy, dx),
    speed = h.combo === 2 ? 1550 : 1220;
  shots.push({
    arrow: true,
    x: h.x,
    y: h.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    target,
    speed,
    facing: Math.sign(dx) || h.face,
    damage: extra?.amount ?? weapons.bow.damage[h.combo] * h.power,
    extra: !!extra && !extra.art,
    art: !!extra?.art,
    school: extra?.school ?? hero.school,
    chase: !extra && h.follow,
    heavy: !!extra?.art || (!extra && h.combo === 2),
    hit: new Set(),
  });
  if (!extra) snd.play('bow', h.combo);
}
function moveArrow(s, dt) {
  const target = s.target;
  // Follow a moving target up to impact. Piercing arrows continue down the lane.
  if (target && target.hp > 0 && (target.x - s.x) * s.facing > 0) {
    const angle = Math.atan2(target.y - s.y, target.x - s.x);
    s.vx = Math.cos(angle) * s.speed;
    s.vy = Math.sin(angle) * s.speed;
  }
  s.x += dt * s.vx;
  s.y += dt * s.vy;
  for (let e of enemies) {
    if (e.hp <= 0 || s.hit.has(e) || Math.hypot(e.x - s.x, (e.y - s.y) * 1.06) > (e.chief ? 76 : 50))
      continue;
    s.hit.add(e);
    hit(
      e,
      s.damage,
      s.extra ? 35 : s.heavy ? 160 : weapons.bow.push,
      s.art ? 'art' : s.extra ? 'echo' : 'arrow',
      s,
    );
    if (s.extra || !s.heavy) return false;
    if (e === target) {
      s.target = null;
      s.vx = s.facing * s.speed;
      s.vy = 0;
    }
  }
  return s.x > -90 && s.x < W + 90 && s.y > 0 && s.y < H + 90;
}
function gain(gold) {
  if (gold > 0) hero.earned += gold;
  else hero.spent -= gold;
  save.gold += gold;
  store();
}
// Only direct weapon attacks roll criticals, so explosions cannot recursively trigger.
function hit(e, amount, force, kind = 'blade', projectile = null) {
  if (e.hp <= 0) return;
  const h = hero,
    blade = kind === 'blade' || kind === 'arrow' || kind === 'art',
    heavy = projectile?.heavy ?? h.combo === 2,
    element = projectile?.school ?? (kind === 'skill' ? h.skillSchool : hero.school),
    crit = blade && Math.random() < h.crit;
  if (blade && e.brittle > 0) {
    e.brittle = 0;
    e.ice = 0;
    amount += 42 * h.magic;
    const recovered = Math.min(h.max - h.hp, 6);
    heal(recovered);
    fx('ring', e.x, e.y, 0.32, { c: schools[1].color, r: 125 });
    burst(e.x, e.y - 70, schools[1].color, 21);
    if (recovered) pop(h, '+' + recovered, '#70f7b9');
  }
  if (mission === 4 && captain?.hp > 0 && e !== captain) amount *= 0.45;
  if (
    e.type === 'shield' &&
    !(e.broken > 0) &&
    e.phase !== 'attack' &&
    (hero.x - e.x) * e.face > 0 &&
    blade
  ) {
    if (kind === 'art' || (heavy && h.moves.has('crush'))) {
      e.broken = 2.4;
      pop(e, '破盾', '#ffde77');
    } else amount *= 0.32;
  }
  if (e.broken > 0 && h.moves.has('crush')) amount *= 1.2;
  if (blade && h.moves.has('execution') && e.hp < e.max * 0.28) amount *= 1.34;
  if (h.surge > 0 && blade) amount *= 1.23;
  const damage = Math.round(amount * (crit ? 2 : 1)),
    dir = projectile?.facing || Math.sign(e.x - h.x) || h.face;
  e.hp = Math.max(0, e.hp - damage);
  e.blink = 0.103;
  if (!e.chief) e.knock = dir * force * (e.type === 'guard' ? 0.27 : 1);
  if (kind === 'echo') {
    combo++;
    record = Math.max(record, combo);
    comboTime = 2;
  }
  if (blade || kind === 'skill') {
    combo++;
    record = Math.max(combo, record);
    comboTime = 2;
    if (blade) {
      if (heavy) h.link = 1.65;
      const weight = { great: 1, bow: 1.14, katana: 0.83, dual: 0.53 }[h.weapon];
      h.energy = Math.min(100, h.energy + 6 * weight * h.regen);
      h.drainBank += h.drain * weight * 0.72;
      heal(Math.floor(h.drainBank));
      h.drainBank %= 1;
      if (heavy) touchElement(e);
      if (h.bleed && e.hp > 0) {
        if (!(e.bleed > 0)) e.bleedTick = 0.49;
        e.bleed = 2;
      }
    }
    if (h.seals[0] && (heavy || kind === 'skill')) {
      e.burn = 2.2;
      e.tick = 0.45;
    }
    freeze = Math.max(freeze, projectile ? 0.016 : crit || heavy ? 0.066 : 0.033);
    shake = Math.max(shake, projectile ? 2 : heavy ? 8 : 4);
  }
  if ((kind === 'echo' || blade || kind === 'skill') && combo === 12 && h.moves.has('ritual')) {
    heal(9);
    burst(h.x, h.y - 45, '#52e990', 12);
  }
  if (blade && (projectile?.chase ?? h.follow) && h.moves.has('pursue'))
    e.ice = Math.max(e.ice, e.chief ? 0.23 : 1.35);
  burst(e.x - dir * 18, e.y - 62, schools[element].color, blade ? 13 : 7);
  pop(e, damage, crit ? '#ffe027' : kind === 'burn' ? '#ff982b' : '#fff8dc', crit);
  snd.play(crit ? 'crit' : 'hit');
  if (crit && h.blast) {
    fx('ring', e.x, e.y, 0.39, { r: 180, c: '#ff6033' });
    for (let other of enemies)
      if (other !== e && other.hp > 0 && Math.abs(e.x - other.x) < 180)
        hit(other, 42 * h.blast, 90, 'blast');
  }
  if (!e.hp) {
    phase(e, 'dead', 0.45);
    kills++;
    gain(hero.hard ? Math.round(1.25 * e.gold) : e.gold);
    if (e === captain && mission === 1 && bountyTime > 0) {
      gain(60);
      bountyTime = 0;
      notifyUser('懸賞達成　+60 金');
    }
    if (h.moves.has('harvest')) h.energy = Math.min(100, h.energy + 7);
    snd.play('kill');
    for (let i = 0; i < 4; i++)
      fx('coin', e.x, e.y - 35, 0.76, { vx: rand(-140, 140), vy: rand(-240, -100) });
  } else if (
    !e.chief &&
    !['burn', 'bleed', 'spirit'].includes(kind) &&
    (kind === 'skill' ||
      (!['guard', 'shield', 'lancer'].includes(e.type) &&
        (e.phase === 'idle' ||
          e.phase === 'hurt' ||
          (blade && heavy && e.phase === 'wind' && e.progress < 0.72))))
  ) {
    phase(e, 'hurt', 0.21);
    e.cd = Math.max(0.12, e.cd);
  }
}
function strike() {
  const h = hero,
    heavy = h.combo === 2;
  if (h.phase === 'skill') {
    const s = h.skillSchool,
      c = schools[s].color;
    const focus = h.linked && s === 0 ? nearest() : null;
    const x = focus?.x ?? h.x,
      y = focus?.y ?? h.y,
      radius = s === 0 ? (focus ? 560 : 435) : 560;
    if (h.linked) {
      notifyUser('連攜・' + finishers[s][0]);
      if (s === 2) h.echoes.push({ type: 'storm', wait: 0.45, school: s, amount: 38 * h.magic });
    }
    shake = 12;
    flash = 0.23;
    fx('ring', x, y, 0.55, { r: radius, c });
    for (let e of enemies)
      if (e.hp > 0 && (s === 2 || Math.abs(e.x - x) < radius)) {
        hit(e, [focus ? 147 : 102, 70, 86][s] * h.magic, 410, 'skill');
        if (s === 1 && h.linked) e.brittle = 4;
        if (s === 1) e.ice = e.chief ? 1 : 3;
        fx(s === 2 ? 'bolt' : 'pillar', e.x, e.y, 0.54, { c });
      }
    schoolBurst(h);
    burst(h.x, h.y - 70, c, 33);
    return;
  }
  const stats = weapons[h.weapon];
  if (h.finisher > 0) chainMastery(h);
  if (h.follow && h.moves.has('twin'))
    h.echoes.push({
      type: 'cut',
      x: h.x + h.face * 108,
      y: h.y,
      range: 266,
      wait: 0.24,
      school: h.school,
      amount: 65 * h.power,
    });
  if (h.follow) notifyUser('追擊・' + followUps[h.weapon][0]);
  if (h.weapon === 'bow') {
    fireArrow();
    if (h.follow) {
      const targets = enemies
        .filter((e) => e.hp > 0)
        .sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
      for (let n = 1; n <= 2 && targets.length; n++)
        h.echoes.push({
          type: 'arrow',
          target: targets[n % targets.length],
          wait: n * 0.091,
          school: hero.school,
          amount: 17 * h.power,
        });
    }
  } else {
    if (h.follow) {
      if (h.weapon === 'great') {
        fx('ring', h.x, h.y, 0.4, { r: 310, c: school().color });
        for (let e of enemies)
          if (e.hp > 0 && Math.hypot(e.x - h.x, 2 * (e.y - h.y)) < 310) hit(e, 24 * h.power, 360, 'echo');
      } else {
        const dual = h.weapon === 'dual';
        h.echoes.push({
          type: dual ? 'spin' : 'cut',
          wait: 0.18,
          x: dual ? h.x : (h.origin + h.x) / 2,
          y: h.y,
          range: dual ? 192 : 255,
          school: hero.school,
          amount: (dual ? 25 : 31) * h.power,
        });
      }
    }
    const rush = heavy && h.weapon === 'katana',
      spin = heavy && h.weapon === 'dual';
    // The dash cuts along the whole travelled line, including enemies now behind us.
    const rear = rush ? Math.max(0, (h.x - h.origin) * h.face) + 50 : spin ? 167 : 53;
    const reach = stats.reach + (heavy ? 27 : 0);
    const force = heavy ? { great: 375, katana: 148, dual: 118 }[h.weapon] : stats.push;
    for (let e of enemies) {
      const dx = (e.x - h.x) * h.face;
      if (e.hp > 0 && dx >= -rear && dx < reach && Math.abs(e.y - h.y) < (heavy ? 88 : 70))
        hit(e, stats.damage[h.combo] * h.power, force);
    }
  }
  if (heavy && h.wave) shots.push({ x: h.x, y: h.y, vx: h.face * 750, vy: 0, wave: true, hit: new Set() });
}
// Delayed combo strikes use their original element and never re-arm the combo.
function resolveEchoes(dt) {
  hero.echoes = hero.echoes.filter((q) => {
    if ((q.wait -= dt) > 0) return true;
    const c = schools[q.school].color;
    if (q.type === 'arrow') {
      const target = q.target.hp > 0 ? q.target : nearest();
      if (target) {
        fireArrow(target, q);
        snd.play('bow', 1);
      }
    } else {
      if (!['storm', 'rain'].includes(q.type)) {
        fx(q.type === 'blast' ? 'ring' : q.type, q.x, q.y, 0.25, { c, r: q.range });
        snd.play(q.type === 'spin' ? 'dual' : 'katana', 1);
      }
      for (let e of enemies) {
        if (e.hp <= 0) continue;
        if (q.type === 'rain') fx('pillar', e.x, e.y, 0.44, { c });
        else if (q.type === 'storm') fx('bolt', e.x, e.y, 0.3, { c });
        else if (Math.abs(e.x - q.x) > q.range || Math.abs(e.y - q.y) > 90) continue;
        hit(e, q.amount, 120, 'echo', q);
      }
    }
    return false;
  });
}
function moveHero(dt) {
  const h = hero,
    [x, y] = vector();
  h.move = 0;
  resolveEchoes(dt);
  for (let k of [
    'finisher',
    'parryCD',
    'surge',
    'elementCD',
    'artCD',
    'chain',
    'pursuit',
    'link',
    'cd',
    'iframe',
    'blink',
  ])
    h[k] = Math.max(0, h[k] - dt);
  h.energy = Math.min(100, h.energy + 3 * dt * h.regen);
  if (h.spirit && (h.spiritTimer -= dt) <= 0) {
    const target = nearest();
    if (target) {
      fx('familiar', target.x, target.y, 0.35, { c: '#7feefa' });
      hit(target, 18 * h.spirit, 0, 'spirit');
      h.spiritTimer = 1.9;
    }
  }
  if (h.phase === 'idle' && (pad.attack || keys.has('j') || keys.has(' ') || pad.buffer > 0)) swing();
  pad.buffer -= dt;
  if (h.phase === 'charge') {
    advanceCharge(dt, x, y);
    limit(h);
    return;
  }
  if (h.phase === 'idle') {
    if (Math.abs(x) > 0.1) h.face = Math.sign(x);
    h.x += x * 350 * dt;
    h.y += y * 196 * dt;
    h.move = Math.hypot(x, y);
  } else {
    h.progress = Math.min(1, h.progress + dt / h.duration);
    if (h.phase === 'parry' && h.progress >= 1) {
      phase(h, 'recoil', 0.36);
      snd.play('miss');
      return;
    }
    if (h.phase === 'riposte') riposte(h);
    else if (h.phase === 'art') advanceArt(dt);
    else if (h.phase === 'attack' || h.phase === 'skill') {
      if (h.phase === 'attack') {
        const e = nearest(),
          stats = weapons[h.weapon],
          bow = h.weapon === 'bow';
        if (e && bow && !h.struck) aimAt(e);
        const rush = h.weapon === 'katana' && h.combo === 2;
        if (rush && h.progress >= 0.25 && h.progress <= 0.6) {
          // Integrate by progress rather than wall time so attack speed never changes reach.
          const offset = (t) => clamp((t - 0.25) / 0.19, 0, 1);
          h.x +=
            h.face *
            (h.follow ? 184 : Math.min(30, Math.max(0, Math.abs((e?.x ?? h.x) - h.x) - 78))) *
            (offset(h.progress) - offset(h.progress - dt / h.duration));
          if (h.follow && h.progress < 0.44) h.iframe = Math.max(h.iframe, 0.02);
          if ((h.trail -= dt) < 0) {
            h.trail = 0.025;
            ghosts.push({ ...h, life: 0.175 });
          }
        } else {
          const step =
            !bow &&
            !rush &&
            e &&
            Math.abs(e.x - h.x) > Math.min(111, stats.reach * 0.62) &&
            h.progress < 0.43
              ? h.face * 248
              : 0;
          h.x += (x * stats.pace + step) * dt;
        }
        h.y += y * (bow ? 171 : 138) * dt;
        limit(h);
      }
      if (!h.struck && h.progress >= 0.44) {
        h.struck = true;
        strike();
      }
    } else if (h.phase === 'dash') {
      if ((h.trail -= dt) < 0) {
        h.trail = 0.031;
        ghosts.push({ ...h, life: 0.2 });
      }
      h.x += h.dx * dt * 1120;
      h.y += h.dy * dt * 660;
      if (h.seals[2] >= 2)
        for (let e of enemies)
          if (!h.zapped.has(e) && Math.abs(e.x - h.x) < 80 && Math.abs(e.y - h.y) < 65) {
            h.zapped.add(e);
            hit(e, 34, 80, 'zap');
            fx('bolt', e.x, e.y, 0.24, { c: school().color });
          }
    }
    if (h.progress >= 1) phase(h, 'idle', 1);
  }
  h.x += h.knock * dt;
  h.knock *= Math.exp(-9 * dt);
  limit(h);
}
function hurt(dmg, dir, attacker = null, projectile = false) {
  let h = hero;
  if (h.hp <= 0) return;
  if (h.phase === 'parry' && (attacker || projectile)) {
    deflect(attacker, projectile);
    return;
  }
  if (h.iframe > 0) {
    if (h.phase === 'dash' && !h.reflected) perfectDodge();
    return;
  }
  dmg = Math.max(1, Math.round(dmg * (h.seals[1] ? (h.seals[1] === 4 ? 0.74 : 0.86) : 1)) - h.armor);
  h.hp = Math.max(0, h.hp - dmg);
  h.iframe = 0.74;
  h.blink = 0.16;
  h.finisher = h.pursuit = h.link = h.chain = 0;
  combo = 0;
  if (!h.hp && h.revive) {
    h.revive--;
    h.hp = Math.ceil(h.max * 0.5);
    h.iframe = 2;
    h.perks.splice(h.perks.indexOf('返魂'), 1);
    notifyUser('返魂　生命回復');
    snd.play('heal');
  }
  phase(h, 'hurt', 0.22);
  h.knock = dir * 355;
  shake = 9;
  freeze = 0.058;
  flash = -0.25;
  snd.play('hurt');
  pop(h, '−' + dmg, '#ff5c49', true);
  burst(h.x, h.y - 70, '#ff3528', 14);
}
function moveEnemy(e, dt) {
  const h = hero,
    boss = e.chief,
    ranged = ['wisp', 'shaman', 'bomber'].includes(e.type);
  if (e.broken > 0) e.broken -= dt;
  e.blink = Math.max(0, e.blink - dt);
  if (e.brittle > 0) e.brittle -= dt;
  e.move = 0;
  if (e.hp > 0 && e.bleed > 0) {
    e.bleed -= dt;
    if ((e.bleedTick -= dt) <= 0) {
      e.bleedTick = 0.49;
      hit(e, 5 * h.bleed, 0, 'bleed');
    }
  }
  if (e.hp > 0 && e.burn > 0) {
    e.burn -= dt;
    if ((e.tick -= dt) <= 0) {
      e.tick = 0.5;
      hit(e, hero.seals[0] === 4 ? 16 : 7, 0, 'burn');
    }
  }
  if (e.hp > 0 && e.ice > 0) {
    e.ice = Math.max(0, e.ice - dt);
    return;
  }
  const dx = h.x - e.x,
    dy = h.y - e.y,
    dist = Math.abs(dx),
    face = Math.sign(dx) || e.face;
  e.x += e.knock * dt;
  e.knock *= Math.exp(-8 * dt);
  e.cd -= dt;
  if (e.phase === 'idle') {
    e.face = face;
    if (e.cd <= 0 && ((dist < e.range - 15 && (ranged || Math.abs(dy) < 50)) || boss)) {
      e.mode = ranged ? 'orb' : 'swing';
      if (boss) chiefMove(e, dx, dy);
      if (ranged) e.turn++;
      pickEnemyMove(e);
      // A teal pulse marks the three-shot fan. Both casters lock aim before the windup.
      e.fan =
        (e.type === 'wisp' && chapter() >= 1 && e.turn % (chapter() >= 2 ? 2 : 3) === 0) ||
        (e.rage && e.mode === 'rain' && e.turn % 3 === 2);
      if (e.fan) fx('ring', e.x, e.y - 58, 0.58, { r: 72, c: '#24f7d4' });
      e.tx = h.x;
      e.ty = h.y;
      phase(e, 'wind', e.wind * (boss && e.hp < e.max * 0.5 ? 0.8 : 1));
      snd.play('warning');
    } else {
      let speed = e.speed * (1 + room * 0.017);
      if (dist > (ranged ? 455 : e.range * 0.66)) {
        e.x += speed * face * dt;
        e.move = 1;
      }
      if (!ranged && Math.abs(dy) > 8) {
        e.y += Math.sign(dy) * speed * 0.53 * dt;
        e.move = 1;
      }
    }
  } else {
    e.progress += dt / e.duration;
    if (e.phase === 'attack' && !e.struck && e.progress > 0.26) {
      e.struck = true;
      snd.play(ranged ? 'shoot' : 'enemy');
      if (e.mode === 'orb' || e.fan) {
        const a = Math.atan2(e.ty - e.y, e.tx - e.x);
        const spread = e.fan ? 1 : 0;
        for (let k = -spread; k <= spread; k++) {
          const angle = a + k * 0.3;
          shots.push({
            x: e.x,
            y: e.y,
            vx: Math.cos(angle) * 345,
            vy: Math.sin(angle) * 345,
            damage: ranged ? e.power : 14,
            owner: e,
          });
        }
      }
      if (['dive', 'mend', 'bomb'].includes(e.mode)) specialAttack(e);
      else if (['rush', 'spread', 'blink'].includes(e.mode)) extraPattern(e);
      else if (e.mode === 'rain' || e.mode === 'nova') {
        const nova = e.mode === 'nova',
          radius = nova ? 323 : 110;
        let tx = nova ? e.x : e.tx,
          ty = nova ? e.y : e.ty;
        if (e.rage && nova)
          for (let k = -2; k <= 2; k++) {
            const angle = Math.atan2(dy, dx) + k * 0.23;
            shots.push({
              x: e.x,
              y: e.y,
              vx: 350 * Math.cos(angle),
              vy: 350 * Math.sin(angle),
              damage: 14,
              owner: e,
            });
          }
        shake = 9;
        fx('ring', tx, ty, 0.45, { r: radius, c: '#ff3921' });
        fx('pillar', tx, ty, 0.45, { c: '#ff3921' });
        if (Math.hypot(h.x - tx, (h.y - ty) * 2.6) < radius) hurt(e.power, face);
      } else if (!ranged && swingConnects(e)) hurt(e.power, face, e);
    }
    if (e.progress >= 1 && e.phase !== 'dead') {
      if (e.phase === 'wind') phase(e, 'attack', boss ? 0.68 : 0.49);
      else {
        if (e.phase === 'attack')
          e.cd = ((boss ? 0.32 : ranged ? 1.62 : 0.88) + rand(0, 0.27)) * e.recovery;
        phase(e, 'idle', 1);
      }
    }
  }
  if (e.hp > 0) limit(e);
}
// Fixed simulation step. Hit stop freezes combat clocks, but live particles continue.
function update(dt) {
  time += dt;
  for (let p of particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'spark') p.vy += 440 * dt;
  }
  particles = particles.filter((p) => p.t < p.life);
  ghosts = ghosts.filter((g) => (g.life -= dt) > 0);
  shake = Math.max(0, shake - dt * 35);
  flash -= Math.sign(flash) * Math.min(Math.abs(flash), dt);
  fade = Math.max(0, fade - 2 * dt);
  if (!started) {
    if (!maps[chapter()].complete && time < 6) return;
    approach = Math.max(0, approach - dt);
    if (approach > 0) return;
    started = true;
  }
  if (delay > 0) {
    if ((delay -= dt) <= 0) finishRoom();
    return;
  }
  if (freeze > 0) {
    freeze -= dt;
    return;
  }
  elapsed += dt;
  if ((comboTime -= dt) <= 0) combo = 0;
  moveHero(dt);
  missionStep(dt);
  if (
    elite ||
    hazard ||
    (bosses[room] && enemies.some((e) => e.chief && e.hp > 0 && (hero.hard || e.summoned)))
  )
    advanceHazard(dt);
  for (let e of enemies) {
    if (e.hp > 0 && e.phase === 'idle')
      for (let o of enemies)
        if (o !== e && o.hp > 0) {
          let dx = e.x - o.x,
            dy = e.y - o.y,
            d = Math.hypot(dx, dy * 2);
          if (d < 89 && d > 0.01) {
            e.x += (dx / d) * (89 - d) * dt * 3;
            e.y += (dy / d) * (89 - d) * dt * 3;
          }
        }
    moveEnemy(e, dt);
  }
  enemies = enemies.filter((e) => e.phase !== 'dead' || e.progress < 1);
  shots = shots.filter((s) => {
    if (s.arrow) return moveArrow(s, dt);
    s.x += dt * s.vx;
    s.y += dt * s.vy;
    if (s.wave) {
      for (let e of enemies)
        if (!s.hit.has(e) && Math.abs(e.x - s.x) < 37 && Math.abs(e.y - s.y) < 78) {
          s.hit.add(e);
          hit(e, (s.amount ?? 30 * hero.wave) * hero.power, 120, 'wave');
        }
    } else if (Math.hypot(hero.x - s.x, (hero.y - s.y) * 1.45) < 48) {
      hurt(s.damage, Math.sign(s.vx), s.owner, true);
      return false;
    }
    return s.x > -50 && s.x < W + 50 && s.y > 0 && s.y < H + 50;
  });
  if (hero.hp <= 0 || !enemies.some((e) => e.hp)) {
    hazard = null;
    if (hero.hp > 0) {
      shots = [];
      hero.echoes = [];
    }
    if (hero.hp > 0 && !enemies.length && wave + 1 < lines.length) {
      bombs = [];
      nextWave();
    } else if (hero.hp <= 0 || !enemies.length) {
      bombs = [];
      delay = 0.66;
      stopInput();
    }
  }
}
