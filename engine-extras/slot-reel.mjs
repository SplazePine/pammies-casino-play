"use strict";
// Slot-Reel Engine v1 (Splazetown Toolman). Generic, data-driven slot maths + a frame-stepped reel timer.
// Pure logic: zero imports, seeded integer PRNG, no wall clock, no unseeded random. Money is in BET UNITS (1.0 = one total bet).
// Two math profiles, faithful to Pammie's Godot reference: "slot" (SlotMath: ways/lines, scatter free spins, pick wall,
// collect) and "lock" (CatsMath: line-bet lines, hold-and-respin bells, giant-symbol free games, growing tier meters).
// Shared extras (near-miss consolation pay, coin drop, pick bonus, progressive, wheel, trail, scratch) follow ExtrasMath.
// Cells are [reel, row]; reel 0 is leftmost, row 0 is the top row. Every cell is drawn on its own from its reel's weights.
var VERSION = "slot-reel/1";
var ROWS = 3, REELS = 5;

// ---------- PRNG: splitmix32 seeding + xoshiro128** ----------
function mix32(x) {
  x = (x + 0x9e3779b9) | 0;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}
function makeRng(seed, index) {
  var a = mix32((seed >>> 0) ^ 0x5bd1e995), b = mix32(a ^ (index >>> 0)), c = mix32(b + 0x6a09e667), d = mix32(c ^ 0x3c6ef372);
  var s = [a, b, c, d | 1];
  function next() {
    var r = Math.imul(s[1] * 5, 1); r = Math.imul((r << 7) | (r >>> 25), 9) >>> 0;
    var t = s[1] << 9;
    s[2] ^= s[0]; s[3] ^= s[1]; s[1] ^= s[2]; s[0] ^= s[3]; s[2] ^= t;
    s[3] = (s[3] << 11) | (s[3] >>> 21);
    return r;
  }
  return {
    u32: next,
    int: function (n) { // unbiased 0..n-1
      if (n <= 1) return 0;
      var lim = 4294967296 - (4294967296 % n), x;
      do { x = next(); } while (x >= lim);
      return x % n;
    },
    float: function () { return next() / 4294967296; }
  };
}

// ---------- tables ----------
function cumOf(pairsW) { var c = [], a = 0; for (var i = 0; i < pairsW.length; i++) { a += pairsW[i]; c.push(a); } return c; }
function wdrawIdx(rng, cum) { var tot = cum[cum.length - 1]; if (tot <= 0) return 0; var x = rng.int(tot); for (var i = 0; i < cum.length; i++) if (x < cum[i]) return i; return cum.length - 1; }

// 50/40/25 fixed paylines: every path that moves at most one row per reel, fewest moves, then nearest the middle row.
function makeLines(n) {
  var all = [];
  for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) for (var c = 0; c < 3; c++) for (var d = 0; d < 3; d++) for (var e = 0; e < 3; e++) {
    var p = [a, b, c, d, e], ok = true, moves = 0, off = 0;
    for (var k = 0; k < 4; k++) { var dd = Math.abs(p[k + 1] - p[k]); if (dd > 1) ok = false; if (dd !== 0) moves++; }
    for (k = 0; k < 5; k++) off += Math.abs(p[k] - 1);
    if (ok) all.push([moves * 100 + off * 10 + (a * 81 + b * 27 + c * 9 + d * 3 + e) / 100, p]);
  }
  all.sort(function (x, y) { return x[0] - y[0]; });
  var out = []; for (var i = 0; i < n; i++) out.push(all[i][1]);
  return out;
}

function compile(def) {
  if (!def || !def.symbols || !def.weights || !def.pays) throw new Error("slot-reel: def needs symbols, weights, pays");
  var M = { def: def, sym: def.symbols.slice(), idx: {} };
  M.sym.forEach(function (s, i) { M.idx[s] = i; });
  M.profile = def.profile || (def.mode ? "slot" : (def.lock ? "lock" : null));
  if (M.profile !== "slot" && M.profile !== "lock") throw new Error("slot-reel: unknown profile (need mode ways|lines, or lock)");
  M.mode = M.profile === "lock" ? "lines" : def.mode;
  M.linePayDiv = M.profile === "lock" ? Number(def.lines) : 1; // lock profile pays are in LINE bets
  M.WILD = M.idx[def.wild || "WILD"]; if (M.WILD === undefined) M.WILD = -1;
  M.paying = M.sym.map(function () { return 0; }); def.paying.forEach(function (s) { M.paying[M.idx[s]] = 1; });
  M.pays = M.sym.map(function (s) { var p = def.pays[s]; return p ? p.map(Number) : [0, 0, 0, 0, 0, 0]; });
  M.cum = {};
  ["weights", "weights_fs"].forEach(function (wk) {
    if (!def[wk]) return;
    M.cum[wk] = []; for (var r = 0; r < REELS; r++) M.cum[wk].push(cumOf(M.sym.map(function (s) { return Number(def[wk][s][r]); })));
  });
  if (M.mode === "lines") M.lines = makeLines(Number(def.lines));
  if (M.profile === "slot") {
    M.SCAT = M.idx[def.scatter.sym]; M.scatReels = def.scatter.reels.slice();
    if (def.pick) { M.PICK = M.idx[def.pick.sym]; M.pickCum = cumOf(def.pick.tiers.map(function (t) { return Number(t[2]); })); }
    if (def.collect) { M.PLATE = M.idx[def.collect.plate]; M.CHEF = M.idx[def.collect.collector]; M.valCum = cumOf(def.collect.values.map(function (v) { return Number(v[1]); })); }
  } else {
    var fg = def.free_games, trig = fg.trigger || { sym: "GLOBE", reels: [1, 2, 3] };
    M.BELL = M.idx[def.lock.sym || "BELL"]; M.SCAT = M.idx[trig.sym]; M.scatReels = trig.reels.slice();
    M.bellCum = cumOf(def.bell_values.map(function (v) { return Number(v[1]); }));
    M.giantSyms = Object.keys(fg.giant).map(function (k) { return M.idx[k]; });
    M.giantCum = cumOf(Object.keys(fg.giant).map(function (k) { return Number(fg.giant[k]); }));
    M.giantReels = fg.giant_reels || [1, 2, 3];
  }
  return M;
}

function cellsOf(list) { return list.map(function (c) { return [Math.floor(c / 3), c % 3]; }); }

// ---------- pays ----------
function evalPays(M, g) {
  var total = 0, wins = [], s, r, row, t;
  if (M.mode === "ways") {
    for (s = 0; s < M.sym.length; s++) {
      if (!M.paying[s]) continue;
      var ways = 1, k = 0;
      for (r = 0; r < REELS; r++) {
        var c = 0;
        for (row = 0; row < ROWS; row++) { t = g[r * 3 + row]; if (t === s || (t === M.WILD && r > 0)) c++; }
        if (c === 0) break;
        ways *= c; k++;
      }
      if (k >= 3) {
        var p = M.pays[s][k] * ways; total += p;
        var cells = [];
        for (r = 0; r < k; r++) for (row = 0; row < ROWS; row++) { t = g[r * 3 + row]; if (t === s || (t === M.WILD && r > 0)) cells.push(r * 3 + row); }
        wins.push({ kind: "ways", sym: M.sym[s], n: k, ways: ways, pay: p, cells: cellsOf(cells) });
      }
    }
  } else {
    for (var l = 0; l < M.lines.length; l++) {
      var ln = M.lines[l]; s = g[ln[0]];
      if (!M.paying[s]) continue;
      var n = 1;
      for (r = 1; r < 5; r++) { t = g[r * 3 + ln[r]]; if (t === s || t === M.WILD) n++; else break; }
      if (n >= 3) {
        var pl = M.pays[s][n] / M.linePayDiv; total += pl;
        var cl = []; for (r = 0; r < n; r++) cl.push(r * 3 + ln[r]);
        wins.push({ kind: "line", line: l, sym: M.sym[s], n: n, pay: pl, cells: cellsOf(cl) });
      }
    }
  }
  return { total: total, wins: wins };
}

function scatterHit(M, g) {
  for (var i = 0; i < M.scatReels.length; i++) {
    var r = M.scatReels[i], hit = false;
    for (var row = 0; row < ROWS; row++) if (g[r * 3 + row] === M.SCAT) hit = true;
    if (!hit) return false;
  }
  return true;
}
function countSym(g, s) { var n = 0; for (var c = 0; c < 15; c++) if (g[c] === s) n++; return n; }

// ---------- slot profile ----------
function drawGrid(M, rng, wk) {
  var g = new Array(15), vals = {}, cum = M.cum[wk];
  for (var r = 0; r < REELS; r++) for (var row = 0; row < ROWS; row++) {
    var s = wdrawIdx(rng, cum[r]); g[r * 3 + row] = s;
    if (M.PLATE !== undefined && s === M.PLATE) vals[r * 3 + row] = M.def.collect.values[wdrawIdx(rng, M.valCum)][0];
  }
  return { grid: g, vals: vals };
}
function valueOf(M, v) { return typeof v === "string" ? Number(M.def.collect.tiers[v]) : Number(v); }
function collect(M, g, vals) {
  if (M.CHEF === undefined) return null;
  var chefs = []; for (var row = 0; row < ROWS; row++) if (g[12 + row] === M.CHEF) chefs.push(12 + row);
  var keys = Object.keys(vals).map(Number).sort(function (a, b) { return a - b; });
  if (!chefs.length || !keys.length) return null;
  var sum = 0, tiers = [];
  keys.forEach(function (c) { sum += valueOf(M, vals[c]); if (typeof vals[c] === "string") tiers.push(vals[c]); });
  return { collectors: cellsOf(chefs), plates: cellsOf(keys), each: sum, mult: 1, total: sum * chefs.length, tiers: tiers };
}
function playPick(M, rng, forced) {
  var counts = {}, reveals = [], i = 0, T = M.def.pick.tiers;
  for (;;) {
    var t = i < (forced || []).length ? forced[i] : T[wdrawIdx(rng, M.pickCum)][0];
    i++; reveals.push(t); counts[t] = (counts[t] || 0) + 1;
    if (counts[t] === 3) { var v = 0; T.forEach(function (pt) { if (pt[0] === t) v = Number(pt[1]); }); return { name: M.def.pick.name, reveals: reveals, tier: t, total: v }; }
  }
}
function fsMult(M, i) { var m = M.def.free_spins.mults || [1]; return Number(m[Math.min(i, m.length - 1)]); }
function playFs(M, rng, forced) {
  var F = M.def.free_spins, awarded = Number(F.count), cap = Number(F.max_total), cm = Number(F.collect_mult || 1);
  var entry = Number(F.entry || 0), total = entry, games = [], i = 0;
  while (i < awarded) {
    var gv = forced && i < forced.length ? forced[i] : drawGrid(M, rng, "weights_fs");
    var g = gv.grid, lr = evalPays(M, g), m = fsMult(M, i);
    var gm = { grid: g, vals: gv.vals || {}, mult: m, lineTotal: lr.total * m, wins: lr.wins, collect: null, retrigger: false, total: lr.total * m };
    var col = collect(M, g, gv.vals || {});
    if (col) { col.total *= cm; col.mult = cm; gm.collect = col; gm.total += col.total; }
    if (scatterHit(M, g) && awarded < cap) { awarded = Math.min(cap, awarded + Number(F.retrigger)); gm.retrigger = true; }
    total += gm.total; games.push(gm); i++;
  }
  return { name: F.name, games: games, spins: awarded, total: total, entry: entry };
}

// ---------- lock profile ----------
function drawBell(M, rng) { return M.def.bell_values[wdrawIdx(rng, M.bellCum)][0]; }
function bellValue(M, v, meters) {
  if (typeof v !== "string") return Number(v);
  var t = M.def.tiers[v];
  if (t && typeof t === "object") { var val = meters[v]; meters[v] = Number(t.start); return val; }
  return Number(t);
}
function playLock(M, rng, start, meters, forced) {
  var L = M.def.lock, held = {}, k; for (k in start) held[k] = start[k];
  var lives = Number(L.spins), steps = [], fs = (forced && forced.steps) || [], si = 0, landP = Number(L.land_p);
  while (lives > 0 && Object.keys(held).length < 15) {
    var nw = {};
    if (si < fs.length) nw = fs[si];
    else for (var c = 0; c < 15; c++) if (!(c in held) && rng.float() < landP) nw[c] = drawBell(M, rng);
    si++;
    for (k in nw) held[k] = nw[k];
    lives = Object.keys(nw).length > 0 ? Number(L.spins) : lives - 1;
    steps.push({ added: cellsOf(Object.keys(nw).map(Number)), values: Object.keys(nw).map(function (q) { return nw[q]; }), lives: lives, count: Object.keys(held).length });
  }
  var total = 0, pays = [], tierHits = [];
  Object.keys(held).map(Number).sort(function (a, b) { return a - b; }).forEach(function (c) {
    var v = held[c], val = bellValue(M, v, meters); total += val; pays.push({ cell: [Math.floor(c / 3), c % 3], value: v, pay: val });
    if (typeof v === "string") tierHits.push(v);
  });
  var full = Object.keys(held).length >= 15, crown = 0;
  if (full) { crown = bellValue(M, "CROWN", meters); total += crown; tierHits.push("CROWN"); }
  return { steps: steps, pays: pays, full: full, crown: crown, total: total, tiers: tierHits };
}
function playFg(M, rng, meters, forced) {
  var F = M.def.free_games, entry = Number(F.entry || 0), total = entry, games = [], fgi = (forced && forced.giants) || [];
  for (var k = 0; k < Number(F.count); k++) {
    var g = new Array(15), bells = {};
    var gs = k < fgi.length ? M.idx[fgi[k]] : M.giantSyms[wdrawIdx(rng, M.giantCum)];
    for (var r = 0; r < REELS; r++) for (var row = 0; row < ROWS; row++) {
      var c = r * 3 + row, s = M.giantReels.indexOf(r) >= 0 ? gs : wdrawIdx(rng, M.cum.weights[r]);
      g[c] = s; if (s === M.BELL) bells[c] = drawBell(M, rng);
    }
    var lr = evalPays(M, g);
    var gm = { grid: g, giant: M.sym[gs], bells: bells, lineTotal: lr.total, wins: lr.wins, lock: null, total: lr.total };
    if (Object.keys(bells).length >= Number(M.def.lock.trigger)) { gm.lock = playLock(M, rng, bells, meters, null); gm.total += gm.lock.total; }
    total += gm.total; games.push(gm);
  }
  return { games: games, total: total, entry: entry };
}

// ---------- extras (ExtrasMath) ----------
function wdrawPairs(rng, pairs) { return pairs[wdrawIdx(rng, cumOf(pairs.map(function (p) { return Number(p[p.length - 1]); })))]; }
function extrasRoll(M, rng, g, meters, allow) {
  var out = { nearMiss: null, coinDrop: null, pickBonus: null, progressive: null, wheel: null, trail: null, scratch: null, total: 0, pot: 0 };
  var E = M.def.extras; if (!E) return out;
  if (!allow) { if (E.progressive) out.pot = meters.pot === undefined ? Number(E.progressive.start) : meters.pot; return out; }
  if (E.near_miss) { // a consolation pay read off the honest grid; never a staged near-miss
    var N = E.near_miss, sid = M.idx[N.sym], n = 0, r, row;
    if (sid !== undefined) {
      if ((N.kind || "count") === "count") { n = countSym(g, sid); if (N.pays && (String(n) in N.pays)) out.nearMiss = { name: N.name, count: n, total: Number(N.pays[String(n)]) }; }
      else { N.reels.forEach(function (rr) { for (row = 0; row < ROWS; row++) if (g[rr * 3 + row] === sid) { n++; break; } });
        if (n === Number(N.count || 2)) out.nearMiss = { name: N.name, count: n, total: Number(N.pay || 0) }; }
    }
    if (out.nearMiss) out.total += out.nearMiss.total;
  }
  if (E.coin_drop && !(rng.float() >= Number(E.coin_drop.p))) { out.coinDrop = { name: E.coin_drop.name, total: Number(wdrawPairs(rng, E.coin_drop.values)[0]) }; out.total += out.coinDrop.total; }
  if (E.pick_bonus && !(rng.float() >= Number(E.pick_bonus.p))) {
    var P = E.pick_bonus, w = wdrawPairs(rng, P.tiers), tot = Math.max(Number(w[1]), Number(P.min || 0)), boxes = [String(w[0])];
    for (var i = 0; i < Number(P.boxes || 5) - 1; i++) boxes.push(String(wdrawPairs(rng, P.tiers)[0]));
    for (i = boxes.length - 1; i > 0; i--) { var j = rng.int(i + 1), tmp = boxes[i]; boxes[i] = boxes[j]; boxes[j] = tmp; }
    out.pickBonus = { name: P.name, tier: String(w[0]), total: tot, boxes: boxes }; out.total += tot;
  }
  if (E.progressive) {
    var G = E.progressive, start = Number(G.start), pot = meters.pot === undefined ? start : meters.pot;
    if (pot < 0) pot = start;
    pot += Number(G.grow);
    var hit = rng.float() < Number(G.hit_p);
    out.pot = hit ? start : pot; meters.pot = out.pot;
    if (hit) { out.progressive = { name: G.name, total: pot }; out.total += pot; }
  }
  if (E.wheel && rng.float() < Number(E.wheel.p)) {
    var W = E.wheel, sl = wdrawPairs(rng, W.slices), wi = W.slices.indexOf(sl);
    out.wheel = { name: W.name, slice: String(sl[0]), index: wi, total: Math.max(Number(sl[1]), Number(W.min || 0)) }; out.total += out.wheel.total;
  }
  if (E.trail && rng.float() < Number(E.trail.p)) {
    var T = E.trail, faces = T.die || [1, 2, 3], rolls = [], path = [], pos = -1, tt = 0;
    for (i = 0; i < Number(T.rolls || 3); i++) rolls.push(Number(faces[rng.int(faces.length)]));
    rolls.forEach(function (rv) { pos += rv; if (pos >= T.spaces.length) pos = T.spaces.length - 1; path.push(pos); tt += Number(T.spaces[pos].pay); });
    out.trail = { name: T.name, rolls: rolls, path: path, total: Math.max(tt, Number(T.min || 0)) }; out.total += out.trail.total;
  }
  if (E.scratch && rng.float() < Number(E.scratch.p)) {
    var S = E.scratch, cells = [], counts = {}, payOf = {}, need = Number(S.need || 3), win = "", best = 0;
    for (i = 0; i < Number(S.cells || 9); i++) { var st = wdrawPairs(rng, S.tiers); cells.push(String(st[0])); counts[st[0]] = (counts[st[0]] || 0) + 1; payOf[st[0]] = Number(st[1]); }
    Object.keys(counts).forEach(function (nm) { if (counts[nm] >= need && payOf[nm] >= best) { best = payOf[nm]; win = nm; } });
    out.scratch = { name: S.name, cells: cells, winner: win, total: Math.max(best, Number(S.min || 0)) }; out.total += out.scratch.total;
  }
  return out;
}

// ---------- one paid spin (whole outcome up front) ----------
function namesGrid(M, g) { var o = []; for (var r = 0; r < REELS; r++) o.push([M.sym[g[r * 3]], M.sym[g[r * 3 + 1]], M.sym[g[r * 3 + 2]]]); return o; }
function valsOut(vals) { return Object.keys(vals).map(Number).sort(function (a, b) { return a - b; }).map(function (c) { return { cell: [Math.floor(c / 3), c % 3], value: vals[c] }; }); }
function toIdxGrid(M, grid) { // accepts [[sym x3] x5] names
  var g = new Array(15); for (var r = 0; r < REELS; r++) for (var row = 0; row < ROWS; row++) { var v = M.idx[grid[r][row]]; if (v === undefined) throw new Error("slot-reel: unknown symbol " + grid[r][row]); g[r * 3 + row] = v; }
  return g;
}
function spinCore(M, rng, meters, forced) {
  var g, vals = {}, out;
  if (forced && forced.grid) { g = toIdxGrid(M, forced.grid); (forced.vals || []).forEach(function (v) { vals[v.cell[0] * 3 + v.cell[1]] = v.value; }); }
  if (M.profile === "slot") {
    if (!g) { var gv = drawGrid(M, rng, "weights"); g = gv.grid; vals = gv.vals; }
    var lr = evalPays(M, g);
    out = { profile: "slot", grid: g, vals: vals, lineTotal: lr.total, wins: lr.wins, total: lr.total, collect: null, pick: null, freeSpins: null, lock: null, freeGames: null };
    var col = collect(M, g, vals); if (col) { out.collect = col; out.total += col.total; }
    if (M.PICK !== undefined && countSym(g, M.PICK) >= Number(M.def.pick.trigger)) { out.pick = playPick(M, rng, forced && forced.pick); out.total += out.pick.total; }
    if (scatterHit(M, g)) {
      var ffs = forced && forced.fs ? forced.fs.map(function (f) { var vv = {}; (f.vals || []).forEach(function (v) { vv[v.cell[0] * 3 + v.cell[1]] = v.value; }); return { grid: toIdxGrid(M, f.grid), vals: vv }; }) : null;
      out.freeSpins = playFs(M, rng, ffs); out.total += out.freeSpins.total;
    }
  } else {
    var tiers = M.def.tiers;
    meters.ROAR = (meters.ROAR === undefined ? Number(tiers.ROAR.start) : meters.ROAR) + Number(tiers.ROAR.grow);
    meters.CROWN = (meters.CROWN === undefined ? Number(tiers.CROWN.start) : meters.CROWN) + Number(tiers.CROWN.grow);
    var bells = {}, globes = [0, 0, 0, 0, 0];
    if (g) { for (var c = 0; c < 15; c++) { if (g[c] === M.BELL) bells[c] = c in vals ? vals[c] : 1; if (g[c] === M.SCAT) globes[Math.floor(c / 3)]++; } }
    else { g = new Array(15); for (var r = 0; r < REELS; r++) for (var row = 0; row < ROWS; row++) { var s = wdrawIdx(rng, M.cum.weights[r]); g[r * 3 + row] = s; if (s === M.BELL) bells[r * 3 + row] = drawBell(M, rng); else if (s === M.SCAT) globes[r]++; } }
    var lr2 = evalPays(M, g);
    out = { profile: "lock", grid: g, vals: bells, lineTotal: lr2.total, wins: lr2.wins, total: lr2.total, collect: null, pick: null, freeSpins: null, lock: null, freeGames: null };
    if (Object.keys(bells).length >= Number(M.def.lock.trigger)) { out.lock = playLock(M, rng, bells, meters, forced && forced.lock); out.total += out.lock.total; }
    var allG = true; M.scatReels.forEach(function (rr) { if (!globes[rr]) allG = false; });
    if (allG) { out.freeGames = playFg(M, rng, meters, forced && forced.fg); out.total += out.freeGames.total; }
  }
  var ex = extrasRoll(M, rng, g, meters, !forced || !!forced.extras);
  out.extras = ex; out.total += ex.total;
  return out;
}

function finish(M, o, bet, index, seed) {
  // public shape: names, [reel,row] cells, coins per piece rounded like the Godot screen
  var res = { v: VERSION, machine: M.def.id || null, index: index, seed: seed, bet: bet, grid: namesGrid(M, o.grid), values: valsOut(o.vals),
    wins: o.wins, lineTotal: o.lineTotal, collect: o.collect, pick: o.pick, freeSpins: null, lock: o.lock, freeGames: null, extras: o.extras, total: o.total };
  if (o.freeSpins) res.freeSpins = { name: o.freeSpins.name, entry: o.freeSpins.entry, spins: o.freeSpins.spins, total: o.freeSpins.total,
    games: o.freeSpins.games.map(function (gm) { return { grid: namesGrid(M, gm.grid), values: valsOut(gm.vals), mult: gm.mult, lineTotal: gm.lineTotal, wins: gm.wins, collect: gm.collect, retrigger: gm.retrigger, total: gm.total }; }) };
  if (o.freeGames) res.freeGames = { entry: o.freeGames.entry, total: o.freeGames.total,
    games: o.freeGames.games.map(function (gm) { return { grid: namesGrid(M, gm.grid), giant: gm.giant, values: valsOut(gm.bells), lineTotal: gm.lineTotal, wins: gm.wins, lock: gm.lock, total: gm.total }; }) };
  res.scatterReels = scatterReelsLanded(M, o.grid);
  res.coins = coinsOf(res, bet);
  res.winTier = winTier(M.def, bet > 0 ? res.coins / bet : res.total);
  return res;
}
function scatterReelsLanded(M, g) { return M.scatReels.filter(function (r) { for (var row = 0; row < 3; row++) if (g[r * 3 + row] === M.SCAT) return true; return false; }); }
function rc(x, b) { return Math.round(Number(x) * b); }
function lockCoins(lk, b) { var c = 0; lk.pays.forEach(function (p) { c += rc(p.pay, b); }); if (lk.full) c += rc(lk.crown, b); return c; }
function coinsOf(o, b) {
  var c = rc(o.lineTotal, b);
  if (o.collect) c += rc(o.collect.total, b);
  if (o.pick) c += rc(o.pick.total, b);
  if (o.freeSpins) { c += rc(o.freeSpins.entry, b); o.freeSpins.games.forEach(function (g) { c += rc(g.lineTotal, b); if (g.collect) c += rc(g.collect.total, b); }); }
  if (o.lock) c += lockCoins(o.lock, b);
  if (o.freeGames) { c += rc(o.freeGames.entry, b); o.freeGames.games.forEach(function (g) { c += rc(g.lineTotal, b); if (g.lock) c += lockCoins(g.lock, b); }); }
  var e = o.extras; if (e) ["nearMiss", "coinDrop", "pickBonus", "progressive", "wheel", "trail", "scratch"].forEach(function (k) { if (e[k]) c += rc(e[k].total, b); });
  return c;
}
var TIER_NAMES = ["BIG WIN", "HUGE WIN", "MEGA WIN", "EPIC WIN"];
function winTier(def, x) { // x = win in bets (coins / bet)
  var th = def.big_win || [20, 50, 100, 500], name = x > 0 ? "WIN" : "NONE", level = x > 0 ? 0 : -1;
  if (x >= 5) { name = "SMALL WIN"; level = 1; }
  for (var i = 0; i < th.length; i++) if (x >= Number(th[i])) { name = TIER_NAMES[i] || ("TIER " + i); level = 2 + i; }
  return { name: name, level: level, x: x };
}

// ---------- sha256 (pure) + canonical JSON ----------
var K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function utf8(s) { var o = []; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i);
  if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) { c = 0x10000 + ((c - 0xd800) << 10) + (s.charCodeAt(++i) - 0xdc00); }
  if (c < 128) o.push(c); else if (c < 2048) o.push(192 | c >> 6, 128 | c & 63); else if (c < 65536) o.push(224 | c >> 12, 128 | c >> 6 & 63, 128 | c & 63);
  else o.push(240 | c >> 18, 128 | c >> 12 & 63, 128 | c >> 6 & 63, 128 | c & 63); } return o; }
function sha256(str) {
  var b = utf8(str), l = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
  for (var i = 7; i >= 0; i--) b.push(i >= 4 ? 0 : (l >>> (i * 8)) & 255);
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], w = new Array(64);
  for (var o = 0; o < b.length; o += 64) {
    for (i = 0; i < 16; i++) w[i] = (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3];
    for (i = 16; i < 64; i++) { var x = w[i - 15], y = w[i - 2];
      var s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3), s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
    var a = H[0], bb = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
    for (i = 0; i < 64; i++) {
      var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7)), ch = (e & f) ^ (~e & g), t1 = (h + S1 + ch + K256[i] + w[i]) | 0;
      var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10)), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0; }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0; H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map(function (v) { return ("00000000" + (v >>> 0).toString(16)).slice(-8); }).join("");
}
function canon(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
  return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(v[k]); }).join(",") + "}";
}

// ---------- session (Replay & Test Kit hooks) ----------
function createMachine(def) {
  var M = compile(def);
  return {
    def: def, profile: M.profile, mode: M.mode, lines: M.lines ? M.lines.map(function (l) { return l.slice(); }) : null, scatterReels: M.scatReels.slice(),
    evaluate: function (grid) { return evalPays(M, toIdxGrid(M, grid)); },
    spinForced: function (forced, bet, meters) { var m = meters || {}; var o = spinCore(M, makeRng(0, 0), m, forced); return finish(M, o, bet || 1, -1, null); },
    _M: M
  };
}
function createSession(def, opts) {
  opts = opts || {}; var M = compile(def), seed = (opts.seed >>> 0), index = 0, meters = {}, log = [], hooks = opts.hooks || {};
  if (opts.meters) for (var k in opts.meters) meters[k] = opts.meters[k];
  if (opts.index) index = opts.index >>> 0;
  var api = {
    spin: function (bet, sopts) {
      bet = bet === undefined ? Number(def.default_bet || 1) : bet;
      if (hooks.beforeSpin) hooks.beforeSpin({ index: index, bet: bet, meters: canon(meters) });
      var rng = makeRng(seed, index), o = spinCore(M, rng, meters, sopts && sopts.forced), res = finish(M, o, bet, index, seed);
      res.meters = JSON.parse(canon(meters));
      res.hash = sha256(canon(res));
      log.push({ index: index, bet: bet, hash: res.hash }); index++;
      if (hooks.afterSpin) hooks.afterSpin(res);
      return res;
    },
    snapshot: function () { return { v: VERSION, seed: seed, index: index, meters: JSON.parse(canon(meters)) }; },
    log: function () { return log.slice(); },
    replayHash: function () { return sha256(canon(log)); }
  };
  return api;
}
function restoreSession(def, snap, opts) { var o = {}; for (var k in (opts || {})) o[k] = opts[k]; o.seed = snap.seed; o.index = snap.index; o.meters = snap.meters; return createSession(def, o); }
function replay(def, seed, bets) { var s = createSession(def, { seed: seed }); bets.forEach(function (b) { s.spin(b); }); return { hash: s.replayHash(), log: s.log() }; }

// fast RTP sampler (no per-spin output objects). Returns component sums in bet units.
function sample(def, seed, n, onGrid) {
  var M = compile(def), meters = {}, acc = { n: n, total: 0, total2: 0, base: 0, collect: 0, pick: 0, fs: 0, lock: 0, fg: 0, extras: 0, fsHits: 0, pickHits: 0, lockHits: 0 };
  for (var i = 0; i < n; i++) {
    var o = spinCore(M, makeRng(seed, i), meters, null);
    if (onGrid) onGrid(o.grid);
    acc.total += o.total; acc.total2 += o.total * o.total; acc.base += o.lineTotal; acc.extras += o.extras.total;
    if (o.collect) acc.collect += o.collect.total; if (o.pick) { acc.pick += o.pick.total; acc.pickHits++; }
    if (o.freeSpins) { acc.fs += o.freeSpins.total; acc.fsHits++; } if (o.lock) { acc.lock += o.lock.total; acc.lockHits++; } if (o.freeGames) { acc.fg += o.freeGames.total; acc.fsHits++; }
  }
  return acc;
}

// ---------- reel spin/stop timer (pure, dt-driven, purely visual) ----------
// It reads the finished outcome's grid only to decide anticipation; it never draws, never touches an RNG, never edits the outcome.
var TIMER_DEFAULTS = { spinUp: 0.12, baseSpin: 0.45, stagger: 0.16, decel: 0.22, bounce: 0.14, overshoot: 0.18, speed: 22, anticipate: true,
  anticipateExtra: 0.5, anticipateAfter: 2, turbo: false, turboScale: 0.35, skipDecel: 0.08, skipBounce: 0.06 };
function createReelTimer(outcome, scatterSym, scatterReels, opts) {
  var o = {}, k; for (k in TIMER_DEFAULTS) o[k] = TIMER_DEFAULTS[k]; for (k in (opts || {})) o[k] = opts[k];
  var sc = o.turbo ? o.turboScale : 1, grid = outcome.grid, t = 0, events = [], skipped = false;
  var hasScat = []; for (var r = 0; r < REELS; r++) hasScat.push(grid[r].indexOf(scatterSym) >= 0);
  // stop schedule: reel r begins to slow at stopAt[r]; anticipation adds suspense only when every earlier scatter reel really landed a scatter
  var stopAt = [], antic = [], seen = 0, cur = o.baseSpin * sc;
  for (r = 0; r < REELS; r++) {
    var isS = scatterReels.indexOf(r) >= 0, prevAll = scatterReels.filter(function (x) { return x < r; }).every(function (x) { return hasScat[x]; });
    var a = !!(o.anticipate && !o.turbo && isS && seen >= o.anticipateAfter && prevAll);
    if (r > 0) cur += o.stagger * sc + (a ? o.anticipateExtra : 0);
    stopAt.push(cur); antic.push(a);
    if (isS && hasScat[r]) seen++;
  }
  var reels = []; for (r = 0; r < REELS; r++) reels.push({ reel: r, phase: "spinning", offset: 0, speed: 0, anticipating: false, stopT: stopAt[r], decelT: o.decel * sc, bounceT: o.bounce * sc, landed: null });
  function stepReel(R, dt) {
    if (R.phase === "stopped") return;
    if (R.phase === "spinning") {
      R.speed = Math.min(o.speed, o.speed * (t / Math.max(1e-9, o.spinUp * sc)));
      R.offset = (R.offset + R.speed * dt) % 1;
      R.anticipating = antic[R.reel] && t >= (R.reel > 0 ? stopAt[R.reel - 1] : 0);
      if (t >= R.stopT) { R.phase = "decel"; R.phaseT0 = t; R.startOff = R.offset; R.v0 = R.speed; R.anticipating = false; events.push({ t: t, type: "decel", reel: R.reel }); }
      return;
    }
    if (R.phase === "decel") {
      var u = Math.min(1, (t - R.phaseT0) / R.decelT), dist = R.v0 * R.decelT / 2 + 1; // eased stop that travels past the slot then bounces back
      R.speed = R.v0 * (1 - u); R.offset = -o.overshoot * u * u; // negative = below the rest line
      if (u >= 1) { R.phase = "bounce"; R.phaseT0 = t; R.landed = grid[R.reel].slice(); events.push({ t: t, type: "land", reel: R.reel, symbols: R.landed }); void dist; }
      return;
    }
    if (R.phase === "bounce") {
      var v = Math.min(1, (t - R.phaseT0) / R.bounceT), back = 1 + 1.70158; // easeOutBack
      R.offset = -o.overshoot * (1 - (1 + back * Math.pow(v - 1, 3) + 1.70158 * Math.pow(v - 1, 2)));
      if (v >= 1) { R.offset = 0; R.speed = 0; R.phase = "stopped"; events.push({ t: t, type: "stop", reel: R.reel }); }
    }
  }
  var api = {
    step: function (dt) {
      if (!(dt > 0)) return api.state();
      t += dt; var before = events.length;
      for (var i = 0; i < REELS; i++) stepReel(reels[i], dt);
      if (api.done() && !api._doneSent) { api._doneSent = true; events.push({ t: t, type: "allStopped" }); }
      var st = api.state(); st.events = events.slice(before); return st;
    },
    skip: function () { // turbo/skip-to-stop: every still-spinning reel heads to a short stop now, left to right
      if (skipped) return; skipped = true;
      reels.forEach(function (R, i) { R.decelT = o.skipDecel; R.bounceT = o.skipBounce; antic[i] = false; if (R.phase === "spinning") R.stopT = t + i * 1e-6; });
    },
    done: function () { return reels.every(function (R) { return R.phase === "stopped"; }); },
    state: function () { return { t: t, reels: reels.map(function (R) { return { reel: R.reel, phase: R.phase, offset: R.offset, speed: R.speed, anticipating: R.anticipating, landed: R.landed }; }) }; },
    schedule: function () { return { stopAt: stopAt.slice(), anticipation: antic.slice() }; },
    events: function () { return events.slice(); }
  };
  return api;
}
// purely visual filler symbols for the blur strip (hash of reel, step, visual seed); never the outcome RNG
function fillerSymbol(symbols, reel, step, visualSeed) { return symbols[mix32((visualSeed >>> 0) ^ mix32(reel * 7919 + step)) % symbols.length]; }

var SlotReel = { VERSION: VERSION, makeLines: makeLines, createMachine: createMachine, createSession: createSession, restoreSession: restoreSession,
  replay: replay, sample: sample, coinsOf: coinsOf, winTier: winTier, createReelTimer: createReelTimer, fillerSymbol: fillerSymbol,
  sha256: sha256, canon: canon, makeRng: makeRng, TIMER_DEFAULTS: TIMER_DEFAULTS };
export default SlotReel;
export { SlotReel };
