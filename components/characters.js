/* Karakter kertas yang bisa dikustomisasi. Origin di kaki, y negatif ke atas. */
window.Characters = (() => {
  const { C, mix } = Theme;
  const P = (x, f, pts) => { x.fillStyle = f; x.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? x.lineTo(...p) : x.moveTo(...p)) : x.quadraticCurveTo(...p)); x.closePath(); x.fill(); };
  const O = (x, f, a, b, r, ry = r, t = 0) => { x.fillStyle = f; x.beginPath(); x.ellipse(a, b, r, ry, t, 0, 7); x.fill(); };
  const L = (x, s, w, pts) => { x.strokeStyle = s; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? x.lineTo(...p) : x.moveTo(...p)) : x.quadraticCurveTo(...p)); x.stroke(); };
  const R = (x, f, a, b, w, h, r = 0) => { x.fillStyle = f; x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); x.fill(); };
  function face(x, cy) { O(x, C.ink, -1.05, cy, .34); O(x, C.ink, 1.05, cy, .34); O(x, C.blush, -1.8, cy + .85, .6, .4); O(x, C.blush, 1.8, cy + .85, .6, .4); L(x, C.ink, .28, [[-.5, cy + .85], [0, cy + 1.35, .5, cy + .85]]); }
  function draw(x, p, up) {
    const sk = p.skin, h = p.hairColor, o = p.outfitColor, od = mix(o, "#1c0711", .3), hd = -16.2, veil = p.hair === "hijab";
    // rambut belakang
    if (p.hair === "bob") P(x, h, [[-3.6, hd + 3.2], [-4.6, hd - 1.5, -3.2, hd - 3.6], [0, hd - 5.6, 3.2, hd - 3.6], [4.8, hd - 1, 3.7, hd + 3.4], [0, hd + 4.6, -3.6, hd + 3.2]]);
    if (p.hair === "long") P(x, h, [[-4.2, hd + 8], [-4.8, hd - 1.5, -3.2, hd - 3.6], [0, hd - 5.6, 3.2, hd - 3.6], [4.8, hd - 1, 4.4, hd + 8], [0, hd + 7, -4.2, hd + 8]]);
    if (p.hair === "bun") { O(x, h, 0, hd - 4.6, 1.8); O(x, h, 0, hd - .6, 3.6, 3.5); }
    if (p.hair === "curly") for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i / 8 * 1.1); O(x, h, Math.cos(a) * 3, hd - .2 + Math.sin(a) * 3, 1.6); }
    // badan
    if (p.outfit === "dress") {
      L(x, sk, 1.1, [[-1.2, -5], [-1.3, -1]]); L(x, sk, 1.1, [[1.2, -5], [1.3, -1]]); R(x, C.ink, -2.5, -1.1, 2, 1.1, .5); R(x, C.ink, .6, -1.1, 2, 1.1, .5);
      P(x, o, [[-1.8, -12.9], [1.8, -12.9], [2, -9], [5, -4], [0, -2.8, -5, -4], [-2, -9]]); L(x, od, .55, [[-2, -9], [2, -9]]); if (!veil) P(x, C.cream, [[-1.5, -13], [0, -11], [1.5, -13]]);
    } else if (p.outfit === "longdress") {
      R(x, C.ink, -2.4, -1, 2, 1, .4); R(x, C.ink, .4, -1, 2, 1, .4); P(x, o, [[-2.2, -13], [2.2, -13], [2.4, -9], [4.4, -.6], [0, .2, -4.4, -.6], [-2.4, -9]]); L(x, od, .4, [[-1.4, -8], [-2, -1.2]]); L(x, od, .4, [[1.4, -8], [2, -1.2]]);
    } else {
      const tr = p.outfit === "shirt" ? C.dusk : C.brown; R(x, tr, -2.5, -8, 2.3, 7.4, .5); R(x, tr, .2, -8, 2.3, 7.4, .5); R(x, C.ink, -3.1, -1.2, 2.8, 1.2, .5); R(x, C.ink, .2, -1.2, 2.8, 1.2, .5);
      P(x, o, [[-2.8, -13.2], [2.8, -13.2], [3, -7.4], [-3, -7.4]]);
      if (p.outfit === "shirt") { L(x, C.brown, .65, [[-1.5, -13], [-1.6, -7.8]]); L(x, C.brown, .65, [[1.5, -13], [1.6, -7.8]]); P(x, C.wine, [[-1.2, -13.4], [0, -12.8], [1.2, -13.4], [1.2, -11.8], [0, -12.5], [-1.2, -11.8]]); }
      else { R(x, od, -3, -8.2, 6, .9, .3); L(x, od, .6, [[-1.4, -13], [0, -12.2, 1.4, -13]]); L(x, C.cream, .3, [[-2.4, -10.4], [-1.2, -9.8], [0, -10.4], [1.2, -9.8], [2.4, -10.4]]); }
    }
    const sleeve = p.outfit === "dress" && !veil ? sk : od, hy = up ? -13.2 : -8;
    L(x, sleeve, 1.35, [[-2.2, -12], [-4.7, -10.4, -3.9, -8.4]]); L(x, sleeve, 1.35, [[2.2, -12], [4.7, -10.4, 4, hy - .4]]); O(x, sk, -3.9, -8, .72); O(x, sk, 4.1, hy, .72);
    // kepala
    if (veil) { P(x, h, [[-3.9, hd + 1], [-4.2, hd - 4.4, 0, hd - 4.4], [4.2, hd - 4.4, 3.9, hd + 1], [4.6, hd + 5, 3, hd + 6.2], [0, hd + 7.8, -3, hd + 6.2], [-4.6, hd + 5, -3.9, hd + 1]]); O(x, sk, 0, hd + .2, 2.6, 2.9); L(x, mix(h, "#1c0711", .25), .35, [[-2.4, hd + 2.6], [0, hd + 4.6, 2.6, hd + 3]]); }
    else {
      O(x, sk, 0, hd, 3.1, 3.2);
      if (p.hair === "short") P(x, h, [[-3.4, hd + .2], [-4.2, hd - 4, -.6, hd - 4.3], [1, hd - 5.4, 2.6, hd - 3.8], [4, hd - 3, 3.3, hd + .2], [2.8, hd - 1.6, 1.6, hd - 2], [-1.4, hd - 1.2, -3.4, hd + .2]]);
      else if (p.hair === "curly") for (let i = 0; i < 5; i++) O(x, h, -2.4 + i * 1.2, hd - 2.6 + Math.abs(i - 2) * .35, 1.2);
      else if (p.hair !== "none") P(x, h, [[-3.4, hd + .1], [-3, hd - 3.7, 0, hd - 3.8], [3.4, hd - 3.5, 3.4, hd + .1], [2.6, hd - 1.9, .6, hd - 2.1], [-1.6, hd - 1.9, -3.4, hd + .1]]);
    }
    face(x, hd + .1);
    if (p.accessory === "glasses") { x.strokeStyle = C.ink; x.lineWidth = .3; for (const d of [-1.1, 1.1]) { x.beginPath(); x.arc(d, hd + .1, .9, 0, 7); x.stroke(); } L(x, C.ink, .3, [[-.2, hd], [.2, hd]]); }
    if (p.accessory === "beret" && !veil) { P(x, C.wine, [[-3.7, hd - 2.4], [-3, hd - 6, .6, hd - 5.9], [5, hd - 5.4, 4.2, hd - 2.6], [.4, hd - 3.6, -3.7, hd - 2.4]]); O(x, C.wine, .4, hd - 6, .5); }
    if (p.accessory === "flower") { for (let i = 0; i < 5; i++) O(x, C.cream, 2.7 + Math.cos(i * 1.257) * .7, hd - 2.4 + Math.sin(i * 1.257) * .7, .62); O(x, C.gold, 2.7, hd - 2.4, .5); }
    if (p.accessory === "ribbon") { P(x, C.gold, [[0, hd - 3.4], [-1.8, hd - 4.6], [-1.8, hd - 2.2]]); P(x, C.gold, [[0, hd - 3.4], [1.8, hd - 4.6], [1.8, hd - 2.2]]); O(x, C.gold, 0, hd - 3.4, .55); }
  }
  return { draw };
})();
