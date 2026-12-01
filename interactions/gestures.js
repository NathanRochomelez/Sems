/* Satu adegan, satu gestur. Tiap handler hanya mengubah state adegan dan memanggil api.finish(). */
window.Gestures = api => {
  const w = World, s = w.s, st = () => s.st[api.opened()], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const near = (pts, l, r) => { let b = -1, bd = r; pts.forEach((p, i) => { const d = Math.hypot(l.x - p[0], l.y - p[1]); if (d < bd) { bd = d; b = i; } }); return b; };
  function set(arr, i, sfx) { if (i == null || i < 0 || arr[i]) return; arr[i] = .01; api.to(arr, i, 1, 420); Music.sfx(sfx, i); if (arr.every(v => v > 0)) api.finish(); }
  const next = a => a.findIndex(v => !v);
  function rain(v) { const q = st(); if (!q) return; const b = q.rain; q.rain = clamp(v, 0, 1); if (Math.floor(b * 6) < Math.floor(q.rain * 6)) Music.sfx("ting", Math.floor(q.rain * 6) - 1); if (q.rain > .97) { q.rain = 1; api.drop(); api.finish(); } }
  let hold = 0;
  return {
    windows: { step: () => set(st().win, next(st().win), "ting"), tap: (X, Y) => { const l = w.local("house", X, Y); if (l) set(st().win, near(Art.wins.map(v => [v[0] + 3.2, v[1] + 3.5]), l, 5.4), "ting"); } },
    rain: {
      step: () => { const q = st(); api.to({ get v() { return q.rain; }, set v(n) { if (st() === q) rain(n); } }, "v", Math.min(1, q.rain + .34), 450); },
      down: (X, Y, d) => { const l = w.local("tab", X, Y); d.tab = l && l.x > 7 && l.x < 25 && Math.abs(l.y + 4 + st().rain * 17) < 10 ? l : null; d.rain = st().rain; },
      move: (X, Y, d) => { if (!d.tab) return; const l = w.local("tab", X, Y); if (l) rain(d.rain + (d.tab.y - l.y) / 17); }
    },
    photo: { step: () => api.puzzle(), tap: () => api.puzzle() },
    candles: {
      step: () => set(st().blown, next(st().blown), "blow"), down: (X, Y, d) => { const l = w.local("cake", X, Y); d.cake = l && Math.abs(l.x) < 18 && l.y < 2 && l.y > -36; },
      tick: (dt, d) => { const q = st(), h = d && d.cake; q.blowing += ((h ? 1 : 0) - q.blowing) * Math.min(1, dt * 5); if (h) { hold += dt; if (hold > .6) { hold = 0; set(q.blown, next(q.blown), "blow"); } } else hold = 0; }
    },
    quiz: {
      answer: (a, strict) => { const q = st(); if (!a.correct && strict) { q.shake = 1.2; api.to(q, "shake", 0, 500); Music.sfx("thump"); return false; } api.to(q, "mail", 1, 1300); Music.sfx("ting", 4); api.finish(1500); return true; }
    },
    stars: {
      step: () => set(st().sky, next(st().sky), "ting"),
      down: (X, Y, d) => { d.sky = true; const l = w.local("obs", X, Y); if (l) set(st().sky, near(Scenes.starPts, l, 4.6), "ting"); },
      move: (X, Y) => { const l = w.local("obs", X, Y); if (l) set(st().sky, near(Scenes.starPts, l, 4.2), "ting"); }
    }
  };
};

/* Foto sobek: potongan bisa digeser atau dipasang lewat tombol. */
window.TornPhoto = (() => {
  const $ = id => document.getElementById(id);
  const cuts = [[[0, 0], [.56, 0], [.5, .16], [.55, .3], [.46, .52], [.3, .47], [.14, .54], [0, .48]], [[.56, 0], [1, 0], [1, .45], [.82, .52], [.66, .46], [.46, .52], [.55, .3], [.5, .16]], [[0, .48], [.14, .54], [.3, .47], [.46, .52], [.5, .7], [.43, .84], [.48, 1], [0, 1]], [[.46, .52], [.66, .46], [.82, .52], [1, .45], [1, 1], [.48, 1], [.43, .84], [.5, .7]]];
  let pieces = [], done = null, held = null;
  const place = o => { o.e.style.transform = `translate(${o.x * 100}%, ${o.y * 100}%) rotate(${o.r}deg)`; };
  const inside = (c, px, py) => { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) if ((c[i][1] > py) !== (c[j][1] > py) && px < (c[j][0] - c[i][0]) * (py - c[i][1]) / (c[j][1] - c[i][1]) + c[i][0]) r = !r; return r; };
  function snap(o) { if (o.in) return; o.in = true; o.x = o.y = o.r = 0; o.e.classList.add("in"); place(o); Music.sfx("ting", pieces.filter(q => q.in).length); if (pieces.every(q => q.in)) { const f = done; done = null; setTimeout(() => f && f(), World.calm ? 200 : 900); } }
  async function load(photo, kind) {
    const k = document.createElement("canvas"); k.width = 480; k.height = 360; const x = k.getContext("2d");
    if (photo) try { const im = new Image(); im.src = photo; await im.decode(); const q = Math.max(480 / im.width, 360 / im.height); x.drawImage(im, 240 - im.width * q / 2, 180 - im.height * q / 2, im.width * q, im.height * q); return k; } catch (e) { /* foto rusak: pakai ilustrasi */ }
    return Art.photo(kind);
  }
  async function open(photo, kind, cb) {
    const src = await load(photo, kind), b = $("board"), narrow = innerWidth < 620 || innerHeight > innerWidth; b.innerHTML = ""; done = cb;
    const spots = narrow ? [[0, .66, 9], [-.04, .6, -8], [.03, .46, 6], [-.02, .4, -7]] : [[-.72, .06, -6], [.72, .1, 7], [-.7, .12, 6], [.74, .04, -5]];
    pieces = cuts.map((p, i) => { const c = document.createElement("canvas"); c.width = 480; c.height = 360; const x = c.getContext("2d"); x.beginPath(); p.forEach(q => x.lineTo(q[0] * 480, q[1] * 360)); x.closePath(); x.save(); x.clip(); x.drawImage(src, 0, 0); x.restore(); x.strokeStyle = Theme.C.cream; x.lineWidth = 3; x.stroke(); const e = document.createElement("div"); e.className = "piece"; e.appendChild(c); b.appendChild(e); const o = { e, p, x: spots[i][0], y: spots[i][1], r: spots[i][2], in: false }; place(o); return o; });
  }
  const at = e => { const r = $("board").getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  $("puzzle").addEventListener("pointerdown", e => { if (e.target.closest("button") || held) return; const [X, Y] = at(e); for (const o of [...pieces].reverse()) { const a = -o.r * Math.PI / 180, dx = (X - o.x - .5) * 4, dy = (Y - o.y - .5) * 3, qx = (dx * Math.cos(a) - dy * Math.sin(a)) / 4 + .5, qy = (dx * Math.sin(a) + dy * Math.cos(a)) / 3 + .5; if (!o.in && inside(o.p, qx, qy)) { held = { o, id: e.pointerId, dx: X - o.x, dy: Y - o.y }; pieces.splice(pieces.indexOf(o), 1); pieces.push(o); $("board").appendChild(o.e); o.r = 0; place(o); $("puzzle").setPointerCapture(e.pointerId); e.preventDefault(); break; } } });
  $("puzzle").addEventListener("pointermove", e => { if (!held || e.pointerId !== held.id) return; const [X, Y] = at(e); held.o.x = X - held.dx; held.o.y = Y - held.dy; place(held.o); });
  for (const n of ["pointerup", "pointercancel"]) $("puzzle").addEventListener(n, e => { if (!held || e.pointerId !== held.id) return; const o = held.o; held = null; if (Math.hypot(o.x, o.y) < .16) return snap(o); const m = Math.max(-1.1, Math.min(1.1, o.x)); o.x = m; o.y = Math.max(-.7, Math.min(1, o.y)); place(o); });
  return { open, step() { const o = pieces.find(q => !q.in); if (o) snap(o); } };
})();
