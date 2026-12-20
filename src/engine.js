// ---------- Stick-figure animation engine ----------
// Angles in degrees. dir(0) points down the screen, dir(90) points right (the way the figure faces).
const SEG = { torso: 50, neck: 10, head: 10, ua: 30, fa: 29, th: 44, sh: 42, ft: 15 };
const rad = a => a * Math.PI / 180;
const deg = r => r * 180 / Math.PI;
const dir = a => [Math.sin(rad(a)), Math.cos(rad(a))];
const add = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s];
const ang = (a, b) => deg(Math.atan2(b[0] - a[0], b[1] - a[1]));
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

// Two-bone IK: returns absolute angles of the two bones from root toward target.
function ik(root, target, l1, l2, bend) {
  const d = Math.min(dist(root, target), l1 + l2 - 0.01);
  const phi = ang(root, target);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const al = deg(Math.acos(Math.max(-1, Math.min(1, c))));
  const a1 = phi + bend * al;
  const mid = add(root, dir(a1), l1);
  return [a1, ang(mid, target)];
}

// Pose -> joint positions in world coordinates.
// Pose fields: P [x,y] pelvis or N [x,y] neck; t torso lean; ha head angle (abs) or nk;
// legs LL/LR: [x,y,footAngle] ankle target, or {th,k,a}; arms AL/AR: [x,y] hand target, {u,e} absolute, {s,e} torso-relative
function solve(p, view) {
  const front = view === 'front';
  const ta = 180 - p.t, td = dir(ta);
  let P, N;
  if (p.N) { N = p.N; P = add(N, td, -SEG.torso); } else { P = p.P; N = add(P, td, SEG.torso); }
  const hd = p.ha != null ? p.ha : ta + (p.nk || 0);
  const perp = dir(ta + 90);
  const J = { P, N, head: add(N, dir(hd), SEG.neck + SEG.head), _td: td, _pp: perp };
  const hw = front ? 9 : 0, sw = front ? 14 : 0;
  for (const s of ['L', 'R']) {
    const sg = s === 'L' ? 1 : -1;
    const hip = add(P, perp, hw * sg);
    const sho = add(add(N, td, -3), perp, sw * sg);
    const leg = p['L' + s];
    let thA, shA, fA;
    if (Array.isArray(leg)) {
      const bend = front ? (s === 'L' ? -1 : 1) * (p.kb || 1) : 1;
      [thA, shA] = ik(hip, leg, SEG.th, SEG.sh, bend);
      fA = leg[2] != null ? leg[2] : shA + 90;
    } else {
      thA = leg.th; shA = thA - (leg.k || 0); fA = shA + 90 - (leg.a || 0);
    }
    let knee = add(hip, dir(thA), SEG.th), ankle = add(knee, dir(shA), SEG.sh);
    if (front) {
      // a bent knee points at the viewer: draw it on the hip-ankle line
      knee = add(hip, [ankle[0] - hip[0], ankle[1] - hip[1]], SEG.th / (SEG.th + SEG.sh));
      fA = shA + (s === 'L' ? -90 : 90);
    }
    const fd = dir(fA);
    const heel = add(ankle, fd, front ? 0 : -4), toe = add(ankle, fd, front ? 7 : SEG.ft);
    const arm = p['A' + s];
    let uA, fa;
    if (Array.isArray(arm)) {
      [uA, fa] = ik(sho, arm, SEG.ua, SEG.fa, arm[2] || -1);
    } else {
      uA = arm.u != null ? arm.u : (arm.s || 0) - p.t;
      fa = uA + (arm.e || 0);
    }
    const elb = add(sho, dir(uA), SEG.ua), hand = add(elb, dir(fa), SEG.fa);
    J['hip' + s] = hip; J['knee' + s] = knee; J['ankle' + s] = ankle; J['heel' + s] = heel; J['toe' + s] = toe;
    J['sho' + s] = sho; J['elb' + s] = elb; J['hand' + s] = hand;
    J['gA' + s] = add(add(P, td, 13), perp, hw * sg);
    J['gB' + s] = add(hip, dir(thA), 15);
    J['mid' + s] = add(hip, dir(thA), 22);
  }
  return J;
}

const f1 = n => Math.round(n * 10) / 10;
const pt = p => f1(p[0]) + ' ' + f1(p[1]);
function lens(a, b, sgn, w, from = 0.15, to = 0.85) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L * sgn, ny = dx / L * sgn;
  const p1 = [a[0] + dx * from, a[1] + dy * from], p2 = [a[0] + dx * to, a[1] + dy * to];
  const m = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
  const c1 = [m[0] + nx * w * 2.2, m[1] + ny * w * 2.2], c2 = [m[0] - nx * w * 0.5, m[1] - ny * w * 0.5];
  return `M${pt(p1)}Q${pt(c1)} ${pt(p2)}Q${pt(c2)} ${pt(p1)}Z`;
}

// Muscle highlight presets: [from, to, side(+1 back / -1 front for limbs), from%, to%]
const MUS = {
  quad: s => [['hip' + s, 'knee' + s, -1, .12, .9]],
  ham: s => [['hip' + s, 'knee' + s, 1, .2, .92]],
  glute: s => [['gA' + s, 'gB' + s, 1, 0, 1]],
  abd: s => [['gA' + s, 'mid' + s, s === 'L' ? 1 : -1, 0, 1]],
  gas: s => [['knee' + s, 'ankle' + s, 1, .08, .55]],
  sol: s => [['knee' + s, 'ankle' + s, 1, .35, .85]],
  tib: s => [['knee' + s, 'ankle' + s, -1, .1, .7]],
  core: () => [['P', 'N', 1, .1, .7]],
  back: () => [['P', 'N', -1, .05, .75]],
};

function shapes(J, ex, pose) {
  const leg = s => `M${pt(J['hip' + s])}L${pt(J['knee' + s])}L${pt(J['ankle' + s])}M${pt(J['heel' + s])}L${pt(J['toe' + s])}`;
  const arm = s => `M${pt(J['sho' + s])}L${pt(J['elb' + s])}L${pt(J['hand' + s])}`;
  const torso = ex.view === 'front'
    ? `M${pt(J.hipL)}L${pt(J.hipR)}M${pt(J.P)}L${pt(J.N)}M${pt(J.shoL)}L${pt(J.shoR)}`
    : `M${pt(J.P)}L${pt(J.N)}`;
  const mus = { L: [], R: [], C: [] };
  for (const m of ex.hl || []) {
    const [name, side] = m.split(':');
    const sides = side ? [side] : ['L', 'R'];
    for (const s of (name === 'core' || name === 'back') ? ['C'] : sides) {
      for (const [a, b, sg, fr, to] of MUS[name](s)) mus[s].push(lens(J[a], J[b], sg, 3.2, fr, to));
    }
  }
  const dyn = [];
  for (const d of ex.dyn || []) {
    if (d.db) dyn.push(['db', J[d.db]]);
    if (d.kb) { const a = J.handL, b = J.handR; dyn.push(['kb', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 7]]); }
    if (d.band) dyn.push(['band', `M${pt(J[d.band[0]])}L${pt(J[d.band[1]])}`]);
    if (d.disc) dyn.push(['disc', J[d.disc]]);
    if (d.pole) { const h = J[d.pole]; dyn.push(['pole', `M${pt(h)}L${pt([h[0] + (d.ahead || 16), G])}`]); }
    if (d.pack) { const a = add(add(J.P, J._td, 24), J._pp, 7), b = add(add(J.P, J._td, 44), J._pp, 7); dyn.push(['pack', `M${pt(a)}L${pt(b)}`]); }
    if (d.rope) {
      // rope swings round the body: control point below the feet at rp=0, over the head at rp=180
      const h = J.handR, r = rad((pose && pose.rp) || 0);
      const tip = [h[0] + Math.sin(r) * 50, h[1] + Math.cos(r) * 70 - (1 - Math.cos(r)) / 2 * 52];
      const m = [(h[0] + tip[0]) / 2, (h[1] + tip[1]) / 2], dx = tip[0] - h[0], dy = tip[1] - h[1], L = Math.hypot(dx, dy) || 1;
      const n = [-dy / L * 16, dx / L * 16];
      dyn.push(['rope', `M${pt(h)}Q${pt([m[0] + n[0], m[1] + n[1]])} ${pt(tip)}Q${pt([m[0] - n[0], m[1] - n[1]])} ${pt(h)}`]);
    }
  }
  return { farArm: arm('L'), farLeg: leg('L'), torso, nearLeg: leg('R'), nearArm: arm('R'), head: J.head, mus, dyn };
}

const ease = x => x < .5 ? 4 * x * x * x : 1 - ((-2 * x + 2) ** 3) / 2;
function lerp(a, b, k) {
  if (typeof a === 'number') return a + (b - a) * k;
  if (Array.isArray(a)) return a.map((v, i) => v == null ? v : lerp(v, b[i], k));
  if (a && typeof a === 'object') { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key] != null ? b[key] : a[key], k); return o; }
  return a;
}

// Fill each keyframe with the previous frame's values, so frames only list what changes.
function prep(ex) {
  if (ex._f) return ex;
  const base = { t: 0, LL: [0, 0, 90], LR: [0, 0, 90], AL: { u: 5, e: 10 }, AR: { u: 5, e: 10 } };
  let prev = base;
  ex._f = ex.frames.map(f => { const o = Object.assign({}, prev, f); prev = o; return o; });
  ex._f[0] = Object.assign({}, prev, ex.frames[0]);
  ex._f.forEach((f, i) => { if (f.N && f.P && !ex.frames[i].P) delete f.P; if (f.P && f.N && !ex.frames[i].N) delete f.N; });
  ex._seq = [];
  let T = 0;
  ex._f.forEach(f => { const d = f.d != null ? f.d : 900, h = f.h != null ? f.h : 250; ex._seq.push({ f, start: T, d, h }); T += d + h; });
  ex._T = T;
  return ex;
}

function poseAt(ex, ms) {
  prep(ex);
  const n = ex._f.length;
  let t = ms % ex._T;
  for (let i = 0; i < n; i++) {
    const s = ex._seq[i], prev = ex._f[(i - 1 + n) % n];
    if (t < s.start + s.d) {
      const r = (t - s.start) / s.d, k = ex.lin ? r : ease(r);
      return mix(prev, s.f, k);
    }
    if (t < s.start + s.d + s.h) return s.f;
  }
  return ex._f[n - 1];
}
function mix(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (key === 'd' || key === 'h') continue;
    const x = a[key], y = b[key];
    if (x == null || y == null) { o[key] = y != null ? y : x; continue; }
    o[key] = Array.isArray(x) !== Array.isArray(y) ? (k < 0.5 ? x : y) : lerp(x, y, k);
  }
  return o;
}
