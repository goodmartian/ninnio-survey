// Charts drawn from the answer counts: bars for choices, a histogram for 1–5 scales,
// 100 % stacked bars for grids. Plain HTML, so they reflow on a phone.
// stats = { n, answered: {key: k}, counts: {key: {option: count}} }

const pct = (c, base) => (base ? Math.round((100 * c) / base) : 0);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

// One tooltip for the page, placed near the pointer or the focused mark.
let tip;
function hover(target, text) {
  target.tabIndex = 0;
  target.setAttribute('aria-label', text);
  const show = (x, y) => {
    tip ??= document.body.appendChild(el('div', 'tip'));
    tip.textContent = text;
    tip.style.left = `${Math.min(x + 12, innerWidth - tip.offsetWidth - 8)}px`;
    tip.style.top = `${y - tip.offsetHeight - 10}px`;
    tip.classList.add('on');
  };
  const hide = () => tip?.classList.remove('on');
  target.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
  target.addEventListener('pointerleave', hide);
  target.addEventListener('focus', () => {
    const r = target.getBoundingClientRect();
    show(r.left + r.width / 2, r.top);
  });
  target.addEventListener('blur', hide);
}

function table(rows, t) {
  const d = el('details', 'table-view');
  d.append(el('summary', null, t.table));
  const tb = el('table');
  const head = tb.createTHead().insertRow();
  [t.answer, t.count, t.share_].forEach((h) => head.append(el('th', null, h)));
  const body = tb.createTBody();
  rows.forEach(([label, c, p]) => {
    const r = body.insertRow();
    [label, c, `${p}%`].forEach((v) => (r.insertCell().textContent = v));
  });
  d.append(tb);
  return d;
}

function frame(q, lang, t, base) {
  const card = el('figure', 'chart');
  const cap = el('figcaption');
  cap.append(el('h3', null, q.q[lang]));
  cap.append(el('span', 'n', t.parents(base)));
  card.append(cap);
  return card;
}

export function barChart(q, stats, lang, t) {
  const base = stats.answered[q.id] || 0;
  const counts = stats.counts[q.id] || {};
  const card = frame(q, lang, t, base);
  const rows = q.options
    .map((o) => [o[lang], counts[o.id] || 0])
    .sort((a, b) => (q.ordered ? 0 : b[1] - a[1]))
    .map(([label, c]) => [label, c, pct(c, base)]);
  const list = el('div', 'bars');
  const maxC = Math.max(...rows.map((r) => r[1]));
  rows.forEach(([label, c, p]) => {
    const row = el('div', 'bar-row');
    row.append(el('span', 'bar-label', label));
    const track = el('span', 'bar-track');
    const fill = el('span', c && c === maxC ? 'bar-fill top' : 'bar-fill');
    fill.style.setProperty('--w', `${p}%`);
    track.append(fill);
    row.append(track);
    row.append(el('span', 'bar-value', `${p}%`));
    hover(row, `${label}: ${p}% (${c})`);
    list.append(row);
  });
  card.append(list);
  card.append(table(rows, t));
  return card;
}

export function scaleChart(q, stats, lang, t) {
  const base = stats.answered[q.id] || 0;
  const counts = stats.counts[q.id] || {};
  const card = frame(q, lang, t, base);
  const levels = ['1', '2', '3', '4', '5'];
  const sum = levels.reduce((s, l) => s + Number(l) * (counts[l] || 0), 0);
  const mean = base ? (sum / base).toFixed(1) : '–';
  const wrap = el('div', 'scale');
  const big = el('div', 'scale-mean');
  big.append(el('strong', null, mean), el('span', null, `/ 5 ${t.mean}`));
  wrap.append(big);
  const cols = el('div', 'cols');
  const max = Math.max(1, ...levels.map((l) => counts[l] || 0));
  const rows = [];
  levels.forEach((l) => {
    const c = counts[l] || 0;
    const p = pct(c, base);
    rows.push([l, c, p]);
    const col = el('div', 'col');
    const bar = el('span', 'col-bar');
    bar.style.setProperty('--h', `${(100 * c) / max}%`);
    col.append(el('span', 'col-value', `${p}%`), bar, el('span', 'col-label', l));
    hover(col, `${l}: ${p}% (${c})`);
    cols.append(col);
  });
  wrap.append(cols);
  const ends = el('div', 'ends');
  ends.append(el('span', null, `1 · ${q.ends[0][lang]}`), el('span', null, `5 · ${q.ends[1][lang]}`));
  card.append(wrap, ends, table(rows, t));
  return card;
}

export function gridChart(q, stats, lang, t) {
  const base = Math.max(0, ...q.rows.map((r) => stats.answered[`${q.id}.${r.id}`] || 0));
  const card = frame(q, lang, t, base);
  card.classList.add('grid-chart', q.levels.length > 3 ? 'diverging' : 'sequential');
  const legend = el('div', 'legend');
  q.levels.forEach((lv, i) => {
    const k = el('span', 'key');
    k.append(el('i', `seg s${i}`), document.createTextNode(lv[lang]));
    legend.append(k);
  });
  card.append(legend);
  // Rank rows by the strongest level ("must have", "agree").
  const strong = q.levels.length > 3 ? ['4', '5'] : [q.levels[0].id];
  const rows = q.rows.map((r) => {
    const key = `${q.id}.${r.id}`;
    const b = stats.answered[key] || 0;
    const c = stats.counts[key] || {};
    const score = b ? strong.reduce((s, l) => s + (c[l] || 0), 0) / b : 0;
    return { r, b, c, score };
  }).sort((a, b) => b.score - a.score);
  const list = el('div', 'stacks');
  const tableRows = [];
  rows.forEach(({ r, b, c, score }) => {
    const row = el('div', 'stack-row');
    const head = el('div', 'stack-head');
    head.append(el('span', 'bar-label', r[lang]), el('span', 'bar-value', `${Math.round(100 * score)}%`));
    const bar = el('div', 'stack');
    q.levels.forEach((lv, i) => {
      const n = c[lv.id] || 0;
      if (!n) return;
      const seg = el('span', `seg s${i}`);
      seg.style.flexGrow = n;
      hover(seg, `${r[lang]} · ${lv[lang]}: ${pct(n, b)}% (${n})`);
      bar.append(seg);
    });
    row.append(head, bar);
    list.append(row);
    tableRows.push([r[lang], Math.round(score * b), Math.round(100 * score)]);
  });
  card.append(list, table(tableRows, t));
  return card;
}

export function chartFor(q, stats, lang, t) {
  if (q.kind === 'scale') return scaleChart(q, stats, lang, t);
  if (q.kind === 'grid') return gridChart(q, stats, lang, t);
  return barChart(q, stats, lang, t);
}

// Sample answers so the charts can be seen before the survey is live (?demo only).
export function sampleStats(steps, n = 214) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const stats = { n, answered: {}, counts: {}, sample: true };
  const add = (key, base, ids, weights) => {
    stats.answered[key] = base;
    const c = (stats.counts[key] = {});
    ids.forEach((id, i) => (c[id] = Math.round(base * weights[i])));
  };
  for (const step of steps) for (const q of step.questions) {
    const base = Math.round(n * (0.7 + 0.3 * rnd()));
    if (q.kind === 'grid') {
      q.rows.forEach((r) => {
        const w = q.levels.map(() => rnd() ** 1.5);
        const s = w.reduce((a, b) => a + b, 0);
        add(`${q.id}.${r.id}`, base, q.levels.map((l) => l.id), w.map((x) => x / s));
      });
    } else if (q.options || q.kind === 'scale') {
      const ids = q.options ? q.options.map((o) => o.id) : ['1', '2', '3', '4', '5'];
      const w = ids.map(() => rnd() ** 2);
      const s = q.kind === 'multi' ? 1 / (q.max ? 0.9 : 1.4) : w.reduce((a, b) => a + b, 0);
      add(q.id, base, ids, w.map((x) => Math.min(1, x / s)));
    }
  }
  return stats;
}
