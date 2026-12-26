(() => {
  // Run synchronously between animation frames in an isolated browser profile.
  snd.set(false, false);
  const check = (condition, msg) => {
    if (!condition) throw Error(msg);
  };
  function tick(n) {
    for (let i = 0; i < n && !menu; i++) update(0.01);
  }
  function setup(id, s = 0) {
    closeMenu();
    reset();
    hero.school = s;
    hero.seals[s] = 1;
    hero.energy = 100;
    hero.weapon = id;
    hero.crit = 0;
    hero.x = 300;
    hero.y = 500;
    const target = enemies[0];
    enemies = [target];
    Object.assign(target, { x: 615, y: 500, max: 3000, hp: 3000, ice: 10 });
    syncWeapon();
    syncSchool();
    return target;
  }
  for (const id of Object.keys(weapons)) {
    for (let s = 0; s < 3; s++) {
      const e = setup(id, s);
      hero.hp = 70;
      action('dash');
      tick(25);
      action('attack');
      tick(82);
      const dmg = e.max - e.hp;
      check(dmg > weapons[id].damage[2] + 15 && hero.link > 0, 'chase ' + id);
      action('skill');
      tick(107);
      check(hero.linked && !hero.link, 'finisher ' + id);
      if (s === 0) check(e.max - e.hp >= dmg + 147, 'fire');
      if (s === 1) {
        check(e.brittle > 0, 'frost');
        action('attack');
        tick(39);
        check(hero.hp === 76 && !e.brittle, 'shatter ' + id);
      }
      if (s === 2) check(e.max - e.hp >= dmg + 124, 'storm');
      draw();
    }
    // Let the actual enemy swing intersect the 230 ms counter window.
    const attacker = setup(id, 1);
    Object.assign(attacker, { x: 395, ice: 0, face: -1, mode: 'swing' });
    phase(attacker, 'attack', 0.49);
    hero.energy = 0;
    action(id === 'katana' ? 'art' : 'parry');
    tick(15);
    check(hero.parries === 1 && hero.hp === hero.max && hero.energy >= 24, 'parry ' + id);
    check(hero.phase === (id === 'katana' ? 'art' : 'riposte') && attacker.broken > 0, 'stun ' + id);
    draw();
    tick(85);
    check(attacker.hp < attacker.max, 'counter damage ' + id);
    if (id === 'katana') {
      check(hero.x > attacker.x && combo === 2, 'iai dash and follow-up');
      continue;
    }
    const target = setup(id, 1);
    target.x = 423;
    action('art');
    tick(id === 'bow' ? 65 : 112);
    check(artLevel() === 3, 'charge ' + id);
    releaseArt();
    tick(122);
    draw();
    check(target.hp === target.max - { bow: 169, dual: 149, great: 187 }[id] && hero.link > 0, 'art ' + id);
    if (id === 'dual') check(combo === 6, 'six strikes');
  }
  setup('bow');
  action('art');
  tick(100);
  check(artLevel() === 2, 'bow timing window closes');
  for (const id of Object.keys(weapons)) {
    // Compare the same perfect art and basic attack before and after the second forging.
    function totalDamage(forge) {
      const target = setup(id, 2);
      hero.forge = forge;
      target.x = 413;
      action('art');
      if (id === 'katana') {
        hurt(23, 1, target);
        target.ice = 10;
      } else {
        tick(id === 'bow' ? 64 : 112);
        releaseArt();
      }
      tick(90);
      check(hero.finisher > 0 === forge >= 2, 'mastery window ' + id);
      action('attack');
      tick(130);
      check(!hero.finisher, 'mastery consumed ' + id);
      return target.max - target.hp;
    }
    check(totalDamage(2) > totalDamage(1), 'forged follow-up damage ' + id);
  }
  setup('great', 0);
  hero.seals = [4, 0, 0];
  nextWave();
  command('refine');
  check(hero.magic > 1 && !fusion() && wave === 1 && !menu, 'pure mastery at full rank');
  const dummy = setup('katana', 1);
  dummy.x = 405;
  action('attack');
  pad.attack = true;
  tick(150);
  pad.attack = false;
  tick(75);
  check(combo >= 3, 'land a basic chain');
  const hp = dummy.hp;
  action('art');
  releaseArt();
  tick(24);
  check(hero.phase === 'recoil' && hero.parryCD > 0 && dummy.hp === hp, 'missed iai cannot attack');
  action('art');
  hurt(19, 1, dummy);
  check(hero.hp < hero.max && !hero.parries, 'late counter fails');

  setup('katana');
  action('art');
  hurt(19, 1);
  check(hero.hp < hero.max && !hero.parries, 'ground attack bypasses iai');
  const caster = setup('great');
  caster.x = 840;
  shots.push({ x: 387, y: 500, vx: -345, vy: 0, damage: 12, owner: caster });
  action('parry');
  tick(30);
  check(
    hero.parries === 1 && shots.some((s) => s.arrow && s.target === caster),
    'redirect enemy projectile',
  );
  tick(80);
  check(caster.hp < caster.max && hero.hp === hero.max, 'returned projectile hits caster');

  setup('dual');
  hero.energy = 10;
  hero.artCD = 2;
  action('dash');
  hurt(19, 1);
  hurt(19, 1);
  check(hero.energy === 25 && hero.artCD === 1, 'perfect dodge pays only once');

  for (const advanced of books.filter((b) => b.requires)) {
    setup('great');
    check(!manuals().includes(advanced), 'advanced skill locked');
    buyTechnique(books.find((b) => b.id === advanced.requires));
    check(manuals().includes(advanced), 'unlock ' + advanced.id);
    buyTechnique(advanced);
    check(!manuals().includes(advanced), 'no duplicate skill');
  }
  const foe = setup('great', 1);
  hero.seals[2] = 1;
  hero.energy = 0;
  foe.ice = 0;
  action('dash');
  hurt(19, 1);
  check(hero.energy === 27 && foe.ice > 0, 'frost and lightning dodge');
  setup('great', 0);
  hero.seals[2] = 1;
  touchElement(enemies[0]);
  check(
    hero.echoes.some((q) => q.type === 'storm'),
    'fire and lightning heavy',
  );
  setup('great', 1);
  hero.seals[0] = 1;
  schoolBurst(hero);
  check(
    hero.echoes.some((q) => q.type === 'blast'),
    'fire and frost finisher',
  );

  const ally = setup('great', 1);
  ally.hp = 200;
  const shaman = makeEnemy('m', 550, 500, 0);
  enemies.push(shaman);
  shaman.turn = 1;
  pickEnemyMove(shaman);
  specialAttack(shaman);
  check(ally.hp > 200, 'shaman restores wounded ally');
  for (const id of ['l', 's', 'v', 'f']) {
    setup('great', 1);
    const monster = makeEnemy(id, 390, 500, 0);
    enemies = [monster];
    if (id === 's') {
      hit(monster, 100, 0);
      check(monster.hp > monster.max - 50, 'front shield blocks a light hit');
      hero.moves.add('crush');
      hero.combo = 2;
      hit(monster, 50, 0);
      check(monster.broken > 0 && monster.hp < monster.max - 80, 'heavy breaks shield');
    }
    started = true;
    tick(260);
    check(hero.hp < hero.max, 'enemy attacks idle player ' + id);
  }
  for (const i of [5, 11, 17]) {
    closeMenu();
    reset();
    enter(i);
    const boss = enemies[0];
    check(boss.chief && boss.type === bosses[i].type, 'chapter boss');
    boss.hp = Math.floor(boss.max / 2);
    tick(340);
    draw();
    check(boss.rage && boss.turn >= 1, 'automatic boss attacks');
    check(boss.summoned && enemies.length > 1, 'boss summons reinforcements');
    tick(450);
    check(hero.hp < hero.max, 'boss damages idle player');
  }

  // Accelerate only the kills. Use real wave, reward and menu transitions.
  for (const [route, hard, length] of [
    ['rest', false, 63],
    ['elite', false, 68],
    ['elite', true, 83],
  ]) {
    command(hard ? 'hard' : 'reset');
    check(hero.hard === hard, 'restart difficulty');
    const initialGold = save.gold;
    let chests = 0,
      encounters = 0,
      seals = 0,
      forks = 0,
      shops = 0;
    const finds = new Set();
    for (let i = 0; i < 18; i++) {
      check(i === room && !menu, 'reach room ' + i);
      check(lines.length === wavesPerRoom[i] + Number(elite) + Number(hard && !bosses[i]), 'wave count');
      for (let w = 0; w < lines.length; w++) {
        check(w === wave && !menu && enemies.length > 0, 'spawn wave ' + w);
        check(
          enemies.every((e) => Number.isFinite(e.x + e.y + e.hp)),
          'spawn positions',
        );
        encounters++;
        started = true;
        if (elite && !w) {
          advanceHazard(3);
          check(hazard, 'elite trap');
          draw();
          const hp = hero.hp;
          advanceHazard(1.2);
          check(hero.hp < hp, 'trap damage');
        }
        for (const e of enemies) hit(e, 100000, 0, 'burn');
        tick(75);
        if (menu === 'essence') {
          check(!w && [0, 3].includes(stage()) && sealChoices.length > 0, 'mid-fight essence');
          const pick = sealChoices[0],
            old = hero.seals[pick],
            primary = hero.school;
          command('seal' + pick);
          check(
            hero.seals[pick] === old + 1 && old < 4 && hero.seals.filter(Boolean).length <= 2,
            'seal rank',
          );
          check(hero.school === (seals ? primary : pick), 'first seal sets active skill');
          seals++;
        }
      }
      tick(100);
      if (i === 17) {
        check(menu === 'victory', 'victory');
        check(chests === 4 && seals === 6 && shops === 6 && forks === 5, 'reward cadence');
        check(encounters === length, 'full route length');
        check(save.gold === initialGold + hero.earned - hero.spent, 'account for all gold');
        command('reset');
        check(hero.weapon === 'great' && $('#weapon span').textContent === '大刀', 'fresh run');
        check(
          hero.school === 3 && !hero.seals.some(Boolean) && !hero.moves.size && !hero.forge,
          'clear run bonuses',
        );
        break;
      }
      if (menu === 'chest') {
        if (elite || bosses[i]) check(treasure.tier === 2, 'elite loot');
        if (++chests <= 3) {
          finds.add(treasure.id);
          check(finds.size === chests && finds.has('katana'), 'unique early finds');
        }
        openMenu('loot');
        const old = hero.weapon,
          drop = treasure,
          cash = save.gold;
        command(i === 1 ? 'sell' : 'take');
        if (i === 1) check(hero.weapon === old && save.gold === cash + drop.gold, 'keep existing gear');
        else check(hero.weapon === drop.id && hero.forge === shops, 'swap, keep forge');
      }
      check(
        menu === 'level' && offers.length === 3 && new Set(offers).size === 3,
        'three distinct upgrades',
      );
      if (elite || bosses[i])
        check(
          offers.some((u) => u.rank >= 1),
          'guaranteed rare offer',
        );
      if (!i) {
        const cash = save.gold,
          cost = rerollCost(),
          before = offers;
        command('reroll');
        check(
          offers.every((t) => !before.includes(t)),
          'fresh choices',
        );
        command('reroll');
        check(save.gold === cash - cost && redraws === 1, 'reroll once');
      }
      command('pick0');
      if (menu === 'market') {
        const cash = save.gold,
          cost = stock[0].price;
        command('stock0');
        command('stock0');
        shops++;
        check(save.gold === cash - cost && stock[0].sold && hero.forge === shops, 'limited forge');
        command('leave');
      }
      if (menu === 'route') {
        command(route);
        check(elite === (route === 'elite'), 'branch route');
        forks++;
      }
    }
  }
  return true;
})();
