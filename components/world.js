/* Dunia piringan: proyeksi, gambar, dan hit test. Tidak tahu apa-apa soal alur cerita. */
window.World = (() => {
  const { C, M, R, O, L, star, heart, moon } = Art, { mix } = Theme, TAU = Math.PI * 2, RAD = 100;
  let N = 4, room = {};
  const cv = document.getElementById("world"), x = cv.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, dpr, bg, label = [];
  const cam = { tx: 0, ty: 0, tz: 0, S: 2, pitch: .62, cx: .5, cy: .5 };
  const s = { theta: 0, vel: 0, flip: 0, side: 0, pop: [], st: [], kinds: [], popB: 0, arm: 0, armLift: 1, focus: 0, focusIdx: -1, sep: Math.PI, centre: 0, dance: 0, band: [0, 0, 0, 0, 0, 0], bandOrder: [], walk: 0, warm: .25, stars: 0, spinVis: 0,
    time: 0, drop: 0 };
  const ang = i => i * TAU / N;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = Array.from({ length: 12 }, (_, i) => ({ u: (i + .5 + (rnd() - .5) * .6) / 12, l: .05 + rnd() * .2, r: 2.4 + rnd() * 3, p: rnd() * 6 }));

  let maxDpr = 2; // turun otomatis di perangkat lambat
  function quality() { const now = Math.min(maxDpr, devicePixelRatio || 1); if (now <= .6) return false; maxDpr = Math.max(.6, now * .75); resize(); return true; }
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(maxDpr, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; paintRoom();
  }
  let viewImg = null, viewSrc = "";
  function paintRoom() {
    bg = document.createElement("canvas"); bg.width = W * dpr; bg.height = H * dpr; const g = bg.getContext("2d"); g.scale(dpr, dpr);
    const tall = H > W, ty = H * (tall ? .4 : .44), wood = mix(C.brown, C.wine, .18);
    const wall = g.createRadialGradient(W * .5, ty, 20, W * .5, ty, Math.max(W, H) * .75); wall.addColorStop(0, mix(C.wine, C.rose, .16)); wall.addColorStop(.45, mix(C.burg, C.wine, .5)); wall.addColorStop(1, mix(C.burg, C.cherry, .6)); g.fillStyle = wall; g.fillRect(0, 0, W, H);
    g.globalAlpha = .1; for (let i = 0; i < W; i += 26) { g.fillStyle = i % 52 ? C.cherry : C.rose; g.fillRect(i, 0, 2, ty); } g.globalAlpha = 1;
    const ww = Math.min(W * .56, H * .46, 440), wh = ww * 1.25, wx = W / 2 - ww / 2, wy = ty - wh + (tall ? 6 : 30), frame = mix(C.brown, C.gold, .3);
    Art.arch(g, C.ink, wx - 13, wy - 10, ww + 30, wh + 14); Art.arch(g, frame, wx - 14, wy - 14, ww + 28, wh + 14);
    g.save(); Art.arch(g, C.night, wx, wy, ww, wh); g.clip(); const b1 = mix(C.night, C.rose, .16), b2 = mix(C.night, C.rose, .08);
    if (room.view === "sea") { g.fillStyle = b2; g.fillRect(wx, ty - 60, ww, 80); g.strokeStyle = mix(C.night, C.rose, .4); g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); for (let q = 0; q <= ww; q += 8) g.lineTo(wx + q, ty - 50 + i * 12 + Math.sin(q / 16 + i * 2) * 2); g.globalAlpha = .5; g.stroke(); } g.globalAlpha = 1; }
    else if (room.view === "hills") { for (let k = 0; k < 3; k++) { g.fillStyle = [b1, b2, C.night][k]; g.beginPath(); g.moveTo(wx - 5, ty + 5); for (let q = 0; q <= ww + 10; q += 10) g.lineTo(wx + q, ty - 92 + k * 28 + Math.sin(q / 62 + k * 2) * 22); g.lineTo(wx + ww + 5, ty + 5); g.fill(); } }
    else if (room.view === "image" && viewImg) { const k = Math.max(ww / viewImg.naturalWidth, wh / viewImg.naturalHeight), iw = viewImg.naturalWidth * k, ih = viewImg.naturalHeight * k; g.drawImage(viewImg, W / 2 - iw / 2, wy + wh / 2 - ih / 2, iw, ih); g.globalAlpha = .28; g.fillStyle = C.night; g.fillRect(wx, wy, ww, wh); g.globalAlpha = 1; }
    else if (room.view !== "plain") { g.fillStyle = b1; for (let i = 0; i < 9; i++) g.fillRect(wx + i * ww / 8 - 12, ty - 46 - (i * 37) % 60, ww / 9, 200); g.fillStyle = b2; for (let i = 0; i < 8; i++) g.fillRect(wx + i * ww / 7 - 22, ty - 20 - (i * 29) % 40, ww / 8, 200); }
    g.restore();
    g.fillStyle = frame; g.fillRect(W / 2 - 3, wy, 6, wh); g.fillRect(wx, wy + ww / 2, ww, 6);
    if (room.curtains !== false) for (const d of [-1, 1]) { const ex = W / 2 + d * (W / 2 + 10), inn = W / 2 + d * Math.max(ww * .42, W / 2 - Math.max(90, W * .16)); for (let k = 0; k < 3; k++) { g.fillStyle = [C.burg, mix(C.burg, C.wine, .6), mix(C.wine, C.rose, .06)][k]; const t = inn + (ex - inn) * k * .3; g.beginPath(); g.moveTo(ex, -5); g.lineTo(t, -5); g.quadraticCurveTo(t, ty * .55, t + (ex - t) * .72, ty * .8); g.quadraticCurveTo(t + (ex - t) * .5, ty, t + (ex - t) * .4, ty + 14); g.lineTo(ex, ty + 14); g.fill(); } }
    const tb = g.createLinearGradient(0, ty, 0, H); tb.addColorStop(0, wood); tb.addColorStop(.5, mix(wood, C.cherry, .5)); tb.addColorStop(1, mix(C.cherry, wood, .12)); g.fillStyle = tb; g.fillRect(0, ty, W, H - ty); g.fillStyle = mix(C.brown, C.gold, .3); g.fillRect(0, ty, W, 3);
    g.globalAlpha = .16; g.strokeStyle = C.ink; for (let i = 0; i < 16; i++) { g.lineWidth = 1 + i % 3; const y = ty + 12 + i * i * 2.6; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * .3, y + 8 * Math.sin(i), W * .6, y - 8, W, y + 5); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = g.createPattern(Art.grain(), "repeat"); g.scale(.5, .5); g.fillRect(0, 0, W * 2, H * 2);
    if (room.view === "image" && room.image && room.image !== viewSrc) { viewSrc = room.image; const im = new Image(); im.onload = () => { viewImg = im; paintRoom(); }; im.src = viewSrc; }
  }
  const fit = (g, t, X, Y, w) => g.fillText(t, X, Y, w);
  function paintLabels(d) {
    label = [0, 1].map(side => {
      const c = document.createElement("canvas"); c.width = c.height = 420; const g = c.getContext("2d"); g.translate(210, 210);
      O(g, side ? C.rose : C.cream, 0, 0, 208); g.strokeStyle = C.wine; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 196, 0, 7); g.stroke(); g.fillStyle = C.wine; g.textAlign = "center";
      g.font = "58px Gloock, Georgia, serif"; fit(g, d.title, 0, -78, 300); g.font = "64px 'Reenie Beanie', cursive"; fit(g, d.names, 0, 112, 330); g.font = "32px Gloock, serif"; g.fillText(side ? d.b : d.a, -118, 14); g.fillText(d.date, 112, 14); O(g, C.cherry, 0, 0, 13);
      return c;
    });
  }
  // proyeksi
  function pr(px, py, pz) {
    const X = px - cam.tx, Y = py - cam.ty, Z = pz - cam.tz, c = Math.cos(cam.pitch), n = Math.sin(cam.pitch), y = Y * c - Z * n, d = Z * c + Y * n, k = cam.S * 340 / (340 - Math.min(d, 260));
    return { x: W * cam.cx + X * k, y: H * cam.cy - y * k, k, d };
  }
  function discPt(r, a) { // titik di piringan, termasuk flip dan jarak jatuh
    const X = Math.sin(a) * r, Z = Math.cos(a) * r, f = s.flip; return pr(X, Math.sin(f) * 62 + s.drop - Z * Math.sin(f), Z * Math.cos(f));
  }
  function ring(r) { x.beginPath(); for (let i = 0; i <= 64; i++) { const p = discPt(r, i / 64 * TAU); i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y); } x.closePath(); }
  function drawDisc() {
    // piring putar + bayangan
    const base = (r, y, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, p = pr(Math.sin(a) * r, y, Math.cos(a) * r); i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y); } x.fill(); };
    base(116, -11, "#2A0C1966"); base(108, -9, C.ink); base(108, -5, mix(C.gold, C.brown, .65)); base(105, -4, mix(C.wine, C.cherry, .4));
    ring(RAD); x.fillStyle = "#1A0610"; x.save(); x.translate(0, 4); x.fill(); x.restore();
    x.fillStyle = C.cherry; x.fill();
    x.save(); x.clip();
    const c = discPt(0, 0), e = discPt(RAD, 0), w = discPt(RAD, Math.PI / 2), ry = Math.abs(e.y - c.y) + 1, rx = Math.abs(w.x - c.x);
    if (x.createConicGradient) { x.save(); x.translate(c.x, c.y); x.scale(1, ry / rx); const g = x.createConicGradient(s.theta * .06 + .5, 0, 0); [[0, 0], [.07, .3], [.14, 0], [.5, 0], [.57, .22], [.64, 0], [1, 0]].forEach(q => g.addColorStop(q[0], `rgba(${Theme.rgb(C.rose).map(v => Math.min(255, v + 24)).join()},${q[1]})`)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx * 1.4, 0, 7); x.fill(); x.restore(); }
    for (let r = 35; r < 99; r += cam.S > 4 ? 2.2 : 3.4) { ring(r); x.strokeStyle = r % 3 < 1.3 ? mix(C.wine, C.rose, .04) : mix(C.cherry, "#0a0008", .4); x.lineWidth = Math.max(.6, cam.S * .16); x.stroke(); }
    x.restore();
    ring(RAD - .6); x.strokeStyle = mix(C.wine, C.rose, .4); x.lineWidth = 1.4; x.stroke();
    // label: affine dari pusat
    const under = Math.cos(s.flip) < 0 ? 1 : 0, a = discPt(17, s.theta + Math.PI / 2), b = discPt(17, s.theta), img = label[under];
    if (img) { x.save(); x.transform((a.x - c.x) / 106, (a.y - c.y) / 106, (b.x - c.x) / 106, (b.y - c.y) / 106, c.x, c.y); if (under) x.scale(1, -1); x.drawImage(img, -210, -210); x.restore(); }
  }
  // kartu berdiri: sudut hadap dilunakkan supaya gambar selalu terbaca
  let shrink = 1; // saat dansa, adegan yang lewat di depan mengecil supaya pasangan tidak tertutup
  function card(r, a, off, side, pop) {
    const z = shrink; off *= z; const th = a + s.theta, f = Math.sin(th) * .74, n = [Math.sin(f), Math.cos(f)], t = [Math.cos(f), -Math.sin(f)];
    const bx = Math.sin(th) * r + n[0] * off + t[0] * side, bz = Math.cos(th) * r + n[1] * off + t[1] * side;
    const h = pop * Math.PI / 2, up = [-n[0] * Math.cos(h), Math.sin(h), -n[1] * Math.cos(h)], q = 12;
    const p = pr(bx, 0, bz), A = pr(bx + t[0] * q, 0, bz + t[1] * q), U = pr(bx + up[0] * q, up[1] * q, bz + up[2] * q);
    return { p: { x: p.x, y: p.y, k: p.k * z, d: p.d }, d: p.d, m: [(A.x - p.x) / q * z, (A.y - p.y) / q * z, (p.x - U.x) / q * z, (p.y - U.y) / q * z, p.x, p.y], pop };
  }
  const items = []; let hits = {}, moonPos = null;
  function push(k, im, extra, tag, behind) { items.push({ k, im, extra, tag, behind }); }
  function scene(i) {
    const a = ang(i), p = s.pop[i] * (i === s.focusIdx ? 1 : 1 - s.focus), kind = s.kinds[i]; if (!(p > .01) || !Scenes.draw[kind]) return;
    const fr = Math.max(0, Math.min(1, (Math.cos(a + s.theta) + .15) / .8)); shrink = (1 - .64 * s.centre * fr * fr * (3 - 2 * fr)) * (i === s.focusIdx ? 1 - (1 - sceneScale()) * (1 - s.focus) : sceneScale());
    Scenes.draw[kind]({ t: s.time, calm, push: (off, im, extra, tag, side = 0) => push(card(70, a, off, side, p), im, extra, tag) }, s.st[i], s.sceneDone && s.sceneDone[i]);
  }
  const sceneScale = () => N > 4 ? 1 - (N - 4) * .09 : 1;
  function setup(cfg) { room = cfg.room; N = cfg.kinds.length; s.kinds = cfg.kinds; s.bandN = Math.max(4, N); if (s.st.length !== N) { s.st = cfg.kinds.map(Scenes.fresh); s.pop = cfg.kinds.map(() => 0); } if (W) paintRoom(); }
  function draw() {
    x.setTransform(dpr, 0, 0, dpr, 0, 0); const z = 1 + s.focus * .16; x.drawImage(bg, W / 2 - W / 2 * z, H * .4 - H * .4 * z, W * z, H * z);
    // langit gantung
    const t = s.time;
    if (room.stars !== false) sky.forEach((k, i) => { const u = k.u * W, l = k.l * H, sw = calm ? 0 : Math.sin(t * .7 + k.p) * 4; x.globalAlpha = .7; L(x, C.gold, .8, [[u, -2], [u + sw, l]]); x.globalAlpha = 1; star(x, i / 12 < s.stars ? C.lamp : C.rose, u + sw, l, k.r + 2); });
    const mx = W * .66, my = H * (H > W ? .15 : .16), ms = Math.min(W, H) * .055; if (room.moon !== "none") L(x, C.gold, 1, [[mx, -2], [mx, my - ms]]); hits.moon = null; const mf = s.stars > .9 ? C.lamp : C.paper; if (room.moon === "full") { O(x, mf, mx, my, ms); O(x, C.paper, mx - ms * .3, my - ms * .2, ms * .18); O(x, C.paper, mx + ms * .35, my + ms * .3, ms * .13); } else if (room.moon !== "none") moon(x, mf, mx, my, ms); moonPos = { x: mx, y: my, r: ms * 1.4 };
    drawDisc(); items.length = 0; hits = {};
    if (s.side === 0) {
      for (let i = 0; i < N; i++) if (i !== s.focusIdx) scene(i);
      shrink = 1; people(); band();
    } else if ((shrink = 1) && s.popB > .01) {
      push(card(0, -s.theta + Math.PI * 0, -22, 0, s.popB), M.roomBack); push(card(0, -s.theta, 4, 2, s.popB), M.roomFront, null, "desk");
      push(card(0, -s.theta, 30, -8, s.popB), M.from); push(card(0, -s.theta, 31, 2, s.popB), M.to);
    }
    flush();
    if (s.side === 0 && s.focusIdx >= 0) {
      if (s.focus > .01) { const g = x.createRadialGradient(W / 2, H * .42, 40, W / 2, H * .42, Math.max(W, H) * .6); g.addColorStop(0, C.ink + "00"); g.addColorStop(1, C.ink); x.globalAlpha = s.focus * .75; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      items.length = 0; scene(s.focusIdx); flush();
    }
    drawArm();
    // cahaya lampu hangat, bertambah tiap kenangan
    const g = x.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .4, Math.max(W, H) * .6); g.addColorStop(0, `rgba(244,190,120,${s.warm * .24})`); g.addColorStop(1, "rgba(244,190,120,0)"); x.globalCompositeOperation = "soft-light"; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "source-over";
  }
  function flush() {
    items.sort((a, b) => a.k.d - b.k.d);
    for (const it of items) { const { m, p, pop } = it.k; x.save();
      x.globalAlpha = .28 * pop; O(x, "#12030A", p.x, p.y, it.im.w * .46 * p.k, it.im.w * .075 * p.k); x.globalAlpha = 1;
      x.transform(...m); if (it.k.rot) x.rotate(it.k.rot); if (it.k.flipX) x.scale(-1, 1); if (it.im.c) x.drawImage(it.im.c, -it.im.w / 2, -it.im.h, it.im.w, it.im.h); if (it.extra) it.extra(x); x.restore();
      if (it.tag) hits[it.tag] = m; }
  }
  function people() {
    const v = (s.pop[0] || 0) * (1 - s.focus); if (v < .02) return; const r = 46 * (1 - s.centre), d = s.dance, t = s.time, mid = Math.PI / N;
    [[1, M.from, M.fromD], [-1, M.to, M.toD]].forEach(([g, im, imD]) => {
      const a = mid + g * s.sep / 2, k = card(r, a, s.centre * (g * .4), s.centre * -g * 4.4 * (1), v);
      const bob = calm ? 0 : d ? Math.abs(Math.sin(t * 4.08)) : Math.abs(Math.sin(t * 7)) * s.walk; k.m[5] -= bob * k.p.k * 1.3; k.rot = calm ? 0 : (d ? Math.sin(t * 2.04) * .1 : Math.sin(t * 7) * .1 * s.walk + Math.sin(t * 1.3 + g) * .02); if (g < 0 && d) k.flipX = false; push(k, d ? imD : im, null, g > 0 ? "from" : "to");
    });
    if (d) push(card(0, 0, 3, 0, 1), { w: 1, h: 1 }, g => { for (let i = 0; i < 4; i++) { const u = (t * .22 + i / 4) % 1; g.globalAlpha = (1 - u) * .9; heart(g, i % 2 ? C.rose : C.cream, Math.sin(u * 5 + i * 2) * 4, -24 - u * 16, 1 + u * .6); } g.globalAlpha = 1; });
  }
  function band() {
    [M.cat, M.rabbit, M.mouse, M.bird, M.fox, M.frog].forEach((im, i) => { const b = s.band[i] * (1 - s.focus); if (b < .02) return; const k = card(27, Math.PI / N + i * TAU / Math.max(4, s.bandN || 4), 0, 0, b); if (!calm) { k.rot = Math.sin(s.time * 4.08 + i * 1.7) * .06; k.m[5] -= Math.abs(Math.sin(s.time * 4.08 + i)) * k.p.k * .6; } push(k, im, null, "m" + i); });
  }
  function drawArm() {
    if (s.focus > .5 || s.flip > .02) return; const a = -.02 - s.arm * .24, Y = 3 + s.armLift * 9, px = 116, pz = -60, hx = px + Math.sin(a) * 106, hz = pz + Math.cos(a) * 106, P0 = pr(px, 12, pz), B = pr(px, -4, pz), m = pr(px + Math.sin(a - .02) * 60, 12, pz + Math.cos(a) * 60), e = pr(hx, Y, hz), e2 = pr(hx - 5, Y - 1, hz + 8), k = cam.S;
    x.lineCap = "round"; O(x, C.ink, B.x, B.y, 10 * k, 5 * k); L(x, C.brown, 7 * k, [[B.x, B.y], [P0.x, P0.y]]); x.globalAlpha = .3; const sh = pr(hx, 0, hz), sm = pr(px, -4, pz); L(x, "#12030A", 2 * k, [[sm.x, sm.y], [sh.x, sh.y]]); x.globalAlpha = 1;
    L(x, mix(C.gold, C.brown, .6), 3 * k, [[P0.x, P0.y + k], [m.x, m.y + k, e.x, e.y + k]]); L(x, C.gold, 2.2 * k, [[P0.x, P0.y], [m.x, m.y, e.x, e.y]]); O(x, C.gold, P0.x, P0.y, 5 * k, 4 * k); O(x, C.brown, P0.x, P0.y, 2.4 * k, 2 * k); L(x, C.cream, 5.4 * k, [[e.x, e.y], [e2.x, e2.y]]); L(x, C.wine, 1.2 * k, [[e2.x, e2.y], [e2.x, e2.y + 3 * k]]);
    hits.armPos = e;
  }
  function local(tag, px, py) { const m = hits[tag]; if (!m) return null; const det = m[0] * m[3] - m[1] * m[2], X = px - m[4], Y = py - m[5]; return { x: (X * m[3] - Y * m[2]) / det, y: (Y * m[0] - X * m[1]) / det, k: m[3] }; }
  addEventListener("resize", resize);
  return { cv, cam, s, quality, get N() { return N; }, setup, get moon() { return room.moon === "none" ? null : moonPos; }, hit: t => hits[t], paintRoom, ang, TAU, calm, draw, resize, paintLabels, local, armPos: () => hits.armPos, pr, get W() { return W; }, get H() { return H; } };
})();
