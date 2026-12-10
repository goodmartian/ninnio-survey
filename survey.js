import { STEPS, HIGHLIGHTS } from './questions.js';
import { UI, pickLang, setLang } from './strings.js';
import { bears, drawing } from './art.js';
import { chartFor, sampleStats } from './charts.js';
import { ENDPOINT } from './config.js';

const lang = pickLang();
const t = UI[lang];
const params = new URLSearchParams(location.search);
const DEMO = params.has('demo');
const KEY = 'ninnio.survey.v2';
const app = document.getElementById('app');

document.documentElement.lang = lang;
document.title = t.title;

// Saved progress: answers, current step, whether it was sent.
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
const state = {
  id: saved.id || crypto.randomUUID(),
  answers: saved.answers || {},
  step: saved.step ?? -1,
  sent: saved.sent || false,
  pending: saved.pending || null,
};
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function langSwitch() {
  const nav = el('nav', 'lang');
  for (const code of Object.keys(UI)) {
    const b = el('button', code === lang ? 'on' : '', code.toUpperCase());
    b.type = 'button';
    b.setAttribute('aria-pressed', code === lang);
    b.onclick = () => code !== lang && setLang(code);
    nav.append(b);
  }
  return nav;
}

function header() {
  const h = el('header', 'top');
  const brand = el('a', 'wordmark', 'ninnio');
  brand.href = './';
  h.append(brand, langSwitch());
  return h;
}

function picture(name) {
  const card = el('div', `picture ${name === 'bears' ? 'brand' : ''}`);
  if (name === 'bears') card.innerHTML = bears();
  else card.append(drawing(name));
  return card;
}

function render(screen) {
  app.replaceChildren(header(), screen);
  window.scrollTo({ top: 0, behavior: 'instant' });
  screen.querySelector('h1')?.focus({ preventScroll: true });
}

// ---------- intro ----------
function intro() {
  const s = el('main', 'screen intro');
  s.append(picture('bears'));
  s.append(el('p', 'kicker', t.kicker));
  const h = el('h1', null, t.heroTitle);
  h.tabIndex = -1;
  s.append(h, el('p', 'lead', t.heroText));
  const facts = el('ul', 'facts');
  t.heroFacts.forEach((f) => facts.append(el('li', null, f)));
  s.append(facts);
  if (state.sent) s.append(el('p', 'notice', t.already));
  const go = el('button', 'btn primary', state.sent ? t.again : t.start);
  go.onclick = () => {
    if (state.sent) Object.assign(state, { id: crypto.randomUUID(), answers: {}, sent: false });
    state.step = 0;
    save();
    show();
  };
  s.append(go, el('p', 'fine', t.privacy));
  render(s);
}

// ---------- questions ----------
const visible = (q) => !q.show || q.show(state.answers);
const stepVisible = (i) => !STEPS[i].show || STEPS[i].show(state.answers);
const shownSteps = () => STEPS.map((_, i) => i).filter(stepVisible);
function nextStep(from, dir) {
  let i = from + dir;
  while (i >= 0 && i < STEPS.length && !stepVisible(i)) i += dir;
  return i;
}

// Same order for one person on every visit, different between people.
function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) / 4294967296);
}
function arrange(q, items) {
  if (q.ordered || q.shuffle === false) return items;
  const rnd = seeded(state.id + q.id);
  const free = items.filter((o) => !o.fixed);
  for (let i = free.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [free[i], free[j]] = [free[j], free[i]];
  }
  return [...free, ...items.filter((o) => o.fixed)];
}

function answered(q) {
  const a = state.answers[q.id];
  if (q.kind === 'grid') return q.rows.every((r) => a?.[r.id]);
  if (Array.isArray(a)) return a.length > 0;
  return a != null && a !== '';
}

function choice(q, o, type, block) {
  const b = el('button', `choice ${type}`);
  b.type = 'button';
  b.setAttribute('role', type === 'radio' ? 'radio' : 'checkbox');
  b.append(el('span', 'mark'), el('span', 'text', o[lang]));
  const sync = () => {
    const a = state.answers[q.id];
    const on = type === 'radio' ? a === o.id : (a || []).includes(o.id);
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on);
  };
  b.onclick = () => {
    if (type === 'radio') state.answers[q.id] = o.id;
    else {
      const a = new Set(state.answers[q.id] || []);
      if (a.has(o.id)) a.delete(o.id);
      else if (o.fixed && o.id !== 'other') { a.clear(); a.add(o.id); }
      else if (q.max && a.size >= q.max) {
        block.querySelector('.hint')?.classList.add('warn');
        return;
      } else {
        q.options.filter((x) => x.fixed && x.id !== 'other').forEach((x) => a.delete(x.id));
        a.add(o.id);
      }
      state.answers[q.id] = [...a];
      block.querySelector('.hint')?.classList.remove('warn');
    }
    changed(block);
  };
  b._sync = sync;
  return b;
}

function scaleRow(current, onPick, labels, name) {
  const row = el('div', 'scale-pick');
  row.setAttribute('role', 'radiogroup');
  row.setAttribute('aria-label', name);
  ['1', '2', '3', '4', '5'].forEach((v, i) => {
    const b = el('button', 'dot', v);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    if (labels) b.setAttribute('aria-label', `${v} · ${labels[i]}`);
    b._sync = () => {
      const on = current() === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
    };
    b.onclick = () => onPick(v);
    row.append(b);
  });
  return row;
}

function questionBlock(q) {
  const block = el('fieldset', `q q-${q.kind}`);
  block.dataset.id = q.id;
  if (q.kind === 'note') {
    block.append(el('p', 'note', q.q[lang]));
    return block;
  }
  block.append(el('legend', null, q.q[lang]));
  if (q.hint) block.append(el('p', 'hint', q.hint[lang]));
  else if (q.max) block.append(el('p', 'hint', t.pickUpTo(q.max)));

  if (q.kind === 'single' || q.kind === 'multi') {
    const list = el('div', 'choices');
    if (q.kind === 'single') list.setAttribute('role', 'radiogroup');
    arrange(q, q.options).forEach((o) => list.append(choice(q, o, q.kind === 'single' ? 'radio' : 'checkbox', block)));
    block.append(list);
    if (q.options.some((o) => o.id === 'other')) {
      // "Something else" opens a short field for their own words.
      const own = el('input', 'other-text');
      own.placeholder = t.otherPlaceholder;
      own.setAttribute('aria-label', t.otherPlaceholder);
      own.maxLength = 200;
      own.value = state.answers[`${q.id}_other`] || '';
      own.oninput = () => {
        state.answers[`${q.id}_other`] = own.value.trim();
        save();
      };
      own._sync = () => {
        const a = state.answers[q.id];
        const on = Array.isArray(a) ? a.includes('other') : a === 'other';
        const was = !own.hidden;
        own.hidden = !on;
        if (on && !was && document.activeElement?.closest?.('fieldset') === block) own.focus();
      };
      block.append(own);
    }
  } else if (q.kind === 'scale') {
    block.append(scaleRow(() => state.answers[q.id], (v) => { state.answers[q.id] = v; changed(block); }, null, q.q[lang]));
    const ends = el('div', 'ends');
    ends.append(el('span', null, q.ends[0][lang]), el('span', null, q.ends[1][lang]));
    block.append(ends);
  } else if (q.kind === 'grid') {
    const rows = el('div', 'grid-rows');
    arrange(q, q.rows).forEach((r) => {
      const row = el('div', 'grid-row');
      row.append(el('p', 'grid-label', r[lang]));
      const cur = () => state.answers[q.id]?.[r.id];
      const pick = (v) => {
        state.answers[q.id] = { ...(state.answers[q.id] || {}), [r.id]: v };
        changed(block);
      };
      if (q.compact) {
        row.append(scaleRow(cur, pick, q.levels.map((l) => l[lang]), r[lang]));
      } else {
        const seg = el('div', 'segmented');
        seg.setAttribute('role', 'radiogroup');
        seg.setAttribute('aria-label', r[lang]);
        q.levels.forEach((lv) => {
          const b = el('button', null, lv[lang]);
          b.type = 'button';
          b.setAttribute('role', 'radio');
          b._sync = () => {
            const on = cur() === lv.id;
            b.classList.toggle('on', on);
            b.setAttribute('aria-checked', on);
          };
          b.onclick = () => pick(lv.id);
          seg.append(b);
        });
        row.append(seg);
      }
      rows.append(row);
    });
    if (q.compact) {
      const ends = el('div', 'ends sticky');
      ends.append(el('span', null, q.levels[0][lang]), el('span', null, q.levels.at(-1)[lang]));
      block.append(ends);
    }
    block.append(rows);
  } else if (q.kind === 'text' || q.kind === 'email') {
    const input = q.kind === 'email' || q.short ? el('input') : el('textarea');
    if (q.kind === 'email') {
      input.type = 'email';
      input.autocomplete = 'email';
    }
    if (q.id === 'country') input.autocomplete = 'country-name';
    input.placeholder = q.placeholder?.[lang] || '';
    input.value = state.answers[q.id] || '';
    input.setAttribute('aria-label', q.q[lang]);
    input.oninput = () => {
      state.answers[q.id] = input.value.trim();
      changed(block, false);
    };
    block.append(input);
  } else if (q.kind === 'check') {
    block.classList.add('bare');
    block.querySelector('legend').classList.add('sr');
    const b = choice({ id: q.id }, { id: 'yes', [lang]: q.q[lang] }, 'checkbox', block);
    b.onclick = () => {
      state.answers[q.id] = state.answers[q.id]?.length ? [] : ['yes'];
      changed(block);
    };
    block.append(b);
  }
  block.append(el('p', 'error', t.required));
  return block;
}

let current;
function changed(block, sync = true) {
  save();
  if (sync) block.querySelectorAll('button, .other-text').forEach((b) => b._sync?.());
  block.classList.remove('invalid');
  current.querySelectorAll('fieldset').forEach((f) => {
    const q = STEPS[state.step].questions.find((x) => x.id === f.dataset.id);
    f.hidden = !visible(q);
  });
}

function step() {
  const i = state.step;
  const s = STEPS[i];
  const shown = shownSteps();
  const pos = shown.indexOf(i);
  const screen = el('main', 'screen step');
  const bar = el('div', 'progress');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-valuemin', 0);
  bar.setAttribute('aria-valuemax', shown.length);
  bar.setAttribute('aria-valuenow', pos + 1);
  shown.forEach((_, k) => bar.append(el('i', k < pos ? 'done' : k === pos ? 'now' : '')));
  screen.append(bar, el('p', 'kicker', t.stepOf(pos + 1, shown.length)));
  screen.append(picture(s.art));
  const h = el('h1', null, s.title[lang]);
  h.tabIndex = -1;
  screen.append(h, el('p', 'lead', s.lead[lang]));
  const form = el('form');
  form.noValidate = true;
  // Bots fill every field; people never see this one.
  const trap = el('input', 'trap');
  trap.name = 'website';
  trap.tabIndex = -1;
  trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true');
  form.append(trap);
  s.questions.forEach((q) => form.append(questionBlock(q)));
  const nav = el('div', 'nav');
  const back = el('button', 'btn ghost', t.back);
  back.type = 'button';
  back.onclick = () => { state.step = nextStep(i, -1); save(); show(); };
  const last = nextStep(i, 1) >= STEPS.length;
  const next = el('button', 'btn primary', last ? t.send : t.next);
  next.type = 'submit';
  nav.append(back, next);
  form.append(nav);
  form.onsubmit = async (e) => {
    e.preventDefault();
    const missing = s.questions.filter((q) => q.required && visible(q) && !answered(q));
    form.querySelectorAll('fieldset').forEach((f) => f.classList.toggle('invalid', missing.some((q) => q.id === f.dataset.id)));
    if (missing.length) {
      form.querySelector('.invalid')?.scrollIntoView({ behavior: motion() ? 'smooth' : 'instant', block: 'center' });
      return;
    }
    if (trap.value) return;
    if (!last) { state.step = nextStep(i, 1); save(); show(); return; }
    next.disabled = true;
    next.textContent = t.sending;
    await submit();
    show();
  };
  screen.append(form);
  current = screen;
  render(screen);
  screen.querySelectorAll('button, .other-text').forEach((b) => b._sync?.());
  changed(form, false);
}

const motion = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- sending ----------
function flatten() {
  const out = {};
  STEPS.forEach((s, i) => s.questions.forEach((q) => {
    if (!stepVisible(i) || !visible(q) || q.kind === 'note') return;
    const a = state.answers[q.id];
    if (a == null || a === '') return;
    if (q.kind === 'grid') for (const [r, v] of Object.entries(a)) out[`${q.id}.${r}`] = v;
    else if (Array.isArray(a)) { if (a.length) out[q.id] = a.join('|'); }
    else out[q.id] = a;
    const own = state.answers[`${q.id}_other`];
    const picked = Array.isArray(a) ? a.includes('other') : a === 'other';
    if (picked && own) out[`other.${q.id}`] = own;
  }));
  return out;
}

// The answer stays in state.pending until the Sheet confirms it ({ok: true}).
// Sending twice is safe: the script ignores an id it already has.
async function post(payload) {
  // text/plain keeps it a simple request (no CORS preflight); Apps Script reads the body.
  const r = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(payload) });
  const reply = await r.json();
  if (!reply.ok) throw new Error(`Sheet refused the answer: ${reply.error}`);
}

let retryTimer;
let retryDelay = 5000;
function retryLater() {
  clearTimeout(retryTimer);
  retryTimer = setTimeout(flushPending, retryDelay);
  retryDelay = Math.min(retryDelay * 2, 120000);
}

async function submit() {
  const payload = {
    id: state.id,
    lang,
    source: params.get('src') || '',
    answers: flatten(),
  };
  state.sent = true;
  state.step = STEPS.length;
  state.pending = payload;
  save();
  if (!ENDPOINT) return;
  await flushPending();
}

let sending = false;
async function flushPending() {
  if (!state.pending || !ENDPOINT || sending) return;
  sending = true;
  try {
    await post(state.pending);
    state.pending = null;
    save();
    document.querySelector('.thanks .lead.saved')?.replaceWith(el('p', 'lead', t.thanksText));
  } catch (err) {
    console.error('Survey send failed, kept on this device and retried', err);
    retryLater();
  } finally {
    sending = false;
  }
}
addEventListener('online', flushPending);

// ---------- results ----------
export async function loadStats() {
  if (DEMO) return sampleStats(STEPS);
  if (!ENDPOINT) return null;
  const r = await fetch(`${ENDPOINT}?action=stats`);
  if (!r.ok) throw new Error(`stats ${r.status}`);
  return r.json();
}

async function thanks() {
  const s = el('main', 'screen thanks');
  s.append(picture('bears'));
  const h = el('h1', null, t.thanksTitle);
  h.tabIndex = -1;
  s.append(h, state.pending ? el('p', 'lead saved', t.thanksSaved) : el('p', 'lead', t.thanksText));
  const actions = el('div', 'actions');
  const share = el('button', 'btn primary', t.share);
  share.onclick = async () => {
    const url = new URL('./', location.href).href;
    try {
      if (navigator.share) await navigator.share({ title: t.title, text: t.shareText, url });
      else {
        await navigator.clipboard.writeText(url);
        share.textContent = t.copied;
      }
    } catch (err) {
      console.info('Share closed', err);
    }
  };
  const all = el('a', 'btn ghost', t.seeAll);
  all.href = `results.html?lang=${lang}${DEMO ? '&demo' : ''}`;
  actions.append(share, all);
  s.append(actions);
  const charts = el('section', 'charts');
  s.append(charts);
  render(s);
  try {
    const stats = await loadStats();
    if (!stats || !stats.n) return charts.append(el('p', 'notice', t.noData));
    if (stats.sample) charts.append(el('p', 'badge', t.sample));
    const qs = STEPS.flatMap((x) => x.questions);
    HIGHLIGHTS.forEach((id) => charts.append(chartFor(qs.find((q) => q.id === id), stats, lang, t)));
  } catch (err) {
    console.error('Could not load results', err);
    charts.append(el('p', 'notice', t.loadError));
  }
}

function show() {
  flushPending();
  if (state.step < 0) return intro();
  if (state.step >= STEPS.length) return thanks();
  step();
}

if (app) show();
