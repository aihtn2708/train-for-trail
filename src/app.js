const root = document.documentElement;
const L2 = o => `<span class="en">${o.en}</span><span class="vi">${o.vi}</span>`;
const MUSN = {
  quad: { en: 'Quads', vi: 'Cơ tứ đầu' }, glute: { en: 'Glutes', vi: 'Cơ mông' }, ham: { en: 'Hamstrings', vi: 'Đùi sau' },
  calf: { en: 'Calves', vi: 'Bắp chân' }, abd: { en: 'Hip abductors', vi: 'Cơ dạng hông' }, core: { en: 'Core', vi: 'Cơ lõi' },
  foot: { en: 'Ankle & shin', vi: 'Cổ chân & ống chân' }, heart: { en: 'Heart & lungs', vi: 'Tim phổi' },
};
const EQN = {
  bw: { en: 'Bodyweight', vi: 'Không dụng cụ' }, db: { en: 'Dumbbell / kettlebell', vi: 'Tạ đơn / tạ ấm' }, band: { en: 'Mini band', vi: 'Dây mini band' },
  box: { en: 'Box / bench / step', vi: 'Bục / ghế / bậc' }, slide: { en: 'Slider / towel', vi: 'Đĩa trượt / khăn' }, anchor: { en: 'Partner / anchor', vi: 'Bạn tập / điểm neo' },
  hill: { en: 'Hill or treadmill', vi: 'Đồi dốc / máy chạy' }, rope: { en: 'Jump rope', vi: 'Dây nhảy' }, cardio: { en: 'Bike / cardio machine', vi: 'Xe đạp / máy tập' },
};
const LVN = { 1: { en: 'Beginner', vi: 'Cơ bản' }, 2: { en: 'Intermediate', vi: 'Trung bình' }, 3: { en: 'Advanced', vi: 'Nâng cao' } };
const LBL = {
  why: { en: 'Why it matters on the trail', vi: 'Vì sao cần cho trail' }, how: { en: 'How to do it', vi: 'Cách tập' },
  dose: { en: 'Dose', vi: 'Liều lượng' }, cue: { en: 'Coach’s cue', vi: 'Lưu ý' }, prog: { en: 'Easier / harder', vi: 'Dễ hơn / khó hơn' },
  front: { en: 'Front view', vi: 'Nhìn chính diện' },
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const D = { id: null, sheet: false, entry: false, item: null };
// ----- anonymous counter: sends only an event name, an exercise id and the page language.
// No cookies, no user id, no device details; the server stores no IP address. Off on previews and when the browser asks not to be tracked.
const TRACK_ON = location.protocol === 'https:' && !/claude|anthropic|localhost|127\.0\.0\.1/.test(location.hostname) && !(navigator.globalPrivacyControl || navigator.doNotTrack === '1');
const tracked = new Map();
function track(e, x = '') {
  if (!TRACK_ON || !navigator.sendBeacon) return;
  const k = e + ':' + x, now = Date.now();
  if (now - (tracked.get(k) || 0) < 10000) return; // ignore repeats within 10 s
  tracked.set(k, now);
  try { navigator.sendBeacon('api/e', new Blob([JSON.stringify({ e, x, l: document.documentElement.dataset.lang === 'vi' ? 'vi' : 'en' })], { type: 'text/plain' })); } catch (err) {}
}
const both = (o, k) => ({ en: esc(o.en[k]), vi: esc(o.vi[k]) });

// ----- heart-rate zones: %HRmax, or Karvonen (% of heart-rate reserve) when resting HR is known
const ZN = [
  { en: 'Recovery', vi: 'Hồi phục', tk: { en: 'Very easy, full conversation', vi: 'Rất nhẹ, nói chuyện thoải mái' }, use: { en: 'Warm-ups, recovery days, easy cycling', vi: 'Khởi động, ngày hồi phục, đạp xe nhẹ' } },
  { en: 'Aerobic base', vi: 'Nền tảng hiếu khí', tk: { en: 'Easy, you can talk in sentences', vi: 'Nhẹ, vẫn nói được trọn câu' }, use: { en: 'Most running, long runs, hiking', vi: 'Phần lớn buổi chạy, chạy dài, leo dốc' } },
  { en: 'Tempo', vi: 'Tempo', tk: { en: 'Moderate, short sentences', vi: 'Vừa, chỉ nói được câu ngắn' }, use: { en: 'Steady climbs, stair intervals', vi: 'Leo dốc đều, leo cầu thang theo hiệp' } },
  { en: 'Threshold', vi: 'Ngưỡng', tk: { en: 'Hard, a few words at a time', vi: 'Nặng, chỉ nói vài từ' }, use: { en: 'Tempo blocks, hill repeats', vi: 'Đoạn tempo, chạy lặp lên dốc' } },
  { en: 'VO2max', vi: 'VO2max', tk: { en: 'Very hard, no talking', vi: 'Rất nặng, không nói được' }, use: { en: '4 × 4 min intervals, short hills', vi: 'Interval 4 × 4 phút, dốc ngắn' } },
];
const ZB = [50, 60, 70, 80, 90, 100];
let HR = (() => { try { return JSON.parse(localStorage.getItem('tsl-hr')) || {}; } catch (e) { return {}; } })();
function zoneTable(h) {
  const age = +h.age || 35, max = +h.max || Math.round(208 - 0.7 * age), rest = +h.rest || 0;
  const at = pc => Math.round(rest ? rest + (max - rest) * pc / 100 : max * pc / 100);
  return { max, rest, karvonen: !!rest, z: ZN.map((_, i) => [at(ZB[i]), at(ZB[i + 1]) - (i < 4 ? 1 : 0)]) };
}
const hasHR = () => !!(+HR.age || +HR.max);
const zLabel = zs => {
  const t = zoneTable(HR), a = zs[0], b = zs[zs.length - 1];
  return `Z${a}${b !== a ? '–' + b : ''}` + (hasHR() ? ` · ${t.z[a - 1][0]}–${t.z[b - 1][1]} bpm` : '');
};

// ----- language
const setLang = l => {
  root.dataset.lang = l; root.lang = l;
  for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.l === l));
  try { localStorage.setItem('tsl-lang', l); } catch (e) {}
  try { fSummary(); } catch (e) {}
  const q = document.getElementById('q'); if (q) q.placeholder = l === 'vi' ? 'Tìm bài tập…' : 'Search exercises…';
};
setLang(root.dataset.lang === 'vi' ? 'vi' : 'en');
for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => setLang(b.dataset.l));

// ----- exercise list (compact rows) and one detail view: a column on wide screens, a sheet on smaller ones
const SPK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path d="M11 5.2a4 4 0 0 1 0 5.6M12.8 3.4a6.5 6.5 0 0 1 0 9.2" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>';
const pauseIco = '<svg class="pause" viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor"/></svg><svg class="play" viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>';
const PLUS = '<svg viewBox="0 0 16 16" class="off" aria-hidden="true"><path d="M7 2h2v5h5v2H9v5H7V9H2V7h5z" fill="currentColor"/></svg><svg viewBox="0 0 16 16" class="on" aria-hidden="true"><path d="M6 11.2 2.8 8 1.4 9.4 6 14l9-9-1.4-1.4z" fill="currentColor"/></svg>';
const thumbs = {};
const thumb = id => thumbs[id] || (thumbs[id] = svgFrame(POSES[id], prep(POSES[id])._f[1] || POSES[id]._f[0]));
const ztagOf = x => x.z ? `<span class="ztag z${x.z[x.z.length - 1]}" data-z="${x.z.join(',')}">${zLabel(x.z)}</span>` : '';
const row = x => `<article class="row" id="ex-${x.id}" data-id="${x.id}">
  <button type="button" class="rmain" data-open="${x.id}"><span class="rth">${thumb(x.id)}</span><span class="rtx"><b>${L2(both(x, 'n'))}</b><span class="rmeta">${ztagOf(x)}${x.mus.slice(0, 2).map(m => `<span class="tag m">${L2(MUSN[m])}</span>`).join('')}<span class="tag l">${L2(LVN[x.lv])}</span></span><small>${L2(both(x, 'd'))}</small></span></button>
  <button type="button" class="radd" data-add="${x.id}" aria-pressed="false" aria-label="Add to combo: ${esc(x.en.n)}">${PLUS}</button>
</article>`;
const card = x => {
  const ex = POSES[x.id];
  const steps = x.en.s.map((s, i) => `<li>${L2({ en: esc(s), vi: esc(x.vi.s[i]) })}</li>`).join('');
  return `<article class="card" id="card-${x.id}" data-id="${x.id}">
    <button type="button" class="stage" aria-pressed="false" aria-label="Play or pause animation: ${esc(x.en.n)}">
      ${svgFrame(ex, prep(ex)._f[1] || ex._f[0])}
      ${ex.view === 'front' ? `<span class="vlabel">${L2(LBL.front)}</span>` : ''}
      <span class="pp">${pauseIco}</span>
    </button>
    <div class="cbody">
      <div class="ctitle"><h3>${L2(both(x, 'n'))}</h3><button type="button" class="listen" id="say-${x.id}" data-say="${x.id}" aria-pressed="false" aria-label="Listen to instructions">${SPK}<span>${L2({ en: 'Listen', vi: 'Nghe' })}</span></button></div>
      <div class="tags">${x.z ? `<span class="ztag z${x.z[x.z.length - 1]}" data-z="${x.z.join(',')}">${zLabel(x.z)}</span>` : ''}${x.mus.map(m => `<span class="tag m">${L2(MUSN[m])}</span>`).join('')}${x.eq.map(e => `<span class="tag">${L2(EQN[e])}</span>`).join('')}<span class="tag l">${L2(LVN[x.lv])}</span></div>
      <div><span class="lbl">${L2(LBL.how)}</span><ol>${steps}</ol></div>
      <p class="dose"><span class="lbl">${L2(LBL.dose)}</span>${L2(both(x, 'd'))}</p>
      <button type="button" class="mbtn" id="more-${x.id}" aria-expanded="false" aria-controls="moreb-${x.id}">${L2({ en: 'Why it helps, cues, easier or harder', vi: 'Vì sao cần, lưu ý, dễ hơn / khó hơn' })}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>
      <div class="more" id="moreb-${x.id}" inert><div>
      <p><span class="lbl">${L2(LBL.why)}</span>${L2(both(x, 'w'))}</p>
      <p class="cue"><span class="lbl">${L2(LBL.cue)}</span>${L2(both(x, 'c'))}</p>
      <p class="prog"><span class="lbl">${L2(LBL.prog)}</span>${L2(both(x, 'p'))}</p>
      </div></div>
      <button type="button" class="add" id="add-${x.id}" data-add="${x.id}" aria-pressed="false"><svg viewBox="0 0 16 16" class="off"><path d="M7 2h2v5h5v2H9v5H7V9H2V7h5z" fill="currentColor"/></svg><svg viewBox="0 0 16 16" class="on"><path d="M6 11.2 2.8 8 1.4 9.4 6 14l9-9-1.4-1.4z" fill="currentColor"/></svg>${L2({ en: '<span class="off">Add to combo</span><span class="on">In your combo</span>', vi: '<span class="off">Thêm vào combo</span><span class="on">Đã có trong combo</span>' })}</button>
    </div></article>`;
};
// desktop and tablet: the original grid of full cards; phones: compact rows that open a sheet
for (const sec of document.querySelectorAll('.sec')) {
  const list = EX.filter(x => x.sec === sec.dataset.sec);
  const g = sec.querySelector('.grid'); g.innerHTML = list.map(card).join('');
  g.insertAdjacentHTML('afterend', `<div class="rows">${list.map(row).join('')}</div>`);
}
document.getElementById('library').addEventListener('click', ev => {
  const b = ev.target.closest('.mbtn'); if (!b) return;
  const open = b.getAttribute('aria-expanded') !== 'true', box = document.getElementById(b.getAttribute('aria-controls'));
  b.setAttribute('aria-expanded', String(open)); box.classList.toggle('open', open); box.inert = !open;
  if (open) track('view', b.closest('.card').dataset.id);
});
const detailHTML = x => {
  const ex = POSES[x.id];
  const steps = x.en.s.map((s, i) => `<li>${L2({ en: esc(s), vi: esc(x.vi.s[i]) })}</li>`).join('');
  return `<button type="button" class="dstage" id="dstage" aria-pressed="false" aria-label="Play or pause animation: ${esc(x.en.n)}">${svgFrame(ex, prep(ex)._f[1] || ex._f[0])}${ex.view === 'front' ? `<span class="vlabel">${L2(LBL.front)}</span>` : ''}<span class="pp">${pauseIco}</span></button>
  <p class="dhint">${L2({ en: 'Tap to pause · swipe for the next exercise', vi: 'Chạm để dừng · vuốt để sang bài khác' })}</p>
  <div class="dinfo">
    <div class="dtitle"><h2 id="dname">${L2(both(x, 'n'))}</h2><button type="button" class="listen" data-say="${x.id}" aria-pressed="false" aria-label="Listen to instructions">${SPK}<span>${L2({ en: 'Listen', vi: 'Nghe' })}</span></button></div>
    <div class="tags">${ztagOf(x)}${x.mus.map(m => `<span class="tag m">${L2(MUSN[m])}</span>`).join('')}${x.eq.map(e => `<span class="tag">${L2(EQN[e])}</span>`).join('')}<span class="tag l">${L2(LVN[x.lv])}</span><button type="button" class="chip" data-slow aria-pressed="${speed !== 1}">${L2({ en: 'Slow motion', vi: 'Chậm lại' })}</button></div>
    <div><span class="lbl">${L2(LBL.how)}</span><ol>${steps}</ol></div>
    <p class="dose"><span class="lbl">${L2(LBL.dose)}</span>${L2(both(x, 'd'))}${x.z ? ` <a class="zlink" href="#zones">${L2({ en: 'Find your heart-rate zones', vi: 'Xem vùng nhịp tim của bạn' })} →</a>` : ''}</p>
    <p><span class="lbl">${L2(LBL.why)}</span>${L2(both(x, 'w'))}</p>
    <p class="cue"><span class="lbl">${L2(LBL.cue)}</span>${L2(both(x, 'c'))}</p>
    <p class="prog"><span class="lbl">${L2(LBL.prog)}</span>${L2(both(x, 'p'))}</p>
  </div>`;
};
const detailFoot = x => `<button type="button" class="add" data-add="${x.id}" aria-pressed="false">${PLUS}${L2({ en: '<span class="off">Add to combo</span><span class="on">In your combo · tap to remove</span>', vi: '<span class="off">Thêm vào combo</span><span class="on">Đã có trong combo · chạm để bỏ</span>' })}</button>`;

// ----- filters and search (muscle and equipment filters are remembered on this device)
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const F = Object.assign({ m: 'all', e: 'all' }, store.get('tsl-filt', {}), { q: '' });
if (F.m !== 'all' && !MUSN[F.m]) F.m = 'all';
if (F.e !== 'all' && !EQN[F.e]) F.e = 'all';
// muscle and equipment chips (one row each, scroll sideways)
const chips = (id, key, map) => {
  const row = document.getElementById(id);
  row.innerHTML = [['all', { en: 'All', vi: 'Tất cả' }], ...Object.entries(map)]
    .map(([k, v]) => `<button type="button" class="chip" id="${key}-${k}" data-k="${k}" aria-pressed="${k === F[key]}">${L2(v)}</button>`).join('');
  row.addEventListener('click', ev => {
    const b = ev.target.closest('.chip'); if (!b) return;
    F[key] = b.dataset.k;
    for (const c of row.querySelectorAll('.chip')) c.setAttribute('aria-pressed', String(c === b));
    store.set('tsl-filt', { m: F.m, e: F.e });
    apply();
  });
};
chips('fm', 'm', MUSN);
chips('fe', 'e', EQN);
document.getElementById('fclear').addEventListener('click', () => clearFilters());
const countEl = document.getElementById('count');
const fBox = document.querySelector('.filters');
// search ignores Vietnamese accents, so "cau thang" finds "cầu thang"
const fold = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const hay = Object.fromEntries(EX.map(x => [x.id, fold([x.en.n, x.vi.n, ...x.mus.flatMap(m => [MUSN[m].en, MUSN[m].vi]), ...x.eq.flatMap(e => [EQN[e].en, EQN[e].vi])].join(' '))]));
const qEl = document.getElementById('q');
setLang(root.dataset.lang === 'vi' ? 'vi' : 'en');
qEl.addEventListener('input', () => { F.q = qEl.value; apply(); });
const visibleIds = () => EX.filter(x => !document.getElementById('ex-' + x.id).hidden).map(x => x.id);
function apply() {
  let n = 0; const words = fold(F.q).split(/\s+/).filter(Boolean);
  for (const x of EX) {
    const ok = (F.m === 'all' || x.mus.includes(F.m)) && (F.e === 'all' || x.eq.includes(F.e)) && words.every(w => hay[x.id].includes(w));
    document.getElementById('ex-' + x.id).hidden = !ok; document.getElementById('card-' + x.id).hidden = !ok;
    if (ok) n++;
  }
  for (const sec of document.querySelectorAll('.sec')) sec.hidden = !sec.querySelector('.row:not([hidden])');
  document.getElementById('empty').hidden = n > 0;
  countEl.innerHTML = L2({ en: `${n} of ${EX.length} exercises`, vi: `${n} / ${EX.length} bài tập` });
  const act = F.m !== 'all' || F.e !== 'all' || !!F.q.trim();
  document.getElementById('fclear').hidden = !act; fBox.classList.toggle('active', act);
  if (typeof fSummary === 'function' && document.getElementById('fsum')) try { fSummary(); } catch (e) {}
  updateDetailNav();
}
function clearFilters() {
  F.m = F.e = 'all'; F.q = ''; qEl.value = '';
  for (const c of document.querySelectorAll('#fm .chip, #fe .chip')) c.setAttribute('aria-pressed', String(c.dataset.k === 'all'));
  store.set('tsl-filt', { m: 'all', e: 'all' }); apply();
}
apply();

// section intros are clamped to two lines on phones; tap to read the rest
for (const p of document.querySelectorAll('.sechead p')) {
  p.tabIndex = 0;
  const t = () => p.classList.toggle('open');
  p.addEventListener('click', t); p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); t(); } });
}

// ----- views (heart-rate zones, plan, reference, more) open only when chosen; the main screen is combo + exercises
const VIEWS = ['plan', 'refs', 'more'];
// old links: #zones, #why and #sources all open Reference, scrolled to the right part
const REF_AT = { zones: 'hrzones', hrzones: 'hrzones', sources: 'sources', why: null };
const wide = matchMedia('(min-width:900px)'), phone = matchMedia('(max-width:899px)');
let viewFocus = null;
const lockScroll = () => { document.body.style.overflow = (document.querySelector('.view.open') || D.sheet || !document.getElementById('player').hidden) ? 'hidden' : ''; };
function showView(id) {
  for (const v of VIEWS) {
    const el = document.getElementById(v), on = v === id;
    el.classList.toggle('open', on); el.setAttribute('aria-hidden', String(!on)); el.inert = !on;
  }
  if (id) { viewFocus = viewFocus || document.activeElement; setTimeout(() => { const b = document.querySelector(`#${id} .vback`); if (b && b.offsetParent) b.focus(); }, 60); }
  else if (viewFocus) { if (viewFocus.focus && !phone.matches) viewFocus.focus(); viewFocus = null; }
  lockScroll(); syncTabs(); if (typeof fbarUpdate === 'function') fbarUpdate();
}
function route(ev) {
  const h = location.hash.slice(1);
  if (h.startsWith('ex-') && byId[h.slice(3)]) {
    showView(null);
    if (ev) D.entry = true; // reached by navigation, so Back closes the sheet
    return openDetail(h.slice(3), { route: true, keep: !ev });
  }
  if (D.sheet) closeDetail({ route: true });
  const v = h in REF_AT ? 'refs' : h;
  showView(VIEWS.includes(v) ? v : null);
  if (REF_AT[h]) setTimeout(() => document.getElementById(REF_AT[h]).scrollIntoView({ block: 'start' }), 450);
}
function closeView() {
  const h = location.hash.slice(1);
  if (VIEWS.includes(h) || h in REF_AT) history.replaceState(null, '', location.pathname + location.search);
  showView(null);
}
for (const v of VIEWS) document.getElementById(v).inert = true;
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-rjump]'); if (!a) return;
  ev.preventDefault(); document.getElementById(a.dataset.rjump).scrollIntoView({ block: 'start', behavior: 'smooth' });
});
document.addEventListener('click', ev => { if (ev.target.closest('[data-close-view]')) closeView(); });
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('.view.open') && document.getElementById('player').hidden) closeView(); });

// ----- phone tabs: Combo and Exercises are screens of the main page; Zones, Plan and More are views
const TABS = ['combo', 'library'];
const tabScroll = {};
function setTab(t, opts = {}) {
  const prev = document.body.dataset.tab;
  if (prev && prev !== t) tabScroll[prev] = scrollY;
  document.body.dataset.tab = t; store.set('tsl-tab', t);
  if (prev !== t && !opts.keepScroll) scrollTo({ top: tabScroll[t] || 0, behavior: 'instant' });
  syncTabs(); if (typeof fbarUpdate === 'function') fbarUpdate();
}
function syncTabs() {
  const v = document.querySelector('.view.open');
  const cur = v ? (v.id === 'refs' ? 'more' : v.id) : document.body.dataset.tab;
  for (const b of document.querySelectorAll('[data-nav]')) { if (b.dataset.nav === cur) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
}
document.body.dataset.tab = TABS.includes(store.get('tsl-tab', 'library')) ? store.get('tsl-tab', 'library') : 'library';
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-nav]'); if (!b) return;
  const t = b.dataset.nav;
  if (TABS.includes(t)) {
    const again = !document.querySelector('.view.open') && document.body.dataset.tab === t;
    closeView(); if (D.sheet) closeDetail();
    if (again) scrollTo({ top: 0, behavior: 'smooth' }); else setTab(t);
  } else {
    if (D.sheet) closeDetail();
    if (location.hash === '#' + t) return;
    if (document.querySelector('.view.open')) history.replaceState(null, '', '#' + t), route(); else location.hash = t;
  }
});
// links to the main screen close any open view first
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-go-main]'); if (!a) return;
  ev.preventDefault(); closeView();
  setTab('library', { keepScroll: true });
  const t = document.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ block: 'start' });
});

// ----- exercise detail
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dEl = document.getElementById('detail'), dBody = document.getElementById('dbody'), dFoot = document.getElementById('dfoot'), dSheet = dEl.querySelector('.dsheet');
function renderDetail(id) {
  const x = byId[id]; D.id = id;
  dBody.innerHTML = detailHTML(x); dFoot.innerHTML = detailFoot(x); dBody.scrollTop = 0;
  const st = document.getElementById('dstage');
  D.item = { id, ex: POSES[id], svg: st.querySelector('svg'), st, paused: reduce, t: 0 };
  st.setAttribute('aria-pressed', String(D.item.paused));
  st.addEventListener('click', () => { if (swipe.moved) return; D.item.paused = !D.item.paused; st.setAttribute('aria-pressed', String(D.item.paused)); });
  for (const r of document.querySelectorAll('.row.sel')) r.classList.remove('sel');
  const r = document.getElementById('ex-' + id); r.classList.add('sel');
  for (const b of dFoot.querySelectorAll('[data-add]')) b.setAttribute('aria-pressed', String(combo.includes(id)));
  if (VO.busy) stopVoice();
  store.set('tsl-sel', id); updateDetailNav();
}
function updateDetailNav() {
  if (!D.id) return;
  const ids = visibleIds(), k = ids.indexOf(D.id);
  document.getElementById('dprev').disabled = k <= 0;
  document.getElementById('dnext').disabled = k < 0 || k >= ids.length - 1;
  document.getElementById('dpos').textContent = k < 0 ? '' : `${k + 1} / ${ids.length}`;
}
function openDetail(id, opts = {}) {
  if (!byId[id]) return;
  if (document.getElementById('ex-' + id).hidden && !opts.keep) clearFilters();
  if (wide.matches) { // desktop: scroll to the exercise card and highlight it
    const el = document.getElementById('card-' + id);
    requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
    el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1800);
    return;
  }
  renderDetail(id);
  if (!opts.route) {
    if (D.sheet) history.replaceState(null, '', '#ex-' + id);
    else { history.pushState(null, '', '#ex-' + id); D.entry = true; }
  }
  if (!D.sheet) {
    D.sheet = true; D.back = document.activeElement; track('view', id);
    dEl.classList.add('open'); dEl.inert = false; dEl.setAttribute('aria-hidden', 'false');
    lockScroll(); fbarUpdate();
    setTimeout(() => { const c = dEl.querySelector('.dclose'); c && c.focus({ preventScroll: true }); }, 80);
  }
}
function closeDetail(opts = {}) {
  if (!D.sheet) return;
  if (!opts.route && location.hash.startsWith('#ex-')) {
    if (D.entry) { D.entry = false; history.back(); return; } // the hashchange closes the sheet
    history.replaceState(null, '', location.pathname + location.search);
  }
  D.sheet = false; D.entry = false;
  dEl.classList.remove('open'); dEl.inert = true; dEl.setAttribute('aria-hidden', 'true'); dSheet.style.transform = '';
  if (VO.busy) stopVoice();
  lockScroll(); fbarUpdate();
  const r = document.querySelector(`#ex-${D.id} .rmain`); if (r) r.focus({ preventScroll: true });
}
function stepDetail(d) {
  const ids = visibleIds(), k = ids.indexOf(D.id) + d;
  if (k >= 0 && k < ids.length) openDetail(ids[k]);
}
function layoutDetail() {
  if (wide.matches && D.sheet) { D.sheet = false; D.entry = false; dEl.classList.remove('open'); dSheet.style.transform = ''; }
  if (!D.sheet) { dEl.inert = true; dEl.setAttribute('aria-hidden', 'true'); }
  lockScroll();
}
wide.addEventListener('change', layoutDetail);
document.getElementById('dprev').addEventListener('click', () => stepDetail(-1));
document.getElementById('dnext').addEventListener('click', () => stepDetail(1));
dEl.addEventListener('click', ev => { if (ev.target.closest('[data-close-detail]')) closeDetail(); });
document.getElementById('library').addEventListener('click', ev => { const b = ev.target.closest('[data-open]'); if (b) openDetail(b.dataset.open, { focus: true }); });
// swipe down on the sheet's top bar to close; swipe sideways on the animation for the next exercise
const swipe = { moved: false };
const dBar = document.getElementById('dbar');
dBar.addEventListener('pointerdown', e => {
  if (!D.sheet || !phone.matches || e.target.closest('button')) return;
  const y0 = e.clientY, t0 = performance.now(); let dy = 0;
  dSheet.classList.add('drag'); dBar.setPointerCapture(e.pointerId);
  const mv = ev => { dy = Math.max(0, ev.clientY - y0); dSheet.style.transform = `translateY(${dy}px)`; };
  const up = () => {
    dBar.removeEventListener('pointermove', mv); dBar.removeEventListener('pointerup', up); dBar.removeEventListener('pointercancel', up);
    dSheet.classList.remove('drag');
    const fast = dy > 40 && dy / (performance.now() - t0) > 0.5;
    if (dy > 110 || fast) closeDetail(); else dSheet.style.transform = '';
  };
  dBar.addEventListener('pointermove', mv); dBar.addEventListener('pointerup', up); dBar.addEventListener('pointercancel', up);
});
dBody.addEventListener('touchstart', e => {
  const st = e.target.closest('.dstage'); if (!st) return;
  const t = e.touches[0]; swipe.x = t.clientX; swipe.y = t.clientY; swipe.moved = false; swipe.on = true;
}, { passive: true });
dBody.addEventListener('touchend', e => {
  if (!swipe.on) return; swipe.on = false;
  const t = e.changedTouches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { swipe.moved = true; stepDetail(dx < 0 ? 1 : -1); setTimeout(() => { swipe.moved = false; }, 400); }
});
// keyboard: "/" to search, arrow keys to move through the list, Esc to close
addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (!document.getElementById('player').hidden || document.querySelector('.view.open')) return;
  if (e.key === '/' && !typing) { e.preventDefault(); setTab('library', { keepScroll: true }); qEl.focus(); qEl.select(); return; }
  if (e.key === 'Escape' && typing && document.activeElement === qEl) { if (qEl.value) { qEl.value = ''; F.q = ''; apply(); } else qEl.blur(); return; }
  if (e.key === 'Escape' && D.sheet) return closeDetail();
  if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'j' || e.key === 'k') && D.sheet) { e.preventDefault(); stepDetail(e.key === 'ArrowDown' || e.key === 'j' ? 1 : -1); }
});

// ----- section shortcuts
document.getElementById('secnav').innerHTML = [...document.querySelectorAll('.sec')].map(sec => `<a href="#${sec.id}" data-go-main>${sec.querySelector('h2').innerHTML}</a>`).join('');
// chip rows scroll sideways: drag with the mouse, use the wheel, the arrow buttons, or swipe
const HS = [...document.querySelectorAll('.hs')].map(wrap => {
  const row = wrap.querySelector('.scroll');
  const upd = () => {
    const max = row.scrollWidth - row.clientWidth - 2, l = row.scrollLeft > 2, r = row.scrollLeft < max;
    wrap.classList.toggle('more-l', l); wrap.classList.toggle('more-r', r);
    wrap.querySelector('.hsl').hidden = !l; wrap.querySelector('.hsr').hidden = !r;
  };
  row.addEventListener('scroll', upd, { passive: true });
  wrap.addEventListener('click', ev => { const b = ev.target.closest('[data-hs]'); if (b) row.scrollBy({ left: +b.dataset.hs * row.clientWidth * 0.7 }); });
  row.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && row.scrollWidth > row.clientWidth + 2) { e.preventDefault(); row.scrollLeft += e.deltaY; } }, { passive: false });
  let x0 = 0, s0 = 0, moved = false, on = false;
  row.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; on = true; moved = false; x0 = e.clientX; s0 = row.scrollLeft; });
  addEventListener('pointermove', e => { if (!on) return; const dx = e.clientX - x0; if (Math.abs(dx) > 5) { moved = true; row.classList.add('drag'); } if (moved) row.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => {
    if (!on) return; on = false; row.classList.remove('drag');
    if (moved) { const stop = ev => { ev.preventDefault(); ev.stopPropagation(); }; row.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => row.removeEventListener('click', stop, { capture: true }), 50); }
  });
  row.addEventListener('dragstart', e => e.preventDefault());
  for (const a of row.querySelectorAll('a')) a.draggable = false;
  return upd;
});
const hsUpdate = () => HS.forEach(f => f());
addEventListener('resize', hsUpdate);
requestAnimationFrame(hsUpdate);
const secnav = document.getElementById('secnav');
// hide the whole menu once you have chosen; a slim bar shows what is active and brings it back
const fPanel = document.getElementById('fpanel'), fMini = document.getElementById('fmini');
function setMenu(open, save = true) {
  fPanel.hidden = !open; fMini.hidden = open; fBox.classList.toggle('min', !open);
  document.getElementById('fhide').setAttribute('aria-expanded', String(open)); document.getElementById('fshow').setAttribute('aria-expanded', String(open));
  if (save) store.set('tsl-menu', open);
  if (open) requestAnimationFrame(hsUpdate);
  fSummary();
}
function fSummary() {
  const l = root.dataset.lang === 'vi' ? 'vi' : 'en', parts = [];
  if (F.q.trim()) parts.push(`“${esc(F.q.trim())}”`);
  if (F.m !== 'all') parts.push(esc(MUSN[F.m][l]));
  if (F.e !== 'all') parts.push(esc(EQN[F.e][l]));
  const n = visibleIds().length;
  document.getElementById('fsum').innerHTML = (parts.length ? `<b>${parts.join(' · ')}</b> · ` : '') + (l === 'vi' ? `${n} / ${EX.length} bài tập` : `${n} of ${EX.length} exercises`);
}
document.getElementById('fhide').addEventListener('click', () => { setMenu(false); const t = document.getElementById('library'); if (t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: 'start' }); });
document.getElementById('fshow').addEventListener('click', () => { setMenu(true); setTimeout(() => document.getElementById('q').focus({ preventScroll: true }), 50); });
// picking a section from the row jumps there and folds the menu out of the way
secnav.addEventListener('click', () => setTimeout(() => setMenu(false), 0));
setMenu(store.get('tsl-menu', true), false);

// ----- sample sessions
const SESS = [
  { en: { n: 'Session A · Strength', d: 'About 40 min. Heavier loads, full rest (2–3 min) between sets.' }, vi: { n: 'Buổi A · Sức mạnh', d: 'Khoảng 40 phút. Tạ nặng hơn, nghỉ đủ (2–3 phút) giữa các hiệp.' },
    items: [['goblet', '4 × 6'], ['bulgarian', '3 × 6–8'], ['rdl', '3 × 8'], ['calfraise', '3 × 12'], ['soleus', '3 × 15'], ['sideplank', '2 × 30 s']] },
  { en: { n: 'Session B · Durability & spring', d: 'About 35 min. Jumps first, then eccentric and single-leg work.' }, vi: { n: 'Buổi B · Bền bỉ & độ bật', d: 'Khoảng 35 phút. Bật nhảy trước, sau đó là bài ly tâm và một chân.' },
    items: [['pogo', '3 × 20'], ['skater', '3 × 6'], ['stepdown', '3 × 10'], ['nordic', '3 × 5–8'], ['stepup', '3 × 8'], ['bandwalk', '2 × 12'], ['deadbug', '2 × 8']] },
  { en: { n: 'Session C · Endurance circuit', d: 'About 30 min. 3 rounds, 20 s between exercises, 90 s between rounds. Use it in base weeks or as a second session.' }, vi: { n: 'Buổi C · Circuit sức bền', d: 'Khoảng 30 phút. 3 vòng, nghỉ 20 giây giữa các bài, 90 giây giữa các vòng. Dùng trong giai đoạn nền tảng hoặc làm buổi thứ hai.' },
    fmt: 'circuit', items: [['altlunge', { en: '20 steps', vi: '20 bước' }], ['wallsit', { en: '45 s', vi: '45 giây' }], ['climber', { en: '30 s', vi: '30 giây' }], ['bridgemarch', { en: '40 s', vi: '40 giây' }], ['calfraise', { en: '15 per leg', vi: '15 mỗi chân' }], ['carry', { en: '2 min', vi: '2 phút' }]] },
];
const byId = Object.fromEntries(EX.map(x => [x.id, x]));
document.getElementById('sessions').innerHTML = SESS.map(s => `<div class="sess"><h3>${L2({ en: s.en.n, vi: s.vi.n })}</h3><p>${L2({ en: s.en.d, vi: s.vi.d })}</p><ol>${
  s.items.map(([id, r]) => `<li><a href="#ex-${id}" data-go="${id}">${L2(both(byId[id], 'n'))}</a> <span class="r">${typeof r === 'string' ? r : L2(r)}</span></li>`).join('')}</ol><button type="button" class="load" data-load="${SESS.indexOf(s)}">${L2({ en: 'Load as today’s combo', vi: 'Dùng làm combo hôm nay' })}</button></div>`).join('');
document.addEventListener('click', ev => {
  const a = ev.target.closest('[data-go]'); if (!a) return;
  ev.preventDefault();
  closeView();
  setTab('library', { keepScroll: true });
  openDetail(a.dataset.go, { focus: true });
});

// ----- animation: the list shows still thumbnails; only the open exercise, the player and the banner move
let speed = 1;
const hero = document.getElementById('heroRunner');
const heroEx = POSES.run;
const inner = (ex, pose) => { const s = svgFrame(ex, pose); return s.slice(s.indexOf('>') + 1, -6); };
hero.innerHTML = inner(heroEx, prep(heroEx)._f[0]).replace(/<line class="ground"[^>]*\/>/, '');
let last = performance.now(), acc = 0, heroT = 0, heroSeen = true;
new IntersectionObserver(es => { heroSeen = es[0].isIntersecting; }).observe(hero);
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-slow]'); if (!b) return;
  speed = speed === 1 ? 0.5 : 1; for (const c of document.querySelectorAll('[data-slow]')) c.setAttribute('aria-pressed', String(speed !== 1));
});
const live = new Map(), vis = new Set();
let allPaused = reduce;
for (const el of document.querySelectorAll('.card')) {
  const st = el.querySelector('.stage');
  const item = { id: el.dataset.id, ex: POSES[el.dataset.id], svg: st.querySelector('svg'), st, paused: reduce, t: 0 };
  live.set(el, item); st.setAttribute('aria-pressed', String(item.paused));
  st.addEventListener('click', () => { item.paused = !item.paused; st.setAttribute('aria-pressed', String(item.paused)); });
}
const cio = new IntersectionObserver(es => { for (const e of es) e.isIntersecting ? vis.add(live.get(e.target)) : vis.delete(live.get(e.target)); }, { rootMargin: '100px' });
for (const el of live.keys()) cio.observe(el);
const pa = document.getElementById('pauseAll');
pa.setAttribute('aria-pressed', String(allPaused));
pa.addEventListener('click', () => {
  allPaused = !allPaused; pa.setAttribute('aria-pressed', String(allPaused));
  for (const it of live.values()) { it.paused = allPaused; it.st.setAttribute('aria-pressed', String(allPaused)); }
});
function tick(now) {
  const dt = Math.min(100, now - last); last = now; acc += dt;
  if (acc >= 33 && !document.hidden) {
    const it = D.item;
    if (it && !it.paused && !reduce && D.sheet && pl.hidden) { it.t += acc * speed; it.svg.innerHTML = inner(it.ex, poseAt(it.ex, it.t)); }
    if (wide.matches && pl.hidden && !document.querySelector('.view.open')) for (const c of vis) { if (c.paused || c.st.closest('[hidden]')) continue; c.t += acc * speed; c.svg.innerHTML = inner(c.ex, poseAt(c.ex, c.t)); }
    if (!reduce && !pl.hidden && cur() && $id('pdone').hidden) { P.t += acc * speed; pSvg.innerHTML = inner(POSES[cur().id], poseAt(POSES[cur().id], P.t)); }
    if (!reduce && heroSeen && pl.hidden) { heroT += acc; hero.innerHTML = inner(heroEx, poseAt(heroEx, heroT)).replace(/<line class="ground"[^>]*\/>/, ''); }
    acc = 0;
  } else if (acc >= 33) acc = 0;
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// ----- combo
// ----- voice: VieNeu clips in audio/<lang>/<id>.mp3, browser speech as a fallback
const VO = { on: store.get('tsl-voice', true), el: new Audio(), q: [], busy: false, src: '', ext: ['mp3', 'wav'] };
VO.el.preload = 'auto';
const lang = () => root.dataset.lang === 'vi' ? 'vi' : 'en';
const textFor = (key, l) => exScript(byId[key], l);
function voiceStatus(kind) { VO.src = kind; const el = document.getElementById('pvoice'); if (el) el.innerHTML = kind === 'file' ? L2({ en: 'VieNeu voice', vi: 'Giọng VieNeu' }) : kind === 'tts' ? L2({ en: 'Browser voice (VieNeu audio not found)', vi: 'Giọng trình duyệt (chưa có file VieNeu)' }) : ''; }
function stopVoice() { VO.q = []; VO.busy = false; VO.el.pause(); VO.el.onended = VO.el.onerror = null; try { speechSynthesis.cancel(); } catch (e) {} markSaying(null); }
function say(keys, opts = {}) {
  if (opts.interrupt !== false) stopVoice();
  VO.q.push(...keys.map(k => ({ k, l: lang() })));
  if (!VO.busy) next();
}
function next() {
  const item = VO.q.shift();
  if (!item) { VO.busy = false; markSaying(null); return; }
  VO.busy = true;
  const tryFile = i => {
    if (i >= VO.ext.length) return browserSay(item);
    VO.el.onerror = () => tryFile(i + 1);
    VO.el.onended = next;
    VO.el.src = `audio/${item.l}/${item.k}.${VO.ext[i]}`;
    const pr = VO.el.play(); voiceStatus('file');
    if (pr && pr.catch) pr.catch(err => { if (err && err.name === 'NotAllowedError') { VO.busy = false; } else tryFile(i + 1); });
  };
  tryFile(0);
}
function browserSay(item) {
  VO.el.onerror = VO.el.onended = null;
  if (!('speechSynthesis' in window)) { voiceStatus(''); return next(); }
  const u = new SpeechSynthesisUtterance(textFor(item.k, item.l));
  u.lang = item.l === 'vi' ? 'vi-VN' : 'en-US';
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(item.l));
  if (v) u.voice = v;
  u.rate = item.l === 'vi' ? 1 : 1.02;
  u.onend = u.onerror = next;
  voiceStatus('tts');
  speechSynthesis.speak(u);
}
function markSaying(id) { for (const b of document.querySelectorAll('[data-say]')) b.setAttribute('aria-pressed', String(b.dataset.say === id)); }
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-say]'); if (!b) return;
  if (b.getAttribute('aria-pressed') === 'true') return stopVoice();
  say([b.dataset.say]); markSaying(b.dataset.say); track('listen', b.dataset.say);
});

const OPT_DB = new Set(['bulgarian', 'lungedrive', 'hipthrust', 'stepup', 'soleus', 'calfraise', 'rdl', 'altlunge']);
const needs = x => x.eq.filter(e => e !== 'bw' && !(e === 'db' && OPT_DB.has(x.id)));
const setsOf = x => { if (x.sets) return x.sets; const m = x.en.d.match(/(\d)(?:–\d)?\s*×/); return m ? +m[1] : 3; };
const restOf = x => x.rest || (x.sec === 'plyo' ? 60 : x.sec === 'core' || x.sec === 'endur' ? 45 : 90);
const minsOf = x => x.mins || Math.round((setsOf(x) * (45 + restOf(x))) / 60);
const GOALS = {
  downhill: { en: ['Downhill race prep', 'Eccentric quads, ankles, landings'], vi: ['Chuẩn bị xuống dốc', 'Ly tâm tứ đầu, cổ chân, tiếp đất'], list: ['jumpsquat', 'stepdown', 'bulgarian', 'goblet', 'nordic', 'calfraise', 'tibraise', 'balance', 'sideplank'] },
  climb: { en: ['Climbing & vertical', 'Glutes, quads, calves, hiking power'], vi: ['Leo dốc & vertical', 'Mông, tứ đầu, bắp chân, sức đi dốc'], list: ['skater', 'stepup', 'lungedrive', 'hipthrust', 'bulgarian', 'soleus', 'calfraise', 'rdl', 'plank'] },
  resilient: { en: ['Injury-proof knees & ankles', 'Hip control, balance, lower leg'], vi: ['Phòng chấn thương gối & cổ chân', 'Kiểm soát hông, thăng bằng, cẳng chân'], list: ['balance', 'bandwalk', 'boxsquat', 'sideabd', 'soleus', 'calfraise', 'tibraise', 'nordic', 'sideplank', 'deadbug'] },
  speed: { en: ['Running economy & speed', 'Plyometrics plus heavy strength'], vi: ['Hiệu quả chạy & tốc độ', 'Plyometric kết hợp tạ nặng'], list: ['pogo', 'skater', 'jumpsquat', 'goblet', 'rdl', 'stepup', 'calfraise', 'soleus'] },
  hams: { en: ['Hamstrings & posterior chain', 'Nordics, hinges, bridges'], vi: ['Đùi sau & chuỗi cơ sau', 'Nordic, gập hông, nâng hông'], list: ['nordic', 'rdl', 'slidercurl', 'hipthrust', 'lungedrive', 'birddog', 'deadbug'] },
  endurance: { en: ['Muscular endurance circuit', 'Long-race legs: lunges, holds, carries'], vi: ['Circuit sức bền cơ', 'Chân cho đường dài: lunge, giữ tĩnh, mang tạ'], keep: 1, fmt: 'circuit', list: ['altlunge', 'wallsit', 'stepup', 'climber', 'bridgemarch', 'calfraise', 'carry', 'sideplank', 'plank'] },
  aerobic: { en: ['Aerobic & heart rate', 'Intervals, hills, Zone 2'], vi: ['Tim mạch & nhịp tim', 'Interval, leo dốc, Zone 2'], keep: 1, byTime: 1, list: ['vo2', 'hillrepeats', 'tempo', 'powerhike', 'stairs', 'jumprope', 'zone2', 'bike'] },
  full: { en: ['Full trail strength', 'A bit of everything'], vi: ['Sức mạnh trail toàn diện', 'Mỗi thứ một ít'], list: ['pogo', 'goblet', 'stepup', 'rdl', 'nordic', 'calfraise', 'bandwalk', 'sideplank', 'deadbug'] },
};
const TIMES = [[15, 4], [30, 6], [45, 8], [60, 10]];
const GEN = Object.assign({ goal: 'full', time: 30, eq: ['box', 'slide', 'hill'] }, store.get('tsl-gen', {}));
let combo = store.get('tsl-combo', []).filter(id => byId[id]);
const SECORDER = ['plyo', 'aero', 'down', 'up', 'post', 'hip', 'ankle', 'endur', 'core'];
const FMT = Object.assign({ mode: 'sets', rounds: 3 }, store.get('tsl-fmt', {}));
const roundDose = (x, l) => {
  const parts = x[l].d.split('·').map(t => t.trim()).filter(t => !/rest|nghỉ/i.test(t));
  const m = parts[0].match(/^\d+(?:–\d+)?\s*×\s*(.*)$/);
  if (!m) return x[l].d;
  parts[0] = m[1]; return parts.join(' · ');
};
const doseNow = x => FMT.mode === 'circuit' ? { en: esc(roundDose(x, 'en')), vi: esc(roundDose(x, 'vi')) } : both(x, 'd');
const optBtns = (el, items, isOn, onClick) => {
  el.innerHTML = items.map(([k, html]) => `<button type="button" class="opt" id="${el.id}-${k}" data-k="${k}" aria-pressed="${isOn(k)}">${html}</button>`).join('');
  el.addEventListener('click', ev => { const b = ev.target.closest('.opt'); if (b) onClick(b.dataset.k, el); });
};
const refreshOpts = (el, isOn) => { for (const b of el.querySelectorAll('.opt')) b.setAttribute('aria-pressed', String(isOn(b.dataset.k))); };
const gGoal = document.getElementById('gGoal'), gTime = document.getElementById('gTime'), gEq = document.getElementById('gEq');
optBtns(gGoal, Object.entries(GOALS).map(([k, g]) => [k, L2({ en: `${g.en[0]}<small>${g.en[1]}</small>`, vi: `${g.vi[0]}<small>${g.vi[1]}</small>` })]), k => k === GEN.goal, k => { GEN.goal = k; refreshOpts(gGoal, k2 => k2 === k); store.set('tsl-gen', GEN); });
optBtns(gTime, TIMES.map(([m]) => [String(m), L2({ en: `${m} min`, vi: `${m} phút` })]), k => +k === GEN.time, k => { GEN.time = +k; refreshOpts(gTime, k2 => +k2 === GEN.time); store.set('tsl-gen', GEN); });
optBtns(gEq, Object.entries(EQN).filter(([k]) => k !== 'bw').map(([k, v]) => [k, L2(v)]), k => GEN.eq.includes(k), k => {
  GEN.eq = GEN.eq.includes(k) ? GEN.eq.filter(e => e !== k) : [...GEN.eq, k]; refreshOpts(gEq, k2 => GEN.eq.includes(k2)); store.set('tsl-gen', GEN);
});
function generate() {
  const n = TIMES.find(t => t[0] === GEN.time)[1];
  const ok = x => needs(x).every(e => GEN.eq.includes(e));
  const g = GOALS[GEN.goal];
  if (g.byTime) {
    // aerobic sessions are long: fill the time you have, hardest available session first
    const avail = g.list.filter(id => ok(byId[id]));
    let left = GEN.time + 5; const pk = [];
    for (const id of avail) { const m = minsOf(byId[id]); if (m <= left) { pk.push(id); left -= m; } if (pk.length >= 2) break; }
    if (!pk.length && avail.length) pk.push(avail.reduce((a, b) => minsOf(byId[a]) <= minsOf(byId[b]) ? a : b));
    combo = pk; FMT.mode = 'sets'; store.set('tsl-fmt', FMT); saveCombo(); return;
  }
  let pick = g.list.filter(id => ok(byId[id])).slice(0, n);
  // top up from the same sections, then anything that fits
  const secs = new Set(g.list.map(id => byId[id].sec));
  for (const x of [...EX.filter(x => secs.has(x.sec)), ...EX.filter(x => x.sec !== 'aero')]) { if (pick.length >= n) break; if (ok(x) && !pick.includes(x.id)) pick.push(x.id); }
  combo = g.keep ? pick : pick.sort((a, b) => SECORDER.indexOf(byId[a].sec) - SECORDER.indexOf(byId[b].sec));
  FMT.mode = g.fmt || 'sets'; store.set('tsl-fmt', FMT);
  saveCombo();
}
const gToggle = document.getElementById('gToggle'), gWrap = document.getElementById('gWrap');
function setGen(open) { gToggle.setAttribute('aria-expanded', String(open)); gWrap.classList.toggle('open', open); gWrap.inert = !open; }
gToggle.addEventListener('click', () => setGen(gToggle.getAttribute('aria-expanded') !== 'true'));
document.getElementById('genBtn').addEventListener('click', () => {
  generate(); setGen(false); track('gen', GEN.goal);
  const c = document.getElementById('combo'); c.scrollTo({ top: 0, behavior: 'smooth' }); c.scrollIntoView({ block: 'start', behavior: 'smooth' });
});
const ico = { up: '<svg viewBox="0 0 14 14"><path d="M7 3 2 8.5h10z" fill="currentColor"/></svg>', down: '<svg viewBox="0 0 14 14"><path d="M7 11 2 5.5h10z" fill="currentColor"/></svg>', x: '<svg viewBox="0 0 14 14"><path d="M3 2 2 3l4 4-4 4 1 1 4-4 4 4 1-1-4-4 4-4-1-1-4 4z" fill="currentColor"/></svg>' };
const totalMin = () => FMT.mode === 'circuit'
  ? 5 + Math.round((FMT.rounds * combo.length * 80 + (FMT.rounds - 1) * 90) / 60)
  : 5 + combo.reduce((a, id) => a + minsOf(byId[id]), 0);
function renderFmt() {
  const opt = (id, on, html) => `<button type="button" class="opt" id="${id}" aria-pressed="${on}">${html}</button>`;
  document.getElementById('fmt').innerHTML = `<span>${L2({ en: 'Format', vi: 'Hình thức' })}</span>`
    + opt('fmt-sets', FMT.mode === 'sets', L2({ en: 'Straight sets', vi: 'Tập từng bài' }))
    + opt('fmt-circuit', FMT.mode === 'circuit', L2({ en: 'Circuit', vi: 'Circuit (vòng)' }))
    + (FMT.mode === 'circuit' ? `<span class="sep"></span><span>${L2({ en: 'Rounds', vi: 'Số vòng' })}</span>` + [2, 3, 4].map(r => opt('fmt-r' + r, FMT.rounds === r, String(r))).join('') : '');
}
document.getElementById('fmt').addEventListener('click', ev => {
  const b = ev.target.closest('.opt'); if (!b) return;
  if (b.id === 'fmt-sets') FMT.mode = 'sets'; else if (b.id === 'fmt-circuit') FMT.mode = 'circuit'; else FMT.rounds = +b.id.slice(5);
  store.set('tsl-fmt', FMT); renderCombo();
});
function saveCombo() { store.set('tsl-combo', combo); renderCombo(); }
function renderCombo() {
  const list = document.getElementById('clist');
  list.innerHTML = combo.map((id, i) => { const x = byId[id]; return `<li><a class="th" href="#ex-${id}" data-go="${id}" aria-label="${esc(x.en.n)}">${thumb(id)}</a><div><b>${L2(both(x, 'n'))}</b><small>${x.z ? `<span class="ztag z${x.z[x.z.length - 1]}">${zLabel(x.z)}</span> ` : ''}${L2(doseNow(x))}</small></div>
    <div class="ibtn"><button type="button" data-mv="-1" data-i="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>${ico.up}</button><button type="button" data-mv="1" data-i="${i}" aria-label="Move down" ${i < combo.length - 1 ? '' : 'disabled'}>${ico.down}</button><button type="button" data-rm="${i}" aria-label="Remove">${ico.x}</button></div></li>`; }).join('');
  const has = combo.length > 0;
  renderFmt(); document.getElementById('fmt').hidden = !has;
  document.getElementById('cempty').hidden = has;
  for (const id of ['startBtn', 'copyBtn', 'clearBtn', 'addMore', 'cnote']) document.getElementById(id).hidden = !has;
  const circ = FMT.mode === 'circuit';
  const meta = has ? { en: `${combo.length} exercise${combo.length > 1 ? 's' : ''}${circ ? ` × ${FMT.rounds} rounds` : ''} · about ${totalMin()} min`, vi: `${combo.length} bài${circ ? ` × ${FMT.rounds} vòng` : ''} · khoảng ${totalMin()} phút` } : { en: '', vi: '' };
  document.getElementById('cmeta').innerHTML = L2(meta);
  document.getElementById('fbarTxt').innerHTML = L2({ en: `Combo · ${meta.en}`, vi: `Combo · ${meta.vi}` });
  for (const nc of document.querySelectorAll('[data-navcount]')) { nc.hidden = !has; nc.textContent = combo.length; }
  for (const b of document.querySelectorAll('[data-add]')) b.setAttribute('aria-pressed', String(combo.includes(b.dataset.add)));
  fbarUpdate();
}
document.getElementById('clist').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.rm != null) combo.splice(+b.dataset.rm, 1);
  else { const i = +b.dataset.i, j = i + +b.dataset.mv; [combo[i], combo[j]] = [combo[j], combo[i]]; }
  saveCombo();
});
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-add]'); if (!b) return;
  const id = b.dataset.add;
  if (!combo.includes(id)) track('add', id);
  combo = combo.includes(id) ? combo.filter(c => c !== id) : [...combo, id];
  saveCombo();
});
document.getElementById('clearBtn').addEventListener('click', () => { combo = []; saveCombo(); });
document.getElementById('addMore').addEventListener('click', () => { setTab('library'); });
document.getElementById('copyBtn').addEventListener('click', async ev => {
  const l = root.dataset.lang === 'vi' ? 'vi' : 'en';
  const head = (l === 'vi' ? 'Combo hôm nay' : 'Today’s combo') + (FMT.mode === 'circuit' ? (l === 'vi' ? ` — circuit ${FMT.rounds} vòng` : ` — circuit, ${FMT.rounds} rounds`) : '');
  const txt = head + '\n' + combo.map((id, i) => `${i + 1}. ${byId[id][l].n} — ${FMT.mode === 'circuit' ? roundDose(byId[id], l) : byId[id][l].d}`).join('\n');
  const b = ev.currentTarget, old = b.innerHTML;
  try { await navigator.clipboard.writeText(txt); b.innerHTML = L2({ en: 'Copied', vi: 'Đã chép' }); }
  catch (e) { b.innerHTML = L2({ en: 'Copy blocked', vi: 'Không chép được' }); }
  setTimeout(() => { b.innerHTML = old; }, 1600);
});
// floating bar: visible when there is a combo and the combo panel is off screen
const fbar = document.getElementById('fbar'), comboEl = document.getElementById('combo');
let comboSeen = true;
new IntersectionObserver(es => { comboSeen = es[0].isIntersecting; fbarUpdate(); }).observe(document.getElementById('clist'));
function openCombo() { closeView(); if (D.sheet) closeDetail(); setTab('combo'); scrollTo({ top: 0, behavior: 'instant' }); if (!combo.length) setGen(true); }
document.addEventListener('click', ev => { if (ev.target.closest('[data-open-combo]')) { ev.preventDefault(); openCombo(); } });
function fbarUpdate() { fbar.hidden = !combo.length || comboSeen || D.sheet || !document.getElementById('player').hidden || !!document.querySelector('.view.open'); document.body.classList.toggle('has-fbar', !fbar.hidden); }

// ----- workout player: a plan of steps (straight sets, or rounds of a circuit)
const P = { j: 0, plan: [], rest: 0, timer: null, t: 0, restLen: store.get('tsl-rest', 0), heard: new Set() };
const pl = document.getElementById('player'), pSvg = document.querySelector('#pstage svg');
const $id = id => document.getElementById(id);
const REST_OPTS = [[0, { en: 'Auto', vi: 'Tự động' }], [20, { en: '20 s', vi: '20 giây' }], [30, { en: '30 s', vi: '30 giây' }], [60, { en: '60 s', vi: '60 giây' }], [90, { en: '90 s', vi: '90 giây' }], [120, { en: '2 min', vi: '2 phút' }]];
$id('prest').innerHTML = REST_OPTS.map(([v, o]) => `<button type="button" data-rest="${v}" aria-pressed="${v === P.restLen}">${L2(o)}</button>`).join(' ');
$id('prest').addEventListener('click', ev => { const b = ev.target.closest('[data-rest]'); if (!b) return; P.restLen = +b.dataset.rest; store.set('tsl-rest', P.restLen); for (const c of $id('prest').children) c.setAttribute('aria-pressed', String(+c.dataset.rest === P.restLen)); });
function buildPlan() {
  const out = [];
  if (FMT.mode === 'circuit') {
    for (let r = 1; r <= FMT.rounds; r++) combo.forEach((id, i) => out.push({ id, i, k: r, n: FMT.rounds }));
  } else {
    combo.forEach((id, i) => { const n = setsOf(byId[id]); for (let k = 1; k <= n; k++) out.push({ id, i, k, n }); });
  }
  return out;
}
const cur = () => P.plan[P.j];
// rest after the step just finished, before step j+1
function restAfter(j) {
  const a = P.plan[j], b = P.plan[j + 1];
  if (FMT.mode === 'circuit') return b && b.k !== a.k ? Math.max(90, P.restLen) : (P.restLen || 20);
  return P.restLen || restOf(byId[a.id]);
}
function sayIfNew() { const st = cur(); if (VO.on && st && !P.heard.has(st.id)) { P.heard.add(st.id); say([st.id]); } }
function openPlayer() {
  if (!combo.length) return;
  track('start'); for (const id of combo) track('do', id);
  P.plan = buildPlan(); P.j = 0; P.heard = new Set(); stopRest();
  pl.hidden = false; document.body.style.overflow = 'hidden'; fbarUpdate();
  $id('pmain').hidden = false; $id('pdone').hidden = true; $id('pfoot').hidden = false;
  showEx(); $id('pclose').focus(); sayIfNew();
}
function closePlayer() { stopVoice(); stopRest(); pl.hidden = true; lockScroll(); fbarUpdate(); }
function showEx() {
  const st = cur(), x = byId[st.id], circ = FMT.mode === 'circuit';
  $id('pcount').innerHTML = circ
    ? L2({ en: `Round ${st.k} of ${st.n} · exercise ${st.i + 1} of ${combo.length}`, vi: `Vòng ${st.k} / ${st.n} · bài ${st.i + 1} / ${combo.length}` })
    : L2({ en: `Exercise ${st.i + 1} of ${combo.length}`, vi: `Bài ${st.i + 1} / ${combo.length}` });
  $id('pprog').style.width = (100 * P.j / P.plan.length) + '%';
  $id('pname').innerHTML = L2(both(x, 'n'));
  $id('pdose').innerHTML = (x.z ? `<span class="ztag z${x.z[x.z.length - 1]}">${zLabel(x.z)}</span> ` : '') + L2(doseNow(x));
  $id('pcue').innerHTML = L2(both(x, 'c'));
  $id('psteps').innerHTML = x.en.s.map((t, k) => `<li>${L2({ en: esc(t), vi: esc(x.vi.s[k]) })}</li>`).join('');
  $id('psets').setAttribute('aria-label', circ ? 'Rounds' : 'Sets');
  $id('psets').innerHTML = Array.from({ length: st.n }, (_, k) => `<i class="${k < st.k - 1 ? 'done' : ''}">${k + 1}</i>`).join('');
  $id('pset').innerHTML = circ
    ? L2({ en: P.j < P.plan.length - 1 ? 'Done, next' : 'Finish', vi: P.j < P.plan.length - 1 ? 'Xong, bài tiếp' : 'Hoàn thành' })
    : x.work ? L2({ en: `Start rep ${st.k} · ${mmss(x.work)}`, vi: `Bắt đầu hiệp ${st.k} · ${mmss(x.work)}` })
    : st.n === 1 ? L2({ en: 'Done', vi: 'Hoàn thành' })
    : L2({ en: `Set ${st.k} done`, vi: `Xong hiệp ${st.k}` });
  $id('pprev').disabled = P.j === 0;
  const ex = POSES[x.id];
  pSvg.setAttribute('viewBox', `0 -16 ${ex.W || 260} 216`);
  pSvg.innerHTML = inner(ex, prep(ex)._f[1] || ex._f[0]);
  P.t = 0;
}
function finish() { track('done'); stopRest(); $id('pmain').hidden = true; $id('pdone').hidden = false; $id('pfoot').hidden = true; $id('pprog').style.width = '100%'; $id('pcount').innerHTML = L2({ en: 'Finished', vi: 'Hoàn thành' }); }
function jumpTo(j) { stopRest(); if (j >= P.plan.length) return finish(); if (j < 0) return; P.j = j; showEx(); sayIfNew(); }
// prev/next move by exercise block (all sets of one exercise), or by step in a circuit
function blockStart(j) { if (FMT.mode !== 'sets') return Math.max(0, j); while (j > 0 && P.plan[j - 1].id === P.plan[j].id) j--; return j; }
function nextBlock() { let j = P.j; const id = cur().id; if (FMT.mode === 'sets') while (j < P.plan.length && P.plan[j].id === id) j++; else j++; return j; }
const mmss = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
function stopRest() { clearInterval(P.timer); P.timer = null; P.working = false; $id('ptimer').hidden = true; $id('ptimer').classList.remove('work'); $id('ptimer').querySelector('span').innerHTML = L2({ en: 'Rest', vi: 'Nghỉ' }); }
function startWork(sec) {
  stopRest(); P.rest = sec; P.working = true;
  const tm = $id('ptimer'); tm.classList.add('work'); tm.querySelector('span').innerHTML = L2({ en: 'Go', vi: 'Tập' });
  $id('ptime').textContent = mmss(sec); $id('pnext').innerHTML = L2({ en: 'Tap to finish early', vi: 'Chạm để kết thúc sớm' }); tm.hidden = false;
  $id('pset').innerHTML = L2({ en: 'Finish rep early', vi: 'Kết thúc hiệp sớm' });
  P.timer = setInterval(() => {
    P.rest--; $id('ptime').textContent = mmss(Math.max(0, P.rest));
    if (P.rest <= 0) { stopRest(); try { navigator.vibrate && navigator.vibrate([300, 120, 300]); } catch (e) {} doneSet(); }
  }, 1000);
}
function startRest(sec, nextLabel) {
  stopRest(); P.rest = sec;
  $id('ptime').textContent = sec >= 100 ? mmss(sec) : sec; $id('pnext').innerHTML = nextLabel; $id('ptimer').hidden = false;
  P.timer = setInterval(() => {
    P.rest--; $id('ptime').textContent = sec >= 100 ? mmss(Math.max(0, P.rest)) : Math.max(0, P.rest);
    if (P.rest <= 0) { stopRest(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} }
  }, 1000);
}
$id('pset').addEventListener('click', () => {
  const x = byId[cur().id];
  if (x.work && !P.working && FMT.mode === 'sets') return startWork(x.work);
  doneSet();
});
function doneSet() {
  const j = P.j, a = P.plan[j], b = P.plan[j + 1];
  if (!b) return finish();
  const sec = restAfter(j);
  P.j = j + 1; showEx();
  const nx = byId[b.id];
  const label = b.id === a.id
    ? L2({ en: `then set ${b.k} of ${b.n}`, vi: `rồi hiệp ${b.k} / ${b.n}` })
    : FMT.mode === 'circuit' && b.k !== a.k
      ? L2({ en: `Round ${b.k} next: ${esc(nx.en.n)}`, vi: `Tiếp vòng ${b.k}: ${esc(nx.vi.n)}` })
      : L2({ en: 'Next: ' + esc(nx.en.n), vi: 'Tiếp theo: ' + esc(nx.vi.n) });
  startRest(sec, label); sayIfNew();
}
$id('ptimer').addEventListener('click', () => { if (P.working) { stopRest(); doneSet(); } else stopRest(); });
$id('pprev').addEventListener('click', () => { if (P.j === 0) return; const s0 = blockStart(P.j); jumpTo(s0 < P.j ? s0 : blockStart(P.j - 1)); if (VO.on) say([cur().id]); });
$id('pnextBtn').addEventListener('click', () => jumpTo(nextBlock()));
const vbtn = $id('pvoiceBtn');
vbtn.setAttribute('aria-pressed', String(VO.on));
vbtn.addEventListener('click', () => { setVoice(!VO.on); if (VO.on) say([cur().id]); else stopVoice(); });
const vdef = $id('voiceDefault');
function setVoice(on) { VO.on = on; store.set('tsl-voice', on); vbtn.setAttribute('aria-pressed', String(on)); vdef.setAttribute('aria-checked', String(on)); }
vdef.addEventListener('click', () => setVoice(!VO.on));
setVoice(VO.on);
$id('preplay').addEventListener('click', () => say([cur().id]));
try { speechSynthesis.getVoices(); } catch (e) {}
$id('pclose').addEventListener('click', closePlayer);
$id('pfinish').addEventListener('click', closePlayer);
addEventListener('keydown', e => { if (!pl.hidden && e.key === 'Escape') closePlayer(); });
$id('startBtn').addEventListener('click', openPlayer);
$id('fbarStart').addEventListener('click', openPlayer);
renderCombo();

document.getElementById('sessions').addEventListener('click', ev => {
  const b = ev.target.closest('[data-load]'); if (!b) return;
  const ss = SESS[+b.dataset.load];
  combo = ss.items.map(([id]) => id); FMT.mode = ss.fmt || 'sets'; if (ss.fmt) FMT.rounds = 3; store.set('tsl-fmt', FMT);
  saveCombo(); closeView(); openCombo();
});

// ----- heart-rate zones view
const zIn = { age: document.getElementById('hrAge'), rest: document.getElementById('hrRest'), max: document.getElementById('hrMax') };
for (const k in zIn) if (HR[k]) zIn[k].value = HR[k];
function renderZones() {
  const t = zoneTable(HR), own = hasHR();
  document.getElementById('zmethod').innerHTML = own
    ? L2(t.karvonen
      ? { en: `Using max ${t.max} bpm and resting ${t.rest} bpm (heart-rate reserve method).`, vi: `Dùng nhịp tối đa ${t.max} và nhịp nghỉ ${t.rest} (phương pháp nhịp tim dự trữ).` }
      : { en: `Using max ${t.max} bpm${HR.max ? '' : ' estimated as 208 − 0.7 × age'}. Add your resting heart rate for more personal zones.`, vi: `Dùng nhịp tối đa ${t.max}${HR.max ? '' : ' ước tính bằng 208 − 0,7 × tuổi'}. Thêm nhịp tim nghỉ để vùng sát với bạn hơn.` })
    : L2({ en: 'Example for a 35-year-old. Enter your age to see your own zones.', vi: 'Ví dụ cho người 35 tuổi. Nhập tuổi của bạn để xem vùng của riêng bạn.' });
  document.getElementById('zlist').innerHTML = ZN.map((z, i) => `<div class="zrow"><span class="zn z${i + 1}">Z${i + 1}</span><b>${L2({ en: z.en, vi: z.vi })}</b><span class="bpm">${t.z[i][0]}–${t.z[i][1]}<small>bpm · ${ZB[i]}–${ZB[i + 1]}%</small></span><p>${L2(z.tk)} · ${L2(z.use)}</p><span class="zbar z${i + 1}" style="width:${40 + i * 15}%"></span></div>`).join('');
  for (const tg of document.querySelectorAll('.ztag[data-z]')) tg.textContent = zLabel(tg.dataset.z.split(',').map(Number));
}
document.getElementById('zform').addEventListener('input', () => {
  for (const k in zIn) { const v = +zIn[k].value; HR[k] = v > 0 ? v : ''; }
  try { localStorage.setItem('tsl-hr', JSON.stringify(HR)); } catch (e) {}
  renderZones(); renderCombo();
});
document.getElementById('zform').addEventListener('submit', e => e.preventDefault());
renderZones();
const WEEK = [
  { k: 'low', en: ['Mon', 'Rest or mobility'], vi: ['Thứ 2', 'Nghỉ hoặc giãn cơ'] },
  { k: 'high', en: ['Tue', 'Hill repeats or 4 × 4'], vi: ['Thứ 3', 'Chạy lặp lên dốc hoặc 4 × 4'], go: 'hillrepeats', also: ['Strength B', 'Sức mạnh B'] },
  { k: 'low', en: ['Wed', 'Zone 2 run, 45–60 min'], vi: ['Thứ 4', 'Chạy Zone 2, 45–60 phút'], go: 'zone2' },
  { k: 'str', en: ['Thu', 'Zone 2 run + Strength A'], vi: ['Thứ 5', 'Chạy Zone 2 + Sức mạnh A'], go: 'zone2' },
  { k: 'low', en: ['Fri', 'Rest or easy bike'], vi: ['Thứ 6', 'Nghỉ hoặc đạp xe nhẹ'], go: 'bike' },
  { k: 'low', en: ['Sat', 'Long trail run'], vi: ['Thứ 7', 'Chạy dài trên trail'], go: 'longrun' },
  { k: 'low', en: ['Sun', 'Recovery run, Zone 1–2'], vi: ['Chủ nhật', 'Chạy hồi phục, Zone 1–2'], go: 'zone2' },
];
document.getElementById('week').innerHTML = WEEK.map(d => `<div class="day ${d.k}"><b>${L2({ en: d.en[0], vi: d.vi[0] })}</b><p>${d.go ? `<a href="#ex-${d.go}" data-go="${d.go}">${L2({ en: d.en[1], vi: d.vi[1] })}</a>` : L2({ en: d.en[1], vi: d.vi[1] })}${d.also ? `<br>+ ${L2({ en: d.also[0], vi: d.also[1] })}` : ''}</p></div>`).join('');
layoutDetail();
route();
if (!D.id) { const s0 = store.get('tsl-sel', ''); if (byId[s0]) document.getElementById('ex-' + s0).classList.add('sel'); }

// ----- install as an app: the browser's own prompt where offered, otherwise a short how-to
let installEv = null;
const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (isIOS && !standalone) $id('installHint').innerHTML = L2({ en: 'In Safari, tap Share, then “Add to Home Screen”. It opens full screen and works offline.', vi: 'Trong Safari, chạm Chia sẻ rồi chọn “Thêm vào MH chính”. Ứng dụng mở toàn màn hình và dùng được khi không có mạng.' });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEv = e; for (const b of document.querySelectorAll('[data-install]')) b.hidden = false; });
addEventListener('appinstalled', () => { track('install'); installEv = null; for (const b of document.querySelectorAll('[data-install]')) b.hidden = true; });
document.addEventListener('click', async ev => {
  if (!ev.target.closest('[data-install]') || !installEv) return;
  installEv.prompt(); try { await installEv.userChoice; } catch (e) {}
  installEv = null; for (const b of document.querySelectorAll('[data-install]')) b.hidden = true;
});
track(standalone ? 'app' : 'visit');
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

// ----- Markdown export: every exercise, in the current language
addEventListener('claude:export', e => {
  const l = root.dataset.lang === 'vi' ? 'vi' : 'en';
  e.detail.setRows('#library .wrap', EX.map(x => ({
    Exercise: x[l].n, Section: x.sec, Muscles: x.mus.map(m => MUSN[m][l]).join(', '), Equipment: x.eq.map(q => EQN[q][l]).join(', '),
    Level: LVN[x.lv][l], Why: x[l].w, How: x[l].s.join(' '), Dose: x[l].d, Cue: x[l].c, Progression: x[l].p,
  })));
});
