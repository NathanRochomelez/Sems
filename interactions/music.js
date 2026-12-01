/* Lagu orisinal yang disintesis langsung: tiap kenangan membuka satu instrumen. */
window.Music = (() => {
  let ac, master, noiseBuf, on = false, playing = false, nextBeat = 0, nextTime = 0;
  const parts = [false, false, false, false, false, false]; let song = null, songBase = .3;
  let rate = 1, crackle;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // Eb: Imaj7 vi ii V  iii VI ii V
  const chords = [[51, [58, 62, 67, 70]], [48, [58, 62, 63, 67]], [53, [56, 60, 63, 67]], [46, [56, 60, 62, 67]],
                  [55, [58, 62, 65, 69]], [48, [58, 61, 64, 70]], [53, [56, 60, 63, 67]], [46, [56, 59, 62, 67]]];
  const bassSteps = [[0, 4, 7, 9], [0, 3, 7, 4], [0, 3, 7, -1], [0, 4, 7, 4], [0, 3, 7, -1], [0, 4, 7, 4], [0, 3, 7, 6], [0, 4, 5, 4]];
  const tune = [[0.67, 70, .9], [1.67, 74, .5], [2, 75, 1.6], [4.67, 74, .3], [5, 72, .6], [5.67, 70, 1.6], [8.67, 68, .4], [9, 72, .6], [9.67, 75, .4],
    [10, 79, 1.5], [12, 77, .6], [12.67, 74, 1.8], [16.67, 74, .4], [17, 77, .9], [18, 79, 1.2], [20, 76, .6], [20.67, 73, 1.4], [23, 70, .5],
    [24, 72, .6], [24.67, 75, .4], [25, 77, 1.6], [28, 74, .6], [28.67, 71, .4], [29, 70, 1.9]];

  function init() {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = 0;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
    const comp = ac.createDynamicsCompressor();
    master.connect(lp).connect(comp).connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const cb = ac.createBuffer(1, ac.sampleRate * 3.6, ac.sampleRate), c = cb.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = (Math.random() - .5) * .012 + (Math.random() < .00018 ? (Math.random() - .5) * .9 : 0);
    crackle = ac.createBufferSource(); crackle.buffer = cb; crackle.loop = true;
    const cg = ac.createGain(); cg.gain.value = 0; crackle.connect(cg).connect(master); crackle.start(); crackle.g = cg;
    setInterval(tick, 40);
  }
  function env(t, a, peak, dec) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); g.connect(master); return g;
  }
  function tone(type, f, t, a, peak, dec, filt) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f;
    const g = env(t, a, peak, dec);
    if (filt) { const b = ac.createBiquadFilter(); b.type = filt[0]; b.frequency.value = filt[1]; b.Q.value = filt[2] || .7; o.connect(b).connect(g); } else o.connect(g);
    o.start(t); o.stop(t + a + dec + .05); return o;
  }
  function noise(t, a, peak, dec, freq, q) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = freq; b.Q.value = q || .6;
    s.connect(b).connect(env(t, a, peak, dec)); s.start(t, Math.random()); s.stop(t + a + dec + .05);
  }
  const bend = f => f * (0.82 + 0.18 * rate);
  function beatAt(i, t, len) {
    const b = i % 32, bar = Math.floor(b / 4), q = b % 4, ch = chords[bar], off = t + len * .66;
    if (parts[0]) { const f = bend(hz(ch[0] - 12 + bassSteps[bar][q])); tone("triangle", f, t, .012, .5, len * 1.15, ["lowpass", 520]); tone("sine", f * 2, t, .006, .09, .2); }
    if (parts[1]) { noise(t, .05, q % 2 ? .12 : .06, len * .5, 2600); if (q % 2) noise(off, .004, .07, .1, 6200, 1.2); noise(t, .004, .035, .12, 7200, 2); }
    if (parts[2] && (q === 0 || q === 2)) {
      const at = q === 0 ? t : off;
      ch[1].forEach((m, k) => { const f = bend(hz(m)); tone("sine", f, at + k * .012, .008, .085, len * 2.1); tone("triangle", f * 2, at + k * .012, .004, .014, len * .9); });
    }
    if (parts[4] && q !== 0) ch[1].slice(0, 3).forEach((m, k) => tone("triangle", bend(hz(m)), t + k * .014, .003, .05, .16, ["lowpass", 1500]));
    if (parts[5] && (q === 1 || q === 3)) { const f = bend(hz(ch[1][(bar + q) % 4] + 12)); tone("sine", f, off, .003, .085, 1.1); tone("sine", f * 4, off, .002, .012, .3); }
    if (parts[3]) tune.forEach(n => {
      if (Math.floor(n[0]) !== b) return;
      const at = t + (n[0] - b) * len, dur = n[2] * len + .12;
      const o = tone("sawtooth", bend(hz(n[1])), at, .05, .12, dur * 1.35, ["bandpass", 1150, 1.1]);
      const v = ac.createOscillator(), vg = ac.createGain(); v.frequency.value = 5; vg.gain.setValueAtTime(0, at); vg.gain.linearRampToValueAtTime(4, at + .4);
      v.connect(vg).connect(o.frequency); v.start(at); v.stop(at + dur * 1.35 + .1);
    });
  }
  function tick() {
    if (!ac || !on || !playing || song || ac.state !== "running") return;
    if (nextTime < ac.currentTime) nextTime = ac.currentTime + .05;
    while (nextTime < ac.currentTime + .18) {
      const len = 60 / 78 / Math.max(.35, rate);
      beatAt(nextBeat++, nextTime, len); nextTime += len;
    }
  }
  function syncSong() { if (!song) return; song.volume = songBase; on && playing ? song.play().catch(() => {}) : song.pause(); }
  return {
    get on() { return on; },
    set(v) { if (v) { init(); if (!ac) return; ac.resume(); } on = v; if (v && playing) crackle.g.gain.value = .8; if (ac) master.gain.setTargetAtTime(v ? .75 : 0, ac.currentTime, .12); syncSong(); },
    play() { playing = true; if (ac) { crackle.g.gain.value = .8; nextTime = ac.currentTime + .1; } syncSong(); },
    file(src) { if (song) song.pause(); song = src ? new Audio(src) : null; if (song) { song.loop = true; song.preload = "auto"; } syncSong(); }, level(v) { songBase = .3 + .7 * v; if (song) song.volume = songBase; }, reset() { parts.fill(false); },
    unlock(k) { parts[k] = true; },
    rate(r) { rate = r; if (crackle) crackle.playbackRate.value = .5 + .5 * r; },
    hide(h) { if (ac && on) h ? ac.suspend() : ac.resume(); if (song && on && playing) h ? song.pause() : song.play().catch(() => {}); },
    sfx(kind, n = 0) {
      if (!ac || !on) return; const t = ac.currentTime + .01;
      if (kind === "paper") noise(t, .01, .25, .16, 1800);
      if (kind === "ting") { const f = hz([75, 79, 82, 86, 87, 91][n % 6]); tone("sine", f, t, .004, .16, .9); tone("sine", f * 2.01, t, .003, .04, .5); }
      if (kind === "thump") tone("sine", 70, t, .004, .5, .25);
      if (kind === "blow") noise(t, .08, .3, .35, 700);
    }
  };
})();
