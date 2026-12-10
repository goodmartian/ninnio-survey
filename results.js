import { STEPS, PRIVATE } from './questions.js';
import { UI, pickLang, setLang } from './strings.js';
import { bears, drawing } from './art.js';
import { chartFor, sampleStats } from './charts.js';
import { ENDPOINT } from './config.js';

const lang = pickLang();
const t = UI[lang];
const DEMO = new URLSearchParams(location.search).has('demo');
document.documentElement.lang = lang;
document.title = `${t.resultsTitle} · Ninnio`;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

async function loadStats() {
  if (DEMO) return sampleStats(STEPS);
  if (!ENDPOINT) return null;
  const r = await fetch(`${ENDPOINT}?action=stats`);
  if (!r.ok) throw new Error(`stats ${r.status}`);
  return r.json();
}

async function main() {
  const app = document.getElementById('app');
  const top = el('header', 'top');
  const brand = el('a', 'wordmark', 'ninnio');
  brand.href = `./?lang=${lang}`;
  const nav = el('nav', 'lang');
  for (const code of Object.keys(UI)) {
    const b = el('button', code === lang ? 'on' : '', code.toUpperCase());
    b.type = 'button';
    b.onclick = () => code !== lang && setLang(code);
    nav.append(b);
  }
  top.append(brand, nav);

  const page = el('main', 'screen results');
  const hero = el('div', 'picture brand');
  hero.innerHTML = bears();
  page.append(hero);
  page.append(el('h1', null, t.resultsTitle), el('p', 'lead', t.resultsLead));
  const total = el('p', 'total');
  page.append(total);
  const cta = el('a', 'btn primary', t.takeSurvey);
  cta.href = `./?lang=${lang}`;
  page.append(cta);
  app.replaceChildren(top, page);

  let stats;
  try {
    stats = await loadStats();
  } catch (err) {
    console.error('Could not load results', err);
    page.append(el('p', 'notice', t.loadError));
    return;
  }
  if (!stats || !stats.n) {
    page.append(el('p', 'notice', t.noData));
    return;
  }
  if (stats.sample) page.insertBefore(el('p', 'badge', t.sample), total);
  total.innerHTML = `<strong>${stats.n}</strong> ${t.parents(stats.n).replace(/^\d+\s/, '')}`;

  for (const s of STEPS) {
    const qs = s.questions.filter((q) => !PRIVATE.has(q.id) && (q.options || q.rows || q.kind === 'scale'));
    if (!qs.length) continue;
    const sec = el('section', 'charts');
    const head = el('div', 'section-head');
    const pic = el('div', 'picture mini');
    pic.append(drawing(s.art));
    head.append(pic, el('h2', null, s.title[lang]));
    sec.append(head);
    qs.forEach((q) => sec.append(chartFor(q, stats, lang, t)));
    page.append(sec);
  }
}

main();
