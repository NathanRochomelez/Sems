/* Bahasa visual: kertas potong. Origin sprite = tengah bawah, y negatif ke atas. */
window.Art = (() => {
  const C = Theme.C;
  const RES = 7;
  let grain;
  function makeGrain() {
    grain = document.createElement("canvas"); grain.width = grain.height = 180; const g = grain.getContext("2d");
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < .5 ? "rgba(255,240,220,.07)" : "rgba(30,5,15,.08)"; g.save(); g.translate(Math.random() * 180, Math.random() * 180); g.rotate(Math.random() * 3); g.fillRect(0, 0, 1 + Math.random() * 6, 1); g.restore(); }
  }
  function sprite(w, h, draw) {
    if (!grain) makeGrain();
    const mk = () => { const c = document.createElement("canvas"); c.width = w * RES; c.height = h * RES; return c; };
    const a = mk(), x = a.getContext("2d"); x.setTransform(RES, 0, 0, RES, w / 2 * RES, h * RES); x.lineJoin = x.lineCap = "round"; draw(x);
    x.setTransform(.45, 0, 0, .45, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(0, 0, a.width * 2.3, a.height * 2.3);
    const s = mk(), y = s.getContext("2d"); y.drawImage(a, 0, 0); y.globalCompositeOperation = "source-in"; y.fillStyle = "#1C0711"; y.fillRect(0, 0, s.width, s.height);
    const o = mk(), z = o.getContext("2d"); z.drawImage(s, 3.4, 3); z.drawImage(a, 0, 0);
    return { c: o, w, h };
  }
  // helpers
  const P = (x, f, pts, close = true) => { x.fillStyle = f; x.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])) : x.quadraticCurveTo(...p)); if (close) x.closePath(); x.fill(); };
  const R = (x, f, a, b, w, h, r = 0) => { x.fillStyle = f; x.beginPath(); if (r && x.roundRect) x.roundRect(a, b, w, h, r); else x.rect(a, b, w, h); x.fill(); };
  const O = (x, f, a, b, r, ry = r, rot = 0) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, r, ry, rot, 0, 7); x.fill(); };
  const L = (x, s, w, pts) => { x.strokeStyle = s; x.lineWidth = w; x.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])) : x.quadraticCurveTo(...p)); x.stroke(); };
  const arch = (x, f, a, b, w, h) => { x.fillStyle = f; x.beginPath(); x.moveTo(a, b + h); x.lineTo(a, b + w / 2); x.arc(a + w / 2, b + w / 2, w / 2, Math.PI, 0); x.lineTo(a + w, b + h); x.closePath(); x.fill(); };
  function star(x, f, cx, cy, r) { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); }
  function heart(x, f, cx, cy, s) { x.fillStyle = f; x.beginPath(); x.moveTo(cx, cy + s); x.bezierCurveTo(cx - s * 1.9, cy - s * .3, cx - s * .9, cy - s * 1.5, cx, cy - s * .5); x.bezierCurveTo(cx + s * .9, cy - s * 1.5, cx + s * 1.9, cy - s * .3, cx, cy + s); x.fill(); }
  function moon(x, f, cx, cy, r) { x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, .75, Math.PI * 2 - .95); x.bezierCurveTo(cx + r * .02, cy - r * .55, cx + r * .02, cy + r * .4, cx + r * Math.cos(.75), cy + r * Math.sin(.75)); x.fill(); }
  function bush(x, f, a, b, s) { O(x, f, a - s * .7, b - s * .5, s * .7); O(x, f, a + s * .6, b - s * .45, s * .65); O(x, f, a, b - s * .85, s * .85); R(x, f, a - s * 1.2, b - s * .5, s * 2.3, s * .5); }
  function face(x, cx, cy, s = 1) { O(x, C.ink, cx - 1.05 * s, cy, .34 * s); O(x, C.ink, cx + 1.05 * s, cy, .34 * s); O(x, C.blush, cx - 1.8 * s, cy + .85 * s, .6 * s, .4 * s); O(x, C.blush, cx + 1.8 * s, cy + .85 * s, .6 * s, .4 * s); L(x, C.ink, .28 * s, [[cx - .5 * s, cy + .85 * s], [cx, cy + 1.35 * s, cx + .5 * s, cy + .85 * s]]); }

  const doll = (x, p, up) => Characters.draw(x, Object.assign({ skin: "#E9C7A8", hair: "short", hairColor: "#3F231F", outfit: "shirt", outfitColor: C.cream, accessory: "none" }, p), up);
  const M = {};
  const look = { from: {}, to: {} };
  function build(chars) {
    if (chars) Object.assign(look, chars);
    for (const w of ["from", "to"]) { M[w] = sprite(14, 26, x => doll(x, look[w])); M[w + "D"] = sprite(14, 26, x => doll(x, look[w], true)); }
    /* 1. kota */
    M.town = sprite(60, 50, x => {
      P(x, C.dusk, [[-29, 0], [-29, -24], [-22, -31], [-15, -24], [-15, 0]]); P(x, C.plum, [[-16, 0], [-16, -35], [-4, -35], [-4, 0]]); R(x, C.plum, -13, -40, 3, 6);
      P(x, C.dusk, [[-5, 0], [-5, -38], [4, -46], [13, -38], [13, 0]]); P(x, C.plum, [[12, 0], [12, -28], [20, -34], [28, -28], [28, 0]]); R(x, C.plum, 22, -38, 2.6, 8);
      for (const [a, b] of [[-25, -20], [-20, -20], [-25, -13], [-12.5, -30], [-8, -30], [17, -24], [22, -24], [22, -17]]) R(x, C.cherry, a, b, 2.6, 4);
    });
    M.house = sprite(40, 46, x => {
      P(x, C.rose, [[-16, 0], [-16, -33], [16, -33], [16, 0]]); P(x, C.wine, [[-18.5, -32], [-13, -42], [13, -42], [18.5, -32]]);
      for (let i = -15; i < 18; i += 5) L(x, C.burg, .4, [[i, -32.5], [i * .72, -41.5]]);
      R(x, C.brown, 6, -45, 4, 5); R(x, C.paper, -17.4, -33, 34.8, 1.6); R(x, C.paper, -16, -16.4, 32, .8);
      arch(x, C.cherry, -3.4, -11.4, 6.8, 11.4); O(x, C.gold, 1.7, -5, .5); P(x, C.wine, [[-15, -12], [-5, -12], [-4.4, -8.4], [-15.6, -8.4]]); for (let i = -14; i < -5; i += 4) P(x, C.cream, [[i, -12], [i + 2, -12], [i + 2, -8.4], [i - .1, -8.4]]);
      R(x, C.cherry, -14, -8, 8, 6);
      wins.forEach(([a, b]) => { R(x, C.paper, a - .9, b - .9, 8.2, 8.6, .4); R(x, C.paper, a - 1.5, b + 7, 9.4, 1.2); });
    });
    M.street = sprite(56, 22, x => {
      L(x, C.gold, .9, [[-21, 0], [-21, -17]]); P(x, C.gold, [[-23.4, -17], [-18.6, -17], [-19.4, -20.4], [-22.6, -20.4]]); R(x, C.cream, -22.4, -19.6, 2.8, 2.2);
      bush(x, C.cherry, 20, 0, 4.4); bush(x, C.burg, 25, 0, 2.5); R(x, C.brown, -17, -4.4, 8, 1); L(x, C.brown, .7, [[-16, 0], [-16, -7.2]]); L(x, C.brown, .7, [[-10, 0], [-10, -7.2]]); R(x, C.brown, -17, -7.8, 8, 1.6);
      P(x, C.cherry, [[-28, 0], [-25, -3.8, -22, 0]]);
    });
    /* 2. hujan */
    M.cloud = sprite(58, 52, x => {
      P(x, C.dusk, [[-28, 0], [-28, -13], [-20, -13], [-20, -20], [-12, -20], [-12, -11], [0, -11], [0, -17], [9, -23], [18, -17], [18, -9], [28, -9], [28, 0]]);
      L(x, C.gold, .25, [[-10, -52], [-10, -40]]); L(x, C.gold, .25, [[10, -52], [10, -40]]);
      O(x, C.rose, -12, -38, 8, 5.4); O(x, C.rose, 12, -38, 8.4, 5.6); O(x, C.rose, 0, -41, 10, 8); R(x, C.rose, -18, -38, 36, 5, 2); O(x, C.paper, -4, -38, 6, 3.6); O(x, C.paper, 5, -37, 8, 3);
    });
    M.stop = sprite(50, 34, x => {
      L(x, C.gold, 1, [[-20, 0], [-20, -28]]); O(x, C.wine, -20, -28, 4); O(x, C.cream, -20, -28, 2.8); heart(x, C.wine, -20, -28, 1.1);
      L(x, C.brown, 1.7, [[19, 0], [19, -14]]); O(x, C.plum, 19, -19, 6, 8.5); O(x, C.wine, 16, -15, 4, 5); L(x, C.brown, .6, [[19, -9], [19, -20]]);
      P(x, C.burg, [[-25, 0], [0, -2.4, 25, 0]]); O(x, C.plum, 1, -.8, 9, .6);
    });
    /* 3. photobooth */
    M.booth = sprite(50, 48, x => {
      R(x, C.wine, -20, -36, 40, 36, 1); P(x, C.plum, [[-22, -35], [-22, -42], [0, -50, 22, -42], [22, -35]]); R(x, C.gold, -22, -36, 44, 1.2);
      x.fillStyle = C.cream; x.font = "5.6px Gloock, Georgia, serif"; x.textAlign = "center"; x.fillText("photos", 0, -38.4);
      R(x, C.cherry, -15.5, -31.5, 20, 31.5); P(x, C.rose, [[-15.5, -32], [4.5, -32], [4.5, -9], [2, -11, -.5, -9], [-3, -11, -5.5, -9], [-8, -11, -10.5, -9], [-13, -11, -15.5, -9]]);
      for (let i = -12; i < 4; i += 4) L(x, C.plum, .6, [[i, -31], [i + .6, -10.6]]); L(x, C.gold, .9, [[-16, -32], [5, -32]]);
      R(x, C.brown, -9, -6, 8, 1.6, .6); L(x, C.brown, 1.1, [[-5, -5], [-5, 0]]);
      R(x, C.paper, 8, -30, 8.4, 14, .6); for (let i = 0; i < 3; i++) { R(x, C.plum, 9, -29 + i * 4.4, 6.4, 3.6); O(x, C.skin, 11, -26.8 + i * 4.4, 1); O(x, C.skin, 13.4, -26.8 + i * 4.4, 1); }
      R(x, C.gold, 10, -13, 4.4, 1.4, .5); L(x, C.burg, .5, [[7, -9], [17, -9]]); L(x, C.burg, .5, [[7, -6.6], [17, -6.6]]);
    });
    M.boothF = sprite(56, 18, x => { P(x, C.rose, [[-26, 0], [-24, -5], [-19, -5], [-17, 0]]); bush(x, C.cherry, -21.5, -4.4, 3.4); O(x, C.plum, -24, -9, 1.2); O(x, C.rose, -20, -11, 1.3); O(x, C.rose, -18.5, -8, 1);
      L(x, C.gold, .7, [[18, 0], [18, -9]]); L(x, C.gold, .7, [[26, 0], [26, -9]]); O(x, C.gold, 18, -9.6, 1); O(x, C.gold, 26, -9.6, 1); L(x, C.wine, 1.1, [[18, -8.4], [22, -3.4, 26, -8.4]]); });
    M.backB = sprite(60, 44, x => { P(x, C.dusk, [[-28, 0], [-28, -19], [-20, -27], [-12, -19], [-12, -30], [6, -30], [6, -22], [14, -32], [28, -22], [28, 0]]); L(x, C.gold, .25, [[-28, -36], [0, -25, 28, -38]]); for (let i = 0; i < 7; i++) { const u = i / 6, yy = -36 * (1 - u) * (1 - u) + 2 * u * (1 - u) * -25 - 38 * u * u; O(x, C.paper, -28 + 56 * u, yy + 1.3, 1, 1.4); } });
    /* 4. balkon */
    M.balc = sprite(60, 52, x => {
      P(x, C.plum, [[-28, 0], [-28, -38], [28, -38], [28, 0]]); R(x, C.paper, -30, -40, 60, 2.6, .5);
      arch(x, C.paper, -13.4, -37, 26.8, 37); arch(x, C.night, -11.8, -35.4, 23.6, 35.4);
      P(x, C.wine, [[-12, -34], [-12, 0], [-8.4, 0], [-7, -14, -12, -34]]); P(x, C.wine, [[12, -34], [12, 0], [8.4, 0], [7, -14, 12, -34]]);
      for (const s of [-21, 21]) { R(x, C.gold, s - .5, -27, 1, 5); P(x, C.paper, [[s - 2.8, -26], [s + 2.8, -26], [s + 1.7, -31], [s - 1.7, -31]]); }
    });
    M.cake = sprite(36, 26, x => {
      P(x, C.paper, [[-15, -8.6], [15, -8.6], [16.4, 0], [13, -2, 10, 0], [6.6, -2, 3.3, 0], [0, -2, -3.3, 0], [-6.6, -2, -10, 0], [-13, -2, -16.4, 0]]);
      O(x, C.gold, 0, -9, 11.4, 1.4); R(x, C.wine, -9, -16, 18, 7.2, .8); R(x, C.cream, -9, -17.4, 18, 3.2, 1); for (let i = -7.6; i < 9; i += 3) O(x, C.cream, i, -14.2, 1.5, 1.7);
      R(x, C.cream, -5.8, -21.4, 11.6, 5, .9); O(x, C.wine, -4, -21.4, 1); O(x, C.wine, 4, -21.4, 1); O(x, C.wine, 0, -21.6, 1.1);
      cand.forEach(([a, b]) => { R(x, C.rose, a - .65, b, 1.3, 5, .3); }); heart(x, C.gold, 0, -11.4, 1.2);
    });
    M.rail = sprite(60, 12, x => { R(x, C.gold, -29, -10.6, 58, 1.1, .4); R(x, C.gold, -29, -1.2, 58, 1.2); for (let i = -27; i <= 27; i += 4.5) { if (Math.abs(i) < 15) continue; L(x, C.gold, .6, [[i, -10], [i + 2, -7, i, -5.4], [i - 2, -3, i, -1]]); } x.clearRect(-15, -12, 30, 12); });
    /* band */
    M.cat = sprite(16, 18, x => { P(x, "#2B1119", [[-4.5, 0], [-5, -7, -2.5, -9], [2, -9], [4, -5, 3.4, 0]]); L(x, "#2B1119", 1.2, [[-4, -1], [-7.4, -2, -6, -6]]); O(x, "#2B1119", -.6, -11, 3.6, 3.2); P(x, "#2B1119", [[-4, -12], [-3.8, -16], [-1, -13.6]]); P(x, "#2B1119", [[2.8, -12], [2.6, -16], [-.2, -13.6]]); O(x, C.lamp, -1.9, -11.4, .55); O(x, C.lamp, .7, -11.4, .55); P(x, C.wine, [[-2.4, -7.8], [-.6, -7.2], [1.2, -7.8], [1.2, -6.2], [-.6, -6.9], [-2.4, -6.2]]);
      O(x, C.brown, 4.6, -3.6, 2.9, 3.4); O(x, C.brown, 4.6, -7, 2.1, 2.2); L(x, C.gold, .8, [[4.6, -8], [4.6, -16.4]]); L(x, C.cream, .2, [[4.6, -2], [4.6, -15]]); O(x, "#2B1119", 4.2, -11.6, .9); });
    M.rabbit = sprite(16, 19, x => { P(x, C.cream, [[-3.6, 0], [-4, -6, -2, -8.6], [2, -8.6], [4, -6, 3.6, 0]]); O(x, C.cream, -1.4, -15.6, 1.1, 3, -.12); O(x, C.cream, 1.6, -15.4, 1.1, 3, .25); O(x, C.blush, -1.4, -15.4, .45, 2, -.12); O(x, C.cream, 0, -10.8, 3.2, 3); face(x, 0, -11, .8); R(x, C.wine, -3.2, -8.4, 6.4, 1.3, .6); R(x, C.wine, -4.6, -5, 9.2, 4, .6); R(x, C.gold, -4.8, -5.4, 9.6, .8); R(x, C.gold, -4.8, -1.4, 9.6, .7); L(x, C.gold, .45, [[-3, -7], [-5.6, -10]]); L(x, C.gold, .45, [[3, -7], [5.8, -9.8]]); });
    M.mouse = sprite(20, 17, x => { O(x, C.rose, -3.6, -13.6, 1.8); O(x, C.rose, 2, -13.6, 1.8); O(x, C.blush, -3.6, -13.4, 1); O(x, C.blush, 2, -13.4, 1); O(x, C.rose, -.8, -11.2, 3.1, 2.8); face(x, -.8, -11.2, .8); R(x, C.burg, -8, -9, 16, 9, .6); R(x, C.wine, -8.6, -9.6, 17.2, 1.4, .4); R(x, C.cream, -7, -5.6, 14, 1.8); for (let i = -6; i < 7; i += 1.7) R(x, C.ink, i, -5.6, .7, 1); R(x, C.gold, -4, -8, 8, .5); });
    M.bird = sprite(17, 17, x => { L(x, C.gold, .6, [[-1.4, 0], [-1.4, -2.6]]); L(x, C.gold, .6, [[1, 0], [1, -2.6]]); O(x, C.brown, 0, -5.4, 4.2, 4); P(x, C.brown, [[-3, -5], [-8, -3], [-3.4, -2.4]]); O(x, C.paper, .7, -4.6, 2.7, 2.8); O(x, C.brown, .6, -10.6, 3, 2.9); O(x, C.ink, 1.7, -11, .4); O(x, C.blush, 1.4, -9.8, .6, .4); P(x, C.wine, [[-2.6, -12.4], [0, -16, 3.2, -12.8]]); R(x, C.wine, -3, -13, 7, .9, .4); L(x, C.gold, .9, [[3.2, -10], [6, -10.2]]); P(x, C.gold, [[5.4, -10.7], [8.2, -12.4], [8.2, -8], [5.4, -9.7]]); O(x, C.brown, 2.4, -7.6, 2.1, .9, -.6); });
    M.fox = sprite(17, 18, x => { const f = "#A85F3C"; P(x, f, [[-3.6, 0], [-4, -6, -2, -8.4], [2, -8.4], [4, -6, 3.6, 0]]); P(x, f, [[3, 0], [8, -1, 7, -6], [5, -4, 2.6, -2.4]]); O(x, C.cream, 6.9, -5.6, .9); O(x, f, 0, -11, 3.5, 3); P(x, f, [[-3.4, -12], [-3.2, -16], [-.6, -13.6]]); P(x, f, [[3.4, -12], [3.2, -16], [.6, -13.6]]); P(x, C.cream, [[-2.8, -10.4], [0, -10.8], [2.8, -10.4], [0, -7.6]]); face(x, 0, -11, .75); O(x, C.gold, -2, -4, 2.6); O(x, C.gold, 1, -4.2, 2); O(x, C.ink, -1.6, -4, .8); L(x, C.brown, .9, [[1, -4.4], [7, -7.6]]); O(x, f, 4.4, -6.4, .8); });
    M.frog = sprite(19, 16, x => { const f = "#66704F"; P(x, f, [[-3.6, -3], [-4, -8, 0, -9], [4, -8, 3.6, -3]]); O(x, f, 0, -10.4, 3.8, 2.8); O(x, f, -2, -12.8, 1.3); O(x, f, 2, -12.8, 1.3); O(x, C.cream, -2, -12.9, .8); O(x, C.cream, 2, -12.9, .8); O(x, C.ink, -1.9, -12.8, .4); O(x, C.ink, 2.1, -12.8, .4); L(x, C.ink, .3, [[-1.6, -9.6], [0, -8.7, 1.6, -9.6]]); O(x, C.blush, -2.7, -9.9, .6, .4); O(x, C.blush, 2.7, -9.9, .6, .4); L(x, C.brown, .7, [[-7, -4], [-5.6, 0]]); L(x, C.brown, .7, [[7, -4], [5.6, 0]]); for (let i = 0; i < 7; i++) R(x, i % 2 ? C.gold : C.lamp, -8 + i * 2.3, -5.4, 1.9, 2.4 - i * .12, .3); L(x, C.cream, .4, [[-3, -7.4], [-5.4, -5.8]]); L(x, C.cream, .4, [[3, -7.4], [5, -5.8]]); });
    /* kotak pos */
    M.lane = sprite(60, 46, x => { P(x, C.dusk, [[-28, 0], [-28, -17], [-21, -24], [-14, -17], [-14, 0]]); P(x, C.dusk, [[14, 0], [14, -20], [21, -27], [28, -20], [28, 0]]); bush(x, C.plum, -6, 0, 7); bush(x, C.burg, 7, 0, 9); R(x, C.cherry, -23, -13, 3, 5); R(x, C.cherry, 19, -14, 3, 5); for (const w of [-17, 17]) { L(x, C.gold, .9, [[w, 0], [w, -31]]); P(x, C.gold, [[w - 2.4, -31], [w + 2.4, -31], [w + 1.7, -36], [w - 1.7, -36]]); R(x, C.cream, w - 1.5, -35, 3, 3); } });
    M.post = sprite(26, 36, x => { R(x, C.burg, -9, -4, 18, 4, .6); P(x, C.wine, [[-8, -3], [-8, -27], [-8, -33.5, 0, -33.5], [8, -33.5, 8, -27], [8, -3]]); R(x, C.plum, -9.4, -29, 18.8, 2, .8); R(x, C.cherry, -5, -25, 10, 1.8, .6); R(x, C.cream, -5, -20, 10, 10, .5); heart(x, C.wine, 0, -15, 2.4); R(x, C.gold, -5.4, -26, 10.8, .7); R(x, C.gold, 3, -8, 1.6, 2); });
    M.laneF = sprite(58, 14, x => { bush(x, C.cherry, -21, 0, 4); bush(x, C.burg, 22, 0, 3.4); R(x, C.brown, 11, -6, 1, 6); R(x, C.brown, 16, -6, 1, 6); R(x, C.brown, 9.6, -5, 9, 1); O(x, C.rose, -18, -5, 1); O(x, C.rose, -23, -6, .9); });
    /* rasi bintang */
    M.obs = sprite(54, 48, x => { P(x, C.wine, [[-25, 0], [-25, -24], [-25, -46, 0, -46], [25, -46, 25, -24], [25, 0]]); P(x, C.night, [[-20, -10], [-20, -24], [-20, -42, 0, -42], [20, -42, 20, -24], [20, -10]]); R(x, C.gold, -25, -8, 50, 1.1); for (let i = 0; i < 11; i++) O(x, C.rose, -17 + (i * 13) % 35, -14 - (i * 7) % 24, .3); R(x, C.plum, -25, -6, 50, 6); });
    M.scope = sprite(56, 22, x => { L(x, C.brown, .9, [[18, -10], [13, 0]]); L(x, C.brown, .9, [[18, -10], [18, 0]]); L(x, C.brown, .9, [[18, -10], [23, 0]]); x.save(); x.translate(18, -11); x.rotate(-.5); R(x, C.gold, -7, -1.7, 13, 3.4, .6); R(x, C.brown, 4.6, -2.2, 3, 4.4, .5); x.restore(); R(x, C.rose, -24, -3, 12, 3, 1); R(x, C.plum, -23, -5, 10, 2.4, 1); R(x, C.cream, -19, -8.4, 4, 3.4, .6); });
    /* side B */
    M.roomBack = sprite(80, 58, x => {
      P(x, C.wine, [[-36, 0], [-36, -46], [0, -62, 36, -46], [36, 0]]); for (let i = -32; i <= 32; i += 8) L(x, C.burg, .35, [[i, -1], [i, -49]]);
      R(x, C.burg, -36, -12, 72, 12); R(x, C.gold, -36, -12.6, 72, .7); arch(x, C.gold, -10, -45, 20, 27); arch(x, C.night, -8.8, -43.8, 17.6, 25.6); moon(x, C.lamp, 1, -33, 4.6); star(x, C.cream, -4, -38, .8); star(x, C.cream, 5, -24, .8); L(x, C.gold, .6, [[0, -22], [0, -18]]);
      P(x, C.rose, [[-11, -46], [-11, -16], [-7, -16], [-5.6, -28, -10, -44]]); P(x, C.rose, [[11, -46], [11, -16], [7, -16], [5.6, -28, 10, -44]]);
      R(x, C.gold, -29, -38, 12, 14, .4); R(x, C.paper, -28, -37, 10, 12); heart(x, C.wine, -23, -31, 2.6); R(x, C.gold, 19, -36, 9, 9, .4); O(x, C.burg, 23.5, -31.5, 3.8); O(x, C.rose, 23.5, -31.5, 1.3);
    });
    M.roomFront = sprite(70, 34, x => {
      P(x, C.plum, [[-27, -3], [-28, -20], [-27, -25, -22, -25], [-12, -25], [-7, -25, -7, -19], [-7, -3]]); R(x, C.rose, -29.5, -13, 5, 12, 2); R(x, C.rose, -9.6, -13, 5, 12, 2); R(x, C.rose, -25, -11, 16, 8, 1.6); L(x, C.brown, 1.2, [[-26, -2], [-26, 0]]); L(x, C.brown, 1.2, [[-8, -2], [-8, 0]]); heart(x, C.wine, -17, -18, 1.6);
      O(x, C.brown, 11, -11, 11, 1.4); L(x, C.brown, 1.4, [[11, -10], [11, -1]]); L(x, C.brown, 1.2, [[6, 0], [11, -2, 16, 0]]);
      L(x, C.gold, 1, [[17, -11], [17, -19]]); O(x, C.gold, 17, -11.6, 3, .8); P(x, C.lamp, [[11.4, -18.6], [22.6, -18.6], [20, -27.4], [14, -27.4]]); L(x, C.wine, .6, [[11.4, -18.6], [22.6, -18.6]]);
      P(x, C.cream, [[2, -12], [12, -12], [12, -18.6], [2, -18.6]]); L(x, C.brown, .35, [[2, -18.6], [7, -14.8], [12, -18.6]]); heart(x, C.wine, 7, -14.6, 1.1);
    });
  }
  const wins = [[-13, -30], [-3.2, -30], [6.6, -30], [6.6, -11.4]]; // x, y jendela; lebar 6.4 tinggi 7
  const cand = [[-3.4, -26], [0, -26], [3.4, -26]];

  /* foto contoh, dipakai hanya bila pengirim belum memasang foto */
  function photo(kind) {
    const c = document.createElement("canvas"); c.width = 480; c.height = 360; const x = c.getContext("2d"); x.scale(8, 8); x.translate(30, 45); x.lineCap = "round";
    const bg = { windows: C.plum, rain: C.dusk, photo: C.wine, candles: C.night, quiz: C.dusk, stars: C.night }[kind]; R(x, bg, -30, -45, 60, 45);
    if (kind === "windows") { for (let i = 0; i < 5; i++) { R(x, i % 2 ? C.burg : C.dusk, -30 + i * 12, -38 + (i * 7) % 11, 12, 40); for (let k = 0; k < 3; k++) R(x, (i + k) % 2 ? C.lamp : C.wine, -27 + i * 12, -24 + k * 6, 5, 3.6); } }
    if (kind === "rain") { for (let i = 0; i < 26; i++) L(x, C.rose, .25, [[-29 + (i * 17) % 58, -44 + (i * 11) % 40], [-30 + (i * 17) % 58, -40 + (i * 11) % 40]]); }
    if (kind === "photo") { for (let i = -30; i < 30; i += 6) L(x, C.plum, 2, [[i, -45], [i + 1, 0]]); }
    if (kind === "quiz") { for (let i = 0; i < 6; i++) bush(x, i % 2 ? C.burg : C.plum, -26 + i * 10, -3, 7); R(x, C.wine, 15, -22, 9, 20, 3); R(x, C.cream, 17, -17, 5, 1.4); }
    if (kind === "stars") for (let i = 0; i < 16; i++) star(x, i % 3 ? C.cream : C.lamp, -28 + (i * 17) % 57, -42 + (i * 11) % 30, .7 + i % 3 * .4);
    if (kind === "candles") { O(x, C.lamp, 12, -33, 7); for (let i = 0; i < 9; i++) star(x, C.cream, -27 + (i * 13) % 50, -42 + (i * 9) % 24, .8); }
    R(x, C.cherry, -30, -4, 60, 4); x.save(); x.translate(0, -2); x.scale(1.45, 1.45); x.save(); x.translate(-4.3, 0); x.rotate(.05); doll(x, look.from); x.restore(); x.save(); x.translate(4.3, 0); x.rotate(-.06); doll(x, look.to); x.restore(); x.restore();
    if (kind === "rain") umbrella(x, 0, -34, 1, 1.35);
    if (kind === "photo") { heart(x, C.rose, 20, -36, 2); heart(x, C.rose, -22, -30, 1.5); }
    if (!grain) makeGrain(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(0, 0, 480, 360);
    return c;
  }
  function umbrella(x, cx, top, o, s = 1) { // o: 0 kuncup .. 1 mekar
    x.save(); x.translate(cx, top); x.scale(s, s); L(x, C.gold, .7, [[0, -1], [0, 21], [0, 23.4, 1.6, 23.4], [3, 23.4, 3, 21.6]]);
    const w = 2 + 12.5 * o, h = 15 - 6.5 * o; x.fillStyle = C.wine; x.beginPath(); x.moveTo(-w, h); x.quadraticCurveTo(-w * .95, 0, 0, 0); x.quadraticCurveTo(w * .95, 0, w, h);
    for (let i = 3; i >= 0; i--) { const b = -w + i * w / 2; x.quadraticCurveTo(b + w / 4, h - 1.8 * o, b, h); } x.fill();
    L(x, C.rose, .3, [[0, .2], [-w * .5, h * .4, -w / 2, h]]); L(x, C.rose, .3, [[0, .2], [w * .5, h * .4, w / 2, h]]); L(x, C.rose, .3, [[0, .2], [0, h]]); x.restore();
  }
  return { C, M, build, look, sprite, P, R, O, L, arch, star, heart, moon, doll, umbrella, photo, wins, cand, grain: () => grain || (makeGrain(), grain) };
})();
