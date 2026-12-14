/* $ANIQ Stage Effects Controller: 9 unique Bloomberg + taste-skill backdrops (zero repetition) */
import fx from '../assets/effects/fx.js';
import { mountBloombergFx } from './bloomberg-fx.js';

const PALETTE = {
  bg: '#07080a',
  surface: '#0c0e12',
  ink: '#eceae4',
  muted: '#8b929e',
  accent: '#f59e0b',
  accentInk: '#07080a',
};

const REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SCREEN_CONFIGS = [
  // 0: #home (MAP <GO>) -> 3D Earth + cyan AIS oil tankers + amber Flightradar tracks
  {
    id: 'dotted-globe',
    kind: 'fx',
    seed: 42,
    params: isMob => (isMob
      ? { speed: 2.8, size: 0.88, spacing: 7.5, dot: 1.15, map: 1, sea: 0.22, back: 0.12, arcs: 4.5, glow: 0.68, tilt: 14, calm: 0.84, calmX: 0.5, calmY: 0.34 }
      : { speed: 2.6, size: 1.02, spacing: 6.0, dot: 1.25, map: 1, sea: 0.24, back: 0.14, arcs: 4.0, glow: 0.76, tilt: 16, calm: 0.70, calmX: 0.24, calmY: 0.50 }
    ),
  },
  // 1: #about (DES <GO>) -> Bloomberg GP blue-area + amber step overlay
  { id: 'bb-gp-chart', kind: 'bb', seed: 202 },
  // 2: #skills (PORT <GO>) -> Bloomberg MMAP live sector treemap heatmap
  { id: 'bb-heatmap', kind: 'bb', seed: 303 },
  // 3: #projects (GIP <GO>) -> Bloomberg GIP intraday OHLC candles + dual EMAs
  { id: 'bb-candles', kind: 'bb', seed: 404 },
  // 4: #experience (HIST <GO>) -> taste-skill WebGL 3D dot-terrain (used ONLY here)
  {
    id: 'dot-terrain',
    kind: 'fx',
    seed: 505,
    params: () => ({ spacing: 13, dot: 2.7, amplitude: 0.16, waveScale: 0.85, speed: 0.06, opacity: 0.78, shade: 0.8, crest: 0.88, horizon: 0.28, fog: 0.42, haze: 0.4, calm: 0.48, calmX: 0.5, calmY: 0.46 }),
  },
  // 5: #achievements (ANR <GO>) -> Bloomberg BBO cumulative order-book depth mountain
  { id: 'bb-depth', kind: 'bb', seed: 606 },
  // 6: #services (BOOK <GO>) -> taste-skill 2D grid-pulse circuit routing (used ONLY here)
  {
    id: 'grid-pulse',
    kind: 'fx',
    seed: 707,
    params: () => ({ cell: 44, lineOpacity: 0.14, pulses: 9, tail: 3.0, speed: 140, turnChance: 0.28, mask: 2, glow: 0.78, trace: 0.72, calm: 0.25, calmX: 0.5, calmY: 0.5 }),
  },
  // 7: #contact (MSG <GO>) -> Full-bleed flat Bloomberg MAP <GO> tankers + pipelines + flights -> KUL
  { id: 'bb-map-2d', kind: 'bb', seed: 808 },
  // 8: #outro (BELL <GO>) -> taste-skill WebGL prism-dispersion (used ONLY here)
  {
    id: 'prism-dispersion',
    kind: 'fx',
    seed: 909,
    params: () => ({ splitX: 0.18, splitY: 0.28, bend: 28, fanSpread: 0.44, hueSpread: 45, beamWidth: 0.007, haze: 0.58, intensity: 1.05, sway: 0.025, calm: 0.62, calmX: 0.5, calmY: 0.52 }),
  },
];

const stageEl = document.getElementById('fx-stage');
let ctrl = null;
let activeId = null;
let reqId = 0;
let lastIsMobile = window.innerWidth <= 760;

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

/** Switch background backdrop cleanly per screen index i. */
export async function setScreen(i) {
  if (!stageEl) return;
  const cfg = SCREEN_CONFIGS[i] || SCREEN_CONFIGS[0];
  const isMob = window.innerWidth <= 760;
  lastIsMobile = isMob;

  if (ctrl && activeId === cfg.id) return;

  const myReq = ++reqId;
  const hadCtrl = !!ctrl;

  if (hadCtrl && !REDUCED) {
    stageEl.classList.add('fx-swap');
    await sleep(110);
    if (myReq !== reqId) return;
  }

  if (ctrl) {
    ctrl.destroy();
    ctrl = null;
    activeId = null;
    stageEl.removeAttribute('data-fx-mounted');
  }

  let mounted;
  if (cfg.kind === 'bb') {
    mounted = mountBloombergFx(stageEl, cfg.id, { seed: cfg.seed, palette: PALETTE });
    stageEl.setAttribute('data-fx-mounted', cfg.id);
  } else {
    mounted = await fx.mount(stageEl, cfg.id, {
      palette: PALETTE,
      params: cfg.params(isMob),
      seed: cfg.seed,
    });
  }

  if (myReq !== reqId) {
    mounted.destroy();
    return;
  }

  ctrl = mounted;
  activeId = cfg.id;

  requestAnimationFrame(() => {
    if (myReq === reqId) stageEl.classList.remove('fx-swap');
  });
}

/** Return current backdrop telemetry for F3 Dev Console. */
export function getDebug() {
  const info = (ctrl && ctrl.info) || {};
  const renderer = info.webgl
    ? `WebGL${info.webgl}`
    : (info.canvas === '2d' ? 'Canvas2D' : (info.fallback || 'css'));
  return {
    effect: activeId || 'none',
    renderer,
    dpr: (info.dpr || 1).toFixed(2),
    size: Array.isArray(info.size) ? info.size.join('x') : '--',
  };
}

window.addEventListener('resize', () => {
  const isMob = window.innerWidth <= 760;
  if (isMob === lastIsMobile) return;
  lastIsMobile = isMob;
  if (ctrl && activeId === 'dotted-globe' && typeof ctrl.set === 'function') {
    ctrl.set(SCREEN_CONFIGS[0].params(isMob));
  }
});

window.FxStage = { setScreen, getDebug };

if (typeof window.__fxPendingScreen === 'number') {
  const pending = window.__fxPendingScreen;
  delete window.__fxPendingScreen;
  setScreen(pending);
}
