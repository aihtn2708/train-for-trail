// ---------- Spoken instruction scripts (used for VieNeu audio files and the browser-voice fallback)
function sayDose(d, l) {
  const to = l === 'vi' ? ' đến ' : ' to ';
  const r = s => s.replace(/(\d+)–(\d+)/g, `$1${to}$2`);
  return d.split('·').map(p => p.trim()).map(p => {
    const m = p.match(/^(?:(Start|Bắt đầu)\s+)?(\d+(?:–\d+)?)\s*×\s*(\d+(?:–\d+)?)\s*(.*)$/);
    if (m) {
      const [, start, sets, reps, rest] = m;
      let unit = rest.trim(), tail = '';
      const sp = unit.match(/^(.*?)(,.*)$/); if (sp) { unit = sp[1]; tail = sp[2]; }
      if (/^(mỗi|per)\b/.test(unit)) unit = (l === 'vi' ? 'lần ' : 'reps ') + unit;
      if (/^s\b/.test(unit)) unit = unit.replace(/^s\b/, l === 'vi' ? 'giây' : 'seconds');
      const lead = start ? (l === 'vi' ? 'Bắt đầu với ' : 'Start with ') : '';
      const body = l === 'vi'
        ? `${r(sets)} hiệp, mỗi hiệp ${r(reps)}${unit ? ' ' + unit : ' lần'}`
        : `${r(sets)} sets of ${r(reps)}${unit ? ' ' + unit : ' reps'}`;
      return lead + body + r(tail).replace(/×/g, l === 'vi' ? ' hiệp, mỗi hiệp ' : ' sets of ');
    }
    return r(p).replace(/(\d) s\b/g, l === 'vi' ? '$1 giây' : '$1 seconds').replace(/(\d) min\b/g, l === 'vi' ? '$1 phút' : '$1 minutes').replace(/\+/g, l === 'vi' ? ' trở lên' : ' or more');
  }).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join('. ');
}
function tidy(s, l) {
  const to = l === 'vi' ? ' đến ' : ' to ';
  return s.replace(/(\d+)–(\d+)/g, `$1${to}$2`).replace(/\s*\(([^)]*)\)/g, ', $1,')
    .replace(/(\d) ?cm\b/g, l === 'vi' ? '$1 xăng-ti-mét' : '$1 centimetres').replace(/(\d)°/g, l === 'vi' ? '$1 độ' : '$1 degrees')
    .replace(/\+/g, l === 'vi' ? ' trở lên' : ' or more').replace(/\s+,/g, ',').replace(/ {2,}/g, ' ').replace(/,\./g, '.').replace(/,\s*,/g, ',').replace(/,\./g, '.').replace(/\.\./g, '.');
}
function exScript(x, l) {
  const t = x[l];
  const ord = l === 'vi' ? ['Một', 'Hai', 'Ba', 'Bốn'] : ['Step one', 'Step two', 'Step three', 'Step four'];
  const steps = t.s.map((s, i) => `${ord[i]}. ${s}`).join(' ');
  return tidy(steps, l);
}
const CUES = {
  rest: { en: 'Rest.', vi: 'Nghỉ.' },
  count: { en: 'Three. Two. One.', vi: 'Ba. Hai. Một.' },
  go: { en: 'Next set. Go.', vi: 'Vào hiệp tiếp theo.' },
  last: { en: 'Last set.', vi: 'Hiệp cuối.' },
  next: { en: 'Next exercise.', vi: 'Chuyển sang bài tiếp theo.' },
  done: { en: 'Combo complete. Great work. Walk easy for five minutes to cool down.', vi: 'Hoàn thành combo. Làm tốt lắm. Đi bộ nhẹ năm phút để thả lỏng nhé.' },
};
