// Original score and effects. Each instrument or layered effect is rendered once,
// then one BufferSource per note suffices, even for a large group of enemies.
(() => {
  'use strict';

  const rate = 24000;
  const tau = Math.PI * 2;
  const ratio = (semitones) => 2 ** (semitones / 12);
  const clips = new Map();
  const weapons = new Set(['swing', 'katana', 'dual', 'bow', 'art']);
  const effects = new Set(),
    notes = new Set();
  const last = new Map();
  let ctx,
    music,
    wet,
    fx,
    timer,
    nextTime,
    step = 0;
  let musicOn = true,
    fxOn = true,
    paused = false,
    intense = false;
  let seed = 13579;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }

  function render(name) {
    const data = new Float32Array(rate * 4);
    let length = 0;
    // Damped oscillation with a short pitch transient, used for drums and steel.
    function ring(at, hz, dur, amp, bend = 0, attack = 0.001) {
      const offset = Math.round(at * rate),
        n = Math.round(dur * rate);
      length = Math.max(length, offset + n);
      let phase = 0;
      const glide = Math.exp(-1 / (rate * Math.min(dur * 0.17, 0.034)));
      const decay = Math.exp(-5 / n);
      for (let i = 0; i < n; i++) {
        phase += (tau / rate) * (hz + bend);
        bend *= glide;
        data[offset + i] += Math.sin(phase) * amp * Math.min(1, i / (rate * attack), (n - 1 - i) / 240);
        amp *= decay;
      }
    }

    // Sweeping band of air. The fast upward cut has a sharper leading edge.
    function air(at, start, end, dur, amp, attack = 0.02) {
      const offset = Math.round(at * rate),
        n = Math.round(dur * rate);
      length = Math.max(length, offset + n);
      let low = 0,
        band = 0;
      for (let i = 0; i < n; i++) {
        const hz = start + ((end - start) * i) / n;
        const f = 2 * Math.sin((Math.PI * hz) / rate);
        low += f * band;
        band += f * (noise() - low - 0.65 * band);
        data[offset + i] += band * amp * Math.min(1, i / (rate * attack)) * (1 - i / n) ** 2;
      }
    }

    function drum(at, pitch, strength) {
      ring(at, pitch, 0.62, strength * 0.63, 87);
      ring(at, pitch * 1.58, 0.39, strength * 0.36, 33);
      ring(at, pitch * 2.19, 0.23, strength * 0.18, 14);
      air(at, 1730, 170, 0.106, strength * 0.37, 0.002);
    }
    function chime(at, hz, amp, dur = 0.6) {
      ring(at, hz, dur, amp, 2, 0.005);
      ring(at, hz * 2.01, dur * 0.68, amp * 0.29);
      ring(at, hz * 3.77, dur * 0.35, amp * 0.13);
    }
    function whoosh(at, size, speed) {
      air(at, 3250 * speed, 340, 0.27 / speed, size * 0.46, 0.07);
      air(at, 1050 * speed, 110, 0.32 / speed, size * 0.78, 0.053);
      ring(at + 0.04, 82, 0.24, size * 0.31, 240 * speed, 0.04);
      ring(at + 0.062, 720 * speed, 0.23, 0.062, 370, 0.014);
    }
    function shortBlade(at, hz, strength) {
      air(at, hz * 2.4, 810, 0.121, 0.45 * strength, 0.017);
      air(at, hz, 240, 0.15, 0.56 * strength, 0.024);
      ring(at + 0.015, hz * 0.24, 0.13, 0.18 * strength, 380, 0.007);
    }
    function strike(size) {
      drum(0, 79, size);
      air(0.004, 4500, 800, 0.109, size * 0.71, 0.002);
      ring(0, 332, 0.085, 0.36, 557);
      ring(0.005, 1244, 0.21, 0.16, -38);
      ring(0.007, 2224, 0.14, 0.092, -70);
      air(0.043, 1150, 441, 0.165, 0.43);
    }
    function flourish(steps, root, beat) {
      steps.forEach((s, i) => chime(i * beat, root * ratio(s), 0.29, 0.92));
    }

    switch (name) {
      case 'swing0':
        whoosh(0, 1, 1);
        break;
      case 'swing1':
        whoosh(0, 0.96, 1.21);
        break;
      case 'swing2':
        whoosh(0, 1.4, 0.78);
        air(0.06, 520, 147, 0.39, 0.57);
        ring(0.065, 145, 0.36, 0.23, 162, 0.05);
        break;
      case 'katana0':
      case 'katana1':
      case 'katana2': {
        // A thin cut followed by two inharmonic steel resonances.
        const up = name === 'katana1',
          finisher = name === 'katana2';
        const hz = up ? 1390 : finisher ? 895 : 1140;
        air(0, up ? 850 : 3240, up ? 4250 : 440, 0.22, 0.65, 0.038);
        air(0.026, 1260, 190, 0.206, finisher ? 1.1 : 0.67, 0.018);
        ring(0.043, hz, finisher ? 0.48 : 0.28, 0.16, up ? -240 : 305, 0.014);
        ring(0.049, hz * 2.43, 0.151, 0.058, 110, 0.008);
        if (finisher) ring(0.046, 155, 0.255, 0.38, 325, 0.016);
        break;
      }
      case 'dual0':
      case 'dual1':
      case 'dual2': {
        // Stagger the blades inside the same clip to keep a single voice per attack.
        const reverse = name === 'dual1',
          finisher = name === 'dual2';
        shortBlade(0, reverse ? 1720 : 1190, 1);
        shortBlade(finisher ? 0.087 : 0.055, reverse ? 1190 : 1720, finisher ? 1.28 : 0.75);
        if (finisher) ring(0.108, 1220, 0.2, 0.14, 187);
        break;
      }
      case 'bow0':
      case 'bow1':
      case 'bow2': {
        // Nock click, taut string relaxing in pitch, then the arrow in flight.
        const finisher = name === 'bow2';
        const hz = finisher ? 147 : name === 'bow1' ? 211 : 182;
        air(0, 3680, 1030, 0.036, 0.56, 0.001);
        ring(0, hz, 0.274, 0.36, 79);
        ring(0.002, hz * 2.02, 0.186, 0.19, 142);
        ring(0.004, hz * 4.11, 0.124, 0.112, 298);
        air(0.01, 1930, 460, 0.255, finisher ? 0.75 : 0.49, 0.027);
        if (finisher) air(0.036, 3200, 160, 0.313, 0.46, 0.028);
        break;
      }
      case 'chest':
        // Latch, heavy wooden hinge and an ascending shower of coin chimes.
        air(0, 4110, 900, 0.052, 0.62, 0.002);
        ring(0, 304, 0.118, 0.42, 280);
        ring(0.044, 115, 0.25, 0.38, 62);
        air(0.047, 365, 1510, 0.47, 0.43, 0.088);
        [330, 440, 660, 880, 988, 1320].forEach((hz, i) =>
          chime(0.18 + i * 0.052, hz, 0.29 - i * 0.021, 1.07),
        );
        for (let i = 0; i < 5; i++) chime(0.49 + i * 0.061, [1760, 1320, 1980, 2217, 2640][i], 0.071, 0.42);
        break;
      case 'charge':
        air(0, 580, 3050, 0.309, 0.37, 0.061);
        ring(0, 440, 0.29, 0.23, -195, 0.02);
        chime(0.042, 1320, 0.18, 0.42);
        chime(0.057, 1760, 0.11, 0.38);
        break;
      case 'art0':
        // A slab of iron hits stone; rubble trails behind the initial crack.
        whoosh(0, 1.12, 0.8);
        drum(0.098, 52, 1.25);
        air(0.095, 3410, 130, 0.174, 0.77, 0.002);
        air(0.107, 820, 92, 0.69, 0.93, 0.007);
        ring(0.101, 104, 0.56, 0.48, 210);
        for (let i = 0; i < 5; i++)
          air(0.195 + i * 0.048, 1550 + i * 306, 282, 0.085, 0.33 - i * 0.041, 0.002);
        break;
      case 'art1':
        // Three offset flights share a low string resonance.
        ring(0, 162, 0.56, 0.43, 190);
        [0, 0.067, 0.14].forEach((at, i) => {
          const f = 325 + i * 115;
          air(at, 3750, 1040, 0.066, 0.46, 0.002);
          air(at + 0.019, 1830 + i * 314, 275, 0.28, 0.74, 0.032);
          ring(at, f, 0.21, 0.16, 196);
          ring(at + 0.027, f * 2, 0.25, 0.092, 93, 0.014);
        });
        break;
      case 'art2':
        // A sheathed blade snaps out with a sharp, lingering steel overtone.
        air(0, 2740, 4520, 0.091, 0.67, 0.011);
        air(0.015, 1360, 156, 0.318, 0.91, 0.015);
        ring(0.022, 141, 0.33, 0.4, 421, 0.004);
        ring(0.036, 1360, 0.86, 0.205, 361);
        ring(0.037, 1368, 0.75, 0.09, 339);
        ring(0.039, 3370, 0.29, 0.081, 185);
        air(0.267, 3120, 430, 0.117, 0.39, 0.004);
        ring(0.27, 372, 0.101, 0.23, 30);
        break;
      case 'art3':
        air(0, 430, 119, 0.64, 0.72, 0.073);
        [1190, 1700, 1410, 1890, 1230, 1830].forEach((hz, i) => {
          shortBlade(i * 0.064, hz, i < 4 ? 0.84 : 1.03);
          ring(i * 0.064 + 0.015, hz * 0.72, 0.18, 0.088, 138);
        });
        drum(0.35, 96, 0.67);
        break;
      case 'parry':
        // Steel colliding at speed, with a pair of nearly unison ringing partials.
        air(0, 4370, 1020, 0.093, 0.73, 0.002);
        ring(0, 169, 0.26, 0.55, 340);
        ring(0.003, 763, 0.29, 0.26, 251);
        ring(0.005, 1783, 0.72, 0.26, 39);
        ring(0.006, 1792, 0.64, 0.11, 31);
        ring(0.007, 4217, 0.26, 0.11, 44);
        air(0.017, 1560, 290, 0.27, 0.38, 0.011);
        break;
      case 'miss':
        air(0, 880, 204, 0.22, 0.58, 0.031);
        ring(0.022, 130, 0.23, 0.22, 194, 0.016);
        ring(0.041, 259, 0.138, 0.14, 87, 0.011);
        break;
      case 'forge':
        air(0, 2950, 480, 0.077, 0.52, 0.002);
        ring(0, 195, 0.25, 0.51, 235);
        ring(0.002, 881, 0.34, 0.24, 35);
        ring(0.003, 2215, 0.19, 0.15, 12);
        chime(0.068, 1175, 0.24, 0.42);
        chime(0.129, 1760, 0.19, 0.59);
        break;
      case 'learn':
        air(0, 390, 2650, 0.61, 0.27, 0.18);
        flourish([0, 7, 10, 14, 19], 392, 0.063);
        ring(0.253, 293.66, 1.21, 0.24, -6, 0.067);
        ring(0.258, 587.33, 0.96, 0.12, 3, 0.054);
        break;
      case 'equip':
        ring(0, 265, 0.11, 0.25, 145);
        air(0, 750, 2250, 0.129, 0.48, 0.012);
        air(0.08, 3010, 920, 0.076, 0.41, 0.002);
        ring(0.08, 169, 0.18, 0.33, 77);
        chime(0.082, 1175, 0.16, 0.39);
        break;
      case 'hit':
        strike(0.99);
        break;
      case 'crit':
        strike(1.2);
        chime(0.008, 1100, 0.3);
        air(0.033, 2800, 620, 0.3, 0.56);
        drum(0.054, 54, 0.81);
        break;
      case 'dash':
        air(0, 470, 2600, 0.21, 0.49, 0.04);
        air(0, 820, 152, 0.28, 0.66, 0.026);
        ring(0.016, 122, 0.22, 0.24, 216, 0.024);
        break;
      case 'skill':
        air(0, 720, 3450, 0.44, 0.59, 0.12);
        [220, 330, 440, 659].forEach((hz, i) => ring(0.032 * i, hz, 0.65, 0.2, -90, 0.079));
        whoosh(0.111, 1.42, 0.81);
        drum(0.226, 64, 1.12);
        air(0.22, 1750, 166, 0.61, 1);
        chime(0.238, 880, 0.18, 1.1);
        break;
      case 'hurt':
        drum(0, 107, 0.9);
        for (const f of [109, 112, 221, 325]) ring(0, f, 0.42, 0.23, 156);
        air(0, 780, 240, 0.31, 0.76, 0.004);
        break;
      case 'enemy':
        air(0, 984, 220, 0.37, 0.8, 0.045);
        ring(0.03, 86, 0.26, 0.35, 191, 0.04);
        ring(0.03, 127, 0.29, 0.18, 192, 0.05);
        break;
      case 'kill':
        air(0, 1960, 112, 0.45, 0.72, 0.004);
        [68, 89, 134].forEach((f) => ring(0, f, 0.48, 0.235, f * 1.44, 0.024));
        break;
      case 'shoot':
        air(0, 2030, 240, 0.25, 0.44);
        [235, 383].forEach((f) => ring(0, f, 0.34, 0.156, f * 2.2, 0.023));
        break;
      case 'coin':
        chime(0, 1175, 0.2, 0.2);
        chime(0.053, 1760, 0.18, 0.31);
        break;
      case 'select':
        ring(0, 440, 0.086, 0.18, -84);
        chime(0.018, 880, 0.125, 0.17);
        break;
      case 'level':
        flourish([0, 5, 7, 12, 19], 440, 0.094);
        air(0, 370, 2800, 0.68, 0.27, 0.19);
        break;
      case 'victory':
        drum(0, 73, 0.76);
        drum(0.274, 98, 0.43);
        drum(0.407, 86, 0.45);
        drum(0.54, 73, 0.73);
        flourish([0, 5, 7, 10, 12, 17, 19, 24], 293.66, 0.135);
        [146.83, 220, 293.66].forEach((f) => ring(0.54, f, 2.2, 0.22, 1, 0.1));
        break;
      case 'defeat':
        drum(0, 64, 0.87);
        flourish([12, 7, 1, 0], 146.83, 0.31);
        [73.42, 110, 155.56].forEach((f) => ring(0.48, f, 2.43, 0.23, 3, 0.16));
        break;
      case 'warning':
        drum(0, 67, 0.57);
        ring(0, 466, 0.39, 0.18, -28);
        ring(0.09, 440, 0.52, 0.2, 18);
        break;
      case 'heal':
        flourish([0, 7, 12], 523.25, 0.105);
        air(0, 500, 2540, 0.46, 0.24, 0.16);
        break;

      case 'taiko':
        drum(0, 75, 0.91);
        break;
      case 'rim':
        ring(0, 388, 0.101, 0.36, 143);
        ring(0.001, 867, 0.068, 0.18);
        air(0, 2490, 710, 0.074, 0.26, 0.002);
        break;
      case 'string': {
        // D4, with an initial bend, sympathetic string and inharmonic upper partials.
        const root = 293.665;
        [0.45, 0.2, 0.115, 0.026, 0.091, 0.049, 0.016, 0.027].forEach((amp, i) => {
          const n = i + 1;
          ring(0, root * n * (1 + n * n * 0.000053), 2.6 / n ** 0.84, amp, 8 * n, 0.003);
        });
        ring(0.013, root * 0.996, 2.12, 0.12, 2, 0.025);
        air(0, 2020, 950, 0.065, 0.116, 0.001);
        break;
      }
      case 'flute': {
        let phase = 0;
        length = Math.round(rate * 1.72);
        for (let i = 0; i < length; i++) {
          const t = i / rate;
          const swell = Math.min(1, t / 0.137, (1.72 - t) / 0.61);
          const vib = 0.0045 * Math.sin(tau * 4.7 * t) * Math.min(1, t * 1.8);
          phase += ((tau * 440) / rate) * (1 + vib - 0.054 * Math.exp(-22 * t));
          data[i] =
            swell *
            (0.26 * Math.sin(phase) + 0.062 * Math.sin(2 * phase) + 0.023 * Math.sin(3 * phase)) *
            (1 + 0.06 * Math.sin(tau * 3.47 * t));
        }
        air(0, 1600, 960, 1.71, 0.07, 0.16);
        break;
      }
      default:
        return null;
    }
    const buffer = ctx.createBuffer(1, length, rate);
    const out = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) out[i] = Math.tanh(data[i]);
    clips.set(name, buffer);
    return buffer;
  }

  function voice(name, isMusic, when, speed = 1, volume = 1) {
    const pool = isMusic ? notes : effects;
    if (pool.size >= (isMusic ? 16 : 14)) {
      const oldest = pool.values().next().value;
      oldest.stop();
      pool.delete(oldest);
    }
    const buffer = clips.get(name) || render(name);
    if (!buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = speed;
    const bus = isMusic ? music : fx;
    if (volume === 1) src.connect(bus);
    else {
      const gain = ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain).connect(bus);
    }
    pool.add(src);
    src.onended = () => pool.delete(src);
    src.start(when);
  }

  // Sixteen bars in D, counted in eighth notes. Leave space for combat cues.
  const roots = [-12, -12, -5, -7, -12, -2, -11, -12];
  const answers = [7, 1, 10, 5, 1, 5, 7, 0];
  const melody = [12, 7, 10, 5, 7, 13, 12, 0];
  function score(when) {
    const bar = (step >> 3) % 8,
      beat = step % 8;
    const base = roots[bar],
      later = step >= 64;
    const play = (name, semitones, vol, delay = 0) =>
      voice(name, true, when + delay, ratio(semitones), vol);
    if (beat === 0) {
      play('taiko', 0, intense ? 0.95 : 0.67);
      play('string', base, 0.76);
    }
    if (beat === 3) play('string', base + 7, 0.51, 0.018);
    if (beat === 5 && (later || bar % 2 === 0)) play('string', answers[bar], 0.65);
    if (beat === 7 && bar % 2 === 1) play('string', base + 12, 0.47, 0.014);
    if (beat === 4 && bar % 2 === 1) play('taiko', 4, 0.46);
    if (beat === 6 && bar % 4 === 3) play('rim', 0, 0.48);
    if (beat === 1 && (bar % 2 === 0 || later)) play('flute', melody[bar] - 7, 0.81, 0.04);
    if (intense) {
      if (beat === 2 || beat === 6) {
        play('taiko', 2, 0.57);
        play('string', base + 12, 0.45);
      }
      if (beat === 3 || beat === 7) play('rim', -2, 0.55);
      if (beat === 7) play('taiko', 6, 0.44, 0.131);
    }
    step = (step + 1) % 128;
  }
  function tick() {
    const now = ctx.currentTime;
    if (nextTime < now) nextTime = now + 0.018;
    while (nextTime < now + 0.175) {
      score(nextTime);
      nextTime += intense ? 0.262 : 0.346;
    }
  }

  function refresh() {
    if (!ctx) return;
    const active = !paused && !document.hidden;
    const playing = active && musicOn;
    const now = ctx.currentTime;
    fx.gain.setTargetAtTime(active && fxOn ? 0.57 : 0, now, 0.012);
    music.gain.setTargetAtTime(playing ? 0.295 : 0, now, 0.06);
    wet.gain.setTargetAtTime(playing ? 1 : 0, now, 0.04);
    if (playing && !timer) {
      nextTime = now + 0.05;
      tick();
      timer = setInterval(tick, 70);
    } else if (!playing && timer) {
      clearInterval(timer);
      timer = 0;
      for (const src of notes) src.stop(now + 0.21);
    }
  }

  function unlock() {
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try {
        ctx = new Audio({ latencyHint: 'interactive' });
      } catch {
        return;
      }
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -11;
      limiter.ratio.value = 5;
      limiter.knee.value = 9;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.16;
      limiter.connect(ctx.destination);
      fx = ctx.createGain();
      music = ctx.createGain();
      wet = ctx.createGain();
      music.gain.value = 0;
      fx.gain.value = fxOn && !paused ? 0.57 : 0;
      fx.connect(limiter);
      music.connect(limiter);
      // A quiet, dark echo keeps the strings behind the attack sounds.
      const echo = ctx.createDelay();
      echo.delayTime.value = 0.515;
      const filter = ctx.createBiquadFilter();
      filter.frequency.value = 1850;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.24;
      music.connect(echo).connect(filter).connect(feedback);
      feedback.connect(echo);
      feedback.connect(wet).connect(limiter);
      const prime = ctx.createBufferSource();
      prime.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      prime.connect(fx);
      prime.start();
      refresh();
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  document.addEventListener('visibilitychange', refresh);
  window.snd = {
    unlock,
    set(m, f) {
      musicOn = m;
      fxOn = f;
      refresh();
    },
    boss(enabled) {
      intense = enabled;
    },
    pause(value) {
      paused = value;
      refresh();
    },
    play(name, combo = 0) {
      if (!ctx || !fxOn || paused || document.hidden) return;
      const now = ctx.currentTime;
      const weapon = weapons.has(name);
      const key = weapon ? name + combo : name;
      const cooldown = name === 'warning' ? 0.29 : 0.046;
      if (last.has(key) && now - last.get(key) < cooldown) return;
      last.set(key, now);
      const speed =
        weapon || /^(hit|crit|enemy|shoot|kill|dash)$/.test(name) ? 0.946 + Math.random() * 0.108 : 1;
      voice(key, false, now, speed);
    },
  };
})();
