/* Enam adegan. Tiap adegan menggambar dari state-nya sendiri (st), jadi jenis yang sama boleh dipakai berulang. */
window.Scenes = (() => {
  const { C, M, R, O, L, P, star, heart, moon } = Art;
  const fresh = () => ({ win: [0, 0, 0, 0], rain: 0, blown: [0, 0, 0], blowing: 0, sky: [0, 0, 0, 0, 0, 0, 0], shake: 0, mail: 0 });
  const PTS = [[0, -16], [-9, -24], [-8.5, -34], [0, -31], [8.5, -34], [9, -24], [0, -22.5]];
  const loop = [0, 1, 2, 3, 4, 5, 0];
  const bulbs = u => [-28 + 56 * u, -36 * (1 - u) * (1 - u) + 2 * u * (1 - u) * -25 - 38 * u * u + 1.3];
  const draw = {
    windows(k, st, lit) {
      k.push(-12, M.town, g => { if (lit) [[-25, -20], [-12.5, -30], [17, -24], [22, -17]].forEach(w => R(g, C.lamp, w[0], w[1], 2.6, 4)); });
      k.push(0, M.house, g => Art.wins.forEach(([X, Y], n) => {
        const v = st.win[n]; R(g, C.cherry, X, Y, 6.4, 7); if (v > 0) { g.globalAlpha = v; R(g, C.lamp, X, Y, 6.4, 7);
          if (n === 0) { O(g, C.wine, X + 3.2, Y + 7, 2.2, 2.4); O(g, C.wine, X + 3.2, Y + 4.4, 1.4); P(g, C.wine, [[X + 1.9, Y + 4], [X + 2, Y + 2.2], [X + 3.2, Y + 3.4]]); P(g, C.wine, [[X + 4.5, Y + 4], [X + 4.4, Y + 2.2], [X + 3.2, Y + 3.4]]); }
          if (n === 1) { R(g, C.wine, X, Y + 5.4, 6.4, 1.6); O(g, C.brown, X + 3.2, Y + 5.2, 1.2); O(g, C.plum, X + 1.8, Y + 2.8, 1.3); O(g, C.rose, X + 4.4, Y + 2.4, 1.4); O(g, C.plum, X + 3.2, Y + 1.5, 1.1); }
          if (n === 2) { for (const [q, c] of [[2.1, C.wine], [4.4, C.plum]]) { O(g, c, X + q, Y + 3.5, 1.05); R(g, c, X + q - 1.2, Y + 4.4, 2.4, 2.6, .8); } heart(g, C.wine, X + 3.2, Y + 1.3, .55); }
          if (n === 3) { R(g, C.brown, X + .4, Y + 4.6, 5.6, .5); O(g, C.wine, X + 1.8, Y + 3.8, 1); O(g, C.gold, X + 4.4, Y + 3.8, 1.1, .8); } g.globalAlpha = 1; }
        L(g, C.paper, .45, [[X + 3.2, Y], [X + 3.2, Y + 7]]); L(g, C.paper, .45, [[X, Y + 3.3], [X + 6.4, Y + 3.3]]);
      }), "house");
      k.push(10, M.street, lit ? g => { g.globalAlpha = .28; O(g, C.lamp, -21, -18, 6); g.globalAlpha = 1; R(g, C.lamp, -22.4, -19.6, 2.8, 2.2); } : null);
    },
    rain(k, st) {
      const o = st.rain, t = k.t;
      k.push(-12, M.cloud, g => { for (let n = 0; n < 11; n++) { const X = -20 + n * 4, l = 6 + (n * 7) % 13, sw = k.calm ? 0 : Math.sin(t * 1.4 + n) * .5; L(g, C.gold, .14, [[X, -34], [X + sw, -34 + l]]); if (o < .98) { g.globalAlpha = 1 - o; P(g, C.paper, [[X + sw, -35.2 + l], [X + sw + 1.2, -32.4 + l, X + sw, -32 + l], [X + sw - 1.2, -32.4 + l, X + sw, -35.2 + l]]); } if (o > .02) { g.globalAlpha = o; star(g, C.lamp, X + sw, -33 + l, 1.5); } g.globalAlpha = 1; } });
      k.push(-2, M.stop);
      k.push(5, { w: 34, h: 30 }, g => { g.save(); g.translate(-3.6, -.4); g.scale(.92, .92); g.drawImage(M.from.c, -7, -26, 14, 26); g.restore(); g.save(); g.translate(3.8, -.2); g.scale(.92, .92); g.drawImage(M.to.c, -7, -26, 14, 26); g.restore(); Art.umbrella(g, 0, -33 + 3 * (1 - o), o, 1.06); });
      k.push(12, { w: 12, h: 24 }, g => { if (o > .99) return; const y = -4 - o * 17; R(g, C.burg, 15.4, -23, 1.6, 21, .8); R(g, C.gold, 12.4, y - 2, 7.6, 4.6, 1); P(g, C.burg, [[14.4, y + 1.2], [16.2, y - 1], [18, y + 1.2]]); }, "tab");
    },
    photo(k, st, lit) {
      k.push(-12, M.backB, lit ? g => { for (let n = 0; n < 7; n++) O(g, C.lamp, ...bulbs(n / 6), 1, 1.4); } : null);
      k.push(0, M.booth, g => { if (!lit && !k.calm && Math.sin(k.t * 1.1) > .86) { g.globalAlpha = .5; R(g, C.cream, -15, -9, 19, 9); g.globalAlpha = 1; } if (lit) { g.globalAlpha = .75; R(g, C.lamp, -15, -9.6, 19.4, 9.6); g.globalAlpha = 1; } else { g.save(); g.translate(12, -9); g.rotate(.25); R(g, C.cream, -2, -2, 5, 4); g.restore(); g.save(); g.translate(15.4, -2.2); g.rotate(-.4); R(g, C.cream, -2, -1.6, 4.4, 3.4); g.restore(); } }, "booth");
      k.push(11, M.boothF);
    },
    candles(k, st, lit) {
      const all = st.blown.reduce((q, v) => q + v, 0) / 3;
      k.push(-12, M.balc, g => { g.globalAlpha = all; moon(g, C.lamp, 2, -22, 6); star(g, C.cream, -5, -28, 1); star(g, C.cream, 7.4, -30, .8); star(g, C.cream, -4, -14, .8); g.globalAlpha = 1; if (lit) for (const w of [-21, 21]) P(g, C.lamp, [[w - 2.8, -26], [w + 2.8, -26], [w + 1.7, -31], [w - 1.7, -31]]); });
      k.push(2, M.cake, g => Art.cand.forEach(([X, Y], n) => { const b = st.blown[n]; if (b < .95) { const l = st.blowing * (1 - b), fl = k.calm ? 0 : Math.sin(k.t * 9 + n * 2) * .15; g.globalAlpha = .2; O(g, C.lamp, X, Y - 1, 3.4); g.globalAlpha = 1; P(g, C.lamp, [[X - .8, Y - .2], [X - 1 + l, Y - 2, X + fl + l * 3, Y - 3.6 + l * 2], [X + 1 + l, Y - 2, X + .8, Y - .2]]); P(g, "#FFF3D6", [[X - .35, Y - .2], [X + l, Y - 1.8], [X + .35, Y - .2]]); } else L(g, C.ink, .25, [[X, Y], [X, Y - 1]]); }), "cake");
      k.push(12, M.rail);
    },
    quiz(k, st, lit) {
      const sh = k.calm ? 0 : Math.sin(k.t * 40) * st.shake;
      k.push(-12, M.lane, lit ? g => { for (const w of [-17, 17]) { g.globalAlpha = .28; O(g, C.lamp, w, -33, 6); g.globalAlpha = 1; R(g, C.lamp, w - 1.5, -35, 3, 3); } } : null);
      k.push(0, M.post, g => { if (st.mail > 0) for (let n = 0; n < 5; n++) { const u = Math.max(0, Math.min(1, st.mail * 1.6 - n * .15)), a = -2.5 + n * .45; if (!u) continue; g.save(); g.translate(Math.cos(a) * 19 * u, -25 + Math.sin(a) * 15 * u + (k.calm ? 0 : Math.sin(k.t * 2 + n) * .6)); g.rotate((n - 2) * .16); R(g, C.cream, -3, -2, 6, 4, .3); L(g, C.brown, .3, [[-3, -2], [0, .4], [3, -2]]); heart(g, C.wine, 0, .4, .7); g.restore(); } }, "post", sh);
      k.push(11, M.laneF);
    },
    stars(k, st, lit) {
      k.push(-10, M.obs, g => {
        g.lineCap = "round"; for (let n = 0; n < 6; n++) { const a = loop[n], b = loop[n + 1], v = Math.min(st.sky[a], st.sky[b]); if (v > 0) { g.globalAlpha = v; L(g, C.lamp, .45, [PTS[a], PTS[b]]); g.globalAlpha = 1; } }
        PTS.forEach(([X, Y], n) => { const v = st.sky[n], tw = k.calm ? 0 : Math.sin(k.t * 2 + n) * .15; star(g, C.rose, X, Y, 1.7 + tw); if (v > 0) { g.globalAlpha = v * .25; O(g, C.lamp, X, Y, 3.4); g.globalAlpha = v; star(g, C.lamp, X, Y, 2.1 + tw); g.globalAlpha = 1; } });
        if (st.sky.every(v => v > .9)) { g.globalAlpha = .16; P(g, C.lamp, loop.slice(0, 6).map(n => PTS[n])); g.globalAlpha = 1; }
      }, "obs");
      k.push(6, M.scope);
    }
  };
  const kinds = Object.keys(draw);
  return { draw, fresh, kinds, starPts: PTS };
})();
