/* Sampul piringan: digambar dari konfigurasi, atau diganti ilustrasi pengirim. */
window.Cover = {
  render(el, t, image) {
    const { C } = Theme, esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const n = esc(t.to), len = [...t.to].length, fs = Math.max(30, Math.min(118, 560 / Math.max(4, len)));
    if (image) { el.innerHTML = ""; const im = document.createElement("img"); im.src = image; im.alt = t.lead + " " + t.to; el.appendChild(im); return; }
    const k = document.createElement("canvas"); k.width = 800; k.height = 800; const x = k.getContext("2d"); x.scale(2, 2);
    for (const [im, X] of [[Art.M.from, 246], [Art.M.to, 292]]) if (im) x.drawImage(im.c, X - 36, 101, 72, 134);
    el.innerHTML = `<svg viewBox="0 0 400 400" role="img" aria-label="${esc(t.lead)} ${n}"><rect width="400" height="400" fill="${C.wine}"/><path d="M0 0h400v248q-110-34-206-6T0 230z" fill="${C.burg}"/>
      <path d="M318 34a112 112 0 1 0 34 168a92 92 0 0 1-34-168z" fill="${C.cream}"/><path d="M318 0v36M60 0v54M352 0v70" stroke="${C.gold}" stroke-width="1.4"/><path d="M60 54l4 10 11 1-8 7 3 11-10-6-9 6 2-11-8-7 11-1zM352 70l3 8 8 1-6 6 2 8-7-5-7 5 1-8-5-6 8-1z" fill="${C.gold}"/><circle cx="318" cy="36" r="3" fill="${C.gold}"/>
      <image href="${k.toDataURL()}" width="400" height="400"/><ellipse cx="200" cy="398" rx="250" ry="132" fill="${C.cherry}"/><g fill="none" stroke="${C.plum}" stroke-width="1.5"><ellipse cx="200" cy="402" rx="214" ry="112"/><ellipse cx="200" cy="404" rx="180" ry="92"/></g>
      <text x="24" y="240" font-family="Gloock, Georgia, serif" font-size="20" fill="${C.cream}" ${[...t.lead].length > 22 ? 'textLength="205" lengthAdjust="spacingAndGlyphs"' : ""}>${esc(t.lead)}</text>
      <text x="200" y="${338 + fs * .14}" text-anchor="middle" font-family="Gloock, Georgia, serif" font-size="${fs}" fill="${C.cream}" ${len > 15 ? 'textLength="350" lengthAdjust="spacingAndGlyphs"' : ""}>${n}</text>
      <text x="376" y="386" text-anchor="end" font-family="Reenie Beanie, cursive" font-size="30" fill="${C.rose}">${esc(t.sign)}</text></svg>`;
  }
};
