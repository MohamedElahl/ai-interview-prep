// AI engineering calculators: quick estimates for questions interviewers really ask.
// Each calculator is data (fields, presets) plus a compute function; one renderer draws them all.
// Inputs are kept in the address (#/tools/<id>?k=v...), so a filled-in calculator can be shared by link.
import { esc, md } from './md.js';
import { topicById } from './content.js';
import { shareUrl, copyLink } from './share.js';

const GiB = 1024 ** 3;
const num = (n, d = 1) => Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '–';
const gb = bytes => `${num(bytes / GiB, bytes / GiB < 10 ? 2 : 1)} GB`;
const pct = x => Number.isFinite(x) ? `${num(100 * x, 1)}%` : '–';
const usd = x => !Number.isFinite(x) ? '–' : `$${x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: x < 1 ? 4 : 2 })}`;
const div = (a, b) => b ? a / b : NaN;

const PRECISION = [['4', 'FP32 (4 bytes)'], ['2', 'FP16 / BF16 (2 bytes)'], ['1', 'FP8 / INT8 (1 byte)'], ['0.5', 'INT4 (0.5 bytes)']];

// Published architecture numbers: parameters (billions), layers, KV heads, head size.
const MODELS = {
  'llama31-8b': { label: 'Llama 3.1 8B', P: 8.03, L: 32, kvh: 8, hd: 128 },
  'llama31-70b': { label: 'Llama 3.1 70B', P: 70.6, L: 80, kvh: 8, hd: 128 },
  'qwen25-7b': { label: 'Qwen2.5 7B', P: 7.62, L: 28, kvh: 4, hd: 128 },
  'mistral-7b': { label: 'Mistral 7B', P: 7.24, L: 32, kvh: 8, hd: 128 }
};
// Memory bandwidth in GB/s, from the makers' spec sheets.
const HARDWARE = {
  t4: ['NVIDIA T4 (16 GB)', 320], rtx3060: ['RTX 3060 (12 GB)', 360], rtx4090: ['RTX 4090 (24 GB)', 1008],
  a100: ['A100 80 GB SXM', 2039], h100: ['H100 SXM (80 GB)', 3350], orin: ['Jetson AGX Orin (64 GB)', 204.8]
};

export const TOOLS = [
  {
    id: 'gpu', icon: '🧠', title: 'GPU memory for an LLM',
    blurb: 'Will a model fit on your GPU? Weights, KV cache and training state, added up.',
    topics: ['local-llms', 'cuda-gpu', 'quantization', 'llm-ops'],
    presets: { field: 'model', apply: id => MODELS[id] && { P: MODELS[id].P, L: MODELS[id].L, kvh: MODELS[id].kvh, hd: MODELS[id].hd } },
    fields: [
      { k: 'model', label: 'Model', type: 'select', value: 'llama31-8b', options: [...Object.entries(MODELS).map(([k, m]) => [k, m.label]), ['custom', 'Custom']] },
      { k: 'P', label: 'Parameters', unit: 'billion', value: 8.03, step: 0.1 },
      { k: 'L', label: 'Layers', value: 32, step: 1 },
      { k: 'kvh', label: 'KV heads', value: 8, step: 1 },
      { k: 'hd', label: 'Head size', value: 128, step: 1 },
      { k: 'mode', label: 'Use', type: 'select', value: 'infer', options: [['infer', 'Inference'], ['lora', 'LoRA fine-tuning'], ['full', 'Full fine-tuning (Adam)']] },
      { k: 'wb', label: 'Weight precision', type: 'select', value: '2', options: PRECISION },
      { k: 'kvb', label: 'KV cache precision', type: 'select', value: '2', options: [['2', 'FP16 (2 bytes)'], ['1', 'FP8 (1 byte)']] },
      { k: 'ctx', label: 'Context length', unit: 'tokens', value: 8192, step: 1024 },
      { k: 'batch', label: 'Sequences at once', value: 1, step: 1 },
      { k: 'gpu', label: 'GPU memory', unit: 'GB', value: 24, step: 1 }
    ],
    compute(v) {
      const P = v.P * 1e9, perToken = 2 * v.L * v.kvh * v.hd * v.kvb;
      const kv = perToken * v.ctx * v.batch;
      let rows, total;
      if (v.mode === 'full') {
        const w = P * 2, g = P * 2, opt = P * 12;
        total = w + g + opt;
        rows = [['Weights (BF16)', gb(w)], ['Gradients (BF16)', gb(g)], ['Adam state + FP32 master copy', gb(opt), '12 bytes per parameter'], ['Total, before activations', gb(total), 'Activations grow with batch and sequence length']];
      } else if (v.mode === 'lora') {
        const w = P * v.wb, adapters = P * 0.01 * 16;
        total = (w + adapters) * 1.1;
        rows = [['Frozen base weights', gb(w), v.wb === 0.5 ? 'INT4 base: this is QLoRA' : ''], ['Adapters + their training state', gb(adapters), 'About 1% of parameters, 16 bytes each'], ['Runtime overhead (~10%)', gb(total - w - adapters)], ['Total, before activations', gb(total)]];
      } else {
        const w = P * v.wb;
        total = (w + kv) * 1.1;
        rows = [['Weights', gb(w)], ['KV cache', gb(kv), `${num(perToken / 1024, 0)} KB per token`], ['Runtime overhead (~10%)', gb(total - w - kv)], ['Total', gb(total)]];
      }
      const cap = v.gpu * GiB, fits = total <= cap;
      const out = { rows, verdict: fits ? ['ok', `Fits, with ${gb(cap - total)} to spare.`] : ['bad', `Does not fit. You need about ${Math.ceil(total / cap)} GPUs of this size, or lower precision.`] };
      if (v.mode === 'infer') {
        const maxCtx = Math.floor((cap / 1.1 - P * v.wb) / (perToken * v.batch));
        out.rows.push(['Longest context that fits', maxCtx > 0 ? `${num(maxCtx, 0)} tokens` : 'None: the weights alone are too big']);
      }
      return out;
    },
    how: `- **Weights** = parameters × bytes per parameter. 8 billion × 2 bytes (FP16) ≈ 15 GB.
- **KV cache** = 2 (keys and values) × layers × KV heads × head size × bytes × context length × sequences. Models with grouped-query attention (few KV heads) need far less.
- **Full fine-tuning with Adam** in mixed precision needs about 16 bytes per parameter: BF16 weights and gradients (2 + 2), plus an FP32 master copy and two Adam moments (4 + 4 + 4). Activations come on top.
- **LoRA** trains small adapters (here about 1% of the parameters) on frozen weights; with INT4 base weights it is QLoRA.
- The 10% overhead covers the CUDA context, temporary buffers and fragmentation. Real use varies by framework. GB here means 1024³ bytes, the way GPU memory is quoted.`,
    say: 'Start from bytes per parameter, then add the KV cache, which grows with context length and concurrent users. That is why long-context serving runs out of memory before the weights do.'
  },
  {
    id: 'quant', icon: '🗜️', title: 'Quantisation: size and speed',
    blurb: 'How much smaller and faster a model gets at lower precision.',
    topics: ['quantization', 'edge-deploy', 'local-llms'],
    fields: [
      { k: 'P', label: 'Parameters', unit: 'billion', value: 8, step: 0.1 },
      { k: 'from', label: 'From', type: 'select', value: '2', options: PRECISION },
      { k: 'to', label: 'To', type: 'select', value: '0.6', options: [...PRECISION, ['0.6', '4-bit GGUF Q4_K_M (≈4.8 bits)']] },
      { k: 'hw', label: 'Hardware', type: 'select', value: 'rtx4090', options: [...Object.entries(HARDWARE).map(([k, h]) => [k, `${h[0]}: ${h[1]} GB/s`]), ['custom', 'Custom bandwidth']] },
      { k: 'bw', label: 'Memory bandwidth', unit: 'GB/s', value: 1008, step: 10 }
    ],
    presets: { field: 'hw', apply: id => HARDWARE[id] && { bw: HARDWARE[id][1] } },
    compute(v) {
      const a = v.P * 1e9 * v.from, b = v.P * 1e9 * v.to;
      const tps = bytes => v.bw * 1e9 / bytes;
      return {
        rows: [['Size before', gb(a)], ['Size after', gb(b)], ['Smaller by', `${num(a / b, 1)}× (${pct(1 - b / a)} less)`],
          ['Decode speed before, at most', `${num(tps(a), 0)} tokens/s`], ['Decode speed after, at most', `${num(tps(b), 0)} tokens/s`, 'One sequence; real systems reach roughly 50 to 80% of this']],
        verdict: v.to < 1 ? ['warn', 'At 4 bits, check accuracy on your own task: quality usually drops a little, more for small models.'] : v.to === 1 ? ['ok', '8-bit usually keeps accuracy very close to the original.'] : null
      };
    },
    how: `- **Size** = parameters × bits per weight ÷ 8. GGUF 4-bit formats store scales alongside the weights, so they average a little over 4 bits.
- **Generating text one token at a time is memory-bound**: every new token reads all the weights once. So tokens per second can be at most memory bandwidth ÷ model size. Halve the bytes and you roughly double the ceiling.
- Processing the prompt (prefill) is compute-bound instead, so quantisation helps it less, unless the hardware has fast low-precision maths (INT8 or FP8 tensor cores).`,
    say: 'Quantisation buys memory and speed because decoding is bandwidth-bound. I would quantise weights to INT8 or 4-bit, keep sensitive layers higher, and measure accuracy on a held-out set before and after.'
  },
  {
    id: 'metrics', icon: '🎯', title: 'Metrics from a confusion matrix',
    blurb: 'Precision, recall, F1 and the traps of accuracy on imbalanced data.',
    topics: ['metrics', 'ai-ml-python'],
    fields: [
      { k: 'tp', label: 'True positives', value: 80, step: 1 },
      { k: 'fp', label: 'False positives', value: 120, step: 1 },
      { k: 'fn', label: 'False negatives', value: 20, step: 1 },
      { k: 'tn', label: 'True negatives', value: 9780, step: 1 }
    ],
    compute({ tp, fp, fn, tn }) {
      const n = tp + fp + fn + tn, prec = div(tp, tp + fp), rec = div(tp, tp + fn), spec = div(tn, tn + fp);
      const f1 = div(2 * prec * rec, prec + rec), acc = div(tp + tn, n), prev = div(tp + fn, n), base = Math.max(prev, 1 - prev);
      const mcc = div(tp * tn - fp * fn, Math.sqrt((tp + fp) * (tp + fn) * (tn + fp) * (tn + fn)));
      const out = {
        rows: [['Accuracy', pct(acc)], ['Precision', pct(prec), 'Of the cases flagged, how many were right'], ['Recall (sensitivity)', pct(rec), 'Of the real cases, how many were caught'],
          ['Specificity', pct(spec)], ['F1 score', num(f1, 3)], ['Balanced accuracy', pct((rec + spec) / 2)], ['MCC', num(mcc, 3), '−1 to 1; 0 means no better than chance'],
          ['Positives in the data', pct(prev)], ['Accuracy of always guessing the majority', pct(base)]]
      };
      if (n && acc - base < 0.05) out.verdict = ['warn', `Accuracy (${pct(acc)}) is barely above, or below, always guessing the majority (${pct(base)}). Judge this model by precision, recall and F1.`];
      else if (n) out.verdict = ['ok', 'Accuracy is clearly above the majority-class baseline.'];
      return out;
    },
    how: `- **Precision** = TP ÷ (TP + FP). **Recall** = TP ÷ (TP + FN). **F1** is their harmonic mean.
- **Specificity** = TN ÷ (TN + FP). **Balanced accuracy** averages recall and specificity, so it ignores class imbalance.
- **MCC** (Matthews correlation coefficient) uses all four cells and stays honest on imbalanced data.
- The example is a fraud model on 10,000 transactions: 98.6% accuracy sounds great, but guessing "not fraud" every time scores 99%.`,
    say: 'On imbalanced data I never report accuracy alone. I pick precision or recall based on the cost of each mistake, then tune the decision threshold for it.'
  },
  {
    id: 'cost', icon: '💸', title: 'LLM cost and throughput',
    blurb: 'Monthly bill, response time and rate limits for an LLM feature.',
    topics: ['llm-ops', 'llm-apis', 'cloud-ai-choice'],
    fields: [
      { k: 'req', label: 'Requests per day', value: 5000, step: 100 },
      { k: 'tin', label: 'Input tokens per request', value: 1500, step: 100 },
      { k: 'tout', label: 'Output tokens per request', value: 300, step: 50 },
      { k: 'pin', label: 'Input price', unit: '$ per 1M tokens', value: 0.15, step: 0.01 },
      { k: 'pout', label: 'Output price', unit: '$ per 1M tokens', value: 0.6, step: 0.01 },
      { k: 'rpm', label: 'Peak requests per minute', value: 20, step: 1 },
      { k: 'speed', label: 'Output speed', unit: 'tokens/s', value: 200, step: 10 },
      { k: 'ttft', label: 'Time to first token', unit: 's', value: 0.4, step: 0.1 },
      { k: 'tpm', label: 'Your tokens-per-minute limit', value: 8000, step: 1000 }
    ],
    compute(v) {
      const per = (v.tin * v.pin + v.tout * v.pout) / 1e6, day = per * v.req;
      const need = v.rpm * (v.tin + v.tout), latency = v.ttft + div(v.tout, v.speed);
      return {
        rows: [['Cost per request', usd(per)], ['Cost per 1,000 requests', usd(per * 1000)], ['Cost per day', usd(day)], ['Cost per month (30 days)', usd(day * 30)],
          ['Share of cost from output', pct(div(v.tout * v.pout, v.tin * v.pin + v.tout * v.pout))], ['Typical response time', `${num(latency, 1)} s`, 'Time to first token + output ÷ speed'],
          ['Tokens per minute at peak', num(need, 0)]],
        verdict: need <= v.tpm ? ['ok', `Peak traffic uses ${pct(need / v.tpm)} of your tokens-per-minute limit.`] : ['bad', `Peak traffic needs ${num(need / v.tpm, 1)}× your tokens-per-minute limit: requests will be rejected (HTTP 429). Queue, cache, shorten prompts or raise the limit.`]
      };
    },
    how: `- **Cost per request** = input tokens × input price + output tokens × output price, with prices per million tokens. The defaults are example prices: check your provider's pricing page.
- **Response time** ≈ time to first token + output tokens ÷ output speed. Long answers dominate it, which is why streaming makes apps feel faster.
- **Rate limits** are often set in tokens per minute (TPM) as well as requests. Peak TPM = peak requests per minute × tokens per request.
- Cost levers: shorter prompts, prompt caching, a smaller model for easy requests (routing), and limits on output length.`,
    say: 'I estimate cost per request from token counts, multiply by traffic, then cut it with caching, prompt trimming and routing easy requests to a smaller model. I size for peak tokens per minute, not the daily average.'
  },
  {
    id: 'sensors', icon: '📡', title: 'Sensor range and stopping distance',
    blurb: 'Is a sensor setup good enough to stop in time? Camera pixels, lidar points and radar resolution.',
    topics: ['sensors', 'fusion-arch', 'point-clouds', 'kalman'],
    fields: [
      { k: 'kmh', label: 'Speed', unit: 'km/h', value: 100, step: 5 },
      { k: 'react', label: 'Reaction time (perception + actuation)', unit: 's', value: 0.5, step: 0.1 },
      { k: 'dec', label: 'Braking deceleration', unit: 'm/s²', value: 6, step: 0.5 },
      { k: 'range', label: 'Sensor range', unit: 'm', value: 150, step: 10 },
      { k: 'w', label: 'Object width', unit: 'm', value: 0.5, step: 0.1 },
      { k: 'fov', label: 'Camera horizontal field of view', unit: '°', value: 60, step: 5 },
      { k: 'px', label: 'Camera horizontal resolution', unit: 'pixels', value: 1920, step: 64 },
      { k: 'minpx', label: 'Pixels a detector needs', value: 20, step: 1 },
      { k: 'lres', label: 'Lidar horizontal resolution', unit: '°', value: 0.2, step: 0.05 },
      { k: 'bw', label: 'Radar bandwidth', unit: 'GHz', value: 1, step: 0.5 }
    ],
    compute(v) {
      const s = v.kmh / 3.6, stop = s * v.react + s * s / (2 * v.dec);
      const half = Math.tan(v.fov * Math.PI / 360), at = d => v.px * v.w / (2 * d * half);
      const camMax = v.px * v.w / (2 * v.minpx * half);
      const vmax = v.dec * (-v.react + Math.sqrt(v.react ** 2 + 2 * v.range / v.dec));
      const seen = Math.min(v.range, camMax);
      return {
        rows: [['Stopping distance', `${num(stop, 0)} m`, `${num(s * v.react, 0)} m reacting + ${num(s * s / (2 * v.dec), 0)} m braking`],
          ['Top speed this sensor range allows', `${num(vmax * 3.6, 0)} km/h`],
          ['Camera pixels on the object at that distance', num(at(stop), 0)], ['Camera detection range for this object', `${num(camMax, 0)} m`, `Where it is ${v.minpx} pixels wide`],
          ['Camera view width at that distance', `${num(2 * stop * half, 0)} m`],
          ['Lidar points across the object at that distance', num(v.w / (stop * v.lres * Math.PI / 180), 1), 'Per scan line'],
          ['Radar range resolution', `${num(0.15 / v.bw * 100, 0)} cm`, 'Two objects closer than this merge into one']],
        verdict: seen >= stop ? ['ok', `The object is detected ${num(seen - stop, 0)} m before the car must start reacting.`] : ['bad', `Too short: the object is seen at ${num(seen, 0)} m but stopping needs ${num(stop, 0)} m. Slow down, add a longer-range sensor, or use a narrower or higher-resolution camera.`]
      };
    },
    how: `- **Stopping distance** = speed × reaction time + speed² ÷ (2 × deceleration). Around 6 m/s² is firm braking on a dry road.
- **Camera pixels on an object** = resolution × object width ÷ (2 × distance × tan(field of view ÷ 2)). A narrower lens or more pixels puts more pixels on far objects.
- **Lidar points across an object** = object width ÷ (distance × angular resolution in radians).
- **Radar range resolution** = speed of light ÷ (2 × bandwidth): 1 GHz gives 15 cm.
- This is a straight-road, single-object estimate; real systems add tracking delay and safety margins.`,
    say: 'I size sensors backwards from stopping distance: at the target speed, each sensor must detect the smallest relevant object, like a pedestrian, early enough to react and brake, with margin. That sets the range, resolution and field of view.'
  }
];

/** Calculators that relate to a topic, for links from topic pages. */
export const toolsFor = topicId => TOOLS.filter(t => t.topics.includes(topicId));

export function renderTools(root, id, q) {
  const tool = TOOLS.find(t => t.id === id) || TOOLS[0];
  const v = {};
  for (const f of tool.fields) {
    const raw = q?.get(f.k);
    v[f.k] = f.type === 'select' ? (f.options.some(o => o[0] === raw) ? raw : f.value) : (raw !== null && raw !== undefined && raw !== '' && Number.isFinite(+raw) ? +raw : f.value);
  }
  // A link may name a preset without its numbers: fill them from the preset.
  if (tool.presets) {
    const vals = tool.presets.apply(v[tool.presets.field]);
    if (vals) for (const [k, x] of Object.entries(vals)) if (!q?.has(k)) v[k] = x;
  }
  const learn = tool.topics.map(topicById).filter(Boolean);
  root.innerHTML = `<h1>Tools</h1>
  <p class="muted">Quick estimates for questions interviewers ask. Change any number and the results update. The address keeps your numbers, so you can share a filled-in calculator by link.</p>
  <div class="chips tools-nav">${TOOLS.map(t => `<a class="chip ${t === tool ? 'on' : ''}" href="#/tools/${t.id}">${t.icon} ${esc(t.title)}</a>`).join('')}</div>
  <section class="card calc">
    <h2>${tool.icon} ${esc(tool.title)}</h2>
    <p class="muted">${esc(tool.blurb)}</p>
    <div class="calc-grid">
      <div class="calc-in">${tool.fields.map(f => `<label><span>${esc(f.label)}${f.unit ? ` <small class="muted">(${esc(f.unit)})</small>` : ''}</span>${f.type === 'select'
        ? `<select data-k="${f.k}">${f.options.map(([val, lab]) => `<option value="${esc(val)}" ${String(v[f.k]) === val ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`
        : `<input type="number" inputmode="decimal" data-k="${f.k}" value="${v[f.k]}" step="${f.step || 'any'}" min="0">`}</label>`).join('')}
        <div class="row"><button class="ghost small" id="calc-reset">Reset to example</button><button class="ghost small" id="calc-share" title="Copy a link with these numbers">🔗 Share</button></div></div>
      <div class="calc-out" aria-live="polite"></div>
    </div>
    <details><summary>How it is worked out</summary>${md(tool.how)}</details>
    <p><b>Say it in an interview:</b> ${esc(tool.say)}</p>
    ${learn.length ? `<p class="small">Learn more: ${learn.map(t => `<a href="#/topic/${t.id}">${esc(t.title)}</a>`).join(' · ')}</p>` : ''}
  </section>`;

  const out = root.querySelector('.calc-out');
  root.querySelector('#calc-share').onclick = e => copyLink(shareUrl(`tools/${tool.id}/`, `#/tools/${tool.id}`, location.hash.split('?')[1] || ''), e.currentTarget);
  const read = () => {
    for (const f of tool.fields) {
      const el = root.querySelector(`[data-k="${f.k}"]`);
      v[f.k] = f.type === 'select' ? (/^[\d.]+$/.test(el.value) && f.k !== 'model' && f.k !== 'hw' ? +el.value : el.value) : (el.value === '' ? NaN : +el.value);
    }
  };
  const draw = () => {
    read();
    const bad = tool.fields.filter(f => f.type !== 'select' && !(v[f.k] >= 0));
    if (bad.length) { out.innerHTML = `<p class="muted">Enter a number of zero or more for: ${bad.map(f => esc(f.label)).join(', ')}.</p>`; return; }
    const r = tool.compute(v);
    out.innerHTML = `${r.verdict ? `<div class="verdict ${r.verdict[0]}">${esc(r.verdict[1])}</div>` : ''}
      <table class="calc-table">${r.rows.map(([k, val, note]) => `<tr><th>${esc(k)}</th><td><b>${esc(val)}</b>${note ? `<div class="small muted">${esc(note)}</div>` : ''}</td></tr>`).join('')}</table>`;
    const qs = new URLSearchParams(tool.fields.map(f => [f.k, String(root.querySelector(`[data-k="${f.k}"]`).value)]));
    history.replaceState(null, '', `#/tools/${tool.id}?${qs}`);
  };
  root.querySelectorAll('[data-k]').forEach(el => el.addEventListener('input', () => {
    // Picking a preset fills its numbers; editing one of those numbers switches the preset to Custom.
    if (tool.presets && el.dataset.k === tool.presets.field) {
      const vals = tool.presets.apply(el.value);
      if (vals) for (const [k, x] of Object.entries(vals)) root.querySelector(`[data-k="${k}"]`).value = x;
    } else if (tool.presets) {
      const sel = root.querySelector(`[data-k="${tool.presets.field}"]`), vals = tool.presets.apply(sel.value);
      if (vals && el.dataset.k in vals && sel.querySelector('option[value=custom]')) sel.value = 'custom';
    }
    draw();
  }));
  root.querySelector('#calc-reset').onclick = () => { location.hash = `#/tools/${tool.id}`; };
  draw();
}
