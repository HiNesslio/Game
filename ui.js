function updateStage() {
  $('#num').textContent = Math.floor(room / 3) + 1 + '-' + ((room % 3) + 1);
  $('#place').textContent = areas[Math.floor(room / 3)];
  $('#steps').innerHTML = [0, 1, 2]
    .map((i) => '<i class="' + (i <= room % 3 ? 'lit' : '') + '"></i>')
    .join('');
}
const portrait = $('#portrait').getContext('2d');
portrait.translate(120, 120);
portrait.scale(3, 3);
drawPortrait(portrait);
const stick = $('#stick'),
  knob = $('#knob'),
  modal = $('#modal'),
  shade = $('#shade');
const pressed = new Map();
let joy = null,
  timer,
  offers = [];
const price = (i) => [60 + save.blade * 35, 55 + save.hp * 30, 35][i];
function notifyUser(message) {
  let box = $('#notice');
  box.textContent = message;
  box.style.opacity = 1;
  clearTimeout(timer);
  timer = setTimeout(() => (box.style.opacity = 0), 1350);
}
function gauges() {
  const h = hero;
  const signature = [
    h.hp,
    h.max,
    h.energy,
    h.pots,
    h.pursuit > 0,
    h.link > 0,
    h.cd,
    save.gold,
    room,
    combo,
    room === 8 && enemies[0]?.hp,
    started,
    h.x < 262,
    h.x > W - 295,
    h.y > H * 0.67,
  ].join();
  if (gauges.last === signature) return;
  gauges.last = signature;
  $('#hp').style.width = (100 * h.hp) / h.max + '%';
  $('#life').textContent = h.hp + ' / ' + h.max;
  $('#mana').style.width = h.energy + '%';
  $('#money').textContent = save.gold;
  $('#lv').textContent = 'Lv.' + (room + 1);
  $('#heal strong').textContent = h.pots;
  $('#heal i').style.opacity = h.pots ? 1 : 0.35;
  $('#skill').classList.toggle('ready', h.energy >= 100);
  $('#skill').classList.toggle('follow', h.link > 0 && h.energy >= 100);
  $('#attack').classList.toggle('follow', h.pursuit > 0);
  function cooldown(id, fraction, label) {
    let layer = $(id + ' em');
    layer.style.background =
      fraction > 0 ? 'conic-gradient(#090918ce ' + fraction * 100 + '%,transparent 0)' : 'none';
    layer.textContent = fraction > 0 ? label : '';
  }
  cooldown('#skill', 1 - h.energy / 100, Math.floor(h.energy) + '%');
  cooldown('#dash', h.cd / (1.26 * h.haste), h.cd.toFixed(1));
  const streak = $('#streak');
  if (streak.dataset.n !== String(combo)) {
    streak.dataset.n = combo;
    streak.innerHTML = combo > 1 ? combo + ' <span>連擊</span>' : '';
  }
  $('#boss').style.display = room === 8 ? 'block' : 'none';
  if (room === 8)
    $('#boss b').style.width = (enemies[0] ? (enemies[0].hp / enemies[0].max) * 100 : 0) + '%';
  for (let b of document.querySelectorAll('.act,#stick')) {
    const left = b === stick;
    b.style.opacity = started && (left ? h.x < 262 : h.x > W - 295) && h.y > H * 0.67 ? 0.47 : 1;
  }
}
function syncWeapon() {
  const id = hero.weapon,
    w = weapons[id];
  $('#weapon span').textContent = w.name;
  $('#attack i').className = $('#weapon i').className = 'tile gear ' + id;
  $('#attack').setAttribute('aria-label', w.name + (id === 'bow' ? '連射' : '連斬'));
}
function syncSchool() {
  $('#school span').textContent = school().name;
  $('#school svg').style.color = school().color;
  $('#skill i').className = 'tile fire ' + school().icon;
}
function finishRoom() {
  save.best = Math.max(save.best, room + Number(hero.hp > 0));
  store();
  if (hero.hp <= 0) {
    snd.play('defeat');
    openMenu('defeat');
    return;
  }
  if (room === 8) {
    snd.play('victory');
    openMenu('victory');
    return;
  }
  snd.play('level');
  const pool = upgrades.filter(
    (u, i) =>
      !(
        (i === 8 && hero.wave) ||
        (i === 7 && hero.crit >= 0.85) ||
        (i === 3 && hero.drain >= 2) ||
        (i === 11 && hero.revive)
      ),
  );
  offers = Array.from({ length: 3 }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  openMenu('level');
}
const btn = (id, label, css = 'secondary') =>
  '<button class="' + css + '" data-do="' + id + '">' + label + '</button>';
const icon = (name) =>
  typeof name === 'number'
    ? '<i class="tile perk" style="background-position:' +
      ((name % 4) * 100) / 3 +
      '% ' +
      Math.floor(name / 4) * 50 +
      '%"></i>'
    : '<i class="tile ' + name + '"></i>';
const coins = (v) => '<i class="coin"></i>' + v;
function content() {
  const h = hero,
    s = school(),
    head = (title) => '<h2>' + title + '</h2>',
    row = (text) => '<div class="row">' + text + '</div>',
    p = (text) => '<p>' + text + '</p>';
  const close = btn('close', '×', 'close');
  if (menu === 'weapons') {
    return (
      close +
      head('選擇武器') +
      p('隨時換裝，所有武器共用流派與強化') +
      row(
        Object.entries(weapons)
          .map(([id, w]) =>
            btn(
              'equip-' + id,
              icon('gear ' + id) +
                '<h3>' +
                w.name +
                '</h3><small>' +
                w.style +
                '</small>' +
                p(w.detail) +
                p('第三擊・' + w.finisher) +
                '<div class="tag">' +
                (h.weapon === id ? '◆ 已裝備' : '裝備') +
                '</div>',
              'card weapon ' + (h.weapon === id ? 'selected' : ''),
            ),
          )
          .join(''),
      )
    );
  }
  if (menu === 'schools') {
    return (
      close +
      head('選擇流派') +
      p('自由切換流派，保留現有刀氣與強化') +
      row(
        schools
          .map((k, i) =>
            btn(
              'school' + i,
              icon('fire ' + k.icon) +
                '<h3>' +
                k.name +
                '</h3>' +
                p(k.desc) +
                '<small>絕技・' +
                k.skill +
                '</small>' +
                p(k.effect) +
                '<div class="tag">' +
                (save.school === i ? '◆  使用中' : '選用') +
                '</div>',
              'card school ' + (save.school === i ? 'selected' : ''),
            ),
          )
          .join(''),
      )
    );
  }
  if (menu === 'bag') {
    let perks = [...new Set(h.perks)]
      .map(
        (n) =>
          n +
          (h.perks.filter((x) => x === n).length > 1 ? ' ×' + h.perks.filter((x) => x === n).length : ''),
      )
      .join(' ‧ ');
    return (
      close +
      head('行囊') +
      p(coins(save.gold) + '　　 ' + s.name + '　 Lv.' + (room + 1) + '　　 生命 ' + h.hp + ' / ' + h.max) +
      p(
        '武器威力 ' +
          Math.round(h.power * 100) +
          '%　 暴擊 ' +
          Math.round(h.crit * 100) +
          '%　 藥水 ×' +
          h.pots,
      ) +
      '<hr>' +
      p(perks || '完成每一場戰鬥，即可選取本局強化') +
      row(
        ['淬鍊武器', '鍛鍊體魄', '回復藥']
          .map((name, i) => {
            let cap = [save.blade, save.hp, h.pots][i] >= (i === 2 ? 5 : 8);
            return (
              '<button class="shop" data-do="buy' +
              i +
              '" ' +
              (cap || price(i) > save.gold ? 'disabled' : '') +
              '>' +
              icon(['gear ' + hero.weapon, 2, 'heal'][i]) +
              name +
              '<div>' +
              ['永久・' + save.blade + '/8', '永久・' + save.hp + '/8', '本局・' + h.pots + '/5'][i] +
              '</div>' +
              p(['武器傷害 +7%', '生命上限 +10', '回復 45% 生命'][i]) +
              '<span>' +
              (cap ? '已滿' : coins(price(i))) +
              '</span></button>'
            );
          })
          .join(''),
      ) +
      row(btn('weapons', '切換武器') + btn('schools', '切換流派') + btn('close', '返回戰場', 'main'))
    );
  }
  if (menu === 'moves') {
    const moves = Object.entries(followUps)
      .map(
        ([id, move]) =>
          '<div class="move ' +
          (id === h.weapon ? 'active' : '') +
          '">' +
          icon('gear ' + id) +
          '<div><b>' +
          weapons[id].name +
          '・' +
          move[0] +
          '</b>' +
          p(move[1]) +
          '</div></div>',
      )
      .join('');
    const links = finishers
      .map(
        ([name, desc], i) =>
          '<div class="move ' +
          (i === save.school ? 'active' : '') +
          '">' +
          icon('fire ' + schools[i].icon) +
          '<div><b>' +
          schools[i].name +
          '・' +
          name +
          '</b>' +
          p(desc) +
          '</div></div>',
      )
      .join('');
    return (
      close +
      head('連招秘笈') +
      '<div class="moveList"><section><h3>閃避 → 普攻</h3>' +
      p('閃避後 0.7 秒內出招，直接使出第三擊') +
      moves +
      '</section><section><h3>第三擊 → 絕技</h3>' +
      p('第三擊命中後 1.65 秒內，消耗滿格刀氣') +
      links +
      '<div class="tip">追擊命中亦可接絕技。留意亮起的按鈕！</div></section></div>' +
      row(btn('pause', '操作說明') + btn('close', '返回戰場', 'main'))
    );
  }
  if (menu === 'pause') {
    return (
      close +
      head('暫停') +
      p('鬼城殘刃　｜　' + $('#num').textContent + '　' + $('#place').textContent) +
      '<hr>' +
      '<div class="guide">' +
      p('<b>移動</b>左側搖桿　／　W A S D 或方向鍵') +
      p('<b>攻擊</b>按住武器掣連擊　／　J') +
      p('<b>換武器</b>點選左上武器　／　Q') +
      p('<b>閃避</b>藍色疾影穿過攻擊　／　K') +
      p('<b>絕技</b>藍條滿時按龍首　／　L') +
      p('<b>回復</b>綠色藥水回復生命　／　H') +
      '</div><hr>' +
      row(
        btn('music', '音樂　' + (save.music ? '開' : '關'), 'flag') +
          btn('fx', '音效　' + (save.fx ? '開' : '關'), 'flag') +
          (document.fullscreenEnabled
            ? btn('fullscreen', document.fullscreenElement ? '退出全屏' : '全螢幕', 'flag')
            : ''),
      ) +
      row(btn('moves', '連招秘笈') + btn('confirm', '重新挑戰') + btn('close', '繼續戰鬥', 'main'))
    );
  }
  if (menu === 'confirm')
    return (
      head('重新挑戰？') +
      p('本局強化將會重置，金幣及永久升級會保留。') +
      row(btn('pause', '取消') + btn('reset', '重新挑戰', 'main'))
    );
  if (menu === 'level') {
    return (
      head('戰魂覺醒') +
      p(
        $('#num').textContent +
          '　' +
          $('#place').textContent +
          ' 已攻破　　 Lv.' +
          (room + 1) +
          ' → Lv.' +
          (room + 2),
      ) +
      row(
        offers
          .map(([name, img, desc], i) =>
            btn('pick' + i, icon(img) + '<h3>' + name + '</h3>' + p(desc), 'card'),
          )
          .join(''),
      ) +
      p('選擇一項強化，進入' + (room === 7 ? '鬼王決戰' : '下一場戰鬥') + '　・　生命回復 15%')
    );
  }
  return (
    head(menu === 'victory' ? '鬼王伏誅' : '力戰而殞') +
    p(
      menu === 'victory'
        ? '鬼城重歸寂靜，九場試煉完成。'
        : $('#num').textContent + '　' + $('#place').textContent + '　・　' + s.name,
    ) +
    '<hr>' +
    p('擊破 ' + kills + ' 隻　　最高 ' + record + ' 連擊　　戰鬥 ' + Math.ceil(elapsed) + ' 秒') +
    p(coins(save.gold) + '　金幣及永久升級已保留') +
    row(btn('reset', '再戰鬼城', 'main'))
  );
}
function openMenu(name) {
  stopInput();
  menu = name;
  shade.hidden = false;
  modal.innerHTML = content();
  if (['pause', 'moves', 'confirm', 'schools', 'weapons', 'bag'].includes(name)) snd.pause(true);
}
function closeMenu() {
  menu = '';
  shade.hidden = true;
  modal.replaceChildren();
  stopInput();
  snd.pause(false);
}
function command(key) {
  if (key.startsWith('equip-')) {
    const id = key.slice(6);
    equip(id);
    syncWeapon();
    closeMenu();
    snd.play('equip');
    notifyUser(weapons[id].name + '・' + weapons[id].finisher);
    return;
  }
  if (key === 'reset') {
    closeMenu();
    reset();
    fade = 1;
  } else if (key === 'close') closeMenu();
  else if (key === 'fx' || key === 'music') {
    save[key] = !save[key];
    store();
    snd.set(save.music, save.fx);
    modal.innerHTML = content();
  } else if (key === 'fullscreen') {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => {});
  } else if (key.startsWith('school') && key !== 'schools') {
    save.school = Number(key.at(-1));
    store();
    syncSchool();
    closeMenu();
    notifyUser(school().name + '・' + school().skill);
  } else if (key.startsWith('buy')) {
    let i = Number(key.at(-1));
    if (save.gold < price(i)) return;
    gain(-price(i));
    if (i === 0) {
      save.blade++;
      hero.power += 0.07;
    }
    if (i === 1) {
      save.hp++;
      hero.max += 10;
      heal(10);
    }
    if (i === 2) hero.pots++;
    store();
    modal.innerHTML = content();
    gauges();
  } else if (key.startsWith('pick')) {
    let offer = offers[Number(key.at(-1))];
    hero.perks.push(offer[0]);
    offer[3]();
    heal(Math.ceil(hero.max * 0.15));
    closeMenu();
    enter(room + 1);
    fade = 1;
  } else openMenu(key);
  snd.play('select');
}
function dismiss() {
  if (menu === 'confirm') openMenu('pause');
  else if (['pause', 'moves', 'schools', 'weapons', 'bag'].includes(menu)) closeMenu();
}
ui.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) {
    if (e.target === shade) dismiss();
    return;
  }
  if (menu && b.dataset.do) command(b.dataset.do);
  else if (!menu && b.dataset.open && !delay && hero.hp > 0) openMenu(b.dataset.open);
});
// Track the joystick and each action independently for simultaneous touches.
function clearPointers() {
  joy = null;
  pressed.clear();
  knob.style.transform = 'none';
  document.querySelectorAll('.act').forEach((b) => b.classList.remove('held'));
}
function steer(e) {
  let x = (e.clientX - joy.x) / scale,
    y = (e.clientY - joy.y) / scale;
  const m = Math.hypot(x, y),
    r = Math.max(m, 53);
  pad.x = m < 8 ? 0 : x / r;
  pad.y = m < 8 ? 0 : y / r;
  if (pad.x || pad.y) started = true;
  knob.style.transform = 'translate(' + pad.x * 55 + 'px,' + pad.y * 55 + 'px)';
}
ui.addEventListener('pointerdown', (e) => {
  snd.unlock();
  if (menu || delay || e.button !== 0) return;
  let b = e.target.closest('button');
  if (b) {
    if (!b.classList.contains('act')) return;
    b.setPointerCapture(e.pointerId);
    pressed.set(e.pointerId, b);
    b.classList.add('held');
    if (b.id === 'attack') pad.attack = true;
    action(b.id);
  } else if (!joy && e.clientX < innerWidth * 0.49 && e.clientY > innerHeight * 0.32) {
    ui.setPointerCapture(e.pointerId);
    let rect = stick.getBoundingClientRect(),
      x = rect.x + rect.width / 2,
      y = rect.y + rect.height / 2;
    if (Math.hypot(e.clientX - x, e.clientY - y) > 116 * scale) {
      x = e.clientX;
      y = e.clientY;
    }
    joy = { id: e.pointerId, x, y };
    steer(e);
  }
});
window.addEventListener('pointermove', (e) => {
  if (joy?.id === e.pointerId) steer(e);
});
function release(e) {
  if (joy?.id === e.pointerId) {
    joy = null;
    pad.x = pad.y = 0;
    knob.style.transform = 'none';
  }
  const b = pressed.get(e.pointerId);
  pressed.delete(e.pointerId);
  if (b && ![...pressed.values()].includes(b)) {
    b.classList.remove('held');
    if (b.id === 'attack') pad.attack = false;
  }
}
for (let event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  window.addEventListener(event, release);
window.addEventListener('keydown', (e) => {
  let k = e.key.toLowerCase();
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  if (e.repeat) return;
  snd.unlock();
  if (k === 'escape' || k === 'p') {
    if (menu) dismiss();
    else if (!delay) openMenu('pause');
    return;
  }
  if (menu) {
    if (menu === 'weapons' && '1234'.includes(k)) command('equip-' + Object.keys(weapons)[Number(k) - 1]);
    if (menu === 'level' && '123'.includes(k)) command('pick' + (Number(k) - 1));
    return;
  }
  if (delay) return;
  if (k === 'c') {
    openMenu('moves');
    return;
  }
  if (k === 'q') {
    openMenu('weapons');
    return;
  }
  if (k === 'b' || k === 'f') {
    openMenu(k === 'b' ? 'bag' : 'schools');
    return;
  }
  keys.add(k);
  if (['a', 's', 'w', 'd', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) started = true;
  let name = { j: 'attack', ' ': 'attack', k: 'dash', l: 'skill', h: 'heal', shift: 'dash' }[k];
  if (name) action(name);
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('resize', resize);
document.addEventListener('fullscreenchange', () => {
  if (menu === 'pause') modal.innerHTML = content();
});
function background() {
  stopInput();
  if (started && !delay && !menu) openMenu('pause');
}
window.addEventListener('blur', background);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) background();
});
let last = performance.now(),
  accum = 0;
// Bound catch-up steps on slow devices and discard background time when paused.
function frame(t) {
  const delta = Math.min(0.083, (t - last) * 0.001);
  last = t;
  if (!menu && innerWidth > innerHeight) {
    accum += delta;
    while (accum >= 1 / 100 && !menu) {
      update(0.01);
      accum -= 0.01;
    }
    draw();
    gauges();
  }
  requestAnimationFrame(frame);
}
resize();
reset();
syncSchool();
syncWeapon();
snd.set(save.music, save.fx);
requestAnimationFrame(frame);
