/* Design system: delapan warna dari konfigurasi, sisanya diturunkan otomatis. */
window.Theme = (() => {
  const C = {};
  const base = { burgundy: "#4A1428", wine: "#681F38", cherry: "#35101F", rose: "#B77C89", cream: "#F3E8D8", gold: "#C6A46A", brown: "#72534B", lamp: "#F4CB86" };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return "#" + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const lum = h => { const [r, g, b] = rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  function apply(t) {
    const v = {}; for (const k in base) v[k] = /^#[0-9a-f]{6}$/i.test((t || {})[k] || "") ? t[k] : base[k];
    Object.assign(C, { burg: v.burgundy, wine: v.wine, cherry: v.cherry, rose: v.rose, cream: v.cream, gold: v.gold, brown: v.brown, lamp: v.lamp,
      ink: mix(v.cherry, "#0a0008", .45), plum: mix(v.wine, v.rose, .34), dusk: mix(v.burgundy, v.rose, .14), night: mix(v.cherry, "#2a1c52", .38), paper: mix(v.cream, v.brown, .14), blush: mix(v.rose, "#f2ab92", .5), disc: mix(v.cherry, "#1a0610", .04) });
    const r = document.documentElement.style; for (const k in v) r.setProperty("--" + k, v[k]); r.setProperty("--ink", C.ink);
    r.setProperty("--shade", rgb(v.cherry).join(" ")); r.setProperty("--glow", mix(v.wine, v.rose, .16));
  }
  apply(base);
  return { C, apply, mix, rgb, contrast, base };
})();
