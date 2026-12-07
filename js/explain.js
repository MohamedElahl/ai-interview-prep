// Tap-to-explain: finds known formulas and maths symbols in page text and makes them tappable.
// Tapping one opens a short plain explanation with an everyday example (data in content/explain.js).
import { FORMULAS, SYMBOLS } from '../content/explain.js';
import { esc } from './md.js';

const SYMBOL_RE = new RegExp('⁻¹|[' + Object.keys(SYMBOLS).filter(k => k.length === 1).join('') + ']|\\b(?:log|ln|exp)(?=\\(|[₀-₉]|\\s+(?:\\d|[A-Za-zα-ω]\\b|\\())', 'gu');

/** Find explainable pieces of a string: [{ start, end, kind: 'f' | 's', key }]. Formulas win over symbols. */
export function findMatches(text) {
  const out = [];
  const taken = [];
  const free = (a, b) => taken.every(([x, y]) => b <= x || a >= y);
  for (const f of FORMULAS) {
    const re = new RegExp(f.re.source, f.re.flags.includes('g') ? f.re.flags : f.re.flags + 'g');
    for (const m of text.matchAll(re)) {
      const start = m.index, end = m.index + m[0].length;
      if (end > start && free(start, end)) { out.push({ start, end, kind: 'f', key: f.id }); taken.push([start, end]); }
    }
  }
  for (const m of text.matchAll(SYMBOL_RE)) {
    const start = m.index, end = start + m[0].length;
    if (free(start, end)) out.push({ start, end, kind: 's', key: m[0] });
  }
  return out.sort((a, b) => a.start - b.start);
}

const BY_ID = Object.fromEntries(FORMULAS.map(f => [f.id, f]));
const SKIP = 'button, a, input, textarea, select, script, style, svg, label, .xp, .xp-pop, .code, [contenteditable]';
const topicNow = () => (location.hash.match(/#\/topic\/([^/?]+)/) || [])[1] || '';

/** The explanation shown for a symbol on the current page. */
function symbolText(key) {
  const s = SYMBOLS[key];
  if (!s) return null;
  const t = topicNow();
  return (s.alt || []).find(a => a.when.includes(t)) || s;
}

function wrapTextNode(node) {
  const text = node.nodeValue;
  if (!text || text.trim().length < 1) return;
  const found = findMatches(text);
  if (!found.length) return;
  const frag = document.createDocumentFragment();
  let at = 0;
  for (const m of found) {
    if (m.start > at) frag.append(text.slice(at, m.start));
    const span = document.createElement('span');
    span.className = 'xp' + (m.kind === 's' ? ' xp-s' : '');
    span.tabIndex = 0;
    span.setAttribute('role', 'button');
    span.setAttribute('aria-haspopup', 'dialog');
    span.dataset.k = m.kind;
    span.dataset.x = m.key;
    span.textContent = text.slice(m.start, m.end);
    span.setAttribute('aria-label', `${span.textContent} (explain)`);
    span.title = 'Tap for a plain explanation';
    frag.append(span);
    at = m.end;
  }
  if (at < text.length) frag.append(text.slice(at));
  node.replaceWith(frag);
}

/** Decorate every eligible text node under root. */
export function decorate(root) {
  if (!root || (root.nodeType === 1 && root.closest(SKIP))) return;
  if (root.nodeType === 3) { if (!root.parentElement?.closest(SKIP)) wrapTextNode(root); return; }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: n => n.parentElement && !n.parentElement.closest(SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(wrapTextNode);
}

// ---------- The explanation card ----------
let pop = null, opener = null;

function close() {
  if (!pop) return;
  pop.remove(); pop = null;
  if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  opener = null;
}

function cardHtml(el) {
  const shown = el.textContent;
  if (el.dataset.k === 'f') {
    const f = BY_ID[el.dataset.x];
    if (!f) return '';
    const listed = new Set((f.parts || []).map(p => p[0]));
    const syms = [...new Set([...shown.matchAll(SYMBOL_RE)].map(m => m[0]))].filter(k => ![...listed].some(p => p.includes(k)) && SYMBOLS[k]).map(k => [k, symbolText(k)]);
    const rows = [...(f.parts || []).map(([a, b]) => `<li><b>${esc(a)}</b>: ${esc(b)}</li>`),
      ...syms.map(([k, s]) => `<li><b>${esc(k)}</b>: ${esc(s.says)}</li>`)];
    return `<p class="xp-t">${esc(f.title)}</p><p>${esc(f.says)}</p>${rows.length ? `<ul>${rows.join('')}</ul>` : ''}<p class="xp-ex"><b>Example:</b> ${esc(f.example)}</p>`;
  }
  const s = symbolText(el.dataset.x);
  return s ? `<p class="xp-t">${esc(s.title)}</p><p>${esc(s.says)}</p><p class="xp-ex"><b>Example:</b> ${esc(s.example)}</p>` : '';
}

function open(el) {
  close();
  const html = cardHtml(el);
  if (!html) return;
  opener = el;
  pop = document.createElement('div');
  pop.className = 'xp-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Explanation');
  pop.tabIndex = -1;
  pop.innerHTML = `<button class="xp-x" aria-label="Close">✕</button>${html}`;
  document.body.append(pop);
  const r = el.getBoundingClientRect(), w = Math.min(360, innerWidth - 16);
  pop.style.width = w + 'px';
  pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  const below = r.bottom + 6, above = r.top - 6 - pop.offsetHeight;
  pop.style.top = (below + pop.offsetHeight < innerHeight - 8 || above < 8 ? Math.min(below, Math.max(8, innerHeight - 8 - pop.offsetHeight)) : above) + 'px';
  pop.focus({ preventScroll: true });
}

/** Start decorating the app root and listening for taps. */
export function initExplain(root) {
  let queued = new Set(), scheduled = false;
  const run = () => {
    scheduled = false;
    observer.disconnect();
    for (const n of queued) if (document.contains(n)) decorate(n);
    queued = new Set();
    observer.observe(root, { childList: true, subtree: true });
  };
  const observer = new MutationObserver(list => {
    for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) queued.add(n);
    if (!scheduled && queued.size) { scheduled = true; requestAnimationFrame(run); }
  });
  decorate(root);
  observer.observe(root, { childList: true, subtree: true });

  document.addEventListener('click', e => {
    const x = e.target.closest?.('.xp');
    if (x) { e.preventDefault(); opener === x && pop ? close() : open(x); return; }
    if (pop && (e.target.closest('.xp-x') || !e.target.closest('.xp-pop'))) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && pop) { close(); return; }
    const x = e.target.closest?.('.xp');
    if (x && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(x); }
  });
  addEventListener('hashchange', close);
  addEventListener('resize', close);
  addEventListener('scroll', close, { passive: true });
}
