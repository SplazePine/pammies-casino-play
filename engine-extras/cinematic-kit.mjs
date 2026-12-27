/**
 * Cinematic Kit v1 (cinematic-kit-v1, 0.1.0-proposed). PROPOSED, not DONE. An engine TOOL, not a block.
 * A data-driven cinematic layer for plain Canvas 2D games: a pure seekable timeline (at(t) -> frozen state),
 * named clocks with holds, a monotone-cubic camera with eases / holds / follow, grade presets (soft-light, screen,
 * multiply, saturation, vignette) with animated amounts, a spatial noise-mask transition between grades, contact
 * shadows, soft ring presets, painted-glow lights extracted from backdrop pixels, parallax mote layers, an
 * audio-sync event list, and seek-safe helpers for Lighting v1, Effects and Scene Manager.
 * Engine parts are used only through their frozen public APIs and are never edited. Zero imports, no Math.random,
 * no wall clock, no network, CPU only. Presets and scripts are JSON data; nothing here is specific to one game.
 */
export const NAME = 'CinematicKit';
export const VERSION = '0.1.0-proposed';
export const SLOTS = ['under-sprites', 'over-sprites', 'post-light', 'air', 'screen'];
const TAU = Math.PI * 2;
const fin = (v) => typeof v === 'number' && Number.isFinite(v);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, x) => a + (b - a) * x;

// ---------- easing (built-ins; an engine ease(name, t) can be handed in for exact parity) ----------
const BUILTIN_EASE = {
  linear: (x) => x, step: () => 0,
  smooth: (x) => x * x * (3 - 2 * x),
  inCubic: (x) => x * x * x, outCubic: (x) => 1 - (1 - x) * (1 - x) * (1 - x),
  inOutCubic: (x) => (x < 0.5 ? (2 * x) * (2 * x) * (2 * x) / 2 : 1 - (2 - 2 * x) * (2 - 2 * x) * (2 - 2 * x) / 2),
  inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
};

// ---------- hashing / noise (deterministic; no Math.random) ----------
/** Classic shader-style sine hash, fract(sin(n*127.1+311.7)*43758.5453). Deterministic in one JS engine. */
export function sinHash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
/** Integer hash of up to four ints -> [0, 1). Portable across engines. */
export function intHash(a, b = 0, c = 0, d = 0) {
  let h = Math.imul(a | 0, 0x9E3779B1) ^ Math.imul((b | 0) + 0x7F4A7C15, 0x85EBCA77) ^ Math.imul((c | 0) + 0x165667B1, 0xC2B2AE3D) ^ Math.imul((d | 0) + 0x27D4EB2F, 0x27D4EB2F);
  h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** Value noise field (rows x cols), octaves [[weight, scale], ...]; lattice hash 'sin' or 'int'. */
export function noiseField(cols, rows, spec = {}) {
  const oct = Array.isArray(spec.octaves) && spec.octaves.length ? spec.octaves : [[0.5, 22], [0.3, 9], [0.2, 4]];
  const useSin = spec.hash === 'sin', seed = fin(spec.seed) ? spec.seed : 0, L = spec.lattice || [57.3, 13.7, 91.1];
  const grid = useSin ? (gx, gy, s) => sinHash(gx * L[0] + gy * L[1] + s * L[2]) : (gx, gy, s) => intHash(gx, gy, s, seed);
  const vn = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return lerp(lerp(grid(xi, yi, s), grid(xi + 1, yi, s), u), lerp(grid(xi, yi + 1, s), grid(xi + 1, yi + 1, s), u), v); };
  const out = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { let v = 0; oct.forEach(([w, sc], k) => { v += w * vn(x / sc, y / sc, k + 1); }); out[y * cols + x] = v; }
  return out;
}

// ---------- blend math (CPU reference for the canvas grade ops; W3C Compositing Level 1) ----------
const sl = (b, s) => { if (s <= 0.5) return b - (1 - 2 * s) * b * (1 - b); const d = b <= 0.25 ? ((16 * b - 12) * b + 4) * b : Math.sqrt(b); return b + (2 * s - 1) * (d - b); };
const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const clipColor = (c) => { const l = lum(c), n = Math.min(...c), x = Math.max(...c); let o = c.slice(); if (n < 0) o = o.map((v) => l + (v - l) * l / (l - n)); if (x > 1) o = o.map((v) => l + (v - l) * (1 - l) / (x - l)); return o; };
const setLum = (c, l) => { const d = l - lum(c); return clipColor(c.map((v) => v + d)); };
const sat = (c) => Math.max(...c) - Math.min(...c);
const setSat = (c, s) => { const mx = Math.max(...c), mn = Math.min(...c); if (mx <= mn) return [0, 0, 0]; return c.map((v) => (v - mn) * s / (mx - mn)); };
/** Blend one backdrop pixel (0-255 RGB, opaque) with a source colour of alpha a. Returns 0-255 floats. */
export function blendPixel(op, back, src, a) {
  const b = back.map((v) => v / 255), s = src.map((v) => v / 255); let B;
  if (op === 'soft-light') B = b.map((v, i) => sl(v, s[i]));
  else if (op === 'screen') B = b.map((v, i) => v + s[i] - v * s[i]);
  else if (op === 'multiply') B = b.map((v, i) => v * s[i]);
  else if (op === 'saturation') B = setLum(setSat(b, sat(s)), lum(b));
  else if (op === 'source-over') B = s;
  else throw new TypeError('blendPixel: unknown op ' + op);
  return b.map((v, i) => 255 * ((1 - a) * v + a * B[i]));
}
/** The painted-glow rule: alpha from a backdrop pixel. rule = { rMin, rRange, warmMin, warmRange }. */
export function glowAlpha(r, g, b, rule) { return clamp((r - rule.rMin) / rule.rRange) * clamp((r - b - rule.warmMin) / rule.warmRange); }

// ---------- curves (JSON) ----------
// number | [numbers] | "name" (ref) | {ref} | {keys:[[t, v, ease?],...], clock?} | {mul:[..]} | {add:[..]} | {max:[..]} | {inv:c} | {lerp:[a,b,k]}
// | {wave:{base, terms:[[amp, f1, p1, f2, p2], ...]}, clock?}  (base + sum amp*sin(f1*t+p1)*sin(f2*t+p2))
function makeCurves(defs, ctx) {
  const compiled = {};
  const compile = (spec, path) => {
    if (fin(spec)) return () => spec;
    if (Array.isArray(spec) && spec.every(fin)) { const v = spec.slice(); return () => v; }
    if (typeof spec === 'string') return (E) => E.get(spec);
    if (!isObj(spec)) { ctx.problem('curve', path + ': not a curve'); return () => 0; }
    if ('ref' in spec) return (E) => E.get(spec.ref);
    if ('keys' in spec) {
      const K = spec.keys; const clock = spec.clock || 'scene';
      if (!Array.isArray(K) || !K.length || K.some((k, i) => !Array.isArray(k) || !fin(k[0]) || (i && k[0] < K[i - 1][0]))) { ctx.problem('curve', path + ': keys must be [[t, v, ease?], ...] with t not decreasing'); return () => 0; }
      const eases = K.map((k) => ctx.easeFn(k[2] || 'linear', path));
      return (E) => {
        const t = E.clock(clock);
        if (t < K[0][0]) return K[0][1];
        let i = K.length - 1; while (i > 0 && K[i][0] > t) i--;
        if (i === K.length - 1) return K[i][1];
        while (i < K.length - 2 && K[i + 1][0] <= t) i++;
        const a = K[i], b = K[i + 1], h = b[0] - a[0], e = h > 0 ? eases[i](clamp((t - a[0]) / h)) : 0;
        return Array.isArray(a[1]) ? a[1].map((v, j) => v + (b[1][j] - v) * e) : a[1] + (b[1] - a[1]) * e;
      };
    }
    if ('wave' in spec) {
      const w = spec.wave || {}, base = fin(w.base) ? w.base : 0, terms = Array.isArray(w.terms) ? w.terms : [], clock = spec.clock || 'scene';
      let memo = null;
      return (E) => {
        const t = E.clock(clock);
        if (ctx.F.PB_SEEK_X_FLICKER && memo && Math.floor(memo.t * 4) === Math.floor(t * 4)) return memo.v;   // planted: stale cache
        let v = base; for (const [amp, f1, p1, f2 = 0, p2 = Math.PI / 2] of terms) v += amp * Math.sin(f1 * t + p1) * Math.sin(f2 * t + p2);
        memo = { t, v }; return v;
      };
    }
    for (const op of ['mul', 'add', 'max']) if (op in spec) {
      const parts = (Array.isArray(spec[op]) ? spec[op] : []).map((s, i) => compile(s, path + '.' + op + i));
      if (op === 'mul') return (E) => { let v = parts[0](E); for (let i = 1; i < parts.length; i++) v = v * parts[i](E); return v; };
      if (op === 'add') return (E) => { let v = parts[0](E); for (let i = 1; i < parts.length; i++) v = v + parts[i](E); return v; };
      return (E) => { let v = parts[0](E); for (let i = 1; i < parts.length; i++) v = Math.max(v, parts[i](E)); return v; };
    }
    if ('inv' in spec) { const c = compile(spec.inv, path + '.inv'); return (E) => 1 - c(E); }
    if ('lerp' in spec) { const [a, b, k] = spec.lerp.map((s, i) => compile(s, path + '.lerp' + i)); return (E) => { const A = a(E), B = b(E), x = k(E); return Array.isArray(A) ? A.map((v, j) => v + (B[j] - v) * x) : A + (B - A) * x; }; }
    ctx.problem('curve', path + ': unknown curve form'); return () => 0;
  };
  for (const name of Object.keys(defs || {})) compiled[name] = compile(defs[name], name);
  return { compiled, compile };
}

// ---------- the kit ----------
export function createCinematic(opts = {}) {
  if (!isObj(opts)) throw new TypeError('createCinematic(opts): opts must be an object');
  const F = isObj(opts.fault) ? opts.fault : {};
  const problems = []; const seen = new Set();
  const problem = (code, message) => { const k = code + '|' + message; if (seen.has(k)) return; seen.add(k); problems.push({ code, message }); };
  const hookEase = typeof opts.ease === 'function' ? opts.ease : null;
  const easeFn = (name, path) => { if (name === 'step') return BUILTIN_EASE.step; if (hookEase) return (x) => hookEase(name, x); if (BUILTIN_EASE[name]) return BUILTIN_EASE[name]; problem('ease', (path || '') + ': unknown ease ' + name + ' (linear used)'); return BUILTIN_EASE.linear; };
  const targets = isObj(opts.targets) ? opts.targets : {};
  const makeCanvas = typeof opts.createCanvas === 'function' ? opts.createCanvas
    : (w, h) => { if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); return null; };
  let S0 = null, presets = {}, curves = null, holds = {}, events = [], cam = null, world = { w: 1280, h: 720 }, end = Infinity;
  let glowCanvases = null, maskCache = new Map(), noiseCache = new Map(), starCache = null, fxCache = null;

  // clocks: 'scene' is t; any named clock = t minus the held time before t (holds are [from, to] in scene time)
  function clockAt(name, t) {
    if (name === 'scene' || !name) return t;
    const H = holds[name]; if (!H) return t;
    let shift = 0;
    for (const [a, b] of H) { if (t < a) break; if (t < b) return a - shift; shift += b - a; }
    return t - shift;
  }
  function sceneOf(name, w) { const H = holds[name] || []; let t = w; for (const [a, b] of H) { if (t >= a) t += b - a; else break; } return t; }

  // camera: monotone cubic (Fritsch-Carlson) per channel; per-key ease remaps u; hold keys get flat tangents; follow keys track a target
  function buildCamera(spec) {
    const K = (spec && Array.isArray(spec.keys)) ? spec.keys.filter((k) => Array.isArray(k) && k.length >= 4 && k.slice(0, 4).every(fin)) : [];
    if (K.length < 2) { if (spec) problem('camera', 'camera needs at least 2 keys [t, x, y, zoom]'); return null; }
    const n = K.length, T = [];
    for (let ch = 1; ch <= 3; ch++) {
      const d = [], h = []; for (let i = 0; i < n - 1; i++) { h.push(K[i + 1][0] - K[i][0]); d.push(h[i] > 0 ? (K[i + 1][ch] - K[i][ch]) / h[i] : 0); }
      const m = new Array(n).fill(0);
      for (let i = 1; i < n - 1; i++) {
        if (F.PB_CAM_OVERSHOOT) { m[i] = (d[i - 1] + d[i]) / 2; continue; }   // planted: unlimited tangents (overshoots)
        if (d[i - 1] * d[i] > 0) { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); }
      }
      K.forEach((k, i) => { if (isObj(k[4]) && k[4].hold) m[i] = 0; });
      T.push(m);
    }
    const eases = K.map((k) => (isObj(k[4]) && k[4].ease ? easeFn(k[4].ease, 'camera') : null));
    return { K, T, eases, clampView: !spec || spec.clamp !== false };
  }
  function cameraAt(t) {
    if (!cam) return { x: world.w / 2, y: world.h / 2, z: 1 };
    const { K, T, eases } = cam; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= t) i++;
    const a = K[i], b = K[i + 1], h = b[0] - a[0]; let u = clamp((t - a[0]) / h); if (eases[i]) u = eases[i](u);
    const u2 = u * u, u3 = u2 * u;
    const hz = (ch) => (2 * u3 - 3 * u2 + 1) * a[ch] + (u3 - 2 * u2 + u) * h * T[ch - 1][i] + (-2 * u3 + 3 * u2) * b[ch] + (u3 - u2) * h * T[ch - 1][i + 1];
    const z = hz(3); let x = hz(1), y = hz(2);
    const fol = isObj(a[4]) && isObj(a[4].follow) ? a[4].follow : null;
    if (fol && typeof targets[fol.target] === 'function') {
      const tc = F.PB_FOLLOW_X_HOLD ? t : clockAt(fol.clock || 'world', t);   // planted: samples the target on the scene clock
      const p = targets[fol.target](tc) || {}, bl = fin(fol.blend) ? fol.blend : 0.5;
      const w = Math.min(clamp((t - a[0]) / (bl || 1e-9)), clamp((b[0] - t) / (bl || 1e-9))), e = easeFn(fol.ease || 'inOutCubic', 'camera')(w);
      if (fin(p.x) && fin(p.y)) { x = lerp(x, p.x + (fol.dx || 0), e); y = lerp(y, p.y + (fol.dy || 0), e); }
    }
    if (cam.clampView) { const hw = world.w / z / 2, hh = world.h / z / 2; x = clamp(x, hw, world.w - hw); y = clamp(y, hh, world.h - hh); }
    return { x, y, z };
  }

  function deepFreeze(o) { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); for (const k of Object.keys(o)) deepFreeze(o[k]); } return o; }
  const r6 = (v) => (fin(v) ? Math.round(v * 1e6) / 1e6 : v);
  const hex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');

  function load(script, presetData) {
    if (!isObj(script)) throw new TypeError('load(script): script must be an object');
    problems.length = 0; seen.clear(); maskCache = new Map(); noiseCache = new Map(); starCache = null; fxCache = null;
    S0 = JSON.parse(JSON.stringify(script));                   // the kit never touches the caller's object
    presets = Object.assign({}, isObj(presetData) ? JSON.parse(JSON.stringify(presetData)) : {}, isObj(S0.presets) ? S0.presets : {});
    if (isObj(S0.world) && fin(S0.world.w) && fin(S0.world.h)) world = { w: S0.world.w, h: S0.world.h };
    end = fin(S0.end) ? S0.end : Infinity;
    holds = {}; for (const [name, c] of Object.entries(S0.clocks || {})) holds[name] = (Array.isArray(c.holds) ? c.holds : []).filter((h) => Array.isArray(h) && fin(h[0]) && fin(h[1]) && h[1] >= h[0]).sort((p, q) => p[0] - q[0]);
    events = (Array.isArray(S0.events) ? S0.events : []).filter((e) => isObj(e) && fin(e.t) && typeof e.name === 'string');
    if (events.length !== (S0.events || []).length) problem('events', 'events need { t, name }; bad ones were skipped');
    events.sort((a, b) => a.t - b.t || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    cam = buildCamera(S0.camera);
    const ctxC = { problem, easeFn, F };
    curves = makeCurves(S0.curves, ctxC);
    // pre-compile curve-valued fields inside sections
    const C = (spec, path) => curves.compile(spec === undefined ? 0 : spec, path);
    S0._c = {
      grades: Object.entries(S0.grades || {}).map(([id, g]) => ({ id, preset: g.preset, amount: C(g.amount, 'grades.' + id) })),
      masks: Object.entries(S0.masks || {}).map(([id, m]) => ({ id, m, progress: C(m.progress, 'masks.' + id) })),
      glows: (S0.glows && Array.isArray(S0.glows.tracks) ? S0.glows.tracks : []).map((g, i) => ({ g, alpha: F.PB_GLOW_X_NIGHT && isObj(g.alpha) && g.alpha.mul ? C(g.alpha.mul[0], 'glows' + i) : C(g.alpha, 'glows' + i) })),
      lights: S0.lights ? { color: C(S0.lights.ambient && S0.lights.ambient.color, 'ambient.color'), amount: C(S0.lights.ambient && S0.lights.ambient.amount, 'ambient.amount'),
        list: (S0.lights.list || []).map((l, i) => ({ l, alpha: C(l.alpha === undefined ? 1 : l.alpha, 'lights.' + (l.id || i)) })) } : null,
      layers: (Array.isArray(S0.layers) ? S0.layers : []).map((L, i) => ({ L: Object.assign({}, presets[L.preset] || {}, L), density: C(L.density === undefined ? 1 : L.density, 'layers.' + (L.id || i)) })),
      stars: S0.stars ? { s: Object.assign({}, presets[S0.stars.preset] || {}, S0.stars), progress: C(S0.stars.progress, 'stars') } : null,
    };
    for (const g of S0._c.grades) if (!presets[g.preset]) problem('grade', 'grade ' + g.id + ': no preset ' + g.preset);
    for (const m of S0._c.masks) if (!presets[m.m.grade]) problem('mask', 'mask ' + m.id + ': no grade preset ' + m.m.grade);
    return api;
  }

  function env(t) {
    const memo = new Map(), busy = new Set();
    const E = {
      t, clock: (name) => clockAt(name, t),
      get(name) {
        if (memo.has(name)) return memo.get(name);
        const f = curves.compiled[name]; if (!f) { problem('curve', 'no curve named ' + name); return 0; }
        if (busy.has(name)) { problem('curve', 'curve cycle at ' + name); return 0; }
        busy.add(name); const v = f(E); busy.delete(name); memo.set(name, v); return v;
      },
    };
    return E;
  }

  function ringsAt(t, E) {   // an event belongs to the past only once its SCENE time has passed (holds map many t to one world instant)
    const out = [];
    for (const R of (Array.isArray(S0.rings) ? S0.rings : [])) {
      const clock = F.PB_HOLD_X_RING ? 'scene' : (R.clock || 'world');                  // planted: rings ignore the hold
      let starts = Array.isArray(R.at) ? R.at.slice() : [];
      if (typeof R.event === 'string') starts = starts.concat(events.filter((e) => e.name === R.event && e.t <= t).map(   // FIX:HOLD_EDGE_RING
        (e) => clockAt(clock, e.t) + (F.PB_RING_X_EVENT ? 0.1 : 0)));
      const now = clockAt(clock, t);
      const layers = (Array.isArray(R.layers) ? R.layers : [R.preset]).map((p) => Object.assign({}, typeof p === 'string' ? presets[p] : p));
      for (const s of starts) for (const P of layers) {
        const k = now - s, life = P.life || 1; if (k < 0 || k > life) continue;
        const e = easeFn(P.ease || 'outCubic', 'ring')(k / life);
        out.push({ id: R.id, x: R.x, y: R.y, r: P.r0 + e * P.grow, alpha: P.alpha * (1 - k / life), band: P.band, rgb: P.rgb });
      }
    }
    return out;
  }

  function motesAt(t) {
    const out = [];
    S0._c.layers.forEach(({ L, density }, li) => {
      const clock = F.PB_HOLD_X_MOTE ? 'scene' : (L.clock || 'world');                   // planted: motes ignore the hold
      const w = clockAt(clock, t), rate = L.rate || 1, lifeMax = (L.life || [1, 1])[1], seed = (L.seed || 0) + li * 7919;
      const i0 = Math.max(0, Math.floor((w - lifeMax) * rate) - 1), i1 = Math.floor(w * rate);
      for (let i = i0; i <= i1; i++) {
        const salt = F.PB_SEEK_X_PARALLAX ? (api._calls = (api._calls || 0) + 1) : 0;    // planted: depends on call history
        const H = (k) => intHash(seed, i, k, salt);
        const birth = (i + H(0)) / rate, age = w - birth; if (age < 0) continue;
        const life = lerp(L.life[0], L.life[1], H(1)); if (age >= life) continue;
        const dens = density(env(sceneOf(clock, birth))); if (H(2) >= dens) continue;
        let x0, y0;
        if (Array.isArray(L.points) && L.points.length) { const p = L.points[Math.floor(H(3) * L.points.length) % L.points.length]; x0 = p[0]; y0 = p[1]; }
        else { const r = L.rect || [0, 0, world.w, world.h]; x0 = r[0] + r[2] * H(3); y0 = r[1] + r[3] * H(4); }
        const ang = lerp(L.angle[0], L.angle[1], H(5)), spd = lerp(L.speed[0], L.speed[1], H(6)), size = lerp(L.size[0], L.size[1], H(7));
        const k = L.drag || 0, g = L.gravity || 0, vx = Math.cos(ang) * spd, vy = Math.sin(ang) * spd;
        let x, y; if (k > 0) { const f = (1 - Math.exp(-k * age)) / k, vt = g / k; x = x0 + vx * f; y = y0 + vt * age + (vy - vt) * f; } else { x = x0 + vx * age; y = y0 + vy * age + 0.5 * g * age * age; }
        const cols = L.colors || ['#ffffff'];
        out.push({ layer: L.id, x: r6(x), y: r6(y), r: r6(size * (1 + ((L.grow || 1) - 1) * (age / life))), a: r6((L.alpha || 1) * (1 - age / life)), c: cols[Math.floor(H(8) * cols.length) % cols.length] });
      }
    });
    return out;
  }

  /** PURE: the full scene state at time t (seconds of scene time). Same t -> same (frozen) object contents. */
  function at(t) {
    if (!S0) { problem('load', 'at() before load()'); return deepFreeze({ t: 0 }); }
    if (!fin(t)) { problem('time', 'at(t) got a non-finite t; 0 used'); t = 0; }
    if (t < 0) t = 0; if (t > end) t = end;
    const E = env(t), c = S0._c;
    const v = {}; for (const name of Object.keys(curves.compiled)) { const x = E.get(name); v[name] = Array.isArray(x) ? x.map(r6) : r6(x); }
    const clocks = { scene: t }; for (const name of Object.keys(holds)) clocks[name] = clockAt(name, t);
    const beats = Array.isArray(S0.beats) ? S0.beats : []; let bi = -1; for (let i = 0; i < beats.length; i++) if (beats[i].t <= t + 1e-9) bi = i;
    const camera = cameraAt(t);
    const grades = {}; for (const g of c.grades) grades[g.id] = r6(g.amount(E));
    const masks = {}; for (const m of c.masks) masks[m.id] = r6(m.progress(E));
    const glows = c.glows.map(({ g, alpha }) => ({ region: g.region, blur: !!g.blur, alpha: r6(alpha(E)) }));
    let lights = null;
    if (c.lights) {
      const col = c.lights.color(E);
      lights = { ambient: { color: Array.isArray(col) ? hex(col) : String(col || '#000000'), amount: r6(c.lights.amount(E)) }, time: t,
        fireflies: !!(S0.lights.fireflies && t >= S0.lights.fireflies.from),
        list: c.lights.list.map(({ l, alpha }) => {
          let x = l.x, y = l.y;
          if (l.follow && typeof targets[l.follow] === 'function') { const p = targets[l.follow](clockAt(l.clock || 'scene', t)) || {}; x = p.x + ((l.offset || [])[0] || 0); y = p.y + ((l.offset || [])[1] || 0); }
          return { id: l.id, x: r6(fin(x) ? x : -9999), y: r6(fin(y) ? y : -9999), alpha: r6(alpha(E)) };
        }) };
    }
    const ev = events.filter((e) => e.t <= t);
    const state = { t, clocks, beat: bi >= 0 ? { i: bi, id: beats[bi].id, t: beats[bi].t } : null, v,
      camera: { x: r6(camera.x), y: r6(camera.y), z: r6(camera.z) }, grades, masks, glows, lights,
      rings: ringsAt(t, E).map((r) => ({ ...r, r: r6(r.r), alpha: r6(r.alpha) })), layers: motesAt(t),
      stars: c.stars ? r6(c.stars.progress(E)) : 0,
      events: { last: ev.length ? ev[ev.length - 1].name : null, fired: ev.length } };
    return deepFreeze(state);
  }

  // ---------- events: the audio-sync hook (pure queries; the kit never plays sound) ----------
  const evOut = (e) => ({ t: e.t, name: e.name, data: e.data === undefined ? null : e.data, world: F.PB_HOLD_X_AUDIO ? e.t : clockAt('world', e.t) });
  const eventsApi = {
    list: () => events.map(evOut),
    /** events with t0 < t <= t1 (scene time), sorted; pass a list to use your own (e.g. score notes) */
    crossed(t0, t1, list) { const L = Array.isArray(list) ? list : events; const o = []; for (const e of L) if (e.t > t0 && e.t <= t1) o.push(list ? e : evOut(e)); return o; },
    between(t0, t1) { return eventsApi.crossed(t0, t1); },
  };

  // ---------- drawing ----------
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  function view(v) { const scale = v && fin(v.scale) ? v.scale : 1; return { scale, width: v && fin(v.width) ? v.width : world.w * scale, height: v && fin(v.height) ? v.height : world.h * scale }; }
  function cameraMatrix(S, vw, shake) {
    const V = view(vw), z = S.camera.z, k = V.scale * z, sh = shake || { x: 0, y: 0 };
    return [k, 0, 0, k, -(S.camera.x - world.w / (2 * z)) * k + sh.x * V.scale, -(S.camera.y - world.h / (2 * z)) * k + sh.y * V.scale];
  }
  function toScreen(S, vw, x, y) { const m = cameraMatrix(S, vw); return { x: x * m[0] + m[4], y: y * m[3] + m[5] }; }
  const cameraApi = {
    at: cameraAt, matrix: cameraMatrix, toScreen,
    apply(ctx, S, vw, shake) { const m = cameraMatrix(S, vw, shake); ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); return m; },
  };

  function paintOp(ctx, op, amount, V) {
    const screen = op.space === 'screen';
    let style;
    if (Array.isArray(op.fill)) style = rgba(op.fill, op.fill[3] * amount);
    else if (isObj(op.linear)) { const L = op.linear; const g = ctx.createLinearGradient(L.from[0], L.from[1], L.to[0], L.to[1]); for (const [o, c] of L.stops) g.addColorStop(o, rgba(c, c[3] * amount)); style = g; }
    else if (isObj(op.radial)) { const R = op.radial, u = R.unit === 'w' ? V.width : V.height, cx = R.cx * V.width, cy = R.cy * V.height; const g = ctx.createRadialGradient(cx, cy, u * R.r0, cx, cy, u * R.r1); for (const [o, c] of R.stops) g.addColorStop(o, c[3] === 1 ? rgba(c, amount) : rgba(c, c[3] * amount)); style = g; }
    else return;
    ctx.save();
    if (screen) ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = op.op || 'source-over'; ctx.fillStyle = style;
    if (screen) ctx.fillRect(0, 0, V.width, V.height); else ctx.fillRect(0, 0, world.w, world.h);
    ctx.restore();
  }
  function drawGrade(ctx, id, S, V) {
    const g = S0._c.grades.find((x) => x.id === id); if (!g) return 0;
    const amount = S.grades[id]; if (!(amount > 0)) return 0;
    const P = presets[g.preset]; if (!P) return 0;
    for (const op of P.ops || []) paintOp(ctx, op, amount, V); return 1;
  }
  function noiseFor(m) { const key = JSON.stringify(m.noise || {}); if (!noiseCache.has(key)) { const r = (m.noise && m.noise.res) || [160, 90]; noiseCache.set(key, { r, f: noiseField(r[0], r[1], m.noise || {}) }); } return noiseCache.get(key); }
  function dirTerm(m, x, y) { // 0 at the origin side, 1 far from it; x, y in [0, 1]
    const o = isObj(m.origin) ? m.origin : { type: 'top' }; let d;
    if (o.type === 'bottom') d = 1 - y; else if (o.type === 'left') d = x; else if (o.type === 'right') d = 1 - x;
    else if (o.type === 'point') d = clamp(Math.hypot((x - o.x) * (o.aspect || world.w / world.h), y - o.y) / (o.r || 1)); else d = y;
    return F.PB_MASK_X_ORIGIN ? 1 - d : d;                                                    // planted: origin flipped
  }
  /** Mask value (0-1) at a world point, for hosts that tint their own sprites (same math as the drawn mask). */
  function maskAt(S, id, x, y) {
    const mm = S0._c.masks.find((q) => q.id === id); if (!mm) return 0; const m = mm.m, p = S.masks[id]; if (!(p > 0)) return 0;
    const { r, f } = noiseFor(m), cx = clamp(Math.floor(x / (world.w / r[0])), 0, r[0] - 1), cy = clamp(Math.floor(y / (world.h / r[1])), 0, r[1] - 1);
    const mix = m.mix || [0.55, 0.45], v = mix[0] * f[cy * r[0] + cx] + mix[1] * dirTerm(m, x / world.w, y / world.h);
    return easeFn(m.ease || 'inOutCubic', 'mask')(clamp((p * (m.speed || 1.5) - v) / (m.edge || 0.3)));
  }
  function drawMask(ctx, id, S, V) {
    const mm = S0._c.masks.find((q) => q.id === id); if (!mm) return 0; const m = mm.m, p = S.masks[id]; if (!(p > 0)) return 0;
    const P = presets[m.grade]; if (!P) return 0;
    const { r, f } = noiseFor(m);
    let c = maskCache.get(id); if (!c) { c = { mask: makeCanvas(r[0], r[1]), layer: makeCanvas(world.w, world.h) }; maskCache.set(id, c); }
    if (!c.mask || !c.layer) { problem('canvas', 'no canvas for masks (pass createCanvas)'); return 0; }
    const mc = c.mask.getContext('2d'), id8 = mc.createImageData(r[0], r[1]), d = id8.data, ef = easeFn(m.ease || 'inOutCubic', 'mask'), mix = m.mix || [0.55, 0.45];
    for (let y = 0; y < r[1]; y++) for (let x = 0; x < r[0]; x++) {
      const v = mix[0] * f[y * r[0] + x] + mix[1] * dirTerm(m, x / r[0], y / r[1]);
      const a = ef(clamp((p * (m.speed || 1.5) - v) / (m.edge || 0.3))), i = (y * r[0] + x) * 4; d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = a * 255;
    }
    mc.putImageData(id8, 0, 0);
    const lc = c.layer.getContext('2d');
    for (const op of P.ops || []) {
      lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, world.w, world.h);
      lc.fillStyle = Array.isArray(op.fill) ? (op.fill[3] === 1 ? `rgb(${op.fill[0]},${op.fill[1]},${op.fill[2]})` : rgba(op.fill, op.fill[3])) : '#ffffff'; lc.fillRect(0, 0, world.w, world.h);
      lc.globalCompositeOperation = 'destination-in'; lc.imageSmoothingEnabled = true; lc.drawImage(c.mask, 0, 0, world.w, world.h);
      ctx.globalCompositeOperation = op.op || 'multiply'; ctx.drawImage(c.layer, 0, 0); ctx.globalCompositeOperation = 'source-over';
    }
    return 1;
  }
  /** Contact shadows: list of { x, y (feet, world), w? | height?, a? | lift? }. Drawn in world space under the camera. */
  function drawShadows(ctx, list, V) {
    const P = presets[(S0.shadows && S0.shadows.preset) || 'shadow-soft'] || { squash: 0.2, color: [10, 6, 16], stops: [[0, 0.5], [0.6, 0.22], [1, 0]], widthK: 0.27, liftK: 0.06, maxFade: 0.5 };
    let n = 0;
    for (const s of Array.isArray(list) ? list : []) {
      if (!s || !fin(s.x) || !fin(s.y)) continue;
      const w = fin(s.w) ? s.w : (s.height || 0) * P.widthK, a = fin(s.a) ? s.a : 1 - Math.min(P.maxFade, (s.lift || 0) / (P.liftK * (s.height || 1)));
      if (!(w > 0) || !(a > 0)) continue;
      const zx = F.PB_SHADOW_X_ZOOM && V.z ? V.z : 1;                                          // planted: double-applies zoom
      ctx.save(); ctx.translate(s.x * zx, s.y * zx); ctx.scale(1, P.squash);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w); for (const [o, al] of P.stops) g.addColorStop(o, rgba(P.color, al * a));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w, 0, TAU); ctx.fill(); ctx.restore(); n++;
    }
    return n;
  }
  function drawRing(ctx, R) {
    const rgb = R.rgb.join(','), w2 = R.band * 5 + R.r * 0.05, r0 = Math.max(0.1, R.r - w2), g = ctx.createRadialGradient(R.x, R.y, r0, R.x, R.y, R.r + w2), k = (R.r - r0) / (R.r + w2 - r0);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(Math.max(0.01, k - 0.12), `rgba(${rgb},${R.alpha * 0.35})`); g.addColorStop(k, `rgba(${rgb},${R.alpha})`); g.addColorStop(Math.min(0.99, k + 0.12), `rgba(${rgb},${R.alpha * 0.3})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(R.x, R.y, R.r + w2, 0, TAU); ctx.fill();
  }
  /** Radial alpha profile of a ring (for checks): alpha (0-1) at distance d from the centre. */
  function ringProfile(R, d) {
    const w2 = R.band * 5 + R.r * 0.05, r0 = Math.max(0.1, R.r - w2), r1 = R.r + w2, k = (R.r - r0) / (r1 - r0);
    const st = [[0, 0], [Math.max(0.01, k - 0.12), R.alpha * 0.35], [k, R.alpha], [Math.min(0.99, k + 0.12), R.alpha * 0.3], [1, 0]];
    if (d <= r0 || d >= r1) return 0; const o = (d - r0) / (r1 - r0);
    for (let i = 0; i < st.length - 1; i++) if (o >= st[i][0] && o <= st[i + 1][0]) return lerp(st[i][1], st[i + 1][1], (o - st[i][0]) / (st[i + 1][0] - st[i][0] || 1));
    return 0;
  }
  function starList() {
    if (starCache) return starCache; const s = S0._c.stars.s, out = [], n = s.count || 200, seed = s.seed || 0, hz = s.horizon || [];
    const skyY = (x) => { for (let i = 0; i < hz.length - 1; i++) { const [a, ay] = hz[i], [b, by] = hz[i + 1]; if (x >= a && x <= b) return lerp(ay, by, (x - a) / ((b - a) || 1)); } return s.yMax || world.h; };
    for (let i = 0; i < n; i++) { const H = (k) => intHash(seed, i, k, 911); const x = H(0) * world.w, y = H(1) * (s.yMax || world.h);
      if (y < skyY(x) - (s.margin || 0)) out.push({ x: Math.round(x), y: Math.round(y), b: 0.35 + 0.65 * H(2), p: H(3) * 6.28, big: H(4) > 0.9, o: H(5) }); }
    return (starCache = out);
  }
  let starSprite = null;
  function drawStars(ctx, S) {
    if (!S0._c.stars) return 0; const s = S0._c.stars.s, night = S.stars; if (night <= (s.from || 0.2)) return 0;
    if (!starSprite) { starSprite = makeCanvas(48, 48); if (!starSprite) { problem('canvas', 'no canvas for stars (pass createCanvas)'); return 0; } const g2 = starSprite.getContext('2d'), gr = g2.createRadialGradient(24, 24, 0, 24, 24, 24); gr.addColorStop(0, 'rgba(235,238,255,1)'); gr.addColorStop(0.18, 'rgba(210,220,255,0.55)'); gr.addColorStop(1, 'rgba(180,200,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 48, 48); }
    const sm = easeFn('inOutCubic', 'stars'), smw = (a, b, x) => sm(clamp((x - a) / (b - a)));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; let n = 0;
    for (const st of starList()) { const a = st.b * smw(0.2 + st.o * 0.6, 0.5 + st.o * 0.5, night) * (0.7 + 0.3 * Math.sin(S.t * 1.7 + st.p)); if (a < 0.02) continue;
      const r = st.big ? 7 : 4; ctx.globalAlpha = Math.min(1, a * 0.95); ctx.drawImage(starSprite, st.x - r, st.y - r, r * 2, r * 2); n++; }
    ctx.restore(); return n;
  }
  function drawLayers(ctx, S, V) {
    const byId = {}; for (const { L } of S0._c.layers) byId[L.id] = L;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); let n = 0;
    for (const p of S.layers) {
      const L = byId[p.layer], par = fin(L.par) ? L.par : 1, z = S.camera.z, k = V.scale * (F.PB_CAM_X_PARALLAX ? 1 : z);  // planted: ignores zoom
      const cx = world.w / 2 + (S.camera.x - world.w / 2) * par, cy = world.h / 2 + (S.camera.y - world.h / 2) * par;
      const sx = (p.x - cx) * k + V.width / 2, sy = (p.y - cy) * k + V.height / 2;
      const r = p.r * V.scale * (1 + (z - 1) * (L.sizeZoom || 0));
      if (sx < -r || sy < -r || sx > V.width + r || sy > V.height + r) continue;
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(sx, sy, r, 0, TAU); ctx.fill(); n++;
    }
    ctx.restore(); return n;
  }
  /** Mote screen position (for checks): same math as drawLayers. */
  function moteScreen(S, vw, p) { const V = view(vw); const L = S0._c.layers.find((q) => q.L.id === p.layer).L, par = fin(L.par) ? L.par : 1, z = S.camera.z, k = V.scale * (F.PB_CAM_X_PARALLAX ? 1 : z);
    const cx = world.w / 2 + (S.camera.x - world.w / 2) * par, cy = world.h / 2 + (S.camera.y - world.h / 2) * par; return { x: (p.x - cx) * k + V.width / 2, y: (p.y - cy) * k + V.height / 2 }; }

  // painted glow: extract warm pixels of a backdrop into region layers (+ blurred copies), then light them on the timeline
  function prepare(o = {}) {
    const G = S0 && S0.glows; if (!G || !o.backdrop) return api;
    const img = o.backdrop, c = makeCanvas(world.w, world.h); if (!c) { problem('canvas', 'no canvas for glow extraction'); return api; }
    const tc = c.getContext('2d'); tc.imageSmoothingEnabled = true; tc.drawImage(img, 0, 0, world.w, world.h);
    const src = tc.getImageData(0, 0, world.w, world.h).data, regions = G.regions || [], rule = G.rule;
    const inShape = (s, x, y) => (s.circle ? Math.hypot(x - s.circle[0], y - s.circle[1]) < s.circle[2] : s.ellipse ? Math.hypot((x - s.ellipse[0]) / s.ellipse[2], (y - s.ellipse[1]) / s.ellipse[3]) < 1 : s.rect ? x >= s.rect[0] && y >= s.rect[1] && x < s.rect[0] + s.rect[2] && y < s.rect[1] + s.rect[3] : false);
    const ids = regions.map((r) => r.id).concat([G.rest || 'rest']), data = ids.map(() => tc.createImageData(world.w, world.h));
    for (let y = 0; y < world.h; y++) for (let x = 0; x < world.w; x++) {
      const i = (y * world.w + x) * 4, r = src[i], g = src[i + 1], b = src[i + 2], a = glowAlpha(r, g, b, rule); if (a <= 0) continue;
      let k = regions.findIndex((R) => (R.shapes || []).some((s) => inShape(s, x, y))); if (k < 0) k = ids.length - 1;
      const D = data[k].data; D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = Math.round(a * 255);
    }
    glowCanvases = {};
    ids.forEach((id, k) => { const sharp = makeCanvas(world.w, world.h); sharp.getContext('2d').putImageData(data[k], 0, 0); const soft = makeCanvas(world.w, world.h), sc = soft.getContext('2d');
      if ('filter' in sc) { sc.filter = `blur(${G.blur || 7}px)`; sc.drawImage(sharp, 0, 0); } else { problem('glow', 'no ctx.filter: blurred glow skipped'); }
      glowCanvases[id] = { sharp, soft }; });
    return api;
  }
  function drawGlows(ctx, S) {
    if (!glowCanvases) return 0; let n = 0; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const g of S.glows) { const c = glowCanvases[g.region]; if (!c || !(g.alpha > 0)) continue; ctx.globalAlpha = g.alpha; ctx.drawImage(g.blur ? c.soft : c.sharp, 0, 0); n++; }
    ctx.restore(); return n;
  }

  // ---------- Effects: seek-safe by deterministic re-simulation from a fresh instance ----------
  function fxAt(S, vw) {
    const X = S0.fx; if (!X || typeof opts.createEffects !== 'function') return null;
    const V = view(vw), key = S.t + '|' + V.scale; if (fxCache && fxCache.key === key) return fxCache.fx;
    const sc = (v) => (Array.isArray(v) ? v.map((q) => q * V.scale) : fin(v) ? v * V.scale : v);
    const pre = {}; for (const [n, p] of Object.entries(X.presets || {})) pre[n] = Object.assign({}, p, { speed: sc(p.speed), size: sc(p.size), gravity: sc(p.gravity) });
    const fx = opts.createEffects(Object.assign({}, X.options || {}, { presets: pre }));
    const clock = F.PB_HOLD_X_FX ? 'scene' : (X.clock || 'world'), hz = X.hz || 60, h = 1 / hz, wEnd = clockAt(clock, S.t), N = Math.ceil((X.lookback || 2) * hz);
    const evs = events.filter((e) => X.on && X.on[e.name]).filter((e) => e.t <= S.t)   // FIX:HOLD_EDGE_FX
      .map((e) => ({ e, w: clockAt(clock, e.t) })).filter((q) => q.w <= wEnd && q.w > wEnd - N * h - 1e-9);
    let j = 0;
    for (let i = 1; i <= N; i++) {
      const tau = wEnd - (N - i) * h;
      while (j < evs.length && evs[j].w <= tau + 1e-9) {
        const { e } = evs[j++];
        for (const [act, ...args] of X.on[e.name]) {
          if (act === 'shake') fx.shake(args[0]); else if (act === 'flash') fx.flash(args[0], args[1]);
          else if (act === 'burst') { const p = e.data && e.data.at; if (Array.isArray(p)) { const Se = { camera: cameraAt(e.t) }; fx.burst(args[0], toScreen(Se, vw, p[0], p[1])); } }
        }
      }
      fx.step(h);
    }
    fxCache = { key, fx }; return fx;
  }

  /** Draw every item of one slot, in script order. extra: { shadows, fx } */
  function draw(ctx, S, slot, vw, extra = {}) {
    if (!S0 || !S || !ctx) return 0; const V = Object.assign(view(vw), { z: S.camera ? S.camera.z : 1 }); let n = 0;
    const list = (Array.isArray(S0.draw) ? S0.draw : []).filter((d) => (F.PB_MASK_X_SLOT && d.what === 'mask' ? 'over-sprites' : d.slot) === slot);   // planted: mask moved
    for (const d of list) {
      if (api.log) api.log.push(slot + ':' + d.what + (d.id ? ':' + d.id : ''));
      if (d.what === 'grade') n += drawGrade(ctx, d.id, S, V);
      else if (d.what === 'mask') n += drawMask(ctx, d.id, S, V);
      else if (d.what === 'shadows') n += drawShadows(ctx, extra.shadows, V);
      else if (d.what === 'glows') n += drawGlows(ctx, S);
      else if (d.what === 'rings') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const R of S.rings) { drawRing(ctx, R); n++; } ctx.restore(); }
      else if (d.what === 'stars') n += drawStars(ctx, S);
      else if (d.what === 'layers') n += drawLayers(ctx, S, V);
      else if (d.what === 'fx') { const fx = extra.fx || fxAt(S, vw); if (fx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fx.draw(ctx, { width: V.width, height: V.height }); ctx.restore(); n++; } }
      else problem('draw', 'unknown draw item ' + d.what);
    }
    return n;
  }

  // ---------- Lighting v1 helper (errata E1: fireflies cannot be removed one by one; E3: clear() does not rewind the firefly seed) ----------
  // apply(lights, S): drives a Lighting v1 instance from the state (clear() + rebuild when the firefly swarm flips).
  // apply(factory, S): seek-pure form. factory() must return a FRESH createLighting(...) instance; the kit makes a new one on every
  // swarm flip, so the swarm is always the first one of its seed, whatever was seeked before. Returns the instance to draw.
  const lightState = new WeakMap();
  function applyLighting(target, S) {
    if (!target || !S || !S.lights || !S0 || !S0.lights) return null;
    const factory = typeof target === 'function' ? target : null;
    let st = lightState.get(target);
    if (!st || st.flies !== S.lights.fireflies) {
      const lights = factory ? factory() : target;
      if (!lights || typeof lights.add !== 'function') { problem('lighting', 'lighting.apply needs a Lighting v1 instance or a factory that returns one'); return null; }
      if (!factory) lights.clear();
      st = { flies: S.lights.fireflies, prox: {}, lights };
      for (const l of S0.lights.list || []) { const p = { x: -9999, y: -9999, alpha: 0 }; lights.add(p, { color: l.color, radius: l.radius, intensity: l.intensity, bloom: l.bloom }); st.prox[l.id] = p; }
      if (st.flies) lights.fireflies(S0.lights.fireflies.spec);
      lightState.set(target, st);
    }
    const lights = st.lights;
    for (const L of S.lights.list) { const p = st.prox[L.id]; if (!p) continue;
      if (F.PB_ZOOM_X_LIGHT) { const q = toScreen(S, { scale: 1 }, L.x, L.y); p.x = q.x; p.y = q.y; } else { p.x = L.x; p.y = L.y; }   // planted: screen coords
      p.alpha = L.alpha; }
    lights.ambient(S.lights.ambient.color, S.lights.ambient.amount);
    lights.reset().update(S.lights.time);
    return lights;
  }
  /** Scene Manager helper (errata E2): SplazeLoop passes { dt, ... } to 'late', Scene Manager's step wants a number. */
  function late(sm) { return (p) => sm.step(F.PB_LATE_OBJ ? p : (fin(p) ? p : p && p.dt)); }

  const api = {
    NAME, VERSION, load, at, prepare, draw, maskAt, fx: fxAt, clock: clockAt, sceneOf,
    /** one curve, unrounded (at() rounds state values to 1e-6 so hashes stay stable) */ value: (name, t) => (S0 ? env(fin(t) ? Math.max(0, Math.min(end, t)) : 0).get(name) : 0), events: eventsApi, camera: cameraApi,
    lighting: { apply: applyLighting }, late, ringProfile, moteScreen, drawShadows: (ctx, list, S, vw) => drawShadows(ctx, list, Object.assign(view(vw), { z: S ? S.camera.z : 1 })),
    problems: () => problems.map((p) => ({ ...p })), get script() { return S0 ? JSON.parse(JSON.stringify(Object.assign({}, S0, { _c: undefined }))) : null; }, log: null,
  };
  if (opts.script) load(opts.script, opts.presets);
  return api;
}
export default { createCinematic, NAME, VERSION, SLOTS, sinHash, intHash, noiseField, blendPixel, glowAlpha };
