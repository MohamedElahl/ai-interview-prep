// Teaching mode: course map, presenter view, printable quiz and shareable question sets.
// A question set is defined entirely by its link (topics, level, count and seed), so every
// student who opens the same link gets the same questions in the same order. Nothing is sent anywhere.
import { COURSES } from '../content/courses.js';
import { topicById } from './content.js';
import { playLesson } from './learn.js';
import { inline, esc } from './md.js';

export const TEACH_PAGES = ['courses', 'course', 'set', 'present', 'print'];
const LEVELS = [['mixed', 'Mixed, easy to hard'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];
const COUNTS = [5, 10, 15, 20, 30];
const MAX_N = 40;
const LETTERS = 'ABCDEFGHIJ';

/* ---------- Seeded random numbers ---------- */
/** mulberry32: a tiny, fast generator with good enough spread for shuffling questions. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffleWith = (a, rand) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const newSeed = () => 1 + Math.floor(Math.random() * 99999);

/* ---------- Courses ---------- */
const courseById = id => COURSES.find(c => c.id === id);
const sessionsOf = c => c.modules.flatMap((m, mi) => m.sessions.map((s, si) => ({ ...s, module: m, mi, si })));
const findSession = (c, sid) => sessionsOf(c).find(s => s.id === sid);
/** Loaded topics with something to ask. Ids from modules that are not merged yet are dropped here. */
const liveTopics = ids => [...new Set(ids)].map(topicById).filter(Boolean);
const askable = t => t.quiz.length || t.path.length;

function coursesView(app) {
  app.innerHTML = `<h1>Courses</h1>
  <p class="muted">Teaching mode. Each course is split into modules and sessions. A session page lists its learning goals and the topics it uses, with tools for the classroom: a full-screen presenter, a printable quiz and a link that gives every student the same questions.</p>
  <div class="grid roles">${COURSES.map(c => {
    const all = sessionsOf(c);
    return `<a class="topic role" href="#/course/${c.id}"><b>${esc(c.title)}</b><span class="muted small">${esc(c.about)}</span>
      <span class="small">${c.modules.length} modules · ${all.length} sessions</span></a>`;
  }).join('')}</div>`;
}

function courseView(app, c) {
  app.innerHTML = `<a class="back" href="#/courses">← All courses</a><h1>${esc(c.title)}</h1><p class="muted">${esc(c.about)}</p>
  ${c.modules.map((m, mi) => `<h2>Module ${mi + 1} · ${esc(m.title)}</h2><div class="grid">${m.sessions.map((s, si) => {
    const n = liveTopics(s.topics).length, soon = new Set(s.topics).size - n;
    return `<a class="topic" href="#/course/${c.id}/${s.id}"><span class="muted small">Session ${si + 1}</span><b>${esc(s.title)}</b>
      <span class="muted small">${n} topic${n === 1 ? '' : 's'}${soon ? ` · ${soon} coming soon` : ''}</span></a>`;
  }).join('')}</div>`).join('')}`;
}

function topicTile(t) {
  const bits = [t.path.length && `${t.path.length} lessons`, t.quiz.length && `${t.quiz.length} quiz questions`].filter(Boolean).join(' · ');
  return `<div class="topic"><b>${esc(t.title)}</b><span class="muted small">${bits}</span>
    <div class="row tight"><a class="btn" href="#/topic/${t.id}/lesson">Summary</a>${t.path.length ? `<a class="btn" href="#/topic/${t.id}/learn">Lessons</a>` : ''}</div></div>`;
}

function sessionView(app, c, s, q) {
  const all = sessionsOf(c), k = all.findIndex(x => x.id === s.id), prev = all[k - 1], next = all[k + 1];
  const topics = liveTopics(s.topics), soon = new Set(s.topics).size - topics.length;
  const qs = topics.filter(askable);
  const level = LEVELS.some(l => l[0] === q.get('l')) ? q.get('l') : 'mixed';
  const n = COUNTS.includes(+q.get('n')) ? +q.get('n') : 10;
  let seed = (parseInt(q.get('s'), 10) >>> 0) || newSeed();
  app.innerHTML = `<a class="back" href="#/course/${c.id}">← ${esc(c.title)}</a>
  <p class="muted small">Module ${s.mi + 1} · ${esc(s.module.title)} · Session ${s.si + 1}</p>
  <h1>${esc(s.title)}</h1>
  <h2>Learning goals</h2><p class="muted small">By the end of the session students can:</p>
  <ul>${s.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
  <h2>Topics</h2>
  ${topics.length ? `<div class="grid">${topics.map(topicTile).join('')}</div>` : ''}
  ${soon ? `<p class="muted small">${soon} more topic${soon === 1 ? '' : 's'} for this session ${soon === 1 ? 'is' : 'are'} coming soon.</p>` : ''}
  ${qs.length ? `<div class="card teach-tools"><b>Classroom tools</b>
    <p class="muted small">Questions come from the quiz banks and lessons of the topics above. The same link always gives the same questions in the same order.</p>
    <div class="row"><label>Level <select id="t-lv">${LEVELS.map(([v, name]) => `<option value="${v}" ${v === level ? 'selected' : ''}>${name}</option>`).join('')}</select></label>
      <label>Questions <select id="t-n">${COUNTS.map(v => `<option ${v === n ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <button id="t-new">New questions</button></div>
    <div class="row"><a class="btn primary" id="t-present">Present</a><a class="btn" id="t-print">Print</a><a class="btn" id="t-play">Try as a student</a></div>
    <label class="share small">Link for students <span class="row tight"><input id="t-link" readonly aria-label="Link for students"><button id="t-copy">Copy link</button></span></label>
    <span id="t-status" class="small muted" aria-live="polite"></span></div>` : ''}
  <div class="row between">${prev ? `<a href="#/course/${c.id}/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="#/course/${c.id}/${next.id}">${esc(next.title)} →</a>` : ''}</div>`;
  if (!qs.length) return;
  const $ = sel => app.querySelector(sel);
  const update = () => {
    const query = setQuery({ topics: qs, level: $('#t-lv').value, n: +$('#t-n').value, seed, from: `${c.id}.${s.id}` });
    $('#t-present').href = `#/present?${query}`;
    $('#t-print').href = `#/print?${query}`;
    $('#t-play').href = `#/set?${query}`;
    $('#t-link').value = `${location.origin}${location.pathname}#/set?${query}`;
    // Keep the choice in this page's address so a reload shows the same set (no new history entry, no re-render).
    history.replaceState(null, '', `#/course/${c.id}/${s.id}?l=${$('#t-lv').value}&n=${$('#t-n').value}&s=${seed}`);
  };
  $('#t-lv').onchange = $('#t-n').onchange = update;
  $('#t-new').onclick = () => { seed = newSeed(); update(); $('#t-status').textContent = 'New set of questions ready.'; };
  $('#t-copy').onclick = async () => {
    const inp = $('#t-link');
    try { await navigator.clipboard.writeText(inp.value); $('#t-status').textContent = 'Link copied.'; }
    catch { inp.select(); $('#t-status').textContent = 'Press Ctrl+C (or Cmd+C) to copy the selected link.'; }
  };
  $('#t-link').onfocus = e => e.target.select();
  update();
}

/* ---------- Question sets ---------- */
function setQuery({ topics, level, n, seed, from }) {
  return `t=${topics.map(t => t.id).join(',')}&l=${level}&n=${n}&s=${seed}${from ? `&c=${encodeURIComponent(from)}` : ''}`;
}
function parseSet(q) {
  const ids = (q.get('t') || '').split(',').map(x => x.trim()).filter(Boolean);
  const topics = liveTopics(ids).filter(askable);
  const level = LEVELS.some(l => l[0] === q.get('l')) ? q.get('l') : 'mixed';
  const n = Math.min(MAX_N, Math.max(1, parseInt(q.get('n'), 10) || 10));
  const seed = (parseInt(q.get('s'), 10) >>> 0) || 1;
  // c=course.session links back to the session the set came from.
  const [cid, sid] = (q.get('c') || '').split('.');
  const course = courseById(cid), session = course && findSession(course, sid);
  return { ids, topics, level, n, seed, missing: new Set(ids).size - topics.length,
    back: session ? `#/course/${course.id}/${session.id}` : '#/courses', backLabel: session ? 'Back to the session' : 'All courses',
    title: session ? session.title : topics.map(t => t.title).join(', ') };
}

/**
 * The questions of a set, in order. Uses the quiz builder from app.js (quiz bank plus lesson questions),
 * with Math.random swapped for the seeded generator while it runs so the draw is repeatable.
 * Generated exercises are left out: their numbers are random by design, so students would not match.
 */
function buildSet(quizSteps, { topics, level, n, seed }) {
  const rand = seededRandom(seed), real = Math.random;
  let per;
  Math.random = rand;
  try { per = topics.map(t => quizSteps(t, level, n + 6).filter(s => !s.gen && s.t !== 'info').map(s => ({ ...s, topic: t.title }))); }
  finally { Math.random = real; }
  // A mixed list comes back sorted easy to hard, so taking from the front would give only easy questions.
  // Put an evenly spaced pick (this topic's share of the set) first, then the rest as spares.
  if (level === 'mixed') {
    const share = Math.ceil(n / per.length);
    per = per.map(a => {
      if (a.length <= share) return a;
      const pick = new Set(Array.from({ length: share }, (_, k) => Math.floor(k * a.length / share)));
      return [...a.filter((_, j) => pick.has(j)), ...a.filter((_, j) => !pick.has(j))];
    });
  }
  const out = [];
  while (out.length < n && per.some(a => a.length)) for (const a of per) if (a.length && out.length < n) out.push(a.shift());
  const rank = { easy: 0, medium: 1, hard: 2 };
  if (level === 'mixed') out.sort((a, b) => (rank[a.lv] ?? 1) - (rank[b.lv] ?? 1));
  return out.map(s => ({ ...s, view: layout(s, rand) }));
}

/** A fixed option order for presenting and printing, so letters on the screen match the printed sheet. */
function layout(s, rand) {
  if (s.t === 'mc' || s.t === 'fill') return { opts: shuffleWith(s.o.map((text, i) => ({ text, ok: i === 0 })), rand) };
  if (s.t === 'tf') return { opts: [{ text: 'True', ok: s.a === true }, { text: 'False', ok: s.a === false }] };
  if (s.t === 'order') {
    let lines = shuffleWith(s.lines, rand);
    if (lines.length > 1 && lines.join('\n') === s.lines.join('\n')) lines = [...lines.slice(1), lines[0]];
    return { lines };
  }
  if (s.t === 'match') return { right: shuffleWith(s.pairs.map(p => p[1]), rand) };
  return {};
}

const levelName = lv => LEVELS.find(l => l[0] === lv)[1];
const slot = filled => `<span class="slot">${filled ? inline(filled) : '&nbsp;'}</span>`;
function questionHtml(s, filled = '') {
  const code = s.code ? `<pre><code>${esc(s.code)}</code></pre>` : '';
  if (s.t === 'fill') {
    const [a, b = ''] = s.q.split('___');
    return s.code ? `<p class="muted small">Fill the blank</p><pre><code>${esc(a)}${slot(filled)}${esc(b)}</code></pre>`
      : `<p class="muted small">Fill the blank</p><h2 class="tq">${inline(a)}${slot(filled)}${inline(b)}</h2>`;
  }
  const lead = { tf: 'True or false?', type: 'Type the answer', order: 'Put the lines in order', match: 'Match the pairs' }[s.t];
  return `${lead ? `<p class="muted small">${lead}</p>` : ''}${s.q ? `<h2 class="tq">${inline(s.q)}</h2>` : ''}${code}`;
}
const okIndex = s => s.view.opts?.findIndex(o => o.ok) ?? -1;
/** The answer as HTML, for the presenter and the answer key. */
function answerHtml(s) {
  if (s.view.opts) { const i = okIndex(s); return `<b>${LETTERS[i]}</b> · ${inline(s.view.opts[i].text)}`; }
  if (s.t === 'type') return `<code>${esc(s.a?.[0] ?? s.num)}</code>`;
  if (s.t === 'order') return s.lines.map(l => `<b>${LETTERS[s.view.lines.indexOf(l)]}</b>`).join(', ');
  if (s.t === 'match') return s.pairs.map((p, i) => `${i + 1}–<b>${LETTERS[s.view.right.indexOf(p[1])]}</b>`).join(', ');
  return '';
}
function choicesHtml(s, cls) {
  if (s.view.opts) return `<ol class="${cls}">${s.view.opts.map((o, i) => `<li data-ok="${o.ok ? 1 : 0}"><span class="let">${LETTERS[i]}</span><span>${inline(o.text)}</span></li>`).join('')}</ol>`;
  if (s.t === 'order') return `<ol class="${cls} code">${s.view.lines.map((l, i) => `<li><span class="let">${LETTERS[i]}</span><code>${esc(l)}</code></li>`).join('')}</ol>`;
  if (s.t === 'match') return `<div class="tmatch"><ol class="${cls}">${s.pairs.map((p, i) => `<li><span class="let">${i + 1}</span><span>${inline(p[0])}</span></li>`).join('')}</ol>
    <ol class="${cls}">${s.view.right.map((r, i) => `<li><span class="let">${LETTERS[i]}</span><span>${inline(r)}</span></li>`).join('')}</ol></div>`;
  return '';
}

function emptySet(app, set) {
  app.innerHTML = `<h1>Question set not available</h1>
  <p class="muted">${set.ids.length ? 'The topics in this link are not on the site yet, or have no questions. Try again after the site updates.' : 'This link does not name any topics.'}</p>
  <p><a class="btn" href="${set.back}">${esc(set.backLabel)}</a></p>`;
}

/* ---------- Student player ---------- */
function setView(app, set, quizSteps) {
  if (!set.topics.length) return emptySet(app, set);
  const steps = buildSet(quizSteps, set);
  playLesson(app, {
    title: `${set.title} · ${levelName(set.level)} set`, steps, lessonId: `set:${set.seed}`,
    backHref: set.back, backLabel: set.backLabel, doneTitle: () => 'Question set complete'
  });
}

/* ---------- Presenter ---------- */
let presenterCleanup = null;
function presentView(app, set, quizSteps) {
  if (!set.topics.length) return emptySet(app, set);
  const steps = buildSet(quizSteps, set), total = steps.length;
  let i = 0, shown = false;
  app.innerHTML = `<div class="present" role="region" aria-label="Presenter view">
    <div class="pres-top"><span class="pres-count" aria-live="polite"></span><span class="muted small pres-meta"></span>
      <span class="row tight"><button data-a="fs" title="Full screen (F)">Full screen</button><a class="btn" href="${set.back}" data-a="exit" title="Exit (Esc)">Exit</a></span></div>
    <div class="bar"><i></i></div>
    <div class="pres-body" tabindex="-1"></div>
    <div class="pres-nav"><button data-a="prev">← Previous</button><button class="primary" data-a="show">Show answer</button><button data-a="next">Next →</button></div>
    <p class="muted small pres-help">Space shows the answer · arrow keys move · F for full screen · Esc to exit</p></div>`;
  const root = app.querySelector('.present'), body = root.querySelector('.pres-body');
  const $ = a => root.querySelector(`[data-a=${a}]`);
  document.body.classList.add('presenting');

  function draw() {
    root.querySelector('.bar i').style.width = `${i >= total ? 100 : 100 * (i + (shown ? 1 : 0)) / total}%`;
    if (i >= total) {
      root.querySelector('.pres-count').textContent = `${total} of ${total}`;
      root.querySelector('.pres-meta').textContent = '';
      body.innerHTML = `<h2 class="tq">End of the set</h2><p class="pres-ans-text">${total} questions. Go back to review any of them, or exit to the session.</p>`;
      $('show').hidden = true; $('next').disabled = true; $('prev').disabled = false;
      return;
    }
    const s = steps[i];
    root.querySelector('.pres-count').textContent = `Question ${i + 1} of ${total}`;
    root.querySelector('.pres-meta').textContent = `${s.topic} · ${s.lv || ''}`;
    const fill = s.t === 'fill' && shown ? s.o[0] : '';
    body.innerHTML = questionHtml(s, fill) + choicesHtml(s, 'pres-opts') +
      (shown ? `<div class="pres-ans"><div><span class="muted small">Answer</span> ${answerHtml(s)}</div>${s.w ? `<p>${inline(s.w)}</p>` : ''}</div>` : '');
    if (shown) body.querySelectorAll('.pres-opts li[data-ok]').forEach(li => li.classList.add(li.dataset.ok === '1' ? 'right' : 'dim'));
    $('show').hidden = false;
    $('show').textContent = shown ? 'Hide answer' : 'Show answer';
    $('prev').disabled = i === 0; $('next').disabled = false;
  }
  const go = d => { const j = Math.max(0, Math.min(total, i + d)); if (j !== i) { i = j; shown = false; draw(); } };
  const toggle = () => { if (i < total) { shown = !shown; draw(); } };
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else root.requestFullscreen?.().catch(() => {});
  };
  // After a click, hand focus back to the slide so Space keeps meaning "show the answer".
  const then = f => () => { f(); body.focus({ preventScroll: true }); };
  $('prev').onclick = then(() => go(-1));
  $('next').onclick = then(() => go(1));
  $('show').onclick = then(toggle);
  $('fs').onclick = then(fullscreen);
  body.onclick = e => { if (!shown && !e.target.closest('a')) toggle(); };

  const onKey = e => {
    if (!root.isConnected) return cleanup();
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown') go(1);
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') go(-1);
    else if (k === ' ' || k === 'Enter') { if (e.target.closest?.('button,a,input,select')) return; toggle(); }
    else if (k === 'Home') go(-i);
    else if (k === 'End') go(total - 1 - i);
    else if (k === 'f' || k === 'F') fullscreen();
    else if (k === 'Escape') { if (!document.fullscreenElement) location.hash = set.back; return; }
    else return;
    e.preventDefault();
  };
  function cleanup() {
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', cleanup);
    document.body.classList.remove('presenting');
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    presenterCleanup = null;
  }
  presenterCleanup?.();
  presenterCleanup = cleanup;
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', cleanup);
  draw();
  body.focus({ preventScroll: true });
}

/* ---------- Printable quiz ---------- */
function printView(app, set, quizSteps) {
  if (!set.topics.length) return emptySet(app, set);
  const steps = buildSet(quizSteps, set);
  const meta = `${set.topics.map(t => esc(t.title)).join(', ')} · ${levelName(set.level)} · ${steps.length} questions · set ${set.seed}`;
  app.innerHTML = `<div class="noprint"><a class="back" href="${set.back}">← ${esc(set.backLabel)}</a>
    <div class="row"><button class="primary" id="p-print">Print</button><label class="small"><input type="checkbox" id="p-key" checked> Include the answer key</label></div>
    <p class="muted small">The answer key starts on a new page. Use your browser’s print dialogue to save as PDF.</p></div>
  <div class="printable">
    <h1>${esc(set.title)}</h1><p class="muted small">${meta}</p>
    <p class="namerow"><span>Name: </span><span>Date: </span></p>
    <ol class="pq">${steps.map(s => `<li>${questionHtml(s)}${choicesHtml(s, 'popts')}${s.t === 'type' ? '<p class="answer-line">Answer: </p>' : ''}${s.t === 'order' ? '<p class="answer-line">Order: </p>' : ''}</li>`).join('')}</ol>
    <section class="answer-key"><h2>Answer key</h2><p class="muted small">${meta}</p>
      <ol>${steps.map(s => `<li>${answerHtml(s)}${s.w ? `<div class="small">${inline(s.w)}</div>` : ''}</li>`).join('')}</ol></section>
  </div>`;
  app.querySelector('#p-print').onclick = () => window.print();
  app.querySelector('#p-key').onchange = e => { app.querySelector('.answer-key').hidden = !e.target.checked; };
}

/* ---------- Router entry ---------- */
/** Called by the router in app.js. quizSteps is the quiz builder from app.js, passed in to avoid an import cycle. */
export function renderTeach(app, page, parts, q, { quizSteps }) {
  presenterCleanup?.();
  if (page === 'courses') return coursesView(app);
  if (page === 'course') {
    const c = courseById(parts[1]);
    if (!c) { app.innerHTML = '<h1>Course not found</h1><p><a href="#/courses">All courses</a></p>'; return; }
    if (!parts[2]) return courseView(app, c);
    const s = findSession(c, parts[2]);
    if (!s) { app.innerHTML = `<h1>Session not found</h1><p><a href="#/course/${c.id}">Back to the course</a></p>`; return; }
    return sessionView(app, c, s, q);
  }
  const set = parseSet(q);
  if (page === 'present') return presentView(app, set, quizSteps);
  if (page === 'print') return printView(app, set, quizSteps);
  return setView(app, set, quizSteps);
}
