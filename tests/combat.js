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
    save.school = s;
    reset();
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
    const target = setup(id, 1);
    target.x = 423;
    action('art');
    tick(id === 'bow' ? 65 : 112);
    check(artLevel() === 3, 'charge ' + id);
    releaseArt();
    tick(122);
    draw();
    check(
      target.hp === target.max - { katana: 134, bow: 169, dual: 149, great: 187 }[id] && hero.link > 0,
      'art ' + id,
    );
    if (id === 'dual') check(combo === 6, 'six strikes');
  }
  setup('bow');
  action('art');
  tick(100);
  check(artLevel() === 2, 'bow timing window closes');
  const dummy = setup('katana');
  dummy.x = 405;
  action('attack');
  pad.attack = true;
  tick(111);
  pad.attack = false;
  check(hero.iai === 3, 'basic attacks fill three marks');
  action('art');
  releaseArt();
  check(hero.iai === 0 && hero.counter, 'instant draw');
  setup('katana');
  action('art');
  tick(24);
  hurt(19, 1);
  check(hero.hp === hero.max && hero.phase === 'art' && hero.counter, 'timed counter');
  setup('katana');
  action('art');
  tick(42);
  hurt(19, 1);
  check(hero.hp < hero.max, 'late counter fails');
  setup('dual');
  hero.energy = 10;
  hero.artCD = 2;
  action('dash');
  hurt(19, 1);
  hurt(19, 1);
  check(hero.energy === 25 && hero.artCD === 1, 'perfect dodge pays only once');

  for (const i of [2, 5, 8]) {
    reset();
    enter(i);
    const boss = enemies[0];
    check(boss.chief && boss.type === bosses[i].type, 'chapter boss');
    boss.hp = Math.floor(boss.max / 2);
    tick(340);
    draw();
    check(boss.rage && boss.turn >= 1, 'automatic boss attacks');
    tick(450);
    check(hero.hp < hero.max, 'boss damages idle player');
  }
  for (const route of ['rest', 'elite']) {
    reset();
    for (let i = 0; i < 9; i++) {
      check(i === room && !menu, 'reach next room');
      for (let w = 0; w < lines.length; w++) {
        check(
          enemies.every((e) => Number.isFinite(e.x + e.y)),
          'spawn positions',
        );
        if (elite && !w) {
          started = true;
          advanceHazard(3);
          check(hazard, 'elite trap');
          draw();
          advanceHazard(1.2);
          check(hero.hp < hero.max, 'trap damage');
        }
        started = true;
        for (const e of enemies) hit(e, 10000, 0);
        tick(70);
      }
      tick(100);
      if (i === 8) {
        check(menu === 'victory', 'victory');
        command('reset');
        check(hero.weapon === 'great' && $('#weapon span').textContent === '大刀', 'fresh run');
        break;
      }
      if (menu === 'chest') {
        if (elite || bosses[i]) check(treasure.tier === 2 && offers.some((u) => u.rank >= 1), 'elite loot');
        openMenu('loot');
        const old = hero.weapon;
        command(i === 1 ? 'sell' : 'take');
        if (i === 1) check(hero.weapon === old, 'keep existing gear');
      }
      check(menu === 'level' && new Set(offers).size === 3, 'three distinct upgrades');
      command('pick0');
      if (bosses[i]) {
        check(menu === 'route', 'fork');
        command(route);
      }
    }
  }
  return true;
})();
