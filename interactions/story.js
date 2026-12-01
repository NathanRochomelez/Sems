/* Alur cerita. Tidak ada teks personal di sini: semuanya berasal dari konfigurasi. */
(() => {
  const w = World, s = w.s, cam = w.cam, $ = id => document.getElementById(id), q = new URLSearchParams(location.search), preview = q.has("preview") && parent !== window;
  let D = null, state = "sleeve", opened = -1, busy = false, drag = null, near = -2, refresh = () => {}, N = 0, done = [], found = new Set();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), norm = a => Math.atan2(Math.sin(a), Math.cos(a));

  /* ---------- teks ---------- */
  function date(f) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(D.people.date || ""); if (!m) return D.people.date || ""; return f ? Math.max(0, Math.floor((Date.now() - new Date(+m[1], m[2] - 1, +m[3])) / 864e5)).toLocaleString("id-ID") : `${m[3]}.${m[2]}.${m[1].slice(2)}`; }
  const T = t => String(t == null ? "" : t).replace(/\{(to|from|nickname|date|hari|sisa)\}/g, (m, k) => k === "date" ? date() : k === "hari" ? date(true) : k === "sisa" ? done.filter(v => !v).length : D.people[k] || (k === "nickname" ? D.people.to : ""));
  const U = k => T(D.ui[k]);

  /* ---------- tween ---------- */
  const tw = [], ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, back = u => 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2);
  function to(o, k, v, ms, fn = ease, delay = 0) { for (let i = tw.length; i--;) if (tw[i].o === o && tw[i].k === k) { tw[i].res(); tw.splice(i, 1); } return new Promise(res => tw.push({ o, k, v, ms: w.calm ? Math.min(ms, 120) : ms, fn, t: -(w.calm ? 0 : delay), from: null, res })); }
  const wait = ms => new Promise(r => setTimeout(r, w.calm ? Math.min(ms, 250) : ms));
  const setState = v => { state = v; document.body.dataset.state = v; };

  /* ---------- kamera ---------- */
  function view(k) { const v = frameOf(k), side = w.W > w.H && w.H < 520; v.cx = side ? .31 : .5; if (side) { v.cy = { needle: .52, roam: .52, scene: .62, finale: .56, flip: .55, B: .66 }[k]; v.S *= k === 'scene' ? 1.15 : k === 'B' ? 1.05 : k === 'roam' ? Math.min(1, w.W * .6 / 262 / v.S) : 1; if (k === 'needle') { v.S = Math.min(v.S, w.W * .6 / 310); v.cx = .27; } } return v; }
  function frameOf(k) {
    const W = w.W, H = w.H, tall = H > W, fit = (u, v) => Math.min(W / u, H / v), low = H < 640;
    if (k === "needle") return { S: tall ? W / 262 : Math.min(W / 300, H / 215), tx: tall ? 6 : 0, ty: 0, tz: 0, pitch: .68, cy: tall ? .5 : .46 };
    if (k === "roam") return { S: tall ? Math.min(W / 150, H / 290) : fit(262, 200), tx: 0, ty: 8, tz: tall ? 8 : 0, pitch: tall ? .6 : .52, cy: tall ? (low ? .46 : .52) : .44 };
    if (k === "scene") return { S: tall ? Math.min(W / 66, H / 120) : fit(90, 100), tx: 0, ty: 21, tz: 66, pitch: .24, cy: tall ? (low ? .33 : .4) : .37 };
    if (k === "finale") return { S: tall ? W / 108 : fit(190, 140), tx: 0, ty: 12, tz: 0, pitch: .5, cy: .43 };
    if (k === "flip") return { S: tall ? W / 250 : fit(330, 260), tx: 0, ty: 14, tz: 0, pitch: .6, cy: .5 };
    return { S: tall ? Math.min(W / 80, H / 140) : fit(130, 126), tx: 0, ty: 24, tz: 0, pitch: .34, cy: tall ? .44 : .4 };
  }
  let camKey = "needle";
  const go = (k, ms = 1300) => { camKey = k; const v = view(k); return Promise.all(Object.keys(v).map(p => to(cam, p, v[p], ms))); };
  const cut = k => { camKey = k; for (let i = tw.length; i--;) if (tw[i].o === cam) { tw[i].res(); tw.splice(i, 1); } Object.assign(cam, view(k)); };
  addEventListener("resize", () => cut(camKey));

  /* ---------- panel ---------- */
  function hud(fn) { refresh = fn || (() => {}); $("hud").classList.toggle("off", !fn); if (!fn) return; fn(); }
  function say(title, hint, btn, backTxt) { if ($("hudTitle").textContent !== title) $("hudTitle").textContent = title; $("hudHint").textContent = hint || ""; $("hudBtn").hidden = !btn; $("hudBtn").textContent = btn || ""; $("hudBack").hidden = !backTxt; $("hudBack").textContent = backTxt || ""; $("hudAnswers").classList.remove("on"); }
  function panel(id, on, focus) { const e = $(id); e.classList.toggle("on", on); e.inert = !on; if (on) { e.scrollTop = 0; if (focus) setTimeout(() => e.classList.contains("on") && $(focus).focus({ preventScroll: true }), 350); } else w.cv.focus({ preventScroll: true }); }
  const isOn = id => $(id).classList.contains("on");

  /* ---------- konfigurasi ---------- */
  const sig = c => c.scenes.map(v => v.kind).join();
  function apply(cfg, live) {
    D = cfg; Theme.apply(D.theme); Art.build(D.characters); N = D.scenes.length; w.setup({ room: D.room, kinds: D.scenes.map(v => v.kind) });
    if (!live) { done = D.scenes.map(() => false); s.sceneDone = done; s.sep = Math.PI; } D.scenes.forEach(v => { delete v._p; });
    w.paintLabels({ title: T(D.label.title), a: T(D.label.a), b: T(D.label.b), names: T("{to} & {from}"), date: date() });
    Cover.render($("cover"), { to: D.people.to, lead: T(D.cover.lead), sign: T(D.cover.sign) }, D.cover.image); document.title = T(D.cover.lead) + " " + D.people.to;
    $("sleeveLine").textContent = T(D.opening.line); $("pullSound").textContent = U("pullSound"); $("pullQuiet").textContent = U("pullQuiet"); $("memBtn").textContent = U("keep"); $("puzzleBtn").textContent = U("piece"); $("puzzleBack").textContent = U("back"); $("noteBtn").textContent = U("close");
    if (Music.src !== D.music.file) { Music.src = D.music.file; Music.file(D.music.file); }
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = D.theme.cherry; refresh();
  }

  /* ---------- sleeve ---------- */
  async function pull(sound) {
    if (state !== "sleeve") return; Music.set(sound); syncSound(); Music.sfx("paper"); setState("needle"); $("sleeve").classList.add("out"); $("sleeve").inert = true; s.drop = 70; cut("needle");
    hud(() => say(T(D.needle.title), T(D.needle.hint), U("needle"), Music.on ? "" : U("soundOn"))); w.cv.focus({ preventScroll: true });
    await to(s, "drop", 0, 1500, ease, 300); if (state === "needle") Music.sfx("thump");
  }
  let py = null; const pk = $("pack"); pk.addEventListener("pointerdown", e => { py = e.clientY; pk.setPointerCapture(e.pointerId); });
  pk.addEventListener("pointermove", e => { if (py == null) return; const d = clamp(py - e.clientY, 0, 160); $("vinyl").style.setProperty("--pull", d); if (d > 90) { py = null; pull(Music.on); } });
  for (const n of ["pointerup", "pointercancel"]) pk.addEventListener(n, () => { py = null; if (state === "sleeve") $("vinyl").style.setProperty("--pull", 0); });
  pk.addEventListener("dragstart", e => e.preventDefault());
  $("pullSound").onclick = () => pull(true); $("pullQuiet").onclick = () => pull(false);
  const syncSound = () => { $("sound").setAttribute("aria-pressed", Music.on); if (state === "needle" && !busy) refresh(); };
  $("sound").onclick = () => { Music.set(!Music.on); syncSound(); }; document.addEventListener("visibilitychange", () => Music.hide(document.hidden));

  /* ---------- progres tersimpan di perangkat penerima ---------- */
  const key = () => "slow-spin:" + (D.id || "") + ":" + sig(D);
  const load = () => { if (preview) return []; try { return JSON.parse(localStorage.getItem(key()) || "[]"); } catch (e) { return []; } };
  const save = () => { if (!preview) try { localStorage.setItem(key(), JSON.stringify(done.map((v, i) => v ? i : -1).filter(v => v >= 0))); } catch (e) {} };
  const complete = i => { const st = s.st[i]; st.win.fill(1); st.rain = 1; st.blown.fill(1); st.sky.fill(1); st.mail = 1; done[i] = true; };
  function mood(ms) { const u = done.filter(Boolean).length / N; Music.level(u); to(s, "warm", .25 + u * .75, ms); to(s, "stars", u, ms); }
  const gap = () => Math.PI * (1 - done.filter(Boolean).length / N);

  /* ---------- jarum dan menjelajah ---------- */
  async function needleDown() {
    if (state !== "needle" || busy) return; busy = true; hud(null); await to(s, "arm", 1, 450); await to(s, "armLift", 0, 420); Music.sfx("thump"); Music.play(); s.theta = -.9; s.vel = 0; go("roam", 2200); to(s, "theta", 0, 2600);
    load().forEach(i => { if (i < N) { complete(i); Music.unlock(i); to(s.band, i, 1, 900, back, 1500); } }); s.sep = gap(); mood(1200);
    for (let i = 0; i < N; i++) { to(s.pop, i, 1, 1100, back, 350 + i * 230); setTimeout(() => Music.sfx("paper"), w.calm ? 0 : 400 + i * 230); }
    await wait(2500); busy = false; setState("roam"); near = -2; if (done.every(Boolean)) finale();
  }
  function nearest() { let b = -1, bd = Math.PI / N + .02; for (let i = 0; i < N; i++) { const d = Math.abs(norm(w.ang(i) + s.theta)); if (d < bd) { bd = d; b = i; } } return b; }
  function roamHud() {
    const n = Math.abs(s.vel) > 1.6 ? -1 : nearest(); if (n === near) return; near = n;
    hud(() => { const left = done.filter(v => !v).length; if (n < 0) say(T(D.roam.title), left === N ? T(D.roam.hint) : left ? T(D.roam.left) : ""); else say(T(D.scenes[n].name), done[n] ? U("done") : left === N ? T(D.roam.hint) : "", done[n] ? U("again") : U("enter")); });
  }
  async function enter(i) {
    if (busy || state !== "roam" || !D.scenes[i]) return; busy = true; s.vel = 0; opened = i; hud(null); setState("scene"); s.focusIdx = i; Music.sfx("paper");
    to(s, "focus", 1, 1100); await Promise.all([to(s, "theta", s.theta - norm(s.theta + w.ang(i)), 1100), go("scene", 1200)]); busy = false; done[i] ? showMemory(i) : sceneHud(i);
  }
  let quizReply = "";
  function sceneHud(i) {
    quizReply = ""; hud(() => {
      const c = D.scenes[i]; if (c.kind !== "quiz") return say(T(c.name), T(c.hint), U(c.kind), U("back"));
      say(T(c.question), quizReply || T(c.hint), "", U("back")); const box = $("hudAnswers"); box.classList.add("on"); box.innerHTML = ""; const list = (c.answers || []).filter(a => a.text), strict = list.some(a => a.correct);
      (list.length ? list : [{ text: U("enter"), correct: true }]).forEach(a => { const b = document.createElement("button"); b.className = "btn"; b.textContent = T(a.text); b.onclick = () => { if (busy || done[i]) return; if (G.quiz.answer(a, strict)) return; quizReply = T(a.reply) || T(c.hint); $("hudHint").textContent = quizReply; b.disabled = true; b.style.opacity = .45; }; box.appendChild(b); });
    });
  }
  async function leave() { busy = true; hud(null); to(s, "focus", 0, 900); await go("roam", 1100); s.focusIdx = -1; opened = -1; busy = false; setState("roam"); near = -2; }
  const G = Gestures({ opened: () => opened, to, drop: () => { drag = null; w.cv.classList.remove("grabbing"); }, puzzle: () => { const i = opened, c = D.scenes[i]; if (done[i] || busy || isOn("puzzle")) return; $("puzzleHint").textContent = T(c.hint); TornPhoto.open(c.photo, c.kind, () => { if (!isOn("puzzle")) return; panel("puzzle", false); finish(); }); panel("puzzle", true); $("hud").classList.add("off"); }, finish });
  async function finish(ms = 1100) {
    const i = opened; if (i < 0 || done[i] || busy) return; busy = true; done[i] = true; hud(null); save(); await wait(ms); mood(1800); if (i < 6) { Music.unlock(i); s.band[i] = Math.max(s.band[i], .01); } busy = false; showMemory(i);
  }
  function showMemory(i) {
    hud(null); const put = () => { const c = D.scenes[i]; if (!c) return; $("memPhoto").src = c.photo || (c._p = c._p || Art.photo(c.kind).toDataURL("image/jpeg", .9)); $("memPhoto").onerror = () => { $("memPhoto").onerror = null; $("memPhoto").src = Art.photo(c.kind).toDataURL("image/jpeg", .9); }; $("memPhoto").alt = T(c.title); $("memTitle").textContent = T(c.title); $("memText").textContent = T(c.message); $("memBand").textContent = U("band" + Math.min(5, i)); };
    put(); refresh = put; panel("memory", true, "memBtn"); Music.sfx("paper");
  }
  $("memBtn").onclick = async () => {
    const i = opened; if (i < 0 || !isOn("memory")) return; panel("memory", false); const fresh = s.band[i] < .5; await leave(); if (!fresh) return;
    to(s.band, i, 1, 900, back); Music.sfx("paper"); busy = true; hud(null); s.walk = 1; await to(s, "sep", gap(), 1700); s.walk = 0; busy = false; near = -2; if (done.every(Boolean)) finale();
  };
  $("puzzleBtn").onclick = () => TornPhoto.step(); $("puzzleBack").onclick = () => { panel("puzzle", false); leave(); };

  /* ---------- dansa dan Side B ---------- */
  const finaleHud = () => hud(() => say(T(D.finale.title), T(D.finale.hint), U("flip"), U("restart")));
  async function finale() {
    busy = true; hud(null); setState("finale"); s.vel = 0; s.walk = 1; go("finale", 2400); for (let i = 0; i < 4; i++) { Music.unlock(i); to(s.band, i, 1, 900, back, i * 150); }
    to(s, "theta", s.theta - norm(s.theta + Math.PI / N), 2000); await to(s, "centre", 1, 2200); s.walk = 0; s.dance = 1; Music.sfx("ting", 5); busy = false; finaleHud();
  }
  function restart() { try { localStorage.removeItem(key()); } catch (e) {} location.reload(); }
  const bandCount = () => Math.max(4, N);
  async function flip(side) {
    if (busy) return; busy = true; hud(null); s.vel = 0; setState("flip");
    if (side) { for (let i = 0; i < N; i++) to(s.pop, i, 0, 500, ease, i * 60); for (let i = 0; i < 6; i++) to(s.band, i, 0, 400); s.dance = 0; await wait(760); } else await to(s, "popB", 0, 500);
    await go("flip", 900); s.side = -1; Music.sfx("paper"); await to(s, "flip", side ? Math.PI : 0, 1500); Music.sfx("thump");
    if (side) { s.side = 1; go("B", 1300); await to(s, "popB", 1, 1300, back, 200); busy = false; atB(); }
    else { s.side = 0; s.theta = norm(s.theta); for (let i = 0; i < N; i++) to(s.pop, i, 1, 900, back, i * 120); for (let i = 0; i < bandCount(); i++) to(s.band, i, 1, 700, back, 500); await go("finale", 1600); s.dance = 1; busy = false; setState("finale"); finaleHud(); }
  }
  function atB() { setState("B"); hud(() => say(T(D.sideB.title), T(D.sideB.hint), U("openLetter"))); }
  let lux = 0, lp = null, letterMode = "";
  function letterBtn(k, t) { letterMode = k; $("letterBtn").textContent = t; $("letterBtn").hidden = false; }
  function openLetter() {
    if (isOn("letter")) return; $("letter").classList.remove("lit"); lux = 0; lp = null; $("letterText").hidden = false; $("dark").hidden = false; $("ask").hidden = true; $("letterPaper").scrollTop = 0; $("voice").hidden = true; letterBtn("lit", U("lights"));
    hud(null); refresh = () => { if (letterMode !== "lit" && letterMode !== "ask") return; $("letterText").textContent = T(D.sideB.letter); $("letterHint").textContent = letterMode === "lit" ? T(D.sideB.letterHint) : ""; $("letterBtn").textContent = letterMode === "lit" ? U("lights") : U("askNext"); }; refresh(); panel("letter", true, "letterBtn"); Music.sfx("paper");
  }
  function lightAll() { $("letter").classList.add("lit"); $("letterHint").textContent = ""; letterBtn("ask", U("askNext")); Music.sfx("ting", 4); const v = $("voice"); if (D.sideB.voice) { if (v.dataset.src !== D.sideB.voice) { v.src = v.dataset.src = D.sideB.voice; } v.hidden = false; } }
  let resumeMusic = false; $("voice").addEventListener("play", () => { resumeMusic = Music.on; if (Music.on) { Music.set(false); syncSound(); } }); for (const n of ["pause", "ended"]) $("voice").addEventListener(n, () => { if (resumeMusic) { resumeMusic = false; Music.set(true); syncSound(); } });
  const lpEl = $("letterPaper"), lightTo = e => { const r = lpEl.getBoundingClientRect(); $("dark").style.setProperty("--lx", e.clientX - r.left + "px"); $("dark").style.setProperty("--ly", e.clientY - r.top + "px"); };
  lpEl.addEventListener("pointerdown", e => { lp = [e.clientX, e.clientY]; lightTo(e); if (letterMode === "lit") lpEl.setPointerCapture(e.pointerId); });
  lpEl.addEventListener("pointermove", e => { if (letterMode !== "lit") return; lightTo(e); if (lp) lux += Math.hypot(e.clientX - lp[0], e.clientY - lp[1]); lp = [e.clientX, e.clientY]; if (lux > 2000) lightAll(); });
  $("letterBtn").onclick = () => { if (letterMode === "lit") lightAll(); else if (letterMode === "ask") ask(); else { panel("letter", false); flip(false); } };
  function ask() {
    letterMode = "asking"; $("voice").pause(); $("voice").hidden = true; $("letterText").hidden = true; $("dark").hidden = true; $("ask").hidden = false; $("letterBtn").hidden = true; lpEl.scrollTop = 0; $("letter").classList.add("lit"); $("letterHint").textContent = "";
    refresh = () => { if (letterMode !== "asking") return; $("askQ").textContent = T(D.sideB.question); const a = $("askA"), list = D.sideB.answers.filter(v => v.text); a.innerHTML = ""; if (!list.length) return letterBtn("end", U("dance")); list.forEach(v => { const b = document.createElement("button"); b.className = "btn dark"; b.textContent = T(v.text); b.onclick = () => { const p = document.createElement("p"); p.className = "hand"; p.textContent = T(v.reply); a.replaceChildren(p); Music.sfx("ting", 3); letterBtn("end", U("dance")); $("letterBtn").focus(); }; a.appendChild(b); }); }; refresh(); const f = $("askA").firstChild; f && f.focus();
  }

  /* ---------- kejutan ---------- */
  let noteBack = null;
  function surprise(trigger) {
    if (isOn("note") || busy) return false; const v = D.surprises.find(o => o.on && o.trigger === trigger && (o.text || o.image)); if (!v) return false; found.add(trigger); Music.sfx("ting", 2);
    $("noteText").textContent = T(v.text); $("noteImg").hidden = !v.image; if (v.image) $("noteImg").src = v.image; s.vel = 0; noteBack = refresh; panel("note", true, "noteBtn"); return true;
  }
  $("noteBtn").onclick = () => panel("note", false);
  function hitSprite(tag, X, Y, r, h) { if (!w.hit(tag)) return false; const l = w.local(tag, X, Y); return l && Math.abs(l.x) < r && l.y < 1 && l.y > -h; }
  function tapSurprise(X, Y) {
    const m = w.moon; if (m && Math.hypot(X - m.x, Y - m.y) < Math.max(26, m.r) && surprise("moon")) return true;
    if (state === "B") return (hitSprite("desk", X, Y, 0, 0)) ; for (let i = 0; i < 6; i++) if (s.band[i] > .5 && hitSprite("m" + i, X, Y, 7, 17) && surprise("band")) return true;
    for (const p of ["from", "to"]) if (hitSprite(p, X, Y, 6, 25) && surprise("couple")) return true; return false;
  }

  /* ---------- tombol ---------- */
  $("hudBtn").onclick = () => { if (busy) return; if (state === "needle") needleDown(); else if (state === "roam" && nearest() >= 0) enter(nearest()); else if (state === "finale") flip(true); else if (state === "B") openLetter(); else if (state === "scene" && !done[opened]) { const g = G[D.scenes[opened].kind]; g.step && g.step(); } };
  $("hudBack").onclick = () => { if (busy) return; if (state === "needle") { Music.set(true); syncSound(); } else if (state === "scene") leave(); else if (state === "finale") preview ? parent.postMessage({ type: "gift-restart" }, "*") : restart(); };

  /* ---------- sentuhan ---------- */
  const cv = w.cv, gest = () => state === "scene" && opened >= 0 && !done[opened] && !busy ? G[D.scenes[opened].kind] : null;
  cv.addEventListener("pointerdown", e => {
    if (busy || drag) return; cv.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: 0, turn: 0 }; cv.classList.add("grabbing"); s.vel = 0; for (let i = tw.length; i--;) if (tw[i].o === s && tw[i].k === "theta") { tw[i].res(); tw.splice(i, 1); }
    if (state === "needle") { const a = w.armPos(); drag.arm = a && Math.hypot(a.x - e.clientX, a.y - e.clientY) < 90; } const g = gest(); if (g && g.down) g.down(e.clientX, e.clientY, drag);
  });
  cv.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, now = performance.now(), dt = Math.max(8, now - drag.t); drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0));
    if (drag.arm) { s.arm = clamp((drag.x0 - e.clientX) / (28 * cam.S), 0, 1); if (s.arm > .8) { drag = null; cv.classList.remove("grabbing"); needleDown(); return; } }
    else if (state === "roam" || state === "finale") { const k = dx / (92 * cam.S); s.theta += k; s.vel = clamp(s.vel * .5 + k / dt * 500, -14, 14); drag.turn += Math.abs(k); if (state === "finale" && drag.y0 - e.clientY > 110 && Math.abs(e.clientX - drag.x0) < 70) { drag = null; flip(true); return; } }
    else { const g = gest(); if (g && g.move) g.move(e.clientX, e.clientY, drag); if (!drag) return; }
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
  });
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; cv.classList.remove("grabbing"); if (d.arm && state === "needle") to(s, "arm", 0, 400); if (performance.now() - d.t > 90) s.vel = 0; if (e.type === "pointercancel" || busy) return;
    if (d.moved > 9) { if (state === "roam" && Math.abs(s.vel) > 5 && !found.has("spin")) setTimeout(() => state === "roam" && surprise("spin"), 900); return; }
    const X = e.clientX, Y = e.clientY; if (state !== "scene" && state !== "needle" && tapSurprise(X, Y)) return;
    if (state === "roam") { const n = nearest(), half = 40 * cam.S; if (Math.abs(X - w.W * cam.cx) > half) step(X > w.W * cam.cx ? -1 : 1); else if (n >= 0 && Y < w.H * (w.H < 520 ? .95 : .74) && Y > w.H * .25) enter(n); }
    const g = gest(); if (g && g.tap) g.tap(X, Y); if (state === "B" && Y > w.H * .25) openLetter();
  }
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  function step(d) { const a = w.TAU / N, k = Math.round(s.theta / a) + d; s.vel = 0; to(s, "theta", k * a, 800); }
  cv.addEventListener("keydown", e => { if (busy || ["memory", "note", "puzzle", "letter"].some(isOn)) return; if (state === "roam" || state === "finale") { if (e.key === "ArrowLeft") step(1); if (e.key === "ArrowRight") step(-1); } if (e.key === "Enter" || e.key === " ") { e.preventDefault(); $("hudBtn").click(); } if (e.key === "Escape" && state === "scene") $("hudBack").click(); });
  addEventListener("keydown", e => { document.body.classList.add("kbd"); if (e.key !== "Escape") return; if (isOn("note")) $("noteBtn").click(); else if (isOn("puzzle")) $("puzzleBack").click(); else if (isOn("memory")) $("memBtn").click(); else if (isOn("letter") && letterMode !== "end") { panel("letter", false); atB(); } }, true);
  addEventListener("pointerdown", () => document.body.classList.remove("kbd"), true);

  /* ---------- putaran waktu ---------- */
  let last = 0, rate = 1, slow = .016, frames = 0;
  function frame(now) {
    requestAnimationFrame(frame); const raw = Math.max(0, (now - last) / 1000 || 0), dt = Math.min(.2, raw); last = now; s.time += dt;
    if (state !== "sleeve" && raw < .5 && !document.hidden) { slow = slow * .95 + raw * .05; if (++frames > 45 && slow > .034) { frames = 0; slow = .016; w.quality(); } }
    for (const t of [...tw]) { if (!tw.includes(t)) continue; t.t += dt * 1000; if (t.t < 0) continue; if (t.from == null) t.from = t.o[t.k]; const u = Math.min(1, t.t / t.ms); t.o[t.k] = t.from + (t.v - t.from) * (u >= 1 ? 1 : t.fn(u)); if (u >= 1) { const i = tw.indexOf(t); if (i >= 0) tw.splice(i, 1); t.res(); } }
    const free = !busy && !isOn("note") && (state === "roam" || state === "finale");
    if (free) {
      if (!drag) { s.theta += s.vel * dt; s.vel *= Math.pow(.12, dt); const n = nearest(); if (state === "roam" && Math.abs(s.vel) < .25 && n >= 0 && !tw.some(t => t.k === "theta")) s.theta -= norm(s.theta + w.ang(n)) * Math.min(1, dt * 2.2); if (state === "finale" && !w.calm) s.theta += dt * .16; }
      if (state === "roam") roamHud();
    }
    const want = drag && free ? (Math.abs(s.vel) > .15 ? 1 : .5) : 1; rate += (want - rate) * Math.min(1, dt * 5); Music.rate(rate);
    const g = gest(); if (g && g.tick) g.tick(dt, drag); if (state !== "sleeve") w.draw();
  }

  /* ---------- mulai ---------- */
  function startAt(at) {
    const [k, i] = at.split(":"), n = clamp(+i || 0, 0, N - 1); if (k === "sleeve") return; setState("roam"); $("sleeve").style.display = "none"; $("sleeve").inert = true; s.arm = 1; s.armLift = 0; s.drop = 0; s.pop.fill(1); cut("roam"); Music.play();
    if (k === "needle") { s.arm = 0; s.armLift = 1; s.pop.fill(0); cut("needle"); setState("needle"); return hud(() => say(T(D.needle.title), T(D.needle.hint), U("needle"), Music.on ? "" : U("soundOn"))); }
    s.theta = -w.ang(n); if (k === "roam") return;
    if (k === "scene" || k === "memory") { opened = n; s.focusIdx = n; s.focus = 1; cut("scene"); setState("scene"); if (k === "memory") { complete(n); s.band[n] = 1; showMemory(n); } else sceneHud(n); return; }
    for (let j = 0; j < N; j++) complete(j); s.band.fill(0); for (let j = 0; j < bandCount(); j++) s.band[j] = 1; s.sep = 0; s.centre = 1; s.warm = 1; s.stars = 1; s.dance = 1; for (let j = 0; j < 6; j++) Music.unlock(j);
    if (k === "finale") { cut("finale"); setState("finale"); return finaleHud(); } if (k === "surprise") { setState("finale"); cut("finale"); finaleHud(); const v = D.surprises[+i || 0]; if (v) surprise(v.trigger); return; }
    s.pop.fill(0); s.band.fill(0); s.dance = 0; s.side = 1; s.flip = Math.PI; s.popB = 1; cut("B"); atB(); if (k === "letter" || k === "question") { openLetter(); lightAll(); if (k === "question") ask(); }
  }
  function boot(cfg, at) {
    w.resize(); apply(cfg); cut("needle"); requestAnimationFrame(frame); if (at) startAt(at); if (preview) document.getElementById("sound").setAttribute("aria-pressed", "false");
    if (document.fonts) Promise.all(["58px Gloock", "40px 'Reenie Beanie'", "16px 'Albert Sans'"].map(f => document.fonts.load(f).catch(() => {}))).then(() => apply(D, true));
  }
  if (preview) { let ready = false; addEventListener("message", e => { if (e.source !== parent || !e.data || e.data.type !== "gift-config") return; if (!ready) { ready = true; boot(e.data.config, e.data.at); } else if (sig(e.data.config) === sig(D)) apply(e.data.config, true); }); parent.postMessage({ type: "gift-ready" }, "*"); }
  else boot(window.GIFT_CONFIG);
})();
