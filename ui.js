function updateStage() {
  $('#num').textContent = Math.floor(room / 3) + 1 + '-' + ((room % 3) + 1);
  $('#place').textContent = areas[Math.floor(room / 3)];
  $('#boss span').textContent = bosses[room]?.name || '';
  $('#boss').style.display = bosses[room] ? 'block' : 'none';
  $('#notice').style.opacity = 0;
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
    bosses[room] && enemies[0]?.hp,
    h.artCD,
    h.weapon,
    h.iai,
    h.phase,
    Math.floor(approach * 10),
    h.chargeTime,
    started,
    h.x < 262,
    h.x > W - 350,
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
  const charging = h.phase === 'charge',
    level = charging ? artLevel() : 0;
  const art = $('#art');
  art.classList.toggle('perfect', level === 3 || (h.weapon === 'katana' && h.iai === 3));
  art.querySelector('b').textContent = charging
    ? level === 3
      ? '放！'
      : h.weapon === 'bow' && h.chargeTime > 0.85
        ? '已過時機'
        : level + ' 段'
    : h.weapon === 'katana'
      ? '居合 ' + h.iai + '/3'
      : '武技';
  cooldown('#art', h.artCD / arts[h.weapon].cooldown, h.artCD.toFixed(1));
  const incoming = $('#incoming');
  incoming.textContent = started
    ? ''
    : (bosses[room] ? '頭目戰' : elite ? '精英戰' : '敵襲') + '　' + Math.ceil(approach);
  if (bosses[room])
    $('#boss b').style.width = (enemies[0] ? (enemies[0].hp / enemies[0].max) * 100 : 0) + '%';
  for (let b of document.querySelectorAll('.act,#stick')) {
    const left = b === stick;
    b.style.opacity = started && (left ? h.x < 262 : h.x > W - 350) && h.y > H * 0.67 ? 0.47 : 1;
  }
}
function syncWeapon() {
  const id = hero.weapon,
    w = weapons[id];
  $('#art i').style.cssText =
    'background-position:' +
    ((arts[id].icon % 4) * 100) / 3 +
    '% ' +
    Math.floor(arts[id].icon / 4) * 50 +
    '%';
  $('#art i').className = 'tile perk';
  $('#art').setAttribute('aria-label', arts[id].name + '・長按蓄力');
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
  if (hero.hp <= 0 || room === 8) {
    save.runs++;
    if (hero.hp > 0) save.wins++;
  }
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
    ({ name }) =>
      !(
        (name === '劍氣' && hero.wave) ||
        (name === '絕命' && hero.crit >= 0.85) ||
        (name === '飲血' && hero.drain >= 2) ||
        (name === '返魂' && hero.revive)
      ),
  );
  offers = [];
  for (let i = 0; i < 3; i++) {
    const subset = i === 0 && (elite || bosses[room]) ? pool.filter((u) => u.rank > 0) : pool;
    const choice = subset[Math.floor(Math.random() * subset.length)];
    offers.push(choice);
    pool.splice(pool.indexOf(choice), 1);
  }
  if ([0, 1, 2, 4, 5, 7].includes(room) || elite) {
    rollTreasure();
    openMenu('chest');
  } else openMenu('level');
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
  const gearLabel = (g) =>
    g
      ? ranks[g.tier] + '・' + g.relic.name + '　' + g.relic.label + ' +' + Math.round(g.bonus * 100) + '%'
      : '初始裝備';
  if (menu === 'chest')
    return (
      head('戰利寶箱') +
      p($('#num').textContent + '　' + $('#place').textContent + ' 已攻破') +
      '<button class="chestFrame" aria-label="打開寶箱" data-do="unseal"><canvas id="lid" width="640" height="480"></canvas></button>' +
      '<div>' +
      btn('unseal', '開啟寶箱', 'main') +
      '</div>'
    );
  if (menu === 'loot') {
    const id = treasure.id,
      w = weapons[id];
    return (
      head('獲得武器') +
      '<div class="prize">' +
      icon('gear ' + id) +
      '<div><h3>' +
      w.name +
      '・' +
      arts[id].name +
      '</h3><b class="rank' +
      treasure.tier +
      '">' +
      gearLabel(treasure) +
      '</b>' +
      p(arts[id].tip) +
      '</div></div>' +
      p('現有　' + weapons[h.weapon].name + '　' + gearLabel(h.gear)) +
      p('換裝會放下舊武器，流派與強化保留。') +
      row(btn('sell', '保留原武器　+' + coins(treasure.gold)) + btn('take', '裝備' + w.name, 'main'))
    );
  }
  if (menu === 'route') {
    return (
      head('選擇路線') +
      p('下一場・' + areas[Math.floor((room + 1) / 3)]) +
      row(
        btn(
          'rest',
          icon('heal') + '<h3>休息之路</h3>' + p('回復額外 25% 生命') + '<small>一般戰鬥</small>',
          'card',
        ) +
          btn(
            'elite',
            icon(7) +
              '<h3>精英之路</h3>' +
              p(room === 2 ? '強敵出沒，小心落雷' : '強敵出沒，小心地火') +
              '<small>傳說兵器・保底稀有強化</small>',
            'card',
          ),
      )
    );
  }
  if (menu === 'weapons') {
    const id = h.weapon,
      w = weapons[id];
    return (
      close +
      head('武器詳情') +
      '<div class="prize">' +
      icon('gear ' + id) +
      '<div><h3>' +
      w.name +
      '・' +
      arts[id].name +
      '</h3><b>' +
      gearLabel(h.gear) +
      '</b>' +
      p(arts[id].tip) +
      '</div></div>' +
      p('第三擊・' + w.finisher + '　／　閃避追擊・' + followUps[id][0]) +
      p('在攻擊命中一刻閃避，回復 15 刀氣，武技冷卻減 1 秒。') +
      p('每局從大刀開始，只有開寶箱時可以換武器。') +
      row(btn('moves', '連招秘笈') + btn('close', '返回戰場', 'main'))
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
              p(['武器傷害 +3%', '生命上限 +4', '回復 45% 生命'][i]) +
              '<span>' +
              (cap ? '已滿' : coins(price(i))) +
              '</span></button>'
            );
          })
          .join(''),
      ) +
      row(btn('weapons', '武器詳情') + btn('schools', '切換流派') + btn('close', '返回戰場', 'main'))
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
      '<p class="artTip">按住武技 → 放開　｜　' +
      arts[h.weapon].name +
      '・' +
      arts[h.weapon].tip +
      '</p>' +
      '<div class="moveList"><section><h3>閃避 → 普攻</h3>' +
      p('閃避後 0.7 秒內出招，直接使出第三擊') +
      moves +
      '</section><section><h3>第三擊或武技 → 絕技</h3>' +
      p('命中後 1.65 秒內，消耗滿格刀氣') +
      links +
      '<div class="tip">閃避接武技，傷害 +20%。<br>精準閃避，回復 15 刀氣，武技冷卻減 1 秒。</div></section></div>' +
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
      p('<b>武技</b>長按蓄力，放開出招　／　I') +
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
          .map(({ name, icon: img, desc, tag, rank }, i) =>
            btn(
              'pick' + i,
              icon(img) +
                '<h3>' +
                name +
                '</h3><small class="rank' +
                rank +
                '">' +
                ranks[rank] +
                '・' +
                tag +
                '</small>' +
                p(desc),
              'card',
            ),
          )
          .join(''),
      ) +
      p(
        '選擇一項強化，進入' +
          (bosses[room + 1] ? bosses[room + 1].name : bosses[room] ? '分岔路' : '下一場戰鬥') +
          '　・　生命回復 15%',
      )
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
    p(
      '本機紀錄　' +
        save.wins +
        ' / ' +
        save.runs +
        ' 次通關　・　' +
        Math.round((100 * save.wins) / save.runs) +
        '%',
    ) +
    row(btn('reset', '再戰鬼城', 'main'))
  );
}
function openMenu(name) {
  cancelCharge();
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
  if (key === 'unseal' && menu === 'chest') {
    if (opening) return;
    opening = 0.001;
    snd.play('chest');
    return;
  }
  if (key === 'take' || key === 'sell') {
    takeTreasure(key === 'take');
    return;
  }
  if ((key === 'elite' || key === 'rest') && menu === 'route') {
    elite = key === 'elite';
    if (!elite) heal(Math.ceil(hero.max * 0.25));
    closeMenu();
    enter(room + 1);
    fade = 1;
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
    if (save.gold < price(i) || [save.blade, save.hp, hero.pots][i] >= (i === 2 ? 5 : 8)) return;
    gain(-price(i));
    if (i === 0) {
      save.blade++;
      hero.power += 0.03;
    }
    if (i === 1) {
      save.hp++;
      hero.max += 4;
      heal(4);
    }
    if (i === 2) hero.pots++;
    store();
    modal.innerHTML = content();
    gauges();
  } else if (key.startsWith('pick')) {
    if (menu !== 'level') return;
    let offer = offers[Number(key.at(-1))];
    hero.perks.push(offer.name);
    offer.apply();
    heal(Math.ceil(hero.max * 0.15));
    elite = false;
    if (bosses[room]) {
      openMenu('route');
      return;
    }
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
  if (menu && modal.contains(b) && b.dataset.do) command(b.dataset.do);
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
    if (b.id === 'art') {
      if (e.type === 'pointerup') releaseArt();
      else cancelCharge();
    }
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
    if (menu === 'chest' && (k === 'enter' || k === ' ')) return command('unseal');
    if (menu === 'loot' && ['1', '2'].includes(k)) return command(k === '1' ? 'sell' : 'take');
    if (menu === 'route' && ['1', '2'].includes(k)) return command(k === '1' ? 'rest' : 'elite');
    if (menu === 'level' && ['1', '2', '3'].includes(k)) command('pick' + (Number(k) - 1));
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
  let name = { i: 'art', j: 'attack', ' ': 'attack', k: 'dash', l: 'skill', h: 'heal', shift: 'dash' }[k];
  if (name) action(name);
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === 'i') releaseArt();
});
window.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('resize', resize);
document.addEventListener('fullscreenchange', () => {
  if (menu === 'pause') modal.innerHTML = content();
});
function background() {
  stopInput();
  if (!delay && !menu) openMenu('pause');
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
  if (menu === 'chest' && innerWidth > innerHeight) {
    const c = $('#lid').getContext('2d');
    c.setTransform(2, 0, 0, 2, 320, 240);
    c.clearRect(-160, -120, 320, 240);
    drawChest(c, Math.min(1, opening * 1.6), t / 1000);
    if (opening > 0 && (opening += delta) > 0.94) openMenu('loot');
  }
  if (!menu && innerWidth > innerHeight && !document.hidden) {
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
snd.set(save.music, save.fx);
requestAnimationFrame(frame);
