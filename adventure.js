'use strict';

// Equipment belongs to the run. The first three chests each introduce a different weapon.
const arts = {
  great: {
    name: '重力斬',
    tip: '蓄力三段，滿蓄時吸聚敵人再重劈',
    charge: 1.08,
    cooldown: 3.2,
    duration: 0.65,
    icon: 10,
  },
  bow: {
    name: '逐月箭',
    tip: '金光時放箭，強化貫穿並追加兩箭',
    charge: 0.74,
    cooldown: 2.8,
    duration: 0.45,
    icon: 4,
  },
  katana: {
    name: '居合斬',
    tip: '命中前 0.23 秒按居合，成功擋招才會拔刀反擊',
    cooldown: 1.02,
    duration: 0.48,
    icon: 8,
  },
  dual: {
    name: '千刃舞',
    tip: '連擊加快攻速，蓄力迴旋最多六擊',
    charge: 0.66,
    cooldown: 3,
    duration: 0.71,
    icon: 1,
  },
};
const bosses = {
  5: {
    name: '山門守將・赤嶽',
    type: 'warden',
    hp: 1940,
    range: 210,
    speed: 142,
    power: 17,
    wind: 0.88,
    h: 214,
    gold: 54,
  },
  11: {
    name: '月狐・霜璃',
    type: 'oracle',
    hp: 3560,
    range: 490,
    speed: 97,
    power: 18,
    wind: 0.84,
    h: 216,
    gold: 75,
  },
  17: {
    name: '鬼王・荒牙',
    type: 'boss',
    hp: 5350,
    range: 220,
    speed: 142,
    power: 28,
    wind: 0.76,
    h: 245,
    gold: 100,
  },
};
const ranks = ['普通', '稀有', '傳說'];
const relics = [
  { name: '山嵐', stat: 'power', label: '傷害', boost: [0.06, 0.12, 0.2] },
  { name: '流星', stat: 'speed', label: '攻速', boost: [0.06, 0.12, 0.18] },
  { name: '破曉', stat: 'crit', label: '暴擊', boost: [0.05, 0.1, 0.15] },
];

let treasure = null,
  opening = 0,
  approach = 0,
  elite = false;
function rollTreasure() {
  const bag = hero.finds;
  const choices = Object.keys(weapons).filter((id) => id !== hero.weapon);
  const id = bag.length ? bag.shift() : choices[Math.floor(Math.random() * choices.length)];
  const tier = bosses[room] || elite ? 2 : room === 1 || Math.random() < 0.6 ? 1 : 0;
  const relic = relics[Math.floor(Math.random() * relics.length)];
  treasure = { id, tier, relic, bonus: relic.boost[tier], gold: [14, 23, 36][tier] };
  opening = 0;
}
function takeTreasure(accept) {
  if (!treasure || menu !== 'loot') return;
  const drop = treasure;
  treasure = null;
  if (accept) {
    if (hero.gear) hero[hero.gear.relic.stat] -= hero.gear.bonus;
    hero.gear = drop;
    hero.weapon = drop.id;
    hero[drop.relic.stat] += drop.bonus;

    hero.drainBank = 0;
    syncWeapon();
    snd.play('equip');
  } else {
    gain(drop.gold);
    snd.play('coin');
  }
  advanceReward();
}
function artLevel() {
  const h = hero;
  if (h.weapon === 'bow')
    return h.chargeTime >= 0.55 && h.chargeTime <= 0.85 ? 3 : h.progress >= 0.45 ? 2 : 1;

  return h.progress >= 1 ? 3 : h.progress >= 0.51 ? 2 : 1;
}
function startArt() {
  const h = hero;
  if (h.weapon === 'katana' || h.artCD > 0 || ['skill', 'hurt', 'art', 'charge'].includes(h.phase)) return;
  started = true;
  h.chargeTime = 0;
  h.cue = false;
  h.knock = 0;
  h.follow = false;
  h.aim = 0;
  h.combo = 2;
  h.chain = 0;
  h.riposte = h.pursuit > 0;
  h.pursuit = 0;
  phase(h, 'charge', arts[h.weapon].charge);
  snd.play('charge');
}
function cancelCharge() {
  if (hero?.phase === 'charge') phase(hero, 'idle', 1);
}
function releaseArt() {
  const h = hero;
  if (h.phase !== 'charge' || menu) return;
  const a = arts[h.weapon],
    target = nearest();
  if (target) aimAt(target);
  h.level = artLevel();
  h.artCD = a.cooldown;
  h.iframe = Math.max(h.iframe, 0.16);
  h.trail = 0;
  phase(h, 'art', a.duration);
  snd.play('art', Object.keys(arts).indexOf(h.weapon));
  if (h.level === 3) notifyUser(h.weapon === 'bow' ? '逐月箭・完美放箭' : a.name + '・滿蓄');
}
function advanceCharge(dt, x, y) {
  const h = hero;
  h.chargeTime += dt;
  h.progress = Math.min(1, h.chargeTime / h.duration);
  const target = nearest();
  if (target) aimAt(target);
  if (artLevel() === 3 && !h.cue) {
    h.cue = true;
    snd.play('select');
    fx('ring', h.x, h.y, 0.25, { c: '#ffcf61', r: 106 });
  }
  h.x += x * dt * (h.weapon === 'bow' ? 185 : 82);
  h.y += y * dt * 110;
  if (h.weapon === 'great' && h.progress >= 0.7) pullIn(h, dt);
}
function pullIn(h, dt) {
  for (const e of enemies) {
    const dx = h.x + h.face * 98 - e.x;
    if (e.hp <= 0 || e.chief || Math.abs(dx) > 400 || e.phase === 'attack') continue;
    e.x += dx * Math.min(1, dt * 5);
    e.y += (h.y - e.y) * Math.min(1, dt * 5);
  }
}
function advanceArt(dt) {
  const h = hero,
    p = h.progress;
  if (h.weapon === 'katana' && p < 0.53) {
    const u = clamp((p - 0.14) / 0.22, 0, 1);
    h.x = h.origin + (h.destination - h.origin) * u;
    h.y = h.originY + (h.destinationY - h.originY) * u;
    if ((h.trail -= dt) < 0) {
      h.trail = 0.024;
      ghosts.push({ ...h, life: 0.21 });
    }
  }
  if (h.weapon === 'great' && h.level === 3 && p < 0.36) pullIn(h, dt);
  if (h.weapon === 'dual') h.x += h.face * dt * 86;
  limit(h);
  if (!h.struck && p >= 0.36) {
    h.struck = true;
    artImpact(h);
  }
}
function artImpact(h) {
  if (h.level === 3 && h.forge >= 2) h.finisher = 1.45;
  const c = school().color,
    lv = h.level,
    bonus = (h.riposte ? 1.2 : 1) * h.power;
  if (h.weapon === 'bow') {
    const target = nearest();
    if (!target) return;
    fireArrow(target, { art: true, school: hero.school, amount: [0, 52, 81, 121][lv] * bonus });
    if (lv === 3) {
      for (let i = 1; i <= 2; i++)
        h.echoes.push({ type: 'arrow', target, wait: i * 0.11, amount: 24 * bonus, school: hero.school });
    }
    return;
  }
  if (h.weapon === 'katana') {
    const x = (h.origin + h.x) / 2;
    h.iaiMidpoint = x;
    fx('draw', x, h.y, 0.38, { r: Math.abs(h.x - h.origin) / 2 + 172, c, dir: h.face });
    for (const e of enemies) {
      if (e.hp <= 0 || Math.abs(e.x - x) > Math.abs(h.x - h.origin) / 2 + 172 || Math.abs(e.y - h.y) > 93)
        continue;
      hit(e, 208 * bonus, 80, 'art');
    }
    h.echoes.push({
      type: 'cut',
      x,
      y: h.y,
      range: 386,
      wait: 0.21,
      school: hero.school,
      amount: 35 * bonus,
    });
    return;
  }
  const slam = h.weapon === 'great',
    r = slam ? 192 + lv * 55 : 152 + lv * 14;
  if (slam) {
    shake = 8 + lv * 2;
    fx('impact', h.x + 118 * h.face, h.y, 0.52, { c, r, dir: h.face });
    fx('ring', h.x, h.y, 0.38, { c, r });
  }
  for (const e of enemies) {
    if (e.hp > 0 && Math.hypot(e.x - h.x, (e.y - h.y) * 1.65) < r)
      hit(e, (slam ? [0, 74, 119, 187][lv] : 39) * bonus, slam ? 470 : 28, 'art');
  }
  if (!slam)
    for (let i = 1; i < lv + 3; i++)
      h.echoes.push({
        type: 'spin',
        x: h.x,
        y: h.y,
        range: r,
        wait: 0.076 * i,
        school: hero.school,
        amount: 22 * bonus,
      });
}

// Every chief locks its aim before attacking. An angry chief shortens the wind-up.
function chiefMove(e, dx, dy) {
  const dist = Math.abs(dx);
  if (!e.rage && e.hp <= e.max * 0.5) {
    e.rage = true;
    notifyUser(bosses[room].name.split('・')[1] + '狂怒');
    burst(e.x, e.y - 100, '#ff3528', 33);
  }
  e.turn++;
  if (e.type === 'warden') {
    e.mode = e.turn % 3 === 0 ? 'nova' : dist > e.range || Math.abs(dy) > 60 ? 'rush' : 'swing';
  } else if (e.type === 'oracle') {
    e.mode = e.turn % 3 === 1 ? 'spread' : e.turn % 3 === 2 ? 'rain' : 'blink';
  } else if (e.turn % 3 === 0 && dist < 318) e.mode = 'nova';
  else if (dist > e.range || Math.abs(dy) > 60 || e.turn % 3 === 2) e.mode = 'rain';
}
function extraPattern(e) {
  if (e.mode === 'rush') {
    const mid = (e.x + e.tx) / 2;
    if (Math.abs(hero.x - mid) <= Math.abs(e.tx - e.x) / 2 + 81 && Math.abs(hero.y - (e.y + e.ty) / 2) < 75)
      hurt(e.power, e.face, e);
    fx('draw', mid, e.ty, 0.39, { r: Math.abs(e.tx - e.x) / 2 + 90, dir: e.face, c: '#ff642a' });
    e.x = e.tx + e.face * 51;
    e.y = e.ty;
    shake = 7;
  } else if (e.mode === 'spread') {
    const a = Math.atan2(e.ty - e.y, e.tx - e.x);
    for (let j = -2; j <= 2; j++)
      shots.push({
        x: e.x,
        y: e.y,
        vx: Math.cos(a + j * 0.21) * 391,
        vy: Math.sin(a + j * 0.21) * 391,
        damage: 12,
        owner: e,
      });
  } else if (e.mode === 'blink') {
    fx('pillar', e.x, e.y, 0.42, { c: '#4be3f9' });
    e.x = e.tx;
    e.y = e.ty;
    fx('ring', e.x, e.y, 0.38, { c: '#4be3f9', r: 180 });
    if (Math.hypot(hero.x - e.x, (hero.y - e.y) * 2.6) < 180) hurt(e.power, e.face, e);
  }
}

// Only an attack that would have landed during the actual dash gives a reward.
function perfectDodge() {
  const h = hero;
  h.reflected = true;
  frostReturn();
  h.energy = Math.min(100, h.energy + 15);
  h.artCD = Math.max(0, h.artCD - 1);
  h.parryCD = 0;
  if (h.moves.has('wind')) h.surge = 3;
  fx('ring', h.x, h.y, 0.31, { c: '#73edff', r: 164 });
  notifyUser('精準閃避');
  snd.play('select');
  const e = nearest();
  if (h.counterHit && e) {
    hit(e, 46 * h.counterHit, 60, 'counter');
    fx('bolt', e.x, e.y, 0.29, { c: '#ffe579' });
  }
}

// A fixed warning remains on the ground when the player moves away.
let hazard = null,
  hazardDelay = 0;
function advanceHazard(dt) {
  if (!nearest()) return;
  if (!hazard) {
    if ((hazardDelay -= dt) > 0) return;
    const thunder = chapter() === 1;
    hazard = {
      x: hero.x,
      y: hero.y,
      thunder,
      age: 0,
      duration: thunder ? 1.04 : 0.96,
      r: thunder ? 139 : 169,
    };
    snd.play('warning');
    return;
  }
  const z = hazard;
  if ((z.age += dt) < z.duration) return;
  const c = z.thunder ? '#c16cff' : '#ff4727';
  fx(z.thunder ? 'bolt' : 'pillar', z.x, z.y, 0.42, { c });
  fx('ring', z.x, z.y, 0.42, { c, r: z.r });
  snd.play('enemy');
  shake = Math.max(6, shake);
  if (Math.hypot(hero.x - z.x, (hero.y - z.y) * 2.6) < z.r)
    hurt(z.thunder ? 15 : 20, Math.sign(hero.x - z.x) || 1);
  hazard = null;
  hazardDelay = hero.hard ? rand(1.8, 2.6) : rand(2.6, 3.6);
}

// The second forging unlocks a timed normal-attack finisher for every weapon.
const masteries = {
  great: ['崩山破', '向前斬出一道貫穿劍氣'],
  bow: ['三星逐月', '追射三箭，優先分散攻擊'],
  dual: ['風輪陣', '追加兩輪大範圍迴旋斬'],
  katana: ['月影返', '刀影沿居合的路線回斬'],
};
function masteryHint() {
  const [name, detail] = masteries[hero.weapon];
  const trigger = { great: '滿蓄', dual: '滿蓄', bow: '完美放箭', katana: '居合成功' }[hero.weapon];
  return (hero.forge >= 2 ? '已解鎖' : '鍛造 +2') + '・' + name + '　' + trigger + ' → 普攻，' + detail;
}
function chainMastery(h) {
  h.finisher = 0;
  const add = (type, wait, amount, params) =>
    h.echoes.push({ type, wait, amount: amount * h.power, school: h.school, ...params });
  if (h.weapon === 'great') {
    shots.push({ x: h.x, y: h.y, vx: h.face * 965, vy: 0, wave: true, hit: new Set(), amount: 95 });
    snd.play('swing', 2);
  } else if (h.weapon === 'bow') {
    const targets = enemies
      .filter((e) => e.hp > 0)
      .sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
    for (let i = 0; i < 3 && targets.length; i++)
      add('arrow', 0.08 * (i + 1), 22, { target: targets[i % targets.length] });
  } else if (h.weapon === 'dual') {
    for (let i = 0; i < 2; i++) add('spin', 0.1 + i * 0.14, 43, { x: h.x, y: h.y, range: 251 });
  } else {
    add('cut', 0.09, 56, { x: h.iaiMidpoint, y: h.y, range: 379 });
  }
  notifyUser('奧義・' + masteries[h.weapon][0]);
}
