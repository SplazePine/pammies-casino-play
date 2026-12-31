// Pammie's Casino — Gilded Art-Deco Edition on the Newmann Engine (Front Door v1.18)
// Desktop-only build. Core engine parts via ./vendor/newmann.js + frozen Slot-Reel v1 & Cinematic Kit v1 in ./engine-extras/.
// Machine data, RTP targets, paytables, weights, reels, rows, lines, bets, tiers, free games, bells, extras,
// bonus logic, and coin/XP/level math carried over verbatim from s1/game. PLAY COINS ONLY.

import {
  createEngine,
  modules,
  mulberry32,
  boxOf,
  getCanvas2D,
  loadAssets,
  clearFrame,
  drawSprite,
  drawSpriteFrame,
  drawRect,
  drawStrokeRect,
  drawBar,
  drawScreenFlash,
  contactShadow,
  selectionRing,
  nameTag,
  drawPopups,
  withTransform,
} from "./vendor/newmann.js";
import { SlotReel } from "./engine-extras/slot-reel.mjs";
import { createCinematic } from "./engine-extras/cinematic-kit.mjs";
import { ALL_DATA, OPEN_IDS, XP_LV } from "./data/machines.mjs";

const {
  splazeloop,
  mathLibrary,
  inputSystem,
  eventSystem,
  hitCheck,
  weightImpact,
  effectsSystem,
  lightingSystem,
  sidescrollCamera,
  audioSystem,
  uiSystem,
  sceneManager,
  saveSystem,
} = modules;

const W = 1280;
const H = 720;
const Q = new URLSearchParams(location.search);
const SEED = Number(Q.get("seed") || 7);

// Machine roster & unlock levels (identical to s1/game)
const MACHINES = [
  { id: "cats_of_the_world", title: "Cats of the World", unlockLv: 1, tag: "LUCKY LIVES · BIG CAT · CAT'S CROWN", accent: "#ffd77a", tease: { sym: "GLOBE", reels: [1, 2, 3] } },
  { id: "magnolia_juke", title: "Magnolia Juke", unlockLv: 1, tag: "243 ways · ENCORE free spins · RECORD WALL", accent: "#f6c46a" },
  { id: "whats_for_dinner", title: "What's for Dinner", unlockLv: 1, tag: "ORDER UP collect · SECOND HELPINGS", accent: "#ffb86a" },
  { id: "heartthrob_hunks", title: "Heartthrob Hunks", unlockLv: 1, tag: "40 lines · PAGE TURNER · ROSE CEREMONY", accent: "#ff9ab8" },
  { id: "cartel_boss_lady", title: "Cartel Boss Lady", unlockLv: 1, tag: "243 ways · BOSS'S CUT collect · HACIENDA PARTY", accent: "#e8c070" },
  { id: "pacific_sundown", title: "Pacific Sundown", unlockLv: 3, tag: "243 ways · GOLDEN HOUR · SEASHELL SHORE", accent: "#ffb070", pickSym: "SEASHELL" },
  { id: "brandons_fishing_hole", title: "Brandon's Fishing Hole", unlockLv: 6, tag: "25 lines · REEL IT IN · BAYOU RUN", accent: "#80d0c0", pickSym: "TACKLEBOX" },
  { id: "heathers_hangout", title: "Heather's Hangout", unlockLv: 10, tag: "243 ways · PRIZE COUNTER · MIXTAPE MARATHON", accent: "#e07fff", pickSym: "COINJAR" },
];
const MUI = Object.fromEntries(MACHINES.map((m) => [m.id, m]));

// Larger, readable floor cabinet placement along the gallery of assets/floor-empty.png (1280x720)
const FLOOR_SLOTS = [
  { x: 326, y: 446, w: 118, h: 232, standX: 326, standY: 562 },
  { x: 446, y: 442, w: 118, h: 232, standX: 446, standY: 560 },
  { x: 566, y: 440, w: 118, h: 232, standX: 566, standY: 562 },
  { x: 686, y: 442, w: 118, h: 232, standX: 686, standY: 564 },
  { x: 808, y: 446, w: 120, h: 236, standX: 808, standY: 570 },
  { x: 932, y: 454, w: 122, h: 240, standX: 924, standY: 582 },
  { x: 1058, y: 464, w: 124, h: 244, standX: 1034, standY: 596 },
  { x: 1188, y: 474, w: 126, h: 248, standX: 1126, standY: 612 },
];

// Measured exact reel bezel window on every 1280x720 assets/cab-*.png
const REEL_X0 = 318;
const REEL_Y0 = 232;
const REEL_PITCH_X = 129;
const REEL_PITCH_Y = 90;
const SYM_W = 114;
const SYM_H = 82;
const SYM_CELL = 288; // 1152x864 sheet = 4x3 of 288x288 tiles

// Walkable carpet bounds on the 1280x720 casino floor
const WALK_MIN_X = 250;
const WALK_MAX_X = 1150;
const WALK_MIN_Y = 528;
const WALK_MAX_Y = 664;

// ---------- s1/game Casino Soundscape (Soundspell + Tunescript, verbatim) ----------
const CASINO_SOUND = `
bus sfx 1.15
bus music 1
bus amb .9
room 1.6 .22
sample ui_click ui_click max 6 wet 0.025
sample bet_up bet_up max 6 wet 0.11
sample bet_dn bet_dn max 6 wet 0.11
sample sit_chime sit_chime max 2 wet 0.15
sample turbo_zip turbo_zip max 2 wet 0.11
sample reel_whir reel_whir max 2 wet 0 loop
sample stop1 stop1 max 6 wet 0.03
sample stop2 stop2 max 6 wet 0.03
sample stop3 stop3 max 6 wet 0.03
sample stop4 stop4 max 6 wet 0.03
sample stop5 stop5 max 6 wet 0.03
sample scat1 scat1 max 3 wet 0.175
sample scat2 scat2 max 3 wet 0.175
sample scat3 scat3 max 2 wet 0.2
sample fs_start fs_start max 1 wet 0.2
sample fs_fishing fs_fishing max 1 wet 0.2
sample fs_splash fs_splash max 1 wet 0.2
sample antic_riser antic_riser max 1 wet 0.1
sample win_chime win_chime max 2 wet 0.15
sample coin_clink coin_clink max 3 wet 0.075
sample fan_big fan_big max 1 wet 0.175
sample fan_huge fan_huge max 1 wet 0.2
sample fan_mega fan_mega max 1 wet 0.225
sample wheel_tick wheel_tick max 10 wet 0.11
sample reveal_pop reveal_pop max 6 wet 0.1
sample levelup levelup max 1 wet 0.2
sample unlock_fan unlock_fan max 1 wet 0.225
snd amb_room noise lp 520 a .4 h 2.2 d .4 v .16 + noise bp 1400 q .6 a .4 h 2.2 d .4 v .05 bus amb loop 2.6 max 1 wet .3
sample amb_slots amb_slots bus amb max 3 wet 0.35
sample amb_slots2 amb_slots2 bus amb max 3 wet 0.35
sample amb_coins amb_coins bus amb max 3 wet 0.3
sample amb_bell amb_bell bus amb max 2 wet 0.4
`;

const CASINO_TUNE = `bpm 104; seed 21; bars 4; vol 1.9
inst rhodes fm 1 1.6 a .006 d 1.1 s .35 r .5 lp 4200 v .62 wet .35 det 4 pan -.15
inst bass pluck lp 1300 v 1.25 oct 0 pan .05
inst ride hat v .3 hum .006 pan .25
inst brush snare v .16 lp 4800 wet .2 pan -.1
inst kick kick v .32
inst lead pulse .3 a .02 d .4 s .5 r .3 lp 3000 v .28 wet .45 echo .75 .35 .3 pan .3
track keys rhodes d4+f4+a4+c5:6 . . d4+f4+a4+c5:8 g3+b3+d4+f4:6 . . g3+b3+d4+f4:8 c4+e4+g4+b4:6 . . c4+e4+g4+b4:8 a3+c#4+e4+g4:6 . . a3+c#4+e4+g4:8
track bass bass d2:4 f2:4 a2:4 c3:4 g1:4 b1:4 d2:4 f2:4 c2:4 e2:4 g2:4 b2:4 a1:4 c#2:4 e2:4 g2:4
track ride ride [x . . x x . . x x . . x x . . x]*4
track brush brush [. . . . x . . . . . . . x . . .]*4
track kick kick [x . . . . . . . . . x . . . . .]*4
track lead lead . . . . a5:2 c6:2 d6:6 . . . . . . . . b5:2 d6:2 f6:6 . . . . . . . . g5:4 e6:8 . . . . . . . . c#6:2 e6:2 g6:4 . . . .
mood calm keys bass ride:.8 brush:.8 kick:.7 lead:.6 lp 9000
mood cabinet keys:.8 bass ride:.7 brush:.6 kick:.6 lp 7000`;

// Chill lofi casino track (pass 5), written in Tunescript and rendered offline by the
// Audio System's synthTune. Slow relaxed tempo (bpm 76), 4-bar seamless loop: warm rhodes
// 9th chords, mellow sine bass, laid-back beat, soft low-passed tone. Pass 7 removed the vinyl noise layer.
const DECO_TUNE = `bpm 76; seed 11; bars 4; vol 1.7
inst rhodes fm 1 1.1 a .012 d 1.6 s .45 r .9 lp 2100 v .55 wet .35 det 5 vib 4.2 .08 pan -.1
inst bass sine a .02 d 1.2 s .6 r .4 lp 700 v 1.1
inst kick kick v .34 lp 1800
inst snare snare v .13 lp 2600 wet .25 pan .08
inst hat hat v .11 lp 5200 hum .012 pan .22
track keys rhodes f3+a3+c4+e4+g4:12 . . . . a3+c4+e4+g4+b4:4 d3+f3+a3+c4+e4:12 . . . . d3+f3+a3+c4+e4:4 a#2+d3+f3+a3+c4:12 . . . . a#2+d3+f3+a3:4 c3+e3+a#3+d4+g4:10 . . . . . c3+f3+a3+d4:6
track bass bass f1:8 . c2:6 . . d2:8 . a1:6 . . a#1:8 . f1:6 . . c2:8 . g1:4 a1:4 .
track kick kick x . . . . . . . . . x . . . . . x . . . . . . . . . x . . x . .
track snare snare . . . . x . . . . . . . x . . .
track hat hat x . . x . . x . x . . x . . x .`;


// ---------- Cinematic Kit v1 Peak Showcase Script (1280x720 world) ----------
const PS_POS = { x: FLOOR_SLOTS[5].x, y: FLOOR_SLOTS[5].y }; // Pacific Sundown (cabinet index 5)
const PEAK_GRID = [
  ["CAT_WILD", "SIAMESE", "A"],
  ["PERSIAN", "CAT_WILD", "GLOBE"],
  ["TABBY", "CAT_WILD", "BELL"],
  ["MAINE", "CAT_WILD", "GLOBE"],
  ["BELL", "SIAMESE", "K"],
];
const PEAK_SCRIPT = {
  kit: "cinematic-kit-v1",
  name: "Pammie Peak (DEMO)",
  world: { w: W, h: H },
  end: 18,
  seed: 22,
  clocks: { world: { holds: [] } },
  beats: [
    { id: "P1", t: 0, name: "BIG CAT win" },
    { id: "P2", t: 6, name: "Level 3" },
    { id: "P3", t: 7.5, name: "Ease out" },
    { id: "P4", t: 10.5, name: "Gold eruption" },
    { id: "P5", t: 12, name: "Padlock breaks" },
    { id: "P6", t: 14, name: "First look" },
  ],
  marks: { FLOOR: 7.5 },
  curves: {
    gold: { keys: [[7.5, 0.16, "inOutCubic"], [10.4, 0.22, "inOutCubic"], [11.2, 0.65, "inOutCubic"], [15, 0.3, "inOutCubic"], [18, 0.18]] },
    flare: { keys: [[7.5, 0.8, "inOutCubic"], [10.4, 0.8, "inOutCubic"], [11.2, 1.8, "inOutCubic"], [16, 1]] },
    lockA: { keys: [[11.95, 1, "step"], [12, 0]] },
  },
  camera: {
    keys: [
      [0, 326, 420, 2.2],
      [7.5, 326, 420, 2.2],
      [10.0, 640, 360, 1.0],
      [11.8, 640, 360, 1.0],
      [13.5, PS_POS.x, 380, 1.55],
      [18.0, PS_POS.x, 380, 1.6],
    ],
    clamp: true,
  },
  grades: {},
  rings: [],
  lights: { ambient: { color: [40, 20, 50], amount: 0.25 }, list: [] },
  layers: [],
  fx: { options: { seed: 5 }, clock: "world", hz: 60, lookback: 1, presets: {}, on: {} },
  events: [
    { t: 0.3, name: "spin" },
    { t: 2.2, name: "tier", data: { tier: "BIG" } },
    { t: 3.6, name: "tier", data: { tier: "HUGE" } },
    { t: 5.0, name: "tier", data: { tier: "MEGA" } },
    { t: 6.0, name: "level", data: { level: 3 } },
    { t: 10.6, name: "erupt" },
    { t: 12.0, name: "padlock" },
    { t: 14.0, name: "card" },
  ],
  draw: [],
};
const KP = createCinematic({ script: PEAK_SCRIPT, presets: {}, targets: {} });

// ---------- Canvas & Engine Setup ----------
const canvas = document.getElementById("game");
const ctx = getCanvas2D(canvas);
const engine = createEngine({
  canvas,
  viewW: W,
  viewH: H,
  seed: SEED,
  impact: { masses: { reel: 1 }, breakables: [], caps: {}, walls: { x: 0, y: 0, w: W, h: H } },
  effects: { maxParticles: 280, maxPopups: 40 },
  lighting: { width: W, height: H },
  camera: { viewW: W, viewH: H, worldW: W, worldH: H },
});

const M = engine.math || mathLibrary.createMath();
const clamp = (v, lo, hi) => (M && typeof M.clamp === "function" ? clamp(v, lo, hi) : Math.max(lo, Math.min(hi, v)));
const events = engine.events || eventSystem.createEvents();
const hits = engine.hits || hitCheck.createHits();
const impact = engine.impact || weightImpact.createImpact({ masses: { reel: 1 } });
const fx = engine.effects || effectsSystem.createEffects({ maxParticles: 280, maxPopups: 40 });
const lighting = engine.lighting || lightingSystem.createLighting(ctx, { width: W, height: H });
const cam = engine.camera || sidescrollCamera.createCamera({ viewW: W, viewH: H, worldW: W, worldH: H });
const toasts = engine.toasts || uiSystem.createToasts({ max: 4, defaultDuration: 2.8 });
const dirty = uiSystem.createDirty ? uiSystem.createDirty() : null;
// Save System createSave takes { name }; a bare string falls back to the default key gt:save:splazetown shared with s1/game.
const store = saveSystem.createSave({ name: "pammies_casino_new" });
const rng = mulberry32(SEED * 97 + 13);

const input = inputSystem.createInput(`
action left ArrowLeft KeyA
action right ArrowRight KeyD
action up ArrowUp KeyW
action down ArrowDown KeyS
action act KeyE Enter
action spin Space
action back Escape
action peak KeyP
action betup Equal
action betdn Minus
action turbo KeyT
`, { target: canvas, window });

// ---------- Engine Audio System (s1 Casino Soundscape) ----------
const PLAYS = {};
const sfxSamples = Object.create(null);
const sfxPending = new Map();
const sfxLoadErrors = [];
let sfxLoading = null;
let audio = null;
// Engine audio (SFX + ambience) plays through a master gain so mute silences already-scheduled
// buffers immediately; the adapter otherwise schedules them slightly ahead of playback.
let engineAC = null;
let engineOut = null;
try {
  const AC0 = window.AudioContext || window.webkitAudioContext;
  if (AC0) {
    engineAC = new AC0();
    engineOut = engineAC.createGain();
    // Keep simultaneous effects (for example, skipped reels) below clipping.
    // Signals below 0.6 pass unchanged; louder sums are smoothly limited.
    if (typeof engineAC.createWaveShaper === "function") {
      const pre = engineAC.createGain();
      pre.gain.value = 0.125; // Allow peaks up to 8 into the shaper's -1..1 input range.
      const limiter = engineAC.createWaveShaper();
      const curve = new Float32Array(8193);
      for (let i = 0; i < curve.length; i++) {
        const x = (i / (curve.length - 1) * 2 - 1) * 8;
        const a = Math.abs(x);
        const y = a <= 0.6 ? a : 0.6 + 0.34 * Math.tanh((a - 0.6) / 0.34);
        curve[i] = Math.sign(x) * y;
      }
      limiter.curve = curve;
      limiter.oversample = "none";
      engineOut.connect(pre);
      pre.connect(limiter);
      limiter.connect(engineAC.destination);
    } else {
      engineOut.connect(engineAC.destination);
    }
  }
} catch (_) { engineAC = null; engineOut = null; }
let audioUnlocked = false;
let audioClockT0 = null;
let audioClockLive = false;
try {
  audio = audioSystem.createAudio(
    { sound: CASINO_SOUND, tunes: { casino: CASINO_TUNE } },
    { ac: () => engineAC, out: engineOut, assets: {
      get: (key) => sfxSamples[key] || null,
      has: (key) => Object.prototype.hasOwnProperty.call(sfxSamples, key),
    } }
  );
  // Old Tunescript music path removed (pass 4b); the new track plays through startDecoMusic().
} catch (_) {
  audio = null;
}

function applyAudioSettings() {
  if (!audio) return;
  const muted = !!G.settings.mute;
  const mVol = muted ? 0 : Math.max(0, Math.min(1, Number(G.settings.music) / 10));
  const sVol = muted ? 0 : Math.max(0, Math.min(1, Number(G.settings.sfx) / 10));
  const aVol = muted ? 0 : sVol * 0.75;
  try {
    if (typeof audio.mute === "function") audio.mute(muted);
    // Engine SFX/ambience already handed to the AudioContext can keep sounding for a moment after a
    // mute; suspending the engine audio while muted silences it immediately.
    if (engineOut) { try { engineOut.gain.value = muted ? 0 : 1; } catch (_) {} }
    applyMusicGain();
    if (typeof audio.bus === "function") {
      audio.bus("music", mVol);
      audio.bus("sfx", sVol);
      audio.bus("amb", aVol);
    }
  } catch (_) {}
}

function playSfx(name, opts) {
  PLAYS[name] = (PLAYS[name] || 0) + 1;
  if (G.settings.mute || !audio || typeof audio.play !== "function") return;
  const sp = audio.spec && audio.spec.snd[name];
  if (sp && sp.sample && !sfxSamples[sp.sample]) {
    // The engine caches missing samples, so hold early triggers until their WAV is decoded.
    if (!sfxLoadErrors.includes(name)) {
      const q = sfxPending.get(name) || [];
      q.push({ opts, at: S.t });
      while (q.length > 2) q.shift();
      sfxPending.set(name, q);
    }
    return;
  }
  try { audio.play(name, opts); } catch (_) {}
}

function loadCasinoSfx() {
  if (sfxLoading) return sfxLoading;
  if (!audio) return Promise.resolve();
  const entries = Object.values(audio.spec.snd).filter((sp) => sp.sample);
  sfxLoading = Promise.all(entries.map(async (sp) => {
    try {
      const url = new URL("./audio/sfx/" + sp.sample + ".wav?v=favsfx1", import.meta.url);
      const response = await fetch(url);
      if (!response.ok) throw new Error("HTTP " + response.status);
      const decoded = audioSystem.decodeWav(await response.arrayBuffer());
      if (!decoded) throw new Error("invalid WAV");
      sfxSamples[sp.sample] = decoded;
      const waiting = sfxPending.get(sp.name) || [];
      sfxPending.delete(sp.name);
      if (!G.settings.mute) {
        for (const item of waiting) {
          if (sp.loop || S.t - item.at <= 0.5) {
            try { audio.play(sp.name, item.opts); } catch (_) {}
          }
        }
      }
    } catch (e) {
      sfxLoadErrors.push(sp.name);
      sfxPending.delete(sp.name);
      console.error("Could not load sound effect " + sp.name + ": " + (e && e.message ? e.message : e));
    }
  }));
  return sfxLoading;
}

function stopSfx(name) {
  if (name) sfxPending.delete(name); else sfxPending.clear();
  if (!audio || typeof audio.stop !== "function") return;
  try { audio.stop(name); } catch (_) {}
}

// ---------- New casino music: simple, reliable playback path ----------
// The engine renders the Tunescript loop once (synthTune); a looping Web Audio buffer source on its own
// gain plays it straight to the speakers, started inside the first user gesture.
let musicPCM = null;
let musicCtx = null;
let musicGain = null;
let musicSrc = null;
function renderDecoMusic() {
  if (musicPCM || typeof audioSystem.synthTune !== "function") return;
  try {
    const st = audioSystem.synthTune(DECO_TUNE, 48000);
    const L = new Float32Array(st.N);
    for (const k of Object.keys(st.stems)) { const D = st.stems[k]; for (let i = 0; i < st.N; i++) L[i] += D[i]; }
    musicPCM = { data: L, rate: st.rate || 48000 };
  } catch (_) { musicPCM = null; }
}
function musicLevel() {
  if (!G || G.settings.mute) return 0;
  return Math.max(0, Math.min(1, Number(G.settings.music) / 10)) * 0.8;
}
function applyMusicGain() {
  if (!musicGain) return;
  try { musicGain.gain.value = musicLevel(); } catch (_) {}
}
function startDecoMusic() {
  try {
    if (!musicCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      musicCtx = new AC();
      musicGain = musicCtx.createGain();
      musicGain.connect(musicCtx.destination);
    }
    if (musicCtx.state !== "running" && typeof musicCtx.resume === "function") { const r = musicCtx.resume(); if (r && r.catch) r.catch(() => {}); }
    if (!musicSrc) {
      renderDecoMusic();
      if (!musicPCM) return;
      const buf = musicCtx.createBuffer(2, musicPCM.data.length, musicPCM.rate);
      buf.copyToChannel(musicPCM.data, 0);
      buf.copyToChannel(musicPCM.data, 1);
      musicSrc = musicCtx.createBufferSource();
      musicSrc.buffer = buf;
      musicSrc.loop = true;
      musicSrc.connect(musicGain);
      musicSrc.start();
    }
    applyMusicGain();
  } catch (_) {}
}
renderDecoMusic();

function unlockAudio() {
  if (audio && typeof audio.unlock === "function") {
    try { audio.unlock(); } catch (_) {}
  }
  startDecoMusic();
  if (!audioUnlocked) {
    audioUnlocked = true;
    applyAudioSettings();
    // Pass 7: the looping amb_room noise bed is no longer started (it played a continuous static fizz).
    S.ambT = 0.6;
  }
}
for (const ev of ["pointerdown", "mousedown", "click", "keydown"]) {
  window.addEventListener(ev, unlockAudio, { capture: true, passive: true });
}

// ---------- Persistent State (identical coin / XP / level math to s1/game) ----------
const saved = store.read("pammie") || {};
const G = {
  coins: typeof saved.coins === "number" ? saved.coins : 25000,
  xp: typeof saved.xp === "number" ? saved.xp : 0,
  level: typeof saved.level === "number" ? saved.level : 1,
  bet: typeof saved.bet === "number" ? saved.bet : 100,
  turbo: !!saved.turbo,
  settings: Object.assign(
    { music: 8, sfx: 10, lighting: "full", motion: "on", mute: false },
    saved.settings || {}
  ),
};
applyAudioSettings();

function saveState() {
  store.write("pammie", {
    coins: G.coins,
    xp: G.xp,
    level: G.level,
    bet: G.bet,
    turbo: G.turbo,
    settings: G.settings,
  });
}

function levelOf(xp) {
  let lv = 1;
  for (let i = 2; i < XP_LV.length; i++) if (xp >= XP_LV[i]) lv = i;
  return lv;
}

const fmt = (n) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.round(v).toLocaleString("en-US") : "0";
};
const isTierStr = (v) => typeof v === "string" && v.length > 0;

// ---------- Slot-Reel Sessions (EXACT s1/game seeding & snapshot/restore) ----------
const sessions = {};
function sessionFor(id) {
  if (sessions[id]) return sessions[id];
  const def = ALL_DATA[id];
  const snap = store.read("sr_" + id);
  sessions[id] = snap
    ? SlotReel.restoreSession(def, snap)
    : SlotReel.createSession(def, { seed: SEED * 1000 + OPEN_IDS.indexOf(id) + 1 });
  return sessions[id];
}

const scatterOf = (def, id) => def.scatter || (MUI[id] && MUI[id].tease) || { sym: def.symbols[0], reels: [1, 2, 3] };

// ---------- Runtime World State ----------
const S = {
  t: 0,
  scene: "title",
  cab: null,
  guest: { x: 620, y: 612, facing: 1, walkT: 0, target: null, moving: false, frameIdx: 0 },
  lady: { x: 470, y: 586, facing: 1, walkT: 0, wp: 0, frameIdx: 0 },
  near: -1,
  hoverCab: -1,
  pendingOpen: -1,
  menuOpen: false,
  flashAlpha: 0,
  peakT: 0,
  peakFired: {},
  ambT: 1.0,
};

const LADY_PATH = [
  { x: 420, y: 584 },
  { x: 880, y: 604 },
  { x: 960, y: 644 },
  { x: 490, y: 642 },
];

// ---------- Asset Manifest (37 Sprite-Maker provenance assets) ----------
const ASSET_MANIFEST = {
  title: "./assets/title-screen.png",
  floor_empty: "./assets/floor-empty.png",
  floor_full: "./assets/floor-full.png",
  char_guest: "./assets/char-guest.png",
  char_guest_step1: "./assets/char-guest-step1.png",
  char_guest_step2: "./assets/char-guest-step2.png",
  char_lady: "./assets/char-lady.png",
  char_lady_step1: "./assets/char-lady-step1.png",
  char_lady_step2: "./assets/char-lady-step2.png",
  char_bartender: "./assets/char-bartender.png",
  bonus_wheel: "./assets/bonus-wheel.png",
  bonus_picks: "./assets/bonus-picks.png",
  prop_padlock: "./assets/prop-padlock.png",
};
for (const m of MACHINES) {
  ASSET_MANIFEST["cab_" + m.id] = "./assets/cab-" + m.id + ".png";
  ASSET_MANIFEST["sym_" + m.id] = "./assets/sym-" + m.id + ".png";
  ASSET_MANIFEST["fcab_" + m.id] = "./assets/fcab-" + m.id + ".png";
}

let ASSETS = {};
let allLoaded = false;

// ---------- DOM References ----------
const dom = {
  coins: document.getElementById("hud-coins"),
  lvl: document.getElementById("hud-lvl"),
  xp: document.getElementById("hud-xp"),
  winPill: document.getElementById("hud-win-pill"),
  win: document.getElementById("hud-win"),
  bet: document.getElementById("hud-bet"),
  titleCta: document.getElementById("title-cta"),
  floorBar: document.getElementById("floor-bar"),
  floorHint: document.getElementById("floor-hint"),
  floorQuick: document.getElementById("floor-quick"),
  cabDeck: document.getElementById("cab-deck"),
  cabStatus: document.getElementById("cab-status"),
  cabMeters: document.getElementById("cab-meters"),
  reelValues: document.getElementById("reel-values"),
  bonusOverlay: document.getElementById("bonus-overlay"),
  peakOverlay: document.getElementById("peak-overlay"),
  toastBar: document.getElementById("toast-bar"),
  menuModal: document.getElementById("menu-modal"),
  btnEnter: document.getElementById("btn-enter"),
  btnFloor: document.getElementById("btn-floor"),
  btnBetDn: document.getElementById("btn-bet-dn"),
  btnBetUp: document.getElementById("btn-bet-up"),
  btnTurbo: document.getElementById("btn-turbo"),
  btnSpin: document.getElementById("btn-spin"),
  btnAuto: document.getElementById("btn-auto"),
  autoPop: document.getElementById("auto-pop"),
  btnMute: document.getElementById("btn-mute"),
  btnMenu: document.getElementById("btn-menu"),
  btnResume: document.getElementById("btn-resume"),
  btnPeak: document.getElementById("btn-peak"),
  btnToFloor: document.getElementById("btn-to-floor"),
  btnToTitle: document.getElementById("btn-to-title"),
  setMusic: document.getElementById("set-music"),
  setMusicVal: document.getElementById("set-music-val"),
  setSfx: document.getElementById("set-sfx"),
  setSfxVal: document.getElementById("set-sfx-val"),
  setLighting: document.getElementById("set-lighting"),
  setMotion: document.getElementById("set-motion"),
  setMute: document.getElementById("set-mute"),
};

function setTxt(el, val) {
  if (!el) return;
  if (typeof uiSystem.syncText === "function") uiSystem.syncText(el, String(val));
  else if (el.textContent !== String(val)) el.textContent = String(val);
}

function showToast(msg) {
  if (typeof toasts.push === "function") toasts.push(msg, 2.8);
  setTxt(dom.toastBar, msg);
  dom.toastBar.classList.add("show");
}

function xpProgressPct() {
  const cur = XP_LV[G.level] || 0;
  const next = XP_LV[G.level + 1];
  if (!next) return 100;
  return clamp(((G.xp - cur) / Math.max(1, next - cur)) * 100, 0, 100);
}

let lastOverlayKey = "";
let lastMetersKey = "";
let lastValuesKey = "";

function syncDom() {
  setTxt(dom.coins, fmt(G.coins));
  setTxt(dom.lvl, String(G.level));
  dom.xp.style.width = xpProgressPct().toFixed(1) + "%";
  setTxt(dom.bet, fmt(G.bet));
  dom.btnTurbo.classList.toggle("active", G.turbo);
  setTxt(dom.btnMute, G.settings.mute ? "Sound: Off" : "Sound: On");

  const isTitle = S.scene === "title";
  const isFloor = S.scene === "floor";
  const isCab = S.scene.startsWith("m:");
  const isPeak = S.scene === "peak";

  dom.titleCta.style.display = isTitle ? "flex" : "none";
  dom.floorBar.style.display = isFloor ? "flex" : "none";
  dom.cabDeck.style.display = isCab ? "flex" : "none";
  const presenting = isCab && S.cab && S.cab.phase === "present" && !!S.cab.cur;
  dom.cabStatus.style.display = isCab && !presenting ? "block" : "none";
  if (presenting) dom.cabMeters.style.display = "none";
  dom.winPill.style.display = isCab ? "inline-flex" : "none";
  dom.peakOverlay.style.display = isPeak ? "flex" : "none";
  if (!isCab) {
    dom.cabMeters.style.display = "none";
    dom.reelValues.style.display = "none";
    dom.bonusOverlay.style.display = "none";
    lastOverlayKey = "";
    lastMetersKey = "";
    lastValuesKey = "";
  }

  if (isCab && S.cab) {
    const c = S.cab;
    setTxt(dom.win, fmt(c.shown));
    setTxt(dom.cabStatus, c.statusText || (c.ui.title + " · " + c.ui.tag));
    dom.btnSpin.textContent = c.phase === "idle" ? "Spin" : c.phase === "spin" ? "Skip" : "Next";
    dom.btnBetDn.disabled = c.phase !== "idle" || AUTO.on;
    dom.btnBetUp.disabled = c.phase !== "idle" || AUTO.on;
    if (dom.btnAuto) {
      setTxt(dom.btnAuto, AUTO.on ? "Stop " + AUTO.left : "Auto");
      dom.btnAuto.classList.toggle("running", AUTO.on);
      dom.btnAuto.setAttribute("aria-pressed", AUTO.on ? "true" : "false");
    }
    if (dom.autoPop) dom.autoPop.classList.toggle("open", AUTO.pop && !AUTO.on);
    syncMeters(c);
    syncReelValues(c);
    syncBonusOverlay(c);
  }
  if (isPeak) syncPeakOverlay();

  dom.menuModal.style.display = S.menuOpen ? "flex" : "none";
  dom.setMusic.value = String(G.settings.music);
  setTxt(dom.setMusicVal, String(G.settings.music));
  dom.setSfx.value = String(G.settings.sfx);
  setTxt(dom.setSfxVal, String(G.settings.sfx));
  dom.setLighting.value = G.settings.lighting;
  dom.setMotion.value = G.settings.motion;
  dom.setMute.value = G.settings.mute ? "on" : "off";

  if (isFloor) rebuildFloorQuick();
}

function rebuildFloorQuick() {
  if (dom.floorQuick.childElementCount === MACHINES.length + 1) {
    for (let i = 0; i < MACHINES.length; i++) {
      const m = MACHINES[i];
      const b = dom.floorQuick.children[i];
      const locked = G.level < m.unlockLv;
      b.textContent = locked ? m.title.split(" ")[0] + " (Lv " + m.unlockLv + ")" : m.title;
      b.classList.toggle("gold", i === S.near && !locked);
    }
    return;
  }
  dom.floorQuick.innerHTML = "";
  MACHINES.forEach((m, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "deco-btn";
    const locked = G.level < m.unlockLv;
    b.textContent = locked ? m.title.split(" ")[0] + " (Lv " + m.unlockLv + ")" : m.title;
    b.addEventListener("click", () => {
      playSfx("ui_click");
      walkToAndOpen(i);
    });
    dom.floorQuick.appendChild(b);
  });
  const pb = document.createElement("button");
  pb.type = "button";
  pb.className = "deco-btn gold";
  pb.textContent = "P · Showcase";
  pb.addEventListener("click", () => {
    playSfx("ui_click");
    openPeak();
  });
  dom.floorQuick.appendChild(pb);
}

// ---------- Scene Manager ----------
const flow = sceneManager.createSceneManager({
  start: "title",
  transition: 0.25,
  onLevel({ action, level }) {
    if (action !== "mount") return;
    stopSfx("reel_whir");
    stopSfx("antic_riser");
    S.scene = level || "title";
    if (audio && audio.music && typeof audio.music.mood === "function") {
      try { audio.music.mood(S.scene.startsWith("m:") ? "cabinet" : "calm"); } catch (_) {}
    }
    if (AUTO.on || AUTO.pop) { AUTO.on = false; AUTO.left = 0; AUTO.armed = false; AUTO.pop = false; AUTO.wait = 0; }
    if (S.scene.startsWith("m:")) {
      mountCabinet(S.scene.slice(2));
    } else {
      S.cab = null;
    }
    if (S.scene === "peak") {
      S.peakT = 0;
      S.peakFired = {};
    }
    events.emit("scene:mount", { level: S.scene });
    syncDom();
  },
});

function openPeak() {
  S.menuOpen = false;
  flow.play("peak");
  flow.step(1);
  syncDom();
}

// ---------- Cabinet & Full Bonus Presenter Engine (exact s1/game buildQueue) ----------
function mountCabinet(id) {
  const def = ALL_DATA[id];
  const initGrid = [[], [], [], [], []];
  for (let i = 0; i < 15; i++) {
    initGrid[Math.floor(i / 3)].push(def.symbols[(i * 7) % (def.symbols.length - 1)]);
  }
  if (!def.bets.includes(G.bet)) G.bet = def.bets[0];
  S.cab = {
    id,
    def,
    ui: MUI[id],
    phase: "idle",
    grid: initGrid,
    o: null,
    timer: null,
    st: null,
    steps: [0, 0, 0, 0, 0],
    antGap: 9,
    antSound: false,
    scN: 0,
    landed: [],
    clinkT: 0,
    queue: [],
    cur: null,
    shown: 0,
    values: [],
    statusText: MUI[id].title + " · " + MUI[id].tag,
  };
  playSfx("sit_chime");
}


// ---------- AUTO (autoplay), matching the old Slotty Pammies AUTO button ----------
// AUTO opens a chooser (10 / 25 / 50 / 100 / 250). While running the button reads "STOP n"
// and counts down. It stops when clicked again, when the count runs out, on low coins,
// after a feature or a big win, and when leaving the cabinet. Bet is locked while running.
// Pacing uses the game's own sim clock (dt in stepCabinet); spins go through cabSpin().
const AUTO_COUNTS = [10, 25, 50, 100, 250];
const AUTO_GAP = 0.45;
const AUTO = { on: false, left: 0, pop: false, wait: 0, armed: false };

function autoFeature(o) {
  if (!o) return false;
  if (o.freeSpins || o.freeGames || o.pick || o.lock) return true;
  const ex = o.extras || {};
  return ["coinDrop", "pickBonus", "progressive", "wheel", "trail", "scratch"].some((k) => !!ex[k]);
}

function autoClosePop() {
  if (!AUTO.pop) return;
  AUTO.pop = false;
  syncDom();
}

function autoStop(reason) {
  const was = AUTO.on;
  AUTO.on = false;
  AUTO.left = 0;
  AUTO.wait = 0;
  AUTO.armed = false;
  AUTO.pop = false;
  if (was && reason) showToast("AUTO stopped: " + reason + ".");
  syncDom();
}

function autoStart(n) {
  if (!S.cab || !AUTO_COUNTS.includes(n)) return;
  AUTO.pop = false;
  if (G.coins < G.bet) {
    showToast("Not enough play coins for this bet — lower your bet");
    syncDom();
    return;
  }
  AUTO.on = true;
  AUTO.left = n;
  AUTO.wait = 0;
  AUTO.armed = false;
  playSfx("ui_click");
  syncDom();
}

function autoPressed() {
  playSfx("ui_click");
  if (AUTO.on) { autoStop(null); return; }
  AUTO.pop = !AUTO.pop;
  syncDom();
}

// Called every cabinet tick with sim dt.
function autoTick(dt) {
  const c = S.cab;
  if (!AUTO.on || !c) return;
  // A feature or big win ends autoplay as soon as its reels land, while it plays out.
  if (AUTO.armed && c.phase === "present" && c.o) {
    if (autoFeature(c.o)) { autoStop("a feature"); return; }
    if (c.o.winTier && c.o.winTier.level >= 2) { autoStop("a big win"); return; }
  }
  if (c.phase !== "idle") return;
  if (AUTO.armed) {
    AUTO.armed = false;
    const o = c.o;
    if (AUTO.left <= 0) { autoStop(null); return; }
    if (autoFeature(o)) { autoStop("a feature"); return; }
    if (o && o.winTier && o.winTier.level >= 2) { autoStop("a big win"); return; }
    AUTO.wait = AUTO_GAP;
    return;
  }
  if (G.coins < G.bet) { autoStop("low on coins"); return; }
  if (AUTO.wait > 0) { AUTO.wait -= dt; return; }
  AUTO.left -= 1;
  AUTO.armed = true;
  cabSpin();
  syncDom();
}

function cabSpin() {
  const c = S.cab;
  if (!c || c.phase !== "idle") return;
  if (G.coins < G.bet) {
    showToast("Not enough play coins for this bet — lower your bet");
    return;
  }
  G.coins -= G.bet;
  const o = sessionFor(c.id).spin(G.bet); // Frozen Slot-Reel v1 math
  const sc = scatterOf(c.def, c.id);
  c.o = o;
  c.shown = 0;
  c.values = [];
  c.queue = [];
  c.cur = null;
  c.scN = 0;
  c.landed = [];
  c.antSound = false;
  const need = sc.reels.length;
  const early = sc.reels.slice(0, -1).filter((r) => o.grid[r].indexOf(sc.sym) >= 0).length;
  const feat = !!(o.freeSpins || o.freeGames || o.pick || o.lock);
  const ant = early >= need - 1 && (feat || c.antGap >= 4);
  c.antGap = ant ? 0 : c.antGap + 1;
  c.timer = SlotReel.createReelTimer(o, sc.sym, sc.reels, {
    anticipate: ant,
    turbo: G.turbo,
    overshoot: 0.3,
    bounce: 0.12,
  });
  c.phase = "spin";
  c.statusText = c.ui.title + " · SPINNING...";
  playSfx("reel_whir");
  events.emit("spin:start", { id: c.id, bet: G.bet, index: o.index });
  syncDom();
}

function runTimer(c, timer, dt) {
  const st = timer.step(dt);
  c.st = st;
  for (const r of st.reels) {
    if (r.phase === "spinning") c.steps[r.reel] += r.speed * dt;
  }
  const sc = scatterOf(c.def, c.id);
  for (const e of st.events || []) {
    if (e.type === "land") {
      playSfx("stop" + (e.reel + 1));
      c.landed[e.reel] = 1;
      if (impact && typeof impact.hit === "function") {
        try { impact.hit("reel", { energy: 0.25 }); } catch (_) {}
      }
      const rs = st.reels[e.reel];
      const col = (rs && rs.landed) || [];
      const n = col.filter((q) => q === sc.sym).length;
      if (n && sc.reels.indexOf(e.reel) >= 0) {
        c.scN += n;
        playSfx("scat" + Math.min(3, c.scN));
      }
    }
  }
  const isAnt = st.reels.some((r) => r.anticipating);
  if (isAnt && !c.antSound) {
    c.antSound = true;
    playSfx("antic_riser");
  }
  if (c.antSound && !isAnt) stopSfx("antic_riser");
}

function buildQueue(c) {
  const o = c.o;
  const q = [];
  const it = (kind, dur, x) => q.push(Object.assign({ kind, dur, t: 0, snd: {} }, x || {}));
  if (o.wins && o.wins.length) {
    it("wins", Math.min(4.2, 0.9 * Math.min(o.wins.length, 5)) + 0.3, {
      wins: o.wins.slice().sort((a, b) => b.pay - a.pay).slice(0, 5),
    });
  }
  if (o.collect) it("collect", 2.4, { c: o.collect });
  if (o.lock) it("lock", 1.4 + 0.75 * o.lock.steps.length, { lock: o.lock });
  if (o.pick) it("pick", 1.2 + 0.45 * o.pick.reveals.length, { pick: o.pick });

  const fsName = o.freeSpins ? o.freeSpins.name : o.freeGames ? "BIG CAT" : null;
  const games = o.freeSpins ? o.freeSpins.games : o.freeGames ? o.freeGames.games : [];
  if (fsName) {
    it("fsIntro", 2.0, { name: fsName, n: games.length, total: (o.freeSpins || o.freeGames).total });
    const sc = scatterOf(c.def, c.id);
    games.forEach((g, i) =>
      it("fsGame", 2.2, {
        game: g,
        i,
        n: games.length,
        name: fsName,
        timer: SlotReel.createReelTimer({ grid: g.grid }, sc.sym, sc.reels, { anticipate: false, turbo: true }),
      })
    );
  }
  const ex = o.extras || {};
  for (const k of ["nearMiss", "coinDrop", "wheel", "pickBonus", "trail", "scratch", "progressive"]) {
    if (ex[k]) {
      const dur = k === "wheel" ? 5.2 : k === "pickBonus" ? 4.6 : k === "trail" ? 4.2 : k === "scratch" ? 3.6 : 2.2;
      it(k, dur, { x: ex[k], pick: -1, pt: 0 });
    }
  }
  // Exact s1/game winTier check (real o.winTier, NOT nonexistent o.tier)
  if (o.winTier && o.winTier.level >= 1) {
    it("tier", 2.4, { tier: o.winTier });
  }
  c.queue = q;
}

// Pine favorites (2026-12-30): per-cabinet free-spins start sample; other cabinets use fs_start.
const FS_START_SFX = { brandons_fishing_hole: "fs_fishing", pacific_sundown: "fs_splash" };
function celebrate(c, sndName, tierLevel) {
  if (typeof fx.burst === "function") {
    // Effects System burst(name, x, y, opts): first argument is a preset name.
    fx.burst("sparks", W * 0.5, H * 0.45, {
      count: tierLevel >= 2 ? 44 : 18,
      speedMin: 90,
      speedMax: tierLevel >= 2 ? 320 : 190,
      life: 0.9,
      size: tierLevel >= 2 ? 7 : 5,
      color: "#ffd966",
    });
  }
  if (G.settings.motion === "on" && typeof fx.shake === "function") {
    fx.shake(tierLevel >= 2 ? 8 : 3, 0.25);
  }
  if (tierLevel >= 2) S.flashAlpha = 0.22;
  if (sndName) playSfx(sndName);
}

function nextItem(c) {
  c.cur = c.queue.shift() || null;
  const it = c.cur;
  if (!it) {
    finishSpin(c);
    return;
  }
  it.snd = {};
  if (it.kind === "tier") {
    const fan = ["fan_big", "fan_big", "fan_big", "fan_huge", "fan_mega"][Math.min(4, it.tier.level)];
    celebrate(c, fan, it.tier.level);
    c.statusText = it.tier.name + " · +" + fmt(c.o.coins) + " COINS!";
    events.emit("win:tier", { id: c.id, tier: it.tier.name, level: it.tier.level, coins: c.o.coins });
  } else if (it.kind === "fsIntro") {
    celebrate(c, FS_START_SFX[c.id] || "fs_start", 1);
    c.statusText = it.name + "! · " + it.n + " FREE " + (it.name === "BIG CAT" ? "GAMES" : "SPINS");
  } else if (it.kind === "wins") {
    if (c.o.total >= 1) celebrate(c, "win_chime", 0);
    else playSfx("win_chime", { vol: 0.6 });
    c.statusText = c.ui.title + " · WIN +" + fmt(c.o.coins) + " COINS";
  } else if (it.kind === "fsGame") {
    stopSfx("reel_whir");
    playSfx("reel_whir");
    it.landT = undefined;
    c.statusText = it.name + " · GAME " + (it.i + 1) + " OF " + it.n;
  } else if (["wheel", "pickBonus", "trail", "scratch", "progressive", "pick", "lock", "collect"].includes(it.kind)) {
    playSfx("sit_chime", { vol: 0.75 });
    const title = (it.x && it.x.name) || (it.pick && it.pick.name) || (it.kind === "lock" ? "LUCKY LIVES" : it.kind === "collect" ? "COLLECT" : it.kind.toUpperCase());
    c.statusText = c.ui.title + " · " + title;
  } else if (it.kind === "coinDrop" || it.kind === "nearMiss") {
    playSfx("win_chime", { vol: 0.7 });
    c.statusText = it.x.name + " · +" + fmt(it.x.total * G.bet) + " COINS";
  }
  syncDom();
}

function presentSounds(c, it) {
  const s = it.snd || (it.snd = {});
  const x = it.x;
  const once = (k, n, o) => { if (!s[k]) { s[k] = 1; playSfx(n, o); } };
  const pop = (key, v) => { if (s[key] !== v) { s[key] = v; playSfx("reveal_pop"); } };
  if (it.kind === "wheel") {
    const sl = c.def.extras.wheel.slices.length;
    const k = Math.min(1, it.t / 3.6);
    const seg = Math.floor(6 * sl * (1 - Math.pow(1 - k, 3)));
    if (seg !== s.seg) {
      s.seg = seg;
      if (k < 1) playSfx("wheel_tick", { vol: 0.6 + 0.4 * (1 - k) });
    }
    if (k >= 1) { once("w1", "reveal_pop"); once("w2", "win_chime"); }
  }
  if (it.kind === "pick") pop("pk", Math.min(it.pick.reveals.length, Math.floor(Math.max(0, it.t - 0.4) / 0.45) + 1));
  if (it.kind === "scratch") pop("sc", Math.min(9, Math.floor(it.t / 0.25)));
  if (it.kind === "trail") pop("tr", Math.min(x.path.length, Math.floor(it.t / 1.0)));
  if (it.kind === "lock") pop("lk", Math.min(it.lock.steps.length - 1, Math.floor(Math.max(0, it.t - 0.6) / 0.75)));
  if (it.kind === "pickBonus" && it.pick >= 0 && it.t - it.pt > 0.4) { once("pb", "reveal_pop"); once("pb2", "win_chime"); }
  if (it.kind === "progressive") once("pg", "fan_big");
  if (it.kind === "fsGame" && it.landT !== undefined && it.game.wins && it.game.wins.length) once("fw", "win_chime", { vol: 0.7 });
}

function levelUp(nl) {
  const old = G.level;
  G.level = nl;
  const opened = MACHINES.filter((m) => m.unlockLv > old && m.unlockLv <= nl);
  if (opened.length) {
    const m = opened[opened.length - 1];
    showToast("LEVEL " + nl + " · " + m.title.toUpperCase() + " UNLOCKED!");
    events.emit("machine:unlock", { level: nl, machine: m.id });
    playSfx("unlock_fan");
  } else {
    showToast("LEVEL UP! REACHED LEVEL " + nl);
    playSfx("levelup");
  }
  events.emit("level:up", { level: nl });
}

function finishSpin(c) {
  stopSfx("reel_whir");
  stopSfx("antic_riser");
  // EXACT s1/game coin, XP, and level math
  G.coins += c.o.coins;
  G.xp += G.bet / 10;
  G.xp += Math.min(G.bet * 2, c.o.coins / 25);
  c.shown = c.o.coins;
  const nl = levelOf(G.xp);
  if (nl > G.level) levelUp(nl);
  store.write("sr_" + c.id, sessionFor(c.id).snapshot());
  saveState();
  c.phase = "idle";
  c.cur = null;
  c.statusText = c.o.coins > 0
    ? c.ui.title + " · PAID " + fmt(c.o.coins) + " COINS"
    : c.ui.title + " · " + c.ui.tag;
  events.emit("spin:land", { id: c.id, coins: c.o.coins, winTier: c.o.winTier, hash: c.o.hash });
  syncDom();
}

function stepCabinet(dt) {
  const c = S.cab;
  if (!c) return;
  autoTick(dt);
  if (input.pressed("turbo")) {
    G.turbo = !G.turbo;
    playSfx("turbo_zip");
    saveState();
    syncDom();
  }
  if (c.phase === "idle") {
    if (input.pressed("spin") || input.pressed("act")) {
      if (AUTO.on) autoStop(null);
      return cabSpin();
    }
    if (AUTO.on) return;
    if (input.pressed("betup")) {
      const i = c.def.bets.indexOf(G.bet);
      G.bet = c.def.bets[Math.min(c.def.bets.length - 1, i + 1)];
      playSfx("bet_up");
      saveState();
      syncDom();
    }
    if (input.pressed("betdn")) {
      const i = c.def.bets.indexOf(G.bet);
      G.bet = c.def.bets[Math.max(0, i - 1)];
      playSfx("bet_dn");
      saveState();
      syncDom();
    }
    return;
  }
  if (c.phase === "spin") {
    if (input.pressed("spin") || input.pressed("act")) c.timer.skip();
    runTimer(c, c.timer, dt);
    if (c.timer.done()) {
      stopSfx("reel_whir");
      stopSfx("antic_riser");
      c.grid = c.o.grid.map((r) => r.slice());
      c.values = c.o.values || [];
      buildQueue(c);
      c.phase = "present";
      nextItem(c);
    }
    return;
  }
  if (c.phase === "present") {
    const it = c.cur;
    if (!it) { finishSpin(c); return; }
    it.t += dt;
    if (input.pressed("spin") || input.pressed("act")) {
      if (it.timer && !it.timer.done()) {
        it.timer.skip();
      } else if (it.kind === "pickBonus" && it.pick < 0) {
        it.pick = 2;
        it.pt = it.t;
      } else {
        it.t = Math.max(it.t, it.dur);
      }
    }
    if (it.timer) {
      runTimer(c, it.timer, dt);
      if (it.timer.done() && it.landT === undefined) {
        it.landT = it.t;
        c.grid = it.game.grid.map((r) => r.slice());
        c.values = it.game.values || [];
      }
      if (!it.timer.done()) it.t = Math.min(it.t, it.dur - 0.01);
    }
    if (it.kind === "pickBonus" && it.pick < 0 && it.t > 2.2) {
      it.pick = 2;
      it.pt = it.t;
    }
    const was = c.shown;
    c.shown = Math.min(c.o.coins, c.shown + Math.max(1, (c.o.coins * dt) / 2.5));
    if (c.shown > was && c.o.coins > 0 && (c.clinkT -= dt) <= 0) {
      c.clinkT = 0.075;
      playSfx("coin_clink", { pan: Math.sin(S.t * 7) * 0.5, vol: 0.75 });
    }
    presentSounds(c, it);
    if (it.t >= it.dur) nextItem(c);
    else syncDom();
  }
}

// ---------- Meters, Bell/Cell Value Badges, and Bonus Presenter DOM ----------
function syncMeters(c) {
  const m = c.o ? c.o.meters : sessionFor(c.id).snapshot().meters;
  const plates = [];
  if (m) {
    if (m.ROAR !== undefined) plates.push(["ROAR", fmt(m.ROAR * G.bet)]);
    if (m.CROWN !== undefined) plates.push(["CROWN", fmt(m.CROWN * G.bet)]);
    if (m.pot !== undefined) {
      const pname = (c.def.extras && c.def.extras.progressive && c.def.extras.progressive.name) || "POT";
      plates.push([pname, fmt(m.pot * G.bet)]);
    }
  }
  const key = JSON.stringify(plates);
  if (key === lastMetersKey) return;
  lastMetersKey = key;
  if (!plates.length || (c.phase === "present" && c.cur)) {
    dom.cabMeters.style.display = "none";
    dom.cabMeters.innerHTML = "";
    return;
  }
  dom.cabMeters.style.display = "flex";
  dom.cabMeters.innerHTML = plates
    .map(([l, v]) => `<div class="meter-plate"><span class="m-lbl">${uiSystem.escapeText(l)}</span><span class="m-val">${uiSystem.escapeText(v)}</span></div>`)
    .join("");
}

function syncReelValues(c) {
  const vals = c.values || [];
  if (!vals.length || (c.cur && ["lock", "pick", "wheel", "pickBonus", "trail", "scratch", "progressive", "fsIntro", "tier"].includes(c.cur.kind))) {
    if (lastValuesKey !== "") {
      dom.reelValues.style.display = "none";
      dom.reelValues.innerHTML = "";
      lastValuesKey = "";
    }
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const key = G.bet + "|" + Math.round(rect.left) + "|" + Math.round(rect.width) + "|" + JSON.stringify(vals);
  if (key === lastValuesKey) return;
  lastValuesKey = key;
  dom.reelValues.style.display = "block";
  const sx = rect.width / W;
  const sy = rect.height / H;
  dom.reelValues.innerHTML = vals
    .map((v) => {
      const cx = rect.left + (REEL_X0 + v.cell[0] * REEL_PITCH_X + SYM_W * 0.5) * sx;
      const cy = rect.top + (REEL_Y0 + v.cell[1] * REEL_PITCH_Y + SYM_H * 0.84) * sy;
      const tier = isTierStr(v.value);
      const label = tier ? v.value : fmt(v.value * G.bet);
      return `<div class="cell-val-badge ${tier ? "tier" : "coins"}" style="left:${cx.toFixed(1)}px;top:${cy.toFixed(1)}px;">${uiSystem.escapeText(label)}</div>`;
    })
    .join("");
}

function esc(s) {
  return typeof uiSystem.escapeText === "function" ? uiSystem.escapeText(String(s)) : String(s);
}

// Keep the DOM wheel stage glued to the canvas wheel and spin the slice labels with it.
function syncWheelStage(c) {
  const stage = dom.bonusOverlay.querySelector(".wheel-stage");
  if (!stage) return;
  const it = c && c.cur;
  if (!it || it.kind !== "wheel") return;
  const rect = canvas.getBoundingClientRect();
  const sx = rect.width / W;
  const sy = rect.height / H;
  stage.style.left = (rect.left + (WHEEL_CX - 160) * sx).toFixed(1) + "px";
  stage.style.top = (rect.top + (WHEEL_CY - 160) * sy).toFixed(1) + "px";
  stage.style.width = (320 * sx).toFixed(1) + "px";
  stage.style.height = (320 * sy).toFixed(1) + "px";
  const sl = c.def.extras.wheel.slices;
  const n = sl.length;
  const k = Math.min(1, it.t / 3.6);
  const target = 6 * Math.PI * 2 - ((it.x.index + 0.5) * Math.PI * 2) / n;
  const ang = target * (1 - Math.pow(1 - k, 3));
  stage.querySelectorAll(".wheel-slice-label").forEach((el) => {
    const i = Number(el.getAttribute("data-slice"));
    const a = -Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / n + ang;
    el.style.left = (50 + (Math.cos(a) * WHEEL_LABEL_R * 100) / 320).toFixed(2) + "%";
    el.style.top = (50 + (Math.sin(a) * WHEEL_LABEL_R * 100) / 320).toFixed(2) + "%";
    el.classList.toggle("active", k >= 1 && i === it.x.index);
  });
}

function syncBonusOverlay(c) {
  const it = c.cur;
  if (c.phase !== "present" || !it) {
    if (lastOverlayKey !== "") {
      dom.bonusOverlay.style.display = "none";
      dom.bonusOverlay.className = "";
      dom.bonusOverlay.innerHTML = "";
      lastOverlayKey = "";
    }
    return;
  }
  const x = it.x;
  const def = c.def;
  let cls = "";
  let html = "";
  let stateKey = it.kind + "|";

  if (it.kind === "wins") {
    const idx = Math.min(it.wins.length - 1, Math.floor(it.t / 0.9));
    const w = it.wins[idx];
    stateKey += idx + "|" + w.sym + "|" + w.pay;
    const desc = w.kind === "line" ? "line " + (w.line + 1) : (w.ways || 1) + " ways";
    html = `<div class="bonus-banner-bottom" data-panel="bonus">${esc(w.sym)} &times; ${w.n} &middot; ${esc(desc)} &middot; ${esc(fmt(w.pay * G.bet))} COINS</div>`;
  } else if (it.kind === "collect") {
    stateKey += it.c.total;
    html = `<div class="bonus-banner-bottom" data-panel="bonus">COLLECT ${it.c.mult > 1 ? "&times;" + it.c.mult + " &middot; " : ""}${esc(fmt(it.c.total * G.bet))} COINS</div>`;
  } else if (it.kind === "fsGame") {
    const g = it.game;
    stateKey += it.i + "|" + (it.landT !== undefined ? 1 : 0);
    const giantTag = g.giant ? ` &middot; GIANT ${esc(g.giant)}` : "";
    const multTag = g.mult > 1 ? ` &middot; &times;${g.mult}` : "";
    const retTag = g.retrigger ? " &middot; RETRIGGER!" : "";
    html = `<div class="bonus-banner-bottom" data-panel="bonus">${esc(it.name)} &middot; GAME ${it.i + 1} OF ${it.n}${multTag}${giantTag}${retTag}</div>`;
  } else if (it.kind === "coinDrop" || it.kind === "nearMiss") {
    stateKey += x.name + "|" + x.total;
    html = `<div class="bonus-banner-bottom" data-panel="bonus">${esc(x.name)} &nbsp; +${esc(fmt(x.total * G.bet))} COINS</div>`;
  } else if (it.kind === "fsIntro") {
    cls = "dim";
    stateKey += it.name + "|" + it.n;
    const unit = it.name === "BIG CAT" ? "games" : "spins";
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">${esc(it.name)}!</div>
      <div class="bonus-sub">${it.n} free ${unit} &middot; total ${esc(fmt(it.total * G.bet))} coins</div>
      <div class="bonus-prize">${esc(it.name)}</div>
    </div>`;
  } else if (it.kind === "lock") {
    cls = "dim";
    const k = Math.min(it.lock.steps.length - 1, Math.floor(Math.max(0, it.t - 0.6) / 0.75));
    const s = it.lock.steps[k];
    stateKey += k + "|" + s.count + "|" + s.lives;
    let cellsHtml = "";
    for (let y = 0; y < 3; y++) {
      for (let r = 0; r < 5; r++) {
        const p = it.lock.pays.find((q) => q.cell[0] === r && q.cell[1] === y);
        cellsHtml += p
          ? `<div class="lock-cell lit"><div>BELL</div><div>${esc(fmt(p.pay * G.bet))}</div></div>`
          : `<div class="lock-cell">&middot;</div>`;
      }
    }
    const hearts = "♥".repeat(Math.max(0, s.lives));
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">LUCKY LIVES</div>
      <div class="bonus-sub">Bells lock &middot; new bells reset the lives</div>
      <div class="lock-grid">${cellsHtml}</div>
      <div class="bonus-prize">LIVES ${hearts} &middot; BELLS ${s.count}${it.lock.full ? " &middot; FULL!" : ""}${it.lock.crown ? " &middot; " + esc(it.lock.crown) : ""}</div>
    </div>`;
  } else if (it.kind === "pick") {
    cls = "dim";
    const n = it.pick.reveals.length;
    const shown = Math.floor(Math.max(0, it.t - 0.4) / 0.45) + 1;
    stateKey += Math.min(n, shown);
    const tiles = it.pick.reveals
      .map((rv, i) => {
        const on = i < shown;
        const win = on && rv === it.pick.tier;
        return `<div class="pick-tile ${win ? "winner" : on ? "revealed" : ""}">${on ? esc(rv) : "?"}</div>`;
      })
      .join("");
    const prize = shown >= n ? `<div class="bonus-prize">PRIZE ${esc(it.pick.tier)} &middot; ${esc(fmt(it.pick.total * G.bet))} COINS</div>` : "";
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">${esc(it.pick.name)}</div>
      <div class="bonus-sub">The wall reveals one by one</div>
      <div class="pick-grid">${tiles}</div>
      ${prize}
    </div>`;
  } else if (it.kind === "wheel") {
    cls = "light-dim";
    const sl = def.extras.wheel.slices;
    const k = Math.min(1, it.t / 3.6);
    const done = k >= 1;
    stateKey += done ? "done" : "spin";
    const target = 6 * Math.PI * 2 - ((x.index + 0.5) * Math.PI * 2) / sl.length;
    const ang = target * (1 - Math.pow(1 - k, 3));
    const labels = sl
      .map((s, i) => {
        const a = -Math.PI / 2 + ((i + 0.5) * Math.PI * 2) / sl.length + ang;
        const lx = 50 + (Math.cos(a) * WHEEL_LABEL_R * 100) / 320;
        const ly = 50 + (Math.sin(a) * WHEEL_LABEL_R * 100) / 320;
        return `<span class="wheel-slice-label ${done && i === x.index ? "active" : ""}" data-slice="${i}" style="left:${lx.toFixed(2)}%;top:${ly.toFixed(2)}%;">${esc(String(s[0]).toUpperCase())}</span>`;
      })
      .join("");
    const prize = done ? `<div class="bonus-prize">${esc(String(x.slice).toUpperCase())} &middot; ${esc(fmt(x.total * G.bet))} COINS</div>` : `<div class="bonus-sub">Spinning...</div>`;
    html = `<div class="bonus-card wheel-card">
      <div class="bonus-panel bonus-panel-head">
        <div class="bonus-title">${esc(x.name)}</div>
        <div class="bonus-sub">${esc(def.extras.wheel.hint || "")}</div>
      </div>
      <div class="wheel-stage"><div class="wheel-pointer"></div>${labels}</div>
      <div class="bonus-panel bonus-panel-foot">${prize}</div>
    </div>`;
  } else if (it.kind === "pickBonus") {
    cls = "dim interactive";
    const open = it.pick >= 0 && it.t - it.pt > 0.4;
    const showRest = open && it.t - it.pt > 1.2;
    stateKey += it.pick + "|" + (open ? 1 : 0) + "|" + (showRest ? 1 : 0);
    const rest = (x.boxes || []).slice();
    const ti = rest.indexOf(x.tier);
    if (ti >= 0) rest.splice(ti, 1);
    let chests = "";
    for (let i = 0; i < 5; i++) {
      const picked = i === it.pick;
      const lbl = open && picked ? String(x.tier).toUpperCase() : showRest ? String(rest[i > it.pick ? i - 1 : i] || "").toUpperCase() : "CHEST " + (i + 1);
      const cCls = open && picked ? "picked" : showRest ? "dimmed" : "";
      chests += `<button type="button" class="chest-btn ${cCls}" data-chest="${i}"><img src="./assets/bonus-picks.png" alt="Chest" /><span>${esc(lbl)}</span></button>`;
    }
    const footerTxt = open
      ? `YOU WIN ${esc(String(x.tier).toUpperCase())} &middot; ${esc(fmt(x.total * G.bet))} COINS`
      : "PICK ONE (click a chest, or press SPACE)";
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">${esc(x.name)}</div>
      <div class="bonus-sub">${esc((def.extras.pick_bonus && def.extras.pick_bonus.hint) || "")}</div>
      <div class="chest-row">${chests}</div>
      <div class="bonus-prize">${footerTxt}</div>
    </div>`;
  } else if (it.kind === "trail") {
    cls = "dim";
    const sp = def.extras.trail.spaces;
    const step = Math.min(x.path.length, Math.floor(it.t / 1.0));
    const at = step > 0 ? x.path[step - 1] : -1;
    stateKey += step;
    const spaces = sp
      .map((s, i) => {
        const visited = x.path.slice(0, step).includes(i);
        const cur = i === at;
        return `<div class="trail-space ${cur ? "current" : visited ? "visited" : ""}"><div>${esc(s.name)}</div><div>${s.pay ? s.pay + "&times;" : "—"}</div></div>`;
      })
      .join("");
    const rolls = x.rolls.slice(0, step).join(" · ");
    const endTag = step >= x.path.length ? " &middot; " + esc(fmt(x.total * G.bet)) + " COINS" : "";
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">${esc(x.name)}</div>
      <div class="bonus-sub">${esc(def.extras.trail.hint || "")}</div>
      <div class="trail-row">${spaces}</div>
      <div class="bonus-prize">ROLLS ${esc(rolls || "...")}${endTag}</div>
    </div>`;
  } else if (it.kind === "scratch") {
    cls = "dim";
    const shown = Math.min(9, Math.floor(it.t / 0.25));
    stateKey += shown;
    const cells = x.cells
      .map((v, i) => {
        const on = i < shown;
        const win = on && v === x.winner;
        return `<div class="scratch-cell ${win ? "win" : on ? "shown" : ""}">${on ? esc(v) : "✦"}</div>`;
      })
      .join("");
    const prize = shown >= 9 ? `<div class="bonus-prize">${esc(String(x.winner).toUpperCase())} &middot; ${esc(fmt(x.total * G.bet))} COINS</div>` : "";
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">${esc(x.name)}</div>
      <div class="bonus-sub">Three alike wins</div>
      <div class="scratch-grid">${cells}</div>
      ${prize}
    </div>`;
  } else if (it.kind === "progressive") {
    cls = "dim";
    stateKey += x.name + "|" + x.total;
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title">${esc(x.name)} OPENS!</div>
      <div class="bonus-prize">${esc(fmt(x.total * G.bet))} COINS</div>
    </div>`;
  } else if (it.kind === "tier") {
    cls = "light-dim";
    stateKey += it.tier.name + "|" + c.o.coins;
    html = `<div class="bonus-card" data-panel="bonus">
      <div class="bonus-title" style="font-size:64px;">${esc(it.tier.name)}</div>
      <div class="bonus-prize">${esc(fmt(c.o.coins))} COINS</div>
    </div>`;
  }

  if (stateKey === lastOverlayKey) return;
  lastOverlayKey = stateKey;
  dom.bonusOverlay.style.display = "flex";
  dom.bonusOverlay.className = cls;
  dom.bonusOverlay.innerHTML = html;
  if (it.kind === "wheel") syncWheelStage(c);
  if (it.kind === "pickBonus") {
    dom.bonusOverlay.querySelectorAll("[data-chest]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (S.cab && S.cab.cur && S.cab.cur.kind === "pickBonus" && S.cab.cur.pick < 0) {
          S.cab.cur.pick = Number(btn.getAttribute("data-chest"));
          S.cab.cur.pt = S.cab.cur.t;
          playSfx("reveal_pop");
          syncDom();
        }
      });
    });
  }
}

// ---------- Peak Showcase Overlay & Step ----------
let lastPeakKey = "";
function getPeakSummary(t) {
  if (t < 7.5) {
    const win = Math.round(12000 * Math.min(1, Math.max(0, (t - 1.8) / 4)));
    const x = win / 100;
    const tier = x >= 100 ? "MEGA WIN" : x >= 50 ? "HUGE WIN" : x >= 20 ? "BIG WIN" : "";
    return { phase: "cabinet", win, tier, levelText: t >= 6 ? "LEVEL 3!" : "LEVEL 2" };
  }
  if (t >= 12.4 && t < 14) {
    return { phase: "unlock", banner: "LEVEL 3 · PACIFIC SUNDOWN · walk up and press E" };
  }
  if (t >= 14) {
    return {
      phase: "firstLook",
      title: "PACIFIC SUNDOWN · UNLOCKED AT LEVEL 3",
      sub: "Riding surfboard wilds · Golden Hour free spins · Seashell Shore",
    };
  }
  return { phase: "floor" };
}

// Scripted first-look reel grid for the Pacific Sundown cabinet on the showcase card (display only).
const FIRST_LOOK_GRID = [
  ["PALM", "A", "COCKTAIL"],
  ["CONVERTIBLE", "WILD", "K"],
  ["SUNSET", "SEASHELL", "Q"],
  ["J", "WILD", "PALM"],
  ["COCKTAIL", "TEN", "SUNSET"],
];
function firstLookReels() {
  const syms = ALL_DATA.pacific_sundown.symbols;
  let out = "";
  for (let r = 0; r < 5; r++) {
    for (let y = 0; y < 3; y++) {
      const si = Math.max(0, syms.indexOf(FIRST_LOOK_GRID[r][y]));
      const col = si % 4;
      const row = Math.floor(si / 4);
      // Pass 6: square tiles at native aspect, centred in the same reel cell.
      const side = Math.min(SYM_W, SYM_H);
      const left = ((REEL_X0 + r * REEL_PITCH_X + (SYM_W - side) * 0.5) / W) * 100;
      const top = ((REEL_Y0 + y * REEL_PITCH_Y + (SYM_H - side) * 0.5) / H) * 100;
      const w = (side / W) * 100;
      const h = (side / H) * 100;
      out += `<div class="peak-look-sym" data-cell="${r},${y}" style="left:${left.toFixed(3)}%;top:${top.toFixed(3)}%;width:${w.toFixed(3)}%;height:${h.toFixed(3)}%;background-position:${(col / 3) * 100}% ${(row / 2) * 100}%;"></div>`;
    }
  }
  return out;
}

function syncPeakOverlay() {
  const t = S.peakT;
  const info = getPeakSummary(t);
  const key = info.phase + "|" + (info.win ? Math.floor(info.win / 250) : 0) + "|" + (info.tier || "") + "|" + (info.levelText || "");
  if (key === lastPeakKey) return;
  lastPeakKey = key;
  let body = "";
  if (info.phase === "cabinet") {
    body = `<div class="peak-center">
      <div class="peak-banner-panel" data-panel="peak-banner">
      <div class="bonus-title" style="font-size:38px;">BIG CAT</div>
      ${info.tier ? `<div class="bonus-title" style="font-size:62px;">${esc(info.tier)}</div>` : ""}
      <div class="bonus-prize">${esc(fmt(info.win))} COINS</div>
      <div class="bonus-sub" style="font-size:24px;color:var(--gold-bright);">${esc(info.levelText)}</div>
      </div>
    </div>`;
  } else if (info.phase === "unlock") {
    body = `<div class="peak-center"><div class="peak-banner-panel" data-panel="peak-banner"><div class="bonus-prize">${esc(info.banner)}</div></div></div>`;
  } else if (info.phase === "firstLook") {
    body = `<div class="peak-card">
      <div class="peak-look-cab">
        <img src="./assets/cab-pacific_sundown.png" alt="Pacific Sundown" />
        ${firstLookReels()}
      </div>
      <div class="bonus-title" style="font-size:28px;">${esc(info.title)}</div>
      <div class="bonus-sub">${esc(info.sub)}</div>
    </div>`;
  } else {
    body = `<div class="peak-center"></div>`;
  }
  dom.peakOverlay.innerHTML = `<div class="peak-demo-tag">DEMO · scripted showcase, not real play odds · Press Esc or Space to return</div>${body}<div></div>`;
}

function stepPeak(dt) {
  if (input.pressed("back") || input.pressed("spin") || input.pressed("act")) {
    flow.play("floor");
    return;
  }
  S.peakT += dt;
  for (const ev of PEAK_SCRIPT.events) {
    if (S.peakT >= ev.t && !S.peakFired[ev.t + ev.name]) {
      S.peakFired[ev.t + ev.name] = true;
      if (ev.name === "spin") playSfx("reel_whir");
      else if (ev.name === "tier") {
        const s = ev.data.tier === "MEGA" ? "fan_mega" : ev.data.tier === "HUGE" ? "fan_huge" : "fan_big";
        celebrate(S.cab || { o: { index: 1 } }, s, 2);
      } else if (ev.name === "level") playSfx("levelup");
      else if (ev.name === "erupt") celebrate({ o: { index: 2 } }, "fan_huge", 3);
      else if (ev.name === "padlock") { playSfx("unlock_fan"); S.flashAlpha = 0.3; }
    }
  }
  if (S.peakT >= PEAK_SCRIPT.end) {
    flow.play("floor");
    return;
  }
  syncPeakOverlay();
}

// ---------- Floor Update (animated walk cycles) ----------
function clampCarpet(x, y) {
  return {
    x: clamp(x, WALK_MIN_X, WALK_MAX_X),
    y: clamp(y, WALK_MIN_Y, WALK_MAX_Y),
  };
}

function stepFloor(dt) {
  if (input.pressed("peak")) {
    openPeak();
    return;
  }
  const g = S.guest;
  let dx = 0;
  let dy = 0;
  if (input.down("left")) dx -= 1;
  if (input.down("right")) dx += 1;
  if (input.down("up")) dy -= 1;
  if (input.down("down")) dy += 1;

  const speed = 260;
  g.moving = false;
  if (dx !== 0 || dy !== 0) {
    g.target = null;
    S.pendingOpen = -1;
    const len = Math.hypot(dx, dy) || 1;
    const next = clampCarpet(g.x + (dx / len) * speed * dt, g.y + (dy / len) * speed * dt);
    g.facing = dx < 0 ? -1 : dx > 0 ? 1 : g.facing;
    g.x = next.x;
    g.y = next.y;
    g.walkT += dt * 7.5;
    g.moving = true;
  } else if (g.target) {
    const vx = g.target.x - g.x;
    const vy = g.target.y - g.y;
    const d = Math.hypot(vx, vy);
    if (d < 10) {
      g.x = g.target.x;
      g.y = g.target.y;
      g.target = null;
      if (S.pendingOpen >= 0) {
        const openIdx = S.pendingOpen;
        S.pendingOpen = -1;
        tryOpenMachine(openIdx);
        return;
      }
    } else {
      g.facing = vx < 0 ? -1 : 1;
      g.x += (vx / d) * speed * dt;
      g.y += (vy / d) * speed * dt;
      g.walkT += dt * 7.5;
      g.moving = true;
    }
  }
  g.frameIdx = g.moving ? Math.floor(g.walkT) % 4 : 0;

  // Pammie patrols smoothly with 4-frame walk cycle
  const lady = S.lady;
  const wp = LADY_PATH[lady.wp];
  const lx = wp.x - lady.x;
  const ly = wp.y - lady.y;
  const ld = Math.hypot(lx, ly);
  if (ld < 8) {
    lady.wp = (lady.wp + 1) % LADY_PATH.length;
  } else {
    lady.facing = lx < 0 ? -1 : 1;
    lady.x += (lx / ld) * 62 * dt;
    lady.y += (ly / ld) * 62 * dt;
    lady.walkT += dt * 4.5;
  }
  lady.frameIdx = Math.floor(lady.walkT) % 4;

  // Proximity check to cabinets using Hit-Check boxOf
  const gBox = boxOf({ x: g.x, y: g.y, w: 52, h: 52 });
  let best = -1;
  let bestD = 98;
  for (let i = 0; i < FLOOR_SLOTS.length; i++) {
    const sl = FLOOR_SLOTS[i];
    const cBox = boxOf({ x: sl.standX, y: sl.standY, w: 80, h: 80 });
    const d = Math.hypot(g.x - sl.standX, g.y - sl.standY);
    const hit = typeof hits.overlaps === "function" ? hits.overlaps(gBox, cBox) : false;
    if ((hit || d < bestD) && d < bestD) {
      bestD = d;
      best = i;
    }
  }
  S.near = best;
  if (S.near >= 0) {
    const m = MACHINES[S.near];
    setTxt(
      dom.floorHint,
      G.level < m.unlockLv
        ? m.title + " — Unlocks at Level " + m.unlockLv + " · Press P for Showcase"
        : "Press E / Enter or click to play " + m.title + " · Press P for Showcase"
    );
    if (input.pressed("act")) tryOpenMachine(S.near);
  } else {
    setTxt(dom.floorHint, "Walk with WASD / Arrows or click any cabinet to play · Press P for Showcase");
  }
}

function walkToAndOpen(idx) {
  const sl = FLOOR_SLOTS[idx];
  S.guest.target = { x: sl.standX, y: sl.standY };
  S.pendingOpen = idx;
}

function tryOpenMachine(idx) {
  const m = MACHINES[idx];
  if (!m) return;
  if (G.level < m.unlockLv) {
    showToast(m.title + " opens at Level " + m.unlockLv + " (currently Level " + G.level + ")");
    playSfx("ui_click");
    return;
  }
  flow.play("m:" + m.id);
}

// ---------- Ambient Casino Floor Audio ----------
function stepAmbient(dt) {
  if (!audioUnlocked || G.settings.mute) return;
  S.ambT -= dt;
  if (S.ambT > 0) return;
  const r = rng();
  const name = r < 0.34 ? "amb_slots" : r < 0.62 ? "amb_slots2" : r < 0.9 ? "amb_coins" : "amb_bell";
  playSfx(name, { pan: rng() * 1.6 - 0.8, vol: 0.7 + rng() * 0.4 });
  S.ambT = S.scene.startsWith("m:") ? 2.6 + rng() * 3.0 : 1.2 + rng() * 2.2;
}

// ---------- Lighting Setup (respects Settings lighting mode) ----------
function applyLighting() {
  if (G.settings.lighting === "off" || !lighting) return;
  const soft = G.settings.lighting === "soft";
  if (typeof lighting.update === "function") lighting.update(1 / 60);
  if (typeof lighting.clear === "function") lighting.clear();
  // Lighting System: ambient(color, amount) darkens the world; there is no setAmbient.
  if (typeof lighting.ambient === "function") lighting.ambient("#16091c", soft ? 0.06 : 0.12);
  // Lighting System add(sprite, opts): the sprite carries x/y, radius/intensity/color are options.
  const addL = typeof lighting.add === "function" ? (o) => lighting.add({ x: o.x, y: o.y }, { radius: o.radius, color: o.color, intensity: o.intensity }) : () => {};
  if (S.scene === "title") {
    addL({ x: 640, y: 240, radius: 460, color: "#ffd98a", intensity: soft ? 0.25 : 0.45 });
  } else if (S.scene === "floor" || S.scene === "peak") {
    addL({ x: 640, y: 150, radius: 520, color: "#ffe0a0", intensity: soft ? 0.22 : 0.38 });
    addL({ x: 180, y: 380, radius: 260, color: "#ffb86c", intensity: soft ? 0.18 : 0.32 });
    if (S.near >= 0 && S.scene === "floor") {
      const sl = FLOOR_SLOTS[S.near];
      addL({ x: sl.x, y: sl.y, radius: 180, color: "#ffeaad", intensity: 0.45 });
    }
  } else if (S.cab) {
    addL({ x: 640, y: 360, radius: 420, color: S.cab.ui.accent, intensity: soft ? 0.16 : 0.28 });
  }
  if (typeof lighting.draw === "function") lighting.draw();
}

// ---------- Rendering (100% Sprite System v2.8 helpers — ZERO raw canvas calls) ----------
function guestSpriteFor(frameIdx) {
  const seq = [ASSETS.char_guest, ASSETS.char_guest_step1, ASSETS.char_guest, ASSETS.char_guest_step2];
  return seq[frameIdx % 4] || ASSETS.char_guest;
}

function ladySpriteFor(frameIdx) {
  const seq = [ASSETS.char_lady, ASSETS.char_lady_step1, ASSETS.char_lady, ASSETS.char_lady_step2];
  return seq[frameIdx % 4] || ASSETS.char_lady;
}

function renderTitle() {
  if (ASSETS.title) {
    drawSprite(ctx, ASSETS.title, 0, 0, { w: W, h: H, anchorX: 0, anchorY: 0 });
  } else {
    clearFrame(ctx, W, H, "#16091c");
  }
}

function renderFloorWorld(hidePacificLock) {
  if (ASSETS.floor_empty) {
    drawSprite(ctx, ASSETS.floor_empty, 0, 0, { w: W, h: H, anchorX: 0, anchorY: 0 });
  } else {
    clearFrame(ctx, W, H, "#16091c");
  }

  // Bartender behind the left Art-Deco bar
  if (ASSETS.char_bartender) {
    const bob = Math.sin(S.t * 2.1) * 2;
    contactShadow(ctx, 118, 562, 26, 0.42);
    drawSprite(ctx, ASSETS.char_bartender, 118, 562 + bob, { w: 78, h: 168, anchorX: 0.5, anchorY: 1 });
  }

  // 8 larger themed floor cabinets with clear gilded padlocks on locked machines
  for (let i = 0; i < MACHINES.length; i++) {
    const m = MACHINES[i];
    const sl = FLOOR_SLOTS[i];
    const locked = G.level < m.unlockLv && !(hidePacificLock && i === 5);
    const img = ASSETS["fcab_" + m.id];
    const cabSize = floorCabSize(img, sl);
    contactShadow(ctx, sl.x, sl.y + sl.h * 0.44, cabSize.w * 0.48, 0.4);
    if (img) {
      drawSprite(ctx, img, sl.x, sl.y, {
        w: cabSize.w,
        h: cabSize.h,
        anchorX: 0.5,
        anchorY: 0.5,
        alpha: locked ? 0.68 : 1,
      });
    }
    if (locked && ASSETS.prop_padlock) {
      drawSprite(ctx, ASSETS.prop_padlock, sl.x, sl.y - 12, { w: 58 * padlockAspect(), h: 58, anchorX: 0.5, anchorY: 0.5 });
    }
    if (S.scene === "floor") {
      if (i === S.near || i === S.hoverCab) {
        selectionRing(ctx, { x: sl.x, y: sl.y + sl.h * 0.42, r: 48 }, { stroke: locked ? "#c98585" : m.accent });
        nameTag(ctx, sl.x, sl.y - sl.h * 0.54, locked ? m.title + " · LVL " + m.unlockLv : m.title, locked ? "#f3a8a8" : "#ffeaad");
      } else if (locked) {
        nameTag(ctx, sl.x, sl.y - sl.h * 0.52, "LVL " + m.unlockLv, "#ffeaad");
      }
    }
  }

  // Depth-sorted animated actors (Pammie + Guest)
  const actors = [
    {
      y: S.lady.y,
      x: S.lady.x,
      img: ladySpriteFor(S.lady.frameIdx),
      w: 88,
      h: 174,
      facing: S.lady.facing,
      bob: Math.abs(Math.sin(S.lady.walkT * 1.5)) * -3,
      tag: "Pammie",
      col: "#ffd77a",
    },
    {
      y: S.guest.y,
      x: S.guest.x,
      img: guestSpriteFor(S.guest.frameIdx),
      w: 84,
      h: 172,
      facing: S.guest.facing,
      bob: S.guest.moving ? Math.abs(Math.sin(S.guest.walkT * 1.5)) * -4 : Math.sin(S.t * 2.2) * 1.5,
      tag: "You",
      col: "#fff4da",
    },
  ].sort((a, b) => a.y - b.y);

  for (const a of actors) {
    contactShadow(ctx, a.x, a.y, 28, 0.45);
    if (a.img) {
      drawSprite(ctx, a.img, a.x, a.y + a.bob, {
        w: a.w,
        h: a.h,
        anchorX: 0.5,
        anchorY: 1,
        flipX: a.facing < 0,
      });
    }
    if (S.scene === "floor") nameTag(ctx, a.x, a.y - a.h - 8, a.tag, a.col);
  }
}

// Pass 6: keep each floor cabinet at its image's native aspect, fitted inside its FLOOR_SLOTS box (same centre).
function floorCabSize(img, sl) {
  const iw = img ? (img.naturalWidth || img.width || 0) : 0;
  const ih = img ? (img.naturalHeight || img.height || 0) : 0;
  if (!(iw > 0 && ih > 0)) return { w: sl.w, h: sl.h };
  const a = iw / ih;
  let h = sl.h;
  let w = h * a;
  if (w > sl.w) { w = sl.w; h = w / a; }
  return { w, h };
}
function padlockAspect() {
  const img = ASSETS.prop_padlock;
  const iw = img ? (img.naturalWidth || img.width || 0) : 0;
  const ih = img ? (img.naturalHeight || img.height || 0) : 0;
  return iw > 0 && ih > 0 ? iw / ih : 352 / 467;
}

// Pass 6: symbol cells are square (288x288); draw them square at native aspect, centred in the reel cell.
function drawSymbolTile(sheet, symIdx, x, y, w, h, alpha) {
  if (!sheet) return;
  const fw = Math.round((sheet.naturalWidth || sheet.width || 576) / 4);
  const fh = Math.round((sheet.naturalHeight || sheet.height || 432) / 3);
  const side = Math.min(w, h * (fw / fh));
  const sq = side * (fh / fw);
  x = x + (w - side) * 0.5;
  y = y + (h - sq) * 0.5;
  drawSpriteFrame(ctx, sheet, symIdx, fw, fh, x, y, {
    cols: 4,
    w: side,
    h: sq,
    anchorX: 0,
    anchorY: 0,
    alpha: alpha !== undefined ? alpha : 1,
  });
}

function cellHighlight(c, r, y) {
  const it = c.cur;
  if (!it) return 1;
  let cells = null;
  if (it.kind === "wins") {
    const w = it.wins[Math.min(it.wins.length - 1, Math.floor(it.t / 0.9))];
    cells = w && w.cells;
  } else if (it.kind === "collect") {
    cells = (it.c.collectors || []).concat(it.c.plates || []);
  } else if (it.kind === "fsGame" && it.landT !== undefined && it.game.wins && it.game.wins.length) {
    cells = it.game.wins[0].cells;
  }
  if (!cells) return 1;
  return cells.some((q) => q[0] === r && q[1] === y) ? 2 : 0;
}

// Globe Wheel placement on the 1280x720 cabinet view (shared by the canvas wheel and the DOM label markers)
const WHEEL_CX = W * 0.5;
const WHEEL_CY = H * 0.5 + 14;
const WHEEL_D = 310;
const WHEEL_LABEL_R = 98;

function renderCabinet() {
  const c = S.cab;
  if (!c) return;
  const cabImg = ASSETS["cab_" + c.id];
  const sheet = ASSETS["sym_" + c.id];
  if (cabImg) {
    drawSprite(ctx, cabImg, 0, 0, { w: W, h: H, anchorX: 0, anchorY: 0 });
  } else {
    clearFrame(ctx, W, H, "#16091c");
  }

  const st = c.phase === "spin" ? c.st : c.cur && c.cur.timer && !c.cur.timer.done() ? c.st : null;
  const syms = c.def.symbols;

  for (let r = 0; r < 5; r++) {
    const rs = st && st.reels[r];
    const rx = REEL_X0 + r * REEL_PITCH_X;
    if (rs && rs.phase === "spinning") {
      const s = c.steps[r];
      const base = Math.floor(s);
      const frac = (s % 1) * 14 - 7;
      for (let y = 0; y < 3; y++) {
        const sy = SlotReel.fillerSymbol(syms, r, base - y, 977);
        const si = Math.max(0, syms.indexOf(sy));
        drawSymbolTile(sheet, si, rx, REEL_Y0 + y * REEL_PITCH_Y + frac, SYM_W, SYM_H, 0.85);
      }
      continue;
    }
    const col = rs && rs.landed ? rs.landed : c.grid[r];
    const off = rs ? clamp(-rs.offset * 18, -14, 14) : 0;
    for (let y = 0; y < 3; y++) {
      const sym = col[y];
      const si = Math.max(0, syms.indexOf(sym));
      const h = cellHighlight(c, r, y);
      const yy = REEL_Y0 + y * REEL_PITCH_Y + off;
      const pop = h === 2 && G.settings.motion === "on" ? 1 + 0.08 * Math.sin(S.t * 10) : 1;
      const dw = SYM_W * pop;
      const dh = SYM_H * pop;
      drawSymbolTile(sheet, si, rx - (dw - SYM_W) * 0.5, yy - (dh - SYM_H) * 0.5, dw, dh, h === 0 ? 0.34 : 1);
      if (h === 2) {
        drawStrokeRect(ctx, rx - 3, yy - 3, SYM_W + 6, SYM_H + 6, { color: c.ui.accent, width: 3.5 });
      }
    }
    if (rs && rs.anticipating) {
      drawStrokeRect(ctx, rx - 4, REEL_Y0 - 4, SYM_W + 8, REEL_PITCH_Y * 2 + SYM_H + 8, { color: "#ffeaad", width: 4 });
    }
  }

  // Giant symbol highlight during BIG CAT free games
  if (c.cur && c.cur.kind === "fsGame" && c.cur.game.giant) {
    drawStrokeRect(ctx, REEL_X0 + REEL_PITCH_X - 4, REEL_Y0 - 4, REEL_PITCH_X * 2 + SYM_W + 8, REEL_PITCH_Y * 2 + SYM_H + 8, { color: "#ffd77a", width: 4 });
  }

  // Spinning Art-Deco Prize Wheel rendered via Sprite System withTransform
  if (c.phase === "present" && c.cur && c.cur.kind === "wheel" && ASSETS.bonus_wheel) {
    const it = c.cur;
    const x = it.x;
    const n = c.def.extras.wheel.slices.length;
    const k = Math.min(1, it.t / 3.6);
    const target = 6 * Math.PI * 2 - ((x.index + 0.5) * Math.PI * 2) / n;
    const ang = target * (1 - Math.pow(1 - k, 3));
    withTransform(ctx, WHEEL_CX, WHEEL_CY, ang, 1, 1, () => {
      drawSprite(ctx, ASSETS.bonus_wheel, 0, 0, { w: WHEEL_D, h: WHEEL_D, anchorX: 0.5, anchorY: 0.5 });
    });
  }
}

// Showcase camera: read the Cinematic Kit camera (x, y, z) and clamp it so the 1280x720 floor
// always fills the view (no empty background past the floor edges).
function peakCamera(st) {
  const c = st && st.camera ? st.camera : null;
  let zoom = c && Number.isFinite(c.z) ? c.z : c && Number.isFinite(c.zoom) ? c.zoom : 1;
  if (!(zoom >= 1)) zoom = 1;
  let x = c && Number.isFinite(c.x) ? c.x : W * 0.5;
  let y = c && Number.isFinite(c.y) ? c.y : H * 0.5;
  const hw = W / (2 * zoom);
  const hh = H / (2 * zoom);
  x = Math.max(hw, Math.min(W - hw, x));
  y = Math.max(hh, Math.min(H - hh, y));
  return { x, y, zoom };
}

function renderPeak() {
  const t = S.peakT;
  const st = KP.at(t);
  if (t < 7.5) {
    if (ASSETS.cab_cats_of_the_world) {
      drawSprite(ctx, ASSETS.cab_cats_of_the_world, 0, 0, { w: W, h: H, anchorX: 0, anchorY: 0 });
    } else {
      clearFrame(ctx, W, H, "#16091c");
    }
    const sheet = ASSETS.sym_cats_of_the_world;
    const syms = ALL_DATA.cats_of_the_world.symbols;
    for (let r = 0; r < 5; r++) {
      const spinning = t < 0.6 + r * 0.25;
      for (let y = 0; y < 3; y++) {
        const sym = spinning ? syms[(Math.floor(t * 24) + r + y) % syms.length] : PEAK_GRID[r][y];
        const si = Math.max(0, syms.indexOf(sym));
        drawSymbolTile(sheet, si, REEL_X0 + r * REEL_PITCH_X, REEL_Y0 + y * REEL_PITCH_Y, SYM_W, SYM_H, spinning ? 0.65 : 1);
      }
    }
    if (t > 1.8) {
      drawRect(ctx, REEL_X0 + REEL_PITCH_X - 4, REEL_Y0 - 4, REEL_PITCH_X * 2 + SYM_W + 8, REEL_PITCH_Y * 2 + SYM_H + 8, "rgba(255,210,100,0.18)");
    }
    const xpFrac = 0.85 + 0.15 * clamp((t - 5.6) / 0.6, 0, 1);
    drawBar(ctx, 390, 560, 500, 18, xpFrac, { bg: "#2a1830", fill: "#ffd77a" });
    drawStrokeRect(ctx, 390, 560, 500, 18, { color: "#ffeaad", width: 2 });
  } else {
    const pc = peakCamera(st);
    const hideLock = t >= 12.0;
    withTransform(ctx, W * 0.5, H * 0.5, 0, pc.zoom, pc.zoom, () => {
      withTransform(ctx, -pc.x, -pc.y, 0, 1, 1, () => {
        renderFloorWorld(hideLock);
        // Tumbling broken padlock animation at t=12..13.5
        if (t >= 12.0 && t < 13.5 && ASSETS.prop_padlock) {
          const k = (t - 12.0) / 1.5;
          withTransform(ctx, PS_POS.x + k * 28, PS_POS.y - 12 + k * k * 210, k * 2.2, 1, 1, () => {
            drawSprite(ctx, ASSETS.prop_padlock, 0, 0, { w: 58 * padlockAspect(), h: 58, anchorX: 0.5, anchorY: 0.5, alpha: 1 - k });
          });
        }
      });
    });
    const goldA = (st && st.curves && st.curves.gold) || 0;
    if (goldA > 0.05) drawScreenFlash(ctx, W, H, goldA * 0.28, { color: "255,216,122", alpha: 1 });
  }
}

function render() {
  if (S.cab && S.cab.cur && S.cab.cur.kind === "wheel") syncWheelStage(S.cab);
  clearFrame(ctx, W, H, "#0d0512");
  if (S.scene === "title") renderTitle();
  else if (S.scene === "floor") renderFloorWorld(false);
  else if (S.scene === "peak") renderPeak();
  else renderCabinet();

  applyLighting();
  if (typeof fx.draw === "function") fx.draw(ctx);
  if (typeof drawPopups === "function" && fx.popups) drawPopups(ctx, fx.popups);
  if (S.flashAlpha > 0.005) drawScreenFlash(ctx, W, H, S.flashAlpha, { color: "255,234,173", alpha: 1 });
}

// ---------- Main Tick ----------
function tick(dt) {
  S.t += dt;
  if (input.step) input.step(dt);
  if (flow.step) flow.step(dt);
  if (fx.step) fx.step(dt);
  else if (fx.update) fx.update(dt);
  // UI System v3.1 toasts: update(dt) advances, state().visible reports the current toast.
  if (toasts && typeof toasts.update === "function") {
    toasts.update(dt);
    const ts = typeof toasts.state === "function" ? toasts.state() : null;
    if (!ts || !ts.visible) dom.toastBar.classList.remove("show");
  }
  if (S.flashAlpha > 0) S.flashAlpha = Math.max(0, S.flashAlpha - dt * 1.1);
  if (cam && typeof cam.update === "function") cam.update(dt);
  // Audio System mixes and delivers PCM to the AudioContext only when stepped.
  // Right after unlock the AudioContext reports "running" while its currentTime is still frozen for a
  // short while; mixing then would schedule buffers ahead and add ~1.4 s of latency to every sound,
  // mute, and volume change. Hold the mixer until the context clock actually starts moving.
  if (audio && typeof audio.step === "function") {
    const ac = audio.ac;
    if (ac && !audioClockLive) {
      if (audioClockT0 === null) audioClockT0 = ac.currentTime;
      if (ac.currentTime > audioClockT0 + 1e-6) audioClockLive = true;
    }
    if (!ac || audioClockLive) { try { audio.step(dt); } catch (_) {} }
  }
  stepAmbient(dt);

  if (input.pressed("back")) {
    if (S.scene === "peak") {
      flow.play("floor");
      return;
    }
    if (S.menuOpen) {
      S.menuOpen = false;
      syncDom();
    } else if (S.scene.startsWith("m:") && S.cab && S.cab.phase === "idle") {
      flow.play("floor");
    } else if (S.scene === "floor") {
      S.menuOpen = true;
      syncDom();
    }
  }
  if (S.menuOpen) return;

  if (S.scene === "title") {
    if (input.pressed("act") || input.pressed("spin")) flow.play("floor");
  } else if (S.scene === "floor") {
    stepFloor(dt);
  } else if (S.scene === "peak") {
    stepPeak(dt);
  } else if (S.scene.startsWith("m:")) {
    stepCabinet(dt);
  }
}

// ---------- Pointer & DOM Controls ----------
function canvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * W,
    y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * H,
  };
}

canvas.addEventListener("pointermove", (ev) => {
  if (S.scene !== "floor") { S.hoverCab = -1; return; }
  const p = canvasCoords(ev);
  let h = -1;
  for (let i = 0; i < FLOOR_SLOTS.length; i++) {
    const sl = FLOOR_SLOTS[i];
    if (Math.abs(p.x - sl.x) <= sl.w * 0.54 && Math.abs(p.y - sl.y) <= sl.h * 0.54) { h = i; break; }
  }
  S.hoverCab = h;
});

canvas.addEventListener("pointerdown", (ev) => {
  if (S.menuOpen) return;
  const p = canvasCoords(ev);
  if (S.scene === "title") {
    playSfx("ui_click");
    flow.play("floor");
    return;
  }
  if (S.scene === "peak") {
    playSfx("ui_click");
    flow.play("floor");
    return;
  }
  if (S.scene === "floor") {
    for (let i = 0; i < FLOOR_SLOTS.length; i++) {
      const sl = FLOOR_SLOTS[i];
      if (Math.abs(p.x - sl.x) <= sl.w * 0.54 && Math.abs(p.y - sl.y) <= sl.h * 0.54) {
        playSfx("ui_click");
        walkToAndOpen(i);
        return;
      }
    }
    S.guest.target = clampCarpet(p.x, p.y);
    S.pendingOpen = -1;
    return;
  }
  if (S.scene.startsWith("m:") && S.cab) {
    if (AUTO.on) autoStop(null);
    if (S.cab.phase === "idle") cabSpin();
    else if (S.cab.phase === "spin") S.cab.timer.skip();
    else if (S.cab.phase === "present" && S.cab.cur) {
      if (S.cab.cur.kind === "pickBonus" && S.cab.cur.pick < 0) {
        S.cab.cur.pick = 2;
        S.cab.cur.pt = S.cab.cur.t;
      } else if (S.cab.cur.timer && !S.cab.cur.timer.done()) {
        S.cab.cur.timer.skip();
      } else {
        S.cab.cur.t = Math.max(S.cab.cur.t, S.cab.cur.dur);
      }
    }
  }
});

dom.btnEnter.addEventListener("click", () => { playSfx("ui_click"); flow.play("floor"); });
dom.btnFloor.addEventListener("click", () => { playSfx("ui_click"); flow.play("floor"); });
dom.btnBetDn.addEventListener("click", () => {
  if (!S.cab || S.cab.phase !== "idle" || AUTO.on) return;
  const i = S.cab.def.bets.indexOf(G.bet);
  G.bet = S.cab.def.bets[Math.max(0, i - 1)];
  playSfx("bet_dn");
  saveState();
  syncDom();
});
dom.btnBetUp.addEventListener("click", () => {
  if (!S.cab || S.cab.phase !== "idle" || AUTO.on) return;
  const i = S.cab.def.bets.indexOf(G.bet);
  G.bet = S.cab.def.bets[Math.min(S.cab.def.bets.length - 1, i + 1)];
  playSfx("bet_up");
  saveState();
  syncDom();
});
if (dom.btnAuto) dom.btnAuto.addEventListener("click", () => { autoPressed(); });
if (dom.autoPop) dom.autoPop.querySelectorAll("[data-auto-count]").forEach((b) => {
  b.addEventListener("click", () => { autoStart(Number(b.getAttribute("data-auto-count"))); });
});
dom.btnTurbo.addEventListener("click", () => {
  G.turbo = !G.turbo;
  playSfx("turbo_zip");
  saveState();
  syncDom();
});
dom.btnSpin.addEventListener("click", () => {
  if (!S.cab) return;
  if (AUTO.on) autoStop(null);
  else if (AUTO.pop) autoClosePop();
  if (S.cab.phase === "idle") cabSpin();
  else if (S.cab.phase === "spin") S.cab.timer.skip();
  else if (S.cab.phase === "present" && S.cab.cur) {
    if (S.cab.cur.kind === "pickBonus" && S.cab.cur.pick < 0) {
      S.cab.cur.pick = 2;
      S.cab.cur.pt = S.cab.cur.t;
    } else if (S.cab.cur.timer && !S.cab.cur.timer.done()) {
      S.cab.cur.timer.skip();
    } else {
      S.cab.cur.t = Math.max(S.cab.cur.t, S.cab.cur.dur);
    }
  }
});
dom.btnMute.addEventListener("click", () => {
  G.settings.mute = !G.settings.mute;
  applyAudioSettings();
  saveState();
  syncDom();
});
dom.btnMenu.addEventListener("click", () => { playSfx("ui_click"); S.menuOpen = !S.menuOpen; syncDom(); });
dom.btnResume.addEventListener("click", () => { playSfx("ui_click"); S.menuOpen = false; syncDom(); });
dom.btnPeak.addEventListener("click", () => { playSfx("ui_click"); openPeak(); });
dom.btnToFloor.addEventListener("click", () => { playSfx("ui_click"); S.menuOpen = false; flow.play("floor"); });
dom.btnToTitle.addEventListener("click", () => { playSfx("ui_click"); S.menuOpen = false; flow.play("title"); });

const onMusicChange = () => { G.settings.music = Number(dom.setMusic.value); applyAudioSettings(); saveState(); syncDom(); };
const onSfxChange = () => { G.settings.sfx = Number(dom.setSfx.value); applyAudioSettings(); saveState(); syncDom(); };
dom.setMusic.addEventListener("input", onMusicChange);
dom.setMusic.addEventListener("change", onMusicChange);
dom.setSfx.addEventListener("input", onSfxChange);
dom.setSfx.addEventListener("change", onSfxChange);
dom.setLighting.addEventListener("change", () => { G.settings.lighting = dom.setLighting.value; saveState(); syncDom(); });
dom.setMotion.addEventListener("change", () => { G.settings.motion = dom.setMotion.value; saveState(); syncDom(); });
dom.setMute.addEventListener("change", () => { G.settings.mute = dom.setMute.value === "on"; applyAudioSettings(); saveState(); syncDom(); });

// ---------- Boot ----------
// SplazeLoop has no step/render options: callbacks are registered with loop.on(phase, fn).
const loop = splazeloop.createLoop({
  hz: 60,
  raf: Q.has("robot") ? null : undefined,
});
loop.on("logic", () => tick(1 / 60));
loop.on("render", () => render());

async function boot() {
  syncDom();
  if (!Q.has("robot")) loop.start();
  const soundLoading = loadCasinoSfx();
  try {
    ASSETS = await loadAssets(ASSET_MANIFEST);
  } catch (_) {
    ASSETS = {};
  }
  await soundLoading;
  allLoaded = true;
  syncDom();
  render();
  window.__ready = true;
}
boot();

// ---------- Deterministic Verification & Inspection Hooks ----------
window.__pc = {
  G,
  S,
  OPEN_IDS,
  XP_LV,
  ALL_DATA,
  SlotReel,
  engine,
  sessionFor,
  openFloor: () => { flow.play("floor"); flow.step(1); render(); },
  openCabinet: (id) => { flow.play("m:" + id); flow.step(1); render(); },
  openPeak: () => openPeak(),
  peakAt: (t) => { S.peakT = t; syncPeakOverlay(); render(); },
  peakInfo: () => getPeakSummary(S.peakT),
  spin: () => cabSpin(),
  step: (n = 1) => { for (let i = 0; i < n; i++) tick(1 / 60); render(); },
  allLoaded: () => allLoaded,
  assetCount: () => Object.keys(ASSETS).length,
  hasAsset: (k) => !!ASSETS[k],
  walkState: () => ({
    hasWalkFrames: !!(ASSETS.char_guest_step1 && ASSETS.char_guest_step2 && ASSETS.char_lady_step1 && ASSETS.char_lady_step2),
    guestFrame: S.guest.frameIdx,
    ladyFrame: S.lady.frameIdx,
  }),
  audioState: () => ({
    plays: Object.assign({}, PLAYS),
    mute: !!G.settings.mute,
    buses: [G.settings.music, G.settings.sfx],
    unlocked: audioUnlocked,
    samples: Object.keys(sfxSamples),
    sampleErrors: sfxLoadErrors.slice(),
  }),
  // ROBOT-ONLY helper: advance a machine's frozen session to spin index n without presenting
  fastForward(id, n) {
    if (!Q.has("robot")) return null;
    const def = ALL_DATA[id];
    sessions[id] = SlotReel.createSession(def, { seed: SEED * 1000 + OPEN_IDS.indexOf(id) + 1 });
    while (sessions[id].snapshot().index < n) sessions[id].spin(G.bet);
    return sessions[id].snapshot().index;
  },
  // ROBOT-ONLY helper: run real seeded spin #spinIdx on machine id, skip reels to present, and inspect queued presenters
  inspectSpin(id, spinIdx) {
    if (!Q.has("robot")) return null;
    G.coins = Math.max(G.coins, 50000);
    flow.play("m:" + id);
    flow.step(1);
    const def = ALL_DATA[id];
    sessions[id] = SlotReel.createSession(def, { seed: SEED * 1000 + OPEN_IDS.indexOf(id) + 1 });
    while (sessions[id].snapshot().index < spinIdx - 1) sessions[id].spin(G.bet);
    cabSpin();
    S.cab.timer.skip();
    for (let k = 0; k < 60 && S.cab.phase === "spin"; k++) tick(1 / 60);
    const allItems = (S.cab.cur ? [S.cab.cur] : []).concat(S.cab.queue || []);
    const kinds = allItems.map((it) => it.kind);
    const tierIt = allItems.find((it) => it.kind === "tier");
    const wheelIt = allItems.find((it) => it.kind === "wheel");
    const fsIt = allItems.find((it) => it.kind === "fsIntro");
    const res = {
      kinds,
      tierName: tierIt && tierIt.tier ? tierIt.tier.name : null,
      wheelSlice: wheelIt && wheelIt.x ? wheelIt.x.slice : null,
      expectedWheelSlice: S.cab.o && S.cab.o.extras && S.cab.o.extras.wheel ? S.cab.o.extras.wheel.slice : null,
      fsName: fsIt ? fsIt.name : null,
      coins: S.cab.o ? S.cab.o.coins : 0,
    };
    render();
    return res;
  },
};
