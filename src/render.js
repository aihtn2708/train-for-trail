// SVG string for one frame (used by the page for the first paint and by tests)
function svgFrame(ex, pose, cls) {
  const W = ex.W || 260, J = solve(pose, ex.view), s = shapes(J, ex, pose);
  const props = (ex.props || []).map(p => p.rect ? `<rect class="prop" x="${p.rect[0]}" y="${p.rect[1]}" width="${p.rect[2]}" height="${p.rect[3]}" rx="3"/>`
    : p.pad ? `<rect class="pad" x="${p.pad[0]}" y="${p.pad[1]}" width="${p.pad[2]}" height="${p.pad[3]}" rx="2"/>`
    : p.circ ? `<circle class="wheel" cx="${p.circ[0]}" cy="${p.circ[1]}" r="${p.circ[2]}"/>`
    : p.path ? `<path class="${p.cls || 'frame'}" d="${p.path}"/>`
    : `<line class="wall" x1="${p.line[0]}" y1="${p.line[1]}" x2="${p.line[2]}" y2="${p.line[3]}"/>`).join('');
  const m = a => a.map(d => `<path class="mus" d="${d}"/>`).join('');
  const dyn = s.dyn.map(([k, v]) => k === 'band' ? `<path class="rband" d="${v}"/>`
    : k === 'db' ? `<g class="db"><circle cx="${f1(v[0])}" cy="${f1(v[1])}" r="6"/><circle cx="${f1(v[0])}" cy="${f1(v[1])}" r="2.2" class="dbh"/></g>`
    : k === 'kb' ? `<path class="kb" d="M${f1(v[0] - 7)} ${f1(v[1])}a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z"/>`
    : k === 'pole' ? `<path class="pole" d="${v}"/>`
    : k === 'pack' ? `<path class="pack" d="${v}"/>`
    : k === 'rope' ? `<path class="rope" d="${v}"/>`
    : `<ellipse class="sdisc" cx="${f1(v[0])}" cy="${f1(G - 1.5)}" rx="9" ry="2.5"/>`).join('');
  return `<svg viewBox="0 -16 ${W} 216" class="${cls || ''}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">`
    + (ex.tilt ? `<g transform="rotate(${ex.tilt} 130 ${G})"><rect class="slope" x="-260" y="${G}" width="800" height="260"/>` : '')
    + `<line class="ground" x1="${ex.tilt ? -260 : 0}" y1="${G}" x2="${ex.tilt ? 540 : W}" y2="${G}"/>${props}`
    + `<path class="far" d="${s.farArm}${s.farLeg}"/>${m(s.mus.L)}`
    + `<path class="body" d="${s.torso}"/>${m(s.mus.C)}`
    + `<path class="body" d="${s.nearLeg}"/>${m(s.mus.R)}`
    + `<circle class="head" cx="${f1(s.head[0])}" cy="${f1(s.head[1])}" r="${SEG.head}"/>`
    + `<path class="body" d="${s.nearArm}"/>${dyn}${ex.tilt ? '</g>' : ''}</svg>`;
}
