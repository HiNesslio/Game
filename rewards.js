'use strict';
// First seal defines the active skill. Both disciplines contribute their passives.
const sealEffects = [
  ['重擊點燃敵人', '重擊追加爆炎，波及附近敵人', '絕技追加全場火雨', '灼燒傷害提升至每跳 16'],
  ['受到傷害減少 14%', '重擊短暫凍結敵人', '絕技賦予碎冰標記，擊碎回血', '受到傷害減少 26%'],
  ['攻速提升 12%', '閃避穿越敵人時落雷', '絕技追加全場雷暴', '攻速提升至 24%'],
];
const fusions = [
  { ids: [0, 1], name: '冰火裂變', text: '絕技後引爆冰環，追加範圍傷害' },
  { ids: [0, 2], name: '赤雷連鎖', text: '重擊點燃時，落雷追擊全場' },
  { ids: [1, 2], name: '霜電回流', text: '彈反或精準閃避，凍結全場並回復 12 刀氣' },
];
const fusion = (seals = hero.seals) => fusions.find((f) => f.ids.every((i) => seals[i]));
let sealChoices = [],
  rewards = [],
  stock = [],
  redraws = 0;
function rollSeals() {
  const owned = hero.seals.filter(Boolean).length;
  sealChoices = shuffled([0, 1, 2].filter((i) => hero.seals[i] < 4 && (owned < 2 || hero.seals[i]))).slice(
    0,
    2,
  );
}
// Once the only remaining choice is to level a secondary school, allow a pure build.
function refineSeal() {
  if (menu !== 'essence' || !hero.seals.includes(4)) return;
  hero.magic += 0.22;
  closeMenu();
  snd.play('learn');
  hero.iframe = Math.max(hero.iframe, 0.75);
  nextWave();
  notifyUser('煉魂　絕技傷害 +22%');
}
function learnSeal(index) {
  if (menu !== 'essence' || !sealChoices.includes(index)) return;
  if (hero.school === 3) {
    hero.school = index;
    hero.energy = 100;
  }
  hero.seals[index]++;
  syncSchool();
  closeMenu();
  snd.play('learn');
  hero.iframe = Math.max(hero.iframe, 0.75);
  nextWave();
  const combo = fusion();
  notifyUser(
    combo && hero.seals[index] === 1 ? combo.name : schools[index].name + '　' + hero.seals[index] + ' 階',
  );
}
function touchElement(e) {
  const h = hero;
  if (h.moves.has('crush') && e.hp > 0) e.broken = 2.4;
  if (h.elementCD > 0 || h.school === 3) return;
  h.elementCD = 0.95;
  if (h.seals[1] >= 2 && e.hp > 0) e.ice = Math.max(e.ice, e.chief ? 0.14 : 0.5);
  if (h.seals[0] >= 2)
    h.echoes.push({
      type: 'blast',
      x: e.x,
      y: e.y,
      range: 168,
      wait: 0.11,
      school: 0,
      amount: 27 * h.magic,
    });
  if (fusion() === fusions[1])
    h.echoes.push({ type: 'storm', wait: 0.27, school: 2, amount: 17 * h.magic });
}
function schoolBurst(h) {
  if (h.seals[2] >= 3) h.echoes.push({ type: 'storm', wait: 0.65, school: 2, amount: 52 * h.magic });
  if (h.seals[0] >= 3) h.echoes.push({ type: 'rain', wait: 0.39, school: 0, amount: 49 * h.magic });
  if (h.seals[1] >= 3) for (const e of enemies) if (e.hp > 0) e.brittle = 4;
  if (fusion() === fusions[0])
    h.echoes.push({
      type: 'blast',
      x: h.x,
      y: h.y,
      range: 498,
      wait: 0.23,
      school: 1,
      amount: 82 * h.magic,
    });
  if (h.moves.has('echo'))
    h.echoes.push({
      type: 'cut',
      x: h.x,
      y: h.y,
      range: 445,
      wait: 0.54,
      school: h.school,
      amount: 86 * h.magic,
    });
}
function frostReturn() {
  if (fusion() !== fusions[2]) return;
  hero.energy = Math.min(100, hero.energy + 12);
  for (const e of enemies) if (e.hp > 0) e.ice = Math.max(e.ice, e.chief ? 0.3 : 1.2);
  fx('ring', hero.x, hero.y, 0.5, { c: '#70f7ff', r: 635 });
}
// These moves are unlocked for the current run. Advanced scripts need a prior technique.
const books = [
  ['shade', '留影步', 6, '閃避後在原地留下旋斬'],
  ['mirror', '明鏡返', 9, '彈反回血 5 點，重置武技冷卻'],
  ['harvest', '斬魂訣', 4, '擊殺回復 7 刀氣'],
  ['crush', '碎甲勁', 0, '第三擊破盾，破甲期間增傷 20%'],
  ['twin', '燕回閃', 8, '閃避追擊後追加一道斬擊'],
  ['wind', '乘風勢', 1, '精準閃避後 3 秒武器增傷 23%'],
  ['execution', '斷命', 7, '敵人生命低於 28% 時增傷 34%'],
  ['echo', '劍雨', 5, '絕技後追加大範圍劍斬'],
  ['mirage', '雙影殺', 6, '閃避時再向前射出劍氣', 'shade'],
  ['reflect', '月蝕反', 11, '彈反後召喚全場落雷', 'mirror'],
  ['pursue', '飛燕破', 8, '閃避追擊可使敵人短暫凍結', 'twin'],
  ['ritual', '飲魂斬', 3, '連擊達到 12 時吸收 9 點生命', 'harvest'],
].map(([id, name, icon, desc, requires]) => ({
  id,
  name,
  icon,
  desc,
  requires,
  tag: requires ? '進階武學' : '武學',
  rank: requires ? 2 : 1,
  apply: () => hero.moves.add(id),
}));
function manuals() {
  return books.filter((t) => !hero.moves.has(t.id) && (!t.requires || hero.moves.has(t.requires)));
}
function availablePerks() {
  return upgrades.filter(
    ({ name }) =>
      !(
        (name === '劍氣' && hero.wave) ||
        (name === '絕命' && hero.crit >= 0.78) ||
        (name === '飲血' && hero.drain >= 1) ||
        (name === '返魂' && hero.revive) ||
        (name === '鐵壁' && hero.armor >= 6) ||
        (name === '追影' && hero.haste < 0.6) ||
        hero.perks.filter((k) => k === name).length >= 2
      ),
  );
}
function rollOffers(previous = []) {
  const lesson = [1, 4].includes(stage());
  const pool = shuffled(availablePerks());
  const skills = shuffled(manuals());
  const mix = lesson ? [...skills, ...pool] : pool;
  const fresh = mix.filter((t) => !previous.includes(t));
  const draw = [...fresh, ...mix.filter((t) => previous.includes(t))];
  const featured = lesson
    ? draw.find((t) => t.requires)
    : elite || bosses[room]
      ? draw.find((t) => t.rank > 0)
      : null;
  offers = featured ? [featured, ...draw.filter((t) => t !== featured).slice(0, 2)] : draw.slice(0, 3);
}
function buyTechnique(card) {
  hero.perks.push(card.name);
  card.apply();
  snd.play('learn');
}
const rerollCost = () => 32 + chapter() * 12;
function reroll() {
  if (menu !== 'level' || redraws || save.gold < rerollCost()) return;
  gain(-rerollCost());
  redraws++;
  rollOffers(offers);
  openMenu('level');
  snd.play('coin');
}
function restock() {
  const book = sample(manuals()) || sample(availablePerks().filter((t) => t.rank));
  stock = [
    {
      name: '百煉鋒',
      desc: '武器傷害 +12%' + (hero.forge === 1 ? '，解鎖' + masteries[hero.weapon][0] : '，換裝保留'),
      price: 84 + hero.forge * 26,
      icon: 'gear ' + hero.weapon,
      apply: () => {
        hero.forge++;
        hero.power += 0.12;
      },
    },
    {
      name: '靈泉湯',
      desc: '立即回復 40% 生命',
      price: 36 + chapter() * 8,
      icon: 2,
      apply: () => heal(Math.ceil(hero.max * 0.4)),
      disabled: () => hero.hp === hero.max,
    },
    {
      name: book.name,
      desc: book.desc,
      price: 112 + chapter() * 24,
      icon: book.icon,
      apply: () => buyTechnique(book),
    },
    {
      name: '護身符',
      desc: '本局生命上限 +14，回復 14',
      price: 76 + chapter() * 20,
      icon: 9,
      apply: () => {
        hero.max += 14;
        heal(14);
      },
    },
  ];
}
function purchase(index) {
  const card = stock[index];
  if (menu !== 'market' || !card || card.sold || card.disabled?.() || save.gold < card.price) return;
  gain(-card.price);
  card.sold = true;
  card.apply();
  snd.play('forge');
  modal.innerHTML = content();
  gauges();
}
function advanceReward() {
  if (rewards.length) {
    const next = rewards.shift();
    if (next === 'chest') rollTreasure();
    if (next === 'level') {
      redraws = 0;
      rollOffers();
    }
    if (next === 'market') restock();
    openMenu(next);
    return;
  }
  closeMenu();
  elite = false;
  enter(room + 1);
  fade = 1;
}
const roomRecovery = () => (bosses[room] ? 24 : 10) / (hero.hard ? 2 : 1);
const restRecovery = () => (hero.hard ? 10 : 20);
function finishRoom() {
  const end = hero.hp <= 0 || room === finalRoom;
  if (end) {
    save.runs++;
    if (hero.hp > 0) save.wins++;
  }
  save.best = Math.max(save.best, room + Number(hero.hp > 0));
  store();
  if (end) {
    const result = hero.hp > 0 ? 'victory' : 'defeat';
    snd.play(result);
    openMenu(result);
    return;
  }
  snd.play('level');
  if (elite) gain(80);
  rewards = [];
  if ([1, 5, 9, 15].includes(room)) rewards.push('chest');
  rewards.push('level');
  if ([2, 4].includes(stage())) rewards.push('market');
  if ([1, 5].includes(stage())) rewards.push('route');
  advanceReward();
}
