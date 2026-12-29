// The living room. 0,0 is the middle of the table top; the floor is at FLOOR.
const FLOOR = 186;
const COATS = {
  ginger: { name: 'Ginger', a: '#ff9130', b: '#e56f16', c: '#fff1dc', eye: '#9be04a' },
  black: { name: 'Black', a: '#2c2a3a', b: '#1b1a26', c: '#454258', eye: '#ffd23f' },
  grey: { name: 'Grey', a: '#9aa4b8', b: '#78839a', c: '#fff', eye: '#5bc8f2' },
  calico: { name: 'White', a: '#fff8ee', b: '#f0b069', c: '#fff', eye: '#5bc8f2' },
};

function drawRoom(g, G) {
  const { vw, vh, top, t } = G, L = -vw / 2, R = vw / 2, U = -top;
  box(g, '#8fd3ee', L, U, vw, vh * 2);
  for (let y = 0, r = 0; y < top + 90; y += 54, r++) for (let x = L - (r % 2) * 40; x < R + 40; x += 80) { const Y = 60 - y; dot(g, '#a9def3', x, Y, 9, 7); for (const [a, b] of [[-9, -9], [-3, -14], [4, -14], [10, -9]]) dot(g, '#a9def3', x + a, Y + b, 3.2, 4); }
  box(g, '#fff', L, 78, vw, 18); box(g, '#d5e9f2', L, 92, vw, 4); box(g, '#f0b978', L, 96, vw, vh * 2); for (let i = 0; i < 5; i++) box(g, '#e2a660', L, 112 + i * i * 7 + i * 10, vw, 2);
  dot(g, '#e6568f', 0, FLOOR + 6, Math.min(vw * .46, 520), 44); dot(g, '#ff8db6', 0, FLOOR + 4, Math.min(vw * .43, 490), 37);

  // telly
  const x = Math.max(L + 140, -340), y = -238, loud = G.tv.loud > 0, f = t * 2 | 0;
  box(g, '#1c2340', x - 108, y - 66, 216, 136, 9); g.save(); g.beginPath(); g.rect(x - 99, y - 57, 198, 116); g.clip();
  if (loud) { const z = t * 9 | 0; box(g, z % 2 ? '#ff7a2b' : '#e8412f', x - 99, y - 57, 198, 116); const s = 50 + Math.sin(t * 20) * 9; g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 22; i++) { const a = i * Math.PI / 11 + z, r = i % 2 ? s * .62 : s * 1.12; g.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r); } g.fill(); g.save(); g.translate(x, y); g.rotate(-.1); words(g, '#1c2340', 41, 'BOOM', 0, 2); g.restore(); }
  else { box(g, ['#5bc8f2', '#ffd9a0', '#7fd1a8', '#c7b5f2'][(f >> 3) % 4], x - 99, y - 57, 198, 116); dot(g, '#2f8f55', x + 30, y + 74, 120, 44); const p = x - 34 + Math.sin(t * .8) * 24; box(g, '#e8412f', p - 13, y + 1, 26, 40, 9); dot(g, '#f3c49b', p, y - 11, 13); box(g, '#1c2340', p - 15, y - 29, 30, 9, 3); box(g, '#1c2340', p - 5, y - 9 + (f % 2) * 2, 10, 2 + (f % 2) * 4); }
  g.restore(); path(g, '#ffffff2e', `M${x - 99} ${y + 59}L${x - 30} ${y - 57}H${x + 10}L${x - 59} ${y + 59}z`);
  box(g, '#1c2340', x - 26, y + 70, 52, 8); box(g, '#b56a35', x - 125, y + 118, 250, 200); box(g, '#985526', x - 125, y + 118, 250, 9); for (const d of [-60, 60]) dot(g, '#ffd23f', x + d, y + 160, 5); box(g, '#1c2340', x - 8, y + 74, 16, 46); box(g, '#1c2340', x - 40, y + 112, 80, 7, 3);
  // pictures
  if (vw > 900 || top > 640) { const px = vw > 900 ? Math.min(R - 110, 470) : 30, py = vw > 900 ? -262 : -Math.min(top - 230, 430); box(g, '#fff', px - 48, py - 58, 96, 116, 3); box(g, '#ffd23f', px - 38, py - 48, 76, 96); path(g, COATS[G.coat].a, `M${px - 24} ${py + 48}V${py - 6}L${px - 26} ${py - 34}L${px - 9} ${py - 22}H${px + 9}L${px + 26} ${py - 34}L${px + 24} ${py - 6}V${py + 48}z`); for (const d of [-9, 9]) dot(g, '#1c2340', px + d, py - 5, 3); words(g, '#1c2340', 11, 'Good boy', px, py + 40); }

  sofa(g, G);
}

function sofa(g, G) {
  const { h, t } = G, x = Math.min(250, G.vw / 2 - 150), turn = h.turn, bounce = G.tv.loud > 0 ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 1.6) * 1.5, y = -146 - bounce - turn * 14;
  // human
  path(g, '#2f9c78', `M${x - 74} 40Q${x - 78} ${y + 50} ${x - 22} ${y + 40}H${x + 22}Q${x + 78} ${y + 50} ${x + 74} 40z`);
  box(g, turn > .5 ? '#f3c49b' : '#e0ac80', x - 13, y + 22, 26, 26);
  g.save(); g.translate(x, y); g.rotate(h.state === 'warn' ? Math.sin(t * 16) * .03 - .09 : 0);
  const face = h.state === 'bust' ? '#f58a6c' : '#f3c49b';
  for (const d of [-1, 1]) dot(g, face, d * 41, 4, 9, 11);
  dot(g, '#6b3d22', 0, -6, 45, 47); dot(g, face, 0, 2, 40, 41);
  g.save(); g.beginPath(); g.ellipse(0, 0, 42, 44, 0, 0, TAU); g.clip();
  const o = (1 - turn) * 88; // the face slides round into view
  dot(g, '#6b3d22', -o * .1 - turn * 96, 0, 58, 60); dot(g, '#6b3d22', o * .1 + turn * 96, 0, 58, 60); if (turn < .5) dot(g, '#6b3d22', 0, 0, 44, 46);
  g.translate(o, 0);
  if (turn > .1) {
    path(g, '#6b3d22', 'M-46-6Q-44-48 0-48T46-6Q30-26 8-24Q-20-20-46-6'); const angry = h.state === 'bust', aww = h.aww, sx = clamp((G.paw?.position.x - x || 0) / 60, -4, 4);
    for (const d of [-1, 1]) { dot(g, '#fff', d * 15, -2, 10, angry ? 10 : 7); dot(g, '#1c2340', d * 15 + sx, -1, 4.4); if (aww && !angry) { g.strokeStyle = '#6b3d22'; g.lineWidth = 4; g.beginPath(); g.arc(d * 15, -13, 8, Math.PI + .5, -.5); g.stroke(); } else line(g, '#6b3d22', 5, d * 5, angry ? -9 : -11, d * 25, angry ? -20 : -15); }
    dot(g, '#e0a57c', 0, 9, 5, 4); if (angry) { dot(g, '#5c1420', 0, 24, 12, 9); dot(g, '#fff', 0, 18, 9, 3); } else if (aww) { g.strokeStyle = '#8a3a2a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 17, 9, .3, Math.PI - .3); g.stroke(); } else line(g, '#8a3a2a', 4, -8, 23, 9, 21);
  }
  g.restore();
  for (let i = 0; i < 8; i++) { const a = Math.PI + (i + .5) * Math.PI / 8; dot(g, i % 2 ? '#6b3d22' : '#7d4a2b', Math.cos(a) * 38, -10 + Math.sin(a) * 36, 14); }
  g.restore();
  if (h.state === 'bust') { // spray bottle
    const bx = x - 92, by = y + 46; line(g, '#2f9c78', 22, x - 50, 0, bx + 6, by + 8); dot(g, '#f58a6c', bx + 4, by + 6, 13); path(g, '#5bc8f2', `M${bx - 16} ${by + 46}V${by + 4}Q${bx - 12} ${by - 8} ${bx - 4} ${by - 8}H${bx + 6}Q${bx + 14} ${by - 6} ${bx + 16} ${by + 4}V${by + 46}z`); box(g, '#fff', bx - 12, by + 14, 24, 14, 2); path(g, '#e8412f', `M${bx - 20} ${by - 24}H${bx + 12}V${by - 8}H${bx - 6}L${bx - 12} ${by - 14}H${bx - 20}z`);
    for (let i = 0; i < 16; i++) { const u = (t * 2.6 + i * .137) % 1; dot(g, '#dff6ff', lerp(bx - 22, 30, u) + Math.sin(i * 9) * 22 * u, lerp(by - 18, -120, u) + Math.cos(i * 7) * 34 * u, 3 + 3 * u); }
  }
  // sofa back hides everything below the shoulders
  box(g, '#2446b8', x - 185, -78, 370, 190, 26); box(g, '#2f59dc', x - 178, -84, 356, 170, 24); box(g, '#2446b8', x - 2, -66, 4, 150); for (const d of [-92, 92]) dot(g, '#2446b8', x + d, -18, 5); for (const d of [-1, 1]) { box(g, '#2446b8', x + d * 178 - 24, -44, 48, 160, 20); box(g, '#3d6cf0', x + d * 178 - 24, -48, 48, 26, 13); }
  if (h.state === 'away' && G.tv.loud <= 0) { path(g, '#e8412f', `M${x + 66} -84L${x + 72} -44H${x + 112}L${x + 118} -84z`); path(g, '#fff', `M${x + 80} -84L${x + 82} -44H${x + 90}L${x + 90} -84zM${x + 101} -84L${x + 99} -44H${x + 106}L${x + 111} -84z`); for (let i = 0; i < 9; i++) dot(g, i % 2 ? '#fff6d8' : '#ffe9a3', x + 70 + i * 5.6, -87 - (i * 5) % 9, 7); }
  const say = h.state === 'warn' ? ['Hm?', '#ffd23f'] : h.state === 'bust' ? [h.line, '#fff'] : h.state === 'look' && h.aww ? ['Aww', '#fff'] : null;
  if (say) { g.font = '26px "Titan One", Impact, sans-serif'; const w = Math.max(70, g.measureText(say[0]).width + 34), bx = Math.min(x + 20, G.vw / 2 - w / 2 - 12), by = y - 88; box(g, say[1], bx - w / 2, by - 25, w, 50, 18); path(g, say[1], `M${x + 4} ${by + 20}H${x + 34}L${x + 8} ${by + 42}z`); words(g, '#1c2340', 26, say[0], bx, by + 2); }
}

function drawCat(g, G) {
  const c = COATS[G.coat], { t } = G, px = G.paw?.position.x ?? 60, lean = clamp(px * .11, -36, 36), scared = G.h.state === 'look' || G.h.state === 'warn', wet = G.wet > 0, glee = G.glee > 0 && !scared;
  const sw = Math.sin(t * (scared ? 1 : 3.4)) * (scared ? 5 : 20), breathe = Math.sin(t * 2.4) * 1.5; // tail
  g.strokeStyle = c.a; g.lineWidth = 21; g.lineCap = 'round'; g.beginPath(); g.moveTo(-64, 10); g.quadraticCurveTo(-142, 6, -128 + sw * .5, -58); g.quadraticCurveTo(-120 + sw, -96, -146 + sw * 1.4, -112); g.stroke(); g.strokeStyle = c.b; g.beginPath(); g.moveTo(-139 + sw * 1.25, -105); g.lineTo(-146 + sw * 1.4, -112); g.stroke();
  path(g, c.a, 'M-78 30Q-84-62-34-92H34Q84-62 78 30z'); path(g, c.c, 'M-32 30Q-40-46 0-62Q40-46 32 30z'); for (const d of [-1, 1]) for (const y of [-34, -14, 6]) line(g, c.b, 8, d * 72, y, d * 54, y - 5);

  g.save(); g.translate(lean, -138 + breathe + (scared ? -8 : 0)); g.rotate(lean * .004 + (glee ? Math.sin(t * 18) * .05 : 0));
  for (const d of [-1, 1]) { const flat = wet ? 26 : 0; path(g, c.a, `M${d * 22} -44L${d * (56 + flat * .6)} ${-86 + flat * 1.6}L${d * 64} -16z`); path(g, '#ff9fb2', `M${d * 34} -46L${d * (52 + flat * .5)} ${-72 + flat * 1.5}L${d * 56} -30z`); }
  dot(g, c.a, 0, 0, 68, 57); for (const x of [-15, 0, 15]) line(g, c.b, 8, x, -54, x * .8, -36); for (const d of [-1, 1]) for (const y of [2, 16]) line(g, c.b, 7, d * 65, y, d * 50, y);
  dot(g, c.c, -13, 23, 21, 17); dot(g, c.c, 13, 23, 21, 17);
  const lx = scared ? 0 : clamp((px - lean) / 40, -6, 6), ly = scared ? -3 : clamp(((G.paw?.position.y ?? 0) + 140) / 30, -4, 6);
  for (const d of [-1, 1]) {
    const x = d * 27;
    if (glee || wet) { g.strokeStyle = '#1c2340'; g.lineWidth = 5; g.beginPath(); wet ? (g.moveTo(x - 13, -7), g.lineTo(x + 13, -3 - d * 4)) : g.arc(x, 0, 13, Math.PI + .35, -.35); g.stroke(); continue; }
    dot(g, '#fff', x, -4, 19, 19); dot(g, c.eye, x, -4, 17); dot(g, '#14121f', x + lx, -4 + ly, scared ? 13.5 : 7, scared ? 13.5 : 14); dot(g, '#fff', x + lx - 4, -9 + ly, scared ? 5 : 3); if (scared) dot(g, '#fff', x + lx + 5, 1 + ly, 2.6);
    else { g.save(); g.beginPath(); g.ellipse(x, -4, 20, 20, 0, 0, TAU); g.clip(); g.translate(x, -14); g.rotate(d * .3); box(g, c.a, -26, -26, 52, 24); line(g, c.b, 3, -22, -2, 22, -2); g.restore(); } // scheming eyelids
  }
  path(g, '#ff7f96', 'M-7 10H7L0 18z'); g.strokeStyle = '#1c2340'; g.lineWidth = 3; g.beginPath(); if (scared) g.arc(0, 28, 5, 0, TAU); else if (wet) g.arc(0, 36, 10, Math.PI + .4, -.4); else { g.arc(-8, 19, 8, .2, Math.PI - .4); g.moveTo(16, 21); g.arc(8, 19, 8, .2, Math.PI - .2); } g.stroke();
  for (const d of [-1, 1]) for (const a of [-5, 3, 11]) line(g, '#ffffffcc', 2, d * 34, 20 + a * .4, d * 78, 14 + a * 1.4);
  if (scared) { g.strokeStyle = '#ffd23f'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, -86 + Math.sin(t * 4) * 2, 32, 8, 0, 0, TAU); g.stroke(); }
  if (wet) for (let i = 0; i < 7; i++) { const u = (t * 1.3 + i * .15) % 1; path(g, '#5bc8f2', `M${-60 + i * 20 | 0} ${-30 + u * 90 | 0}q-5 9 0 12q5-3 0-12`); }
  g.restore();
}

function drawArm(g, G) {
  const c = COATS[G.coat], p = G.paw.position, side = p.x < 0 ? -1 : 1, sx = side * 48, sy = -34, mx = (sx + p.x) / 2, my = Math.min(sy, p.y) - 34 - Math.max(0, 190 - Math.abs(p.x - sx)) * .12;
  for (const [w, f] of [[39, c.b], [33, c.a]]) { g.strokeStyle = f; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, p.x - side * 8, p.y); g.stroke(); }
  dot(g, c.b, p.x, p.y + 1.5, 26, 24); dot(g, c.c, p.x, p.y, 24, 22); for (const d of [-8, 1, 10]) line(g, c.b, 2.5, p.x + d * side + side * 4, p.y + 7, p.x + d * side + side * 5, p.y + 17);
}

function drawTable(g, G) {
  const w = G.half;
  for (const d of [-1, 1]) { path(g, '#d98f4e', `M${d * (w - 40)} 20H${d * (w - 14)}L${d * (w - 22)} ${FLOOR}H${d * (w - 34)}z`); }
  dot(g, '#a8325f55', 0, FLOOR + 2, w * .92, 13); box(g, '#fff', -w, 0, w * 2, 15, 5); // cloth
  g.save(); g.beginPath(); g.moveTo(-w, 6); g.lineTo(w, 6); g.lineTo(w, 62); const n = Math.round(w / 21); for (let i = n; i > 0; i--) { const x = lerp(-w, w, i / n), s = w * 2 / n; g.quadraticCurveTo(x - s / 2, 82, x - s, 62); } g.closePath(); g.clip();
  box(g, '#fff', -w, 0, w * 2, 90); g.fillStyle = '#e8412f88'; for (let x = -Math.ceil(w / 40) * 40; x < w; x += 40) g.fillRect(x, 6, 20, 84); for (let y = 12; y < 90; y += 40) g.fillRect(-w, y, w * 2, 20); box(g, '#1c234022', -w, 6, w * 2, 5); g.restore();
  box(g, '#fff', -w - 3, -1, w * 2 + 6, 11, 5); box(g, '#dfe7f2', -w - 3, 7, w * 2 + 6, 3.5, 2);
}
