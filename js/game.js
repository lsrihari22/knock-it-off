{
  const { Engine, Bodies, Body, Composite, Events } = Matter;
  const $ = id => document.getElementById(id), KEY = 'knock-it-off', cv = $('stage'), g = cv.getContext('2d');
  const G = { mode: 'menu', coat: 'ginger', t: 0, vw: 1000, vh: 720, top: 470, half: 380, k: 1, items: [], bits: [], pops: [], puddles: [], round: 0, time: 90, score: 0, strikes: 0, chain: 0, chainT: 0, bill: {}, wet: 0, glee: 0, shake: 0, meow: 0, want: { x: 120, y: -130 }, keys: {}, tv: { loud: 0, next: 9 }, h: { state: 'away', t: 5, turn: 0 }, best: 0 };
  try { Object.assign(G, (({ coat, best }) => ({ coat: COATS[coat] ? coat : 'ginger', best: +best || 0 }))(JSON.parse(localStorage.getItem(KEY)) || {})); } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ coat: G.coat, best: G.best })); } catch {} };
  const cash = n => '$' + Math.round(n).toLocaleString('en-US');

  const engine = Engine.create({ enableSleeping: false }), world = engine.world;
  engine.gravity.y = 1.15;
  let slab = null;
  const paw = G.paw = Bodies.circle(120, -130, 23, { density: .012, friction: .12, frictionAir: .02, inertia: Infinity, label: 'paw' });
  const floor = Bodies.rectangle(0, FLOOR + 40, 6000, 80, { isStatic: true, label: 'floor' });
  Composite.add(world, [paw, floor]);

  function fit() {
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d);
    const s = Math.min(r.height / 700, r.width / 700); // never show less than 700 x 700 units
    Object.assign(G, { css: s, k: s * d, vw: r.width / s, vh: r.height / s }); G.top = G.vh - 250 - Math.max(0, G.vh - 760) * .42; // tall screens: bring the table up to the middle
    const half = clamp(G.vw / 2 - 105, 220, 400);
    if (half !== G.half || !slab) { G.half = half; if (slab) Composite.remove(world, slab); slab = Bodies.rectangle(0, 20, half * 2, 40, { isStatic: true, label: 'table', friction: .5, chamfer: { radius: 3 } }); Composite.add(world, slab); }
  }

  // ---- Things on the table ----
  function put(kind, x, y) {
    const it = ITEMS[kind], [s, a, b, c] = it.shape, o = { friction: .38, frictionStatic: .55, restitution: .05, density: .0016, label: 'item' };
    const body = s === 'ball' ? Bodies.circle(x, y, a, { ...o, restitution: .2, friction: .2 }) : s === 'cup' ? Bodies.trapezoid(x, y, a, b, -c, o) : Bodies.rectangle(x, y, a, b, { ...o, chamfer: { radius: Math.min(3, b / 4) } });
    body.kind = kind; body.dy = (body.bounds.min.y + body.bounds.max.y) / 2 - body.position.y;
    G.items.push(body); Composite.add(world, body);
  }
  const wide = k => ITEMS[k].shape[0] === 'ball' ? 28 : ITEMS[k].shape[1], high = k => ITEMS[k].shape[0] === 'ball' ? 28 : ITEMS[k].shape[2];
  function lay(round) {
    let kinds = TABLES[round] ?? Array.from({ length: 9 }, () => pick(Object.keys(ITEMS).filter(k => k !== 'ming')));
    if (round > 4 && round % 3 === 0) kinds = [...kinds.slice(1), 'ming'];
    const heaps = []; for (const k of kinds) k === 'plate' && heaps.at(-1)?.[0] === 'plate' ? heaps.at(-1).push(k) : heaps.push([k]);
    heaps.sort(() => Math.random() - .5);
    const total = heaps.reduce((s, h) => s + wide(h[0]), 0), gap = Math.max(4, (G.half * 2 - 90 - total) / heaps.length);
    let x = -G.half + 45 + gap / 2;
    G.settle = 1; heaps.forEach((h, i) => { let y = -26 - i * 16; for (const k of h) { put(k, x + wide(k) / 2 + (h.length > 1 ? rnd(2, -2) : rnd(gap * .3, -gap * .3)), y - high(k) / 2); y -= high(k) + 3; } x += wide(h[0]) + gap; });
  }

  function smash(b) {
    const it = ITEMS[b.kind], x = clamp(b.position.x, 45 - G.vw / 2, G.vw / 2 - 45), v = b.velocity, y = FLOOR;
    Composite.remove(world, b); G.items = G.items.filter(i => i !== b);
    const n = it.paper ? 9 : Math.min(26, 9 + it.shape[1] / 5);
    for (let i = 0; i < n; i++) { const s = rnd(it.paper ? 17 : 12, it.paper ? 12 : 4), a = rnd(TAU); G.bits.push({ x: x + rnd(20, -20), y: y - rnd(it.shape[2] ?? 20) * .7, vx: v.x * .5 + rnd(5, -5), vy: -rnd(it.paper ? 9 : 7, 1), a, va: rnd(.4, -.4), f: pick(it.bits), paper: it.paper, p: it.paper ? [[-s, -s * .7], [s, -s * .7], [s, s * .7], [-s, s * .7]] : [0, 1, 2].map(j => { const q = j * 2.1 + rnd(.8); return [Math.cos(q) * s, Math.sin(q) * s * rnd(1, .5)]; }) }); }
    if (it.balls) for (let i = 0; i < 16; i++) G.bits.push({ x: x + rnd(14, -14), y: y - rnd(40, 8), vx: rnd(8, -8), vy: -rnd(10, 3), a: 0, va: 0, r: 5.5, f: pick(['#e8412f', '#3d7fe0', '#ffd23f', '#2f9c5c', '#e6568f']), hop: .72 });
    if (it.wet) G.puddles.push({ x, f: it.wet, r: 0, to: rnd(64, 44) });
    if (G.bits.length > 230) G.bits.splice(0, G.bits.length - 230); if (G.puddles.length > 9) G.puddles.shift();
    Snd.smash(it.sound);
    if (G.mode !== 'play') return;
    G.chain = G.chainT > 0 ? Math.min(5, G.chain + 1) : 1; G.chainT = 2.4;
    const won = it.price * G.chain; G.score += won; G.glee = .9; G.shake = it.quiet ? 2 : 7;
    const e = G.bill[b.kind] ||= { n: 0, sum: 0 }; e.n++; e.sum += won;
    const text = b.kind === 'essay' ? 'Worthless, but personal' : cash(it.price) + (G.chain > 1 ? ` x${G.chain}` : '');
    const px = clamp(x, -G.vw / 2 + 120, G.vw / 2 - 120), crowd = G.pops.filter(p => p.t < .9 && Math.abs(p.x - px) < 170).length;
    G.pops.push({ x: px, y: FLOOR - 66 - crowd * 68, t: 0, text, name: it.name, big: it.price > 300 }); Snd.coin(G.chain);
    if (!it.quiet && G.tv.loud <= 0 && G.h.state === 'away') G.h.t = Math.min(G.h.t, rnd(.75, .35));
    hud();
  }
  Events.on(engine, 'collisionStart', e => { for (const { bodyA: a, bodyB: b, collision } of e.pairs) { const it = a.label === 'item' ? a : b, o = it === a ? b : a; if (it.label !== 'item') continue; if (o.label === 'floor') it.doomed = true; else { const v = Math.hypot(it.velocity.x - o.velocity.x, it.velocity.y - o.velocity.y); if (v > 1.4) Snd.tap(v); } } });

  // ---- The human ----
  const SHOUTS = ['HEY!', 'BAD CAT!', 'I SAW THAT!', 'AGAIN?!', 'NO! DOWN!'];
  function human(dt) {
    const h = G.h, play = G.mode === 'play', looking = h.state === 'look' || h.state === 'bust', keen = Math.min(6, G.round);
    h.turn = clamp(h.turn + (looking ? 1 : -1) * dt * (looking ? 7 : 4));
    if (!play && h.state === 'away') return;
    h.t -= dt;
    if (h.state === 'away' && G.tv.loud > 0) h.t = Math.max(h.t, .9);
    if (h.state === 'look') {
      h.seen = Math.max(0, h.seen - dt);
      if (h.seen > 0) h.from = { ...paw.position };
      else if (Math.hypot(paw.position.x - h.from.x, paw.position.y - h.from.y) > 13) { // moved while watched
        h.state = 'bust'; h.t = 1.9; h.line = pick(SHOUTS); G.strikes++; G.wet = 3; G.chainT = 0; G.shake = 10; Snd.hey(); hud();
        return;
      }
    }
    if (h.t > 0) return;
    if (h.state === 'away') { h.state = 'warn'; h.t = Math.max(.5, .92 - keen * .06); Snd.hm(); }
    else if (h.state === 'warn') { h.state = 'look'; h.t = h.aww ? 1.5 : rnd(2.1, 1.05); h.seen = .2; h.from = { ...paw.position }; }
    else { const calm = h.aww; h.state = 'away'; h.t = calm ? 6.5 : rnd(5.4, 2.5) * .95 ** keen; h.aww = false; if (G.strikes >= 3) end(true); }
  }
  function meow() {
    if (G.mode !== 'play' || G.meow > 0) return;
    Snd.meow(); G.meow = 14; G.pops.push({ x: clamp(paw.position.x * .1, -40, 40), y: -240, t: 0, text: 'Meow', name: '' });
    if (G.h.state === 'away') { G.h.state = 'warn'; G.h.t = .55; G.h.aww = true; }
  }

  // ---- A round ----
  function play() {
    Snd.start(); G.items.forEach(b => Composite.remove(world, b));
    Object.assign(G, { mode: 'play', items: [], bits: [], pops: [], puddles: [], round: 0, time: 90, score: 0, strikes: 0, chain: 0, chainT: 0, bill: {}, wet: 0, glee: 0, meow: 0, tv: { loud: 0, next: 11 }, h: { state: 'away', t: 4.5, turn: 0 } });
    lay(0); $('menu').hidden = $('over').hidden = true; $('hud').hidden = $('meow').hidden = false; hud(); cv.focus?.();
  }
  function end(caught) {
    G.mode = 'over'; G.h.state = 'away'; const best = G.score > G.best; if (best) { G.best = G.score; save(); }
    Snd.bell();
    const rank = G.score < 100 ? 'Good kitty, on paper' : G.score < 900 ? 'Household nuisance' : G.score < 4000 ? 'Certified menace' : G.score < 20000 ? 'Small furry criminal' : 'Legend of the living room';
    $('verdict').textContent = caught ? 'Banished to the hallway' : 'Dinner time!'; $('rank').textContent = rank;
    const rows = Object.entries(G.bill).sort((a, b) => b[1].sum - a[1].sum);
    $('lines').replaceChildren(...(rows.length ? rows.map(([k, e]) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = ITEMS[k].name + (e.n > 1 ? ` x${e.n}` : ''); b.textContent = cash(e.sum); li.append(a, b); return li; }) : [Object.assign(document.createElement('li'), { textContent: 'Nothing. Not one thing. Are you a dog?' })]));
    $('total').textContent = cash(G.score); $('best').textContent = best ? 'Your worst behaviour yet' : `Personal worst: ${cash(G.best)}`;
    $('over').hidden = false; $('hud').hidden = $('meow').hidden = true; $('again').focus();
    G.brag = `I am a cat. I caused ${cash(G.score)} of damage before ${caught ? 'I got caught' : 'dinner'}. Rank: ${rank}.`;
  }
  function hud() {
    $('score').textContent = cash(G.score); $('time').textContent = `${Math.floor(Math.max(0, G.time) / 60)}:${String(Math.ceil(Math.max(0, G.time)) % 60).padStart(2, '0')}`; $('clock').classList.toggle('late', G.time < 11);
    [...$('strikes').children].forEach((s, i) => s.classList.toggle('used', i < G.strikes)); $('strikes').setAttribute('aria-label', `Sprayed ${G.strikes} of 3 times`);
    $('meow').disabled = G.meow > 0; $('meow').textContent = G.meow > 0 ? `Meow (${Math.ceil(G.meow)})` : 'Meow';
  }

  let lastSec = 0;
  function step(dt) {
    G.t += dt; for (const k of ['wet', 'glee', 'meow', 'chainT', 'settle']) G[k] = Math.max(0, G[k] - dt); G.shake *= .86;
    const { keys, want } = G, s = 9; if (keys.l) want.x -= s; if (keys.r) want.x += s; if (keys.u) want.y -= s; if (keys.d) want.y += s;
    want.x = clamp(want.x, -G.half - 26, G.half + 26); want.y = clamp(want.y, -285, -14);
    if (G.mode !== 'play') Object.assign(want, { x: 150 + Math.sin(G.t * .9) * 40, y: -96 + Math.sin(G.t * 1.7) * 14 });
    const stuck = G.h.state === 'bust', tx = stuck ? 60 : want.x, ty = stuck ? -60 : want.y, dx = (tx - paw.position.x) * .3, dy = (ty - paw.position.y) * .3, m = Math.hypot(dx, dy), q = m > 19 ? 19 / m : 1;
    paw.isSensor = G.mode !== 'play' || G.settle > 0; // hands off until everything has landed
    Body.setVelocity(paw, { x: dx * q, y: dy * q - engine.gravity.y * .28 });
    Engine.update(engine, 1000 / 60);
    for (const b of G.items) if (Math.abs(b.position.x) > G.half + 6) Body.setVelocity(b, { x: b.velocity.x * .82, y: b.velocity.y }); // past the edge: drop here, not next door
    for (const b of [...G.items]) if (b.doomed || b.position.y > FLOOR + 40) smash(b);
    for (const b of G.bits) { if (b.rest) continue; b.vy += .5; if (b.paper) { b.vx = b.vx * .96 + Math.sin(G.t * 5 + b.a) * .2; b.vy *= .9; } b.x += b.vx; b.y += b.vy; b.a += b.va; const lie = FLOOR + 4 + (b.va * 40 % 14); if (b.y > lie) { b.y = lie; b.vy *= -(b.hop ?? .32); b.vx *= b.hop ? .97 : .6; b.va *= .5; if (Math.abs(b.vy) < .7 && Math.abs(b.vx) < .25) b.rest = true; } }
    G.puddles.forEach(p => p.r = lerp(p.r, p.to, .06)); G.pops.forEach(p => p.t += dt); G.pops = G.pops.filter(p => p.t < 1.7);
    human(dt);
    if (G.mode === 'play') {
      G.time -= dt; const tv = G.tv; if (tv.loud > 0) { if ((tv.loud -= dt) <= 0) tv.next = rnd(17, 11); else if (G.t * 2 % 1 < dt * 2) Snd.boom(); } else if ((tv.next -= dt) <= 0 && G.h.state === 'away') tv.loud = 4.6;
      if (!G.items.length && !G.fill) { G.fill = 1.1; G.round++; const more = Math.max(2, 12 - G.round * 2); G.time += more; G.pops.push({ x: 0, y: -262, t: -.4, text: 'Table cleared!', name: `${more} more seconds` }); }
      if (G.fill && (G.fill -= dt) <= 0) { G.fill = 0; lay(G.round); }
      const sec = Math.ceil(G.time); if (sec !== lastSec) { lastSec = sec; if (sec <= 10 && sec > 0) Snd.tick(); hud(); }
      Snd.sneak(G.h.state === 'away', 1 + G.round * .06 + (G.time < 15 ? .25 : 0));
      if (G.time <= 0) end(false);
    } else if (G.fill) G.fill = 0;
  }

  function paint() {
    const { k, vw } = G, card = $('menu').getBoundingClientRect(), up = G.mode === 'menu' && innerWidth < 1000 ? Math.max(0, G.top + 26 - card.top / G.css) : 0; // lift the cat above the menu
    G.lift = lerp(G.lift ?? up, up, .15);
    g.setTransform(k, 0, 0, k, (vw / 2 + rnd(1, -1) * G.shake) * k, (G.top - G.lift + rnd(1, -1) * G.shake) * k);
    drawRoom(g, G); drawCat(g, G); drawTable(g, G);
    for (const p of G.puddles) dot(g, p.f, p.x, FLOOR + 9, p.r, p.r * .2);
    for (const b of G.items) { g.save(); g.translate(b.position.x, b.position.y); g.rotate(b.angle); g.translate(0, b.dy); ITEMS[b.kind].draw(g, G.t); g.restore(); }
    drawArm(g, G);
    for (const b of G.bits) { if (b.r) { dot(g, b.f, b.x, b.y - 2, b.r); dot(g, '#ffffff99', b.x - 1.6, b.y - 4, 1.6); continue; } g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.f; g.beginPath(); b.p.forEach(q => g.lineTo(...q)); g.fill(); if (b.paper) for (const y of [-3, 1, 5]) line(g, '#a9bccb', 1, -8, y, 8, y); g.restore(); }
    for (const p of G.pops) { if (p.t < 0) continue; const u = p.t / 1.7, z = p.big ? 48 : 34; g.globalAlpha = clamp((1 - u) * 3); g.save(); g.translate(p.x, p.y - 74 * (1 - (1 - u) ** 3)); g.scale(clamp(p.t * 9, .3), clamp(p.t * 9, .3)); g.lineJoin = 'round'; g.strokeStyle = '#1c2340'; g.lineWidth = 8; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${z}px "Titan One", Impact, sans-serif`; g.strokeText(p.text, 0, 0); g.fillStyle = '#ffd23f'; g.fillText(p.text, 0, 0); if (p.name) { g.font = '19px "Titan One", Impact, sans-serif'; g.lineWidth = 6; g.strokeText(p.name, 0, z * .82); g.fillStyle = '#fff'; g.fillText(p.name, 0, z * .82); } g.restore(); g.globalAlpha = 1; }
  }

  // ---- Hands ----
  const aim = e => { const r = cv.getBoundingClientRect(), y0 = e.pointerType === 'touch' ? 46 : 0; G.want.x = (e.clientX - r.left) / G.css - G.vw / 2; G.want.y = (e.clientY - r.top) / G.css - G.top - y0; }; // on touch the paw sits above the finger
  cv.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e.buttons) aim(e); });
  cv.addEventListener('pointerdown', e => { aim(e); try { cv.setPointerCapture(e.pointerId); } catch {} });
  const KEYS = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd' };
  addEventListener('keydown', e => { const k = KEYS[e.key]; if (G.mode === 'play' && k) { G.keys[k] = true; e.preventDefault(); } if (G.mode === 'play' && e.key === ' ') { e.preventDefault(); meow(); } });
  addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) G.keys[k] = false; });
  $('play').onclick = $('again').onclick = play; $('meow').onclick = meow;
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(G.brag); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Could not copy'; } setTimeout(() => $('copy').textContent = 'Copy my crimes', 1600); };
  $('mute').onclick = () => { Snd.mute(Snd.on); $('mute').textContent = Snd.on ? 'Mute' : 'Unmute'; };
  $('coats').append(...Object.entries(COATS).map(([id, c]) => { const b = document.createElement('button'); b.style.setProperty('--a', c.a); b.style.setProperty('--b', c.b); b.textContent = c.name; b.setAttribute('aria-pressed', id === G.coat); b.onclick = () => { G.coat = id; save(); [...$('coats').children].forEach(o => o.setAttribute('aria-pressed', o === b)); }; return b; }));

  let then = performance.now(), left = 0;
  function frame(ms) { left = Math.min(.1, left + (ms - then) / 1000); then = ms; while (left >= 1 / 60) { step(1 / 60); left -= 1 / 60; } paint(); requestAnimationFrame(frame); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) Snd.ctx?.suspend(); else Snd.ctx?.resume(); });
  new ResizeObserver(fit).observe(cv); fit(); lay(0); hud();
  self.game = { G, step, end }; // for testing
  requestAnimationFrame(frame);
}
