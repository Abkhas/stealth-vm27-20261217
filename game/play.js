// Play loop: WASD or arrows move, Shift sprints (plume widens),
// C crouches (plume thins), 1-6 spend a priced tool, T turns the
// wind, R retries, click steps toward the cursor. Reach the gold
// gate unseen; at 100% Sable Vane names the vial and it is hers.
import { WINDS, levelAt, campaignCounts } from './campaign.js';
import { makeWardens, patrolWarden } from './wardens.js';
import { makeWind, updateWind, plumePoints } from './scent.js';
import { updateDetection, verdictFor } from './detection.js';
import { TOOLS, useTool } from './tools.js';
import { solveCampaign } from './bot.js';
import { drawScene, VIEW, COVER } from './snowfield.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const counts = campaignCounts();
const bot = solveCampaign();
let levelIndex = 64;
let state = null;
const keys = new Set();
let clickTarget = null;

function newState() {
  const info = levelAt(levelIndex);
  return {
    info, t: 0, caught: false, won: false, nearMiss: false,
    peak: 0, current: 0, purse: info.garden.purse, spent: 0,
    washed: 0, masked: 0, coated: 0, medalLost: false,
    sneezed: false, sideGate: false,
    player: { x: 120, y: 470, hidden: false },
    playerPrints: [], printClock: 0,
    wardens: makeWardens(levelIndex),
    wind: makeWind(info.wind), plume: [],
    headline: '', decisionLine: '', numbersLine: '', footerLine: '',
  };
}
function refreshLines() {
  const { info } = state;
  state.headline =
    `Cross Sable Vane's wash in 4s or the $${info.garden.vial} vial is hers`;
  state.decisionLine =
    'Sprint the edge free  ·  wash $16, lose the medal  ·  cedar $22, they sneeze';
  const mood = state.caught ? 'named — the vial is hers'
    : state.won ? `out unseen — ${verdictFor(state.peak)}`
    : state.nearMiss ? 'near miss — she smelled you, not saw you'
    : 'the snow is quiet';
  state.numbersLine =
    `Level ${info.level} ${info.garden.name} · ${state.wind.name} wind, veers to ${state.wind.veerTo} · ` +
    `purse $${state.purse} · peak ${Math.round(state.current)}% · ${mood}`;
  state.footerLine =
    `${counts.gardens} gardens x ${counts.winds} winds = ${counts.levels} levels · ` +
    `${counts.medals} medals · 9 warden kinds · bot ${bot.unseen}/${counts.levels} unseen, worst peak ${bot.worstPeak.toFixed(1)}%`;
}
function step(dt) {
  if (state.caught || state.won) return;
  state.t += dt;
  const sprint = keys.has('Shift');
  const crouch = keys.has('c');
  const stance = sprint ? 'sprint' : crouch ? 'crouch' : 'walk';
  const speed = sprint ? 215 : crouch ? 82 : 145;
  let dx = (keys.has('d') || keys.has('ArrowRight') ? 1 : 0)
    - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0);
  let dy = (keys.has('s') || keys.has('ArrowDown') ? 1 : 0)
    - (keys.has('w') || keys.has('ArrowUp') ? 1 : 0);
  if (clickTarget && dx === 0 && dy === 0) {
    dx = clickTarget.x - state.player.x;
    dy = clickTarget.y - state.player.y;
    if (Math.hypot(dx, dy) < 8) { clickTarget = null; dx = dy = 0; }
  }
  const len = Math.hypot(dx, dy) || 1;
  if (dx || dy) {
    state.player.x += (dx / len) * speed * dt;
    state.player.y += (dy / len) * speed * dt;
    state.printClock += dt;
    if (state.printClock > 0.3) {
      state.printClock = 0;
      state.playerPrints.push({
        x: state.player.x, y: state.player.y + 22,
        a: Math.atan2(dy, dx), life: 1,
      });
      if (state.playerPrints.length > 22) state.playerPrints.shift();
      sfx.step();
    }
  }
  state.player.x = Math.max(30, Math.min(VIEW.w - 30, state.player.x));
  state.player.y = Math.max(VIEW.top + 46,
    Math.min(VIEW.h - VIEW.bottom - 26, state.player.y));
  state.player.hidden = COVER.some(([x, y, w, h]) =>
    state.player.x > x - 12 && state.player.x < x + w + 12 &&
    state.player.y > y - 12 && state.player.y < y + h + 30);
  for (const key of ['washed', 'masked', 'coated']) {
    if (state[key] > 0) state[key] -= dt;
  }
  updateWind(state.wind, dt, WINDS,
    () => sfx.veerWarn(), () => sfx.veer());
  state.plume = (state.washed > 0 || state.masked > 0)
    ? [] : plumePoints(state.player, state.wind, stance);
  for (const w of state.wardens) patrolWarden(w, state.t, dt);
  const before = state.nearMiss;
  updateDetection(state, dt);
  if (state.nearMiss && !before) sfx.sneeze();
  if (state.caught) sfx.caught();
  if (Math.hypot(state.player.x - 952, state.player.y - 150) < 46) {
    state.won = true;
    sfx.gate();
  }
  refreshLines();
}
state = newState();
refreshLines();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('keydown', (e) => {
  keys.add(e.key.length === 1 ? e.key.toLowerCase() : e.key);
  const toolIndex = TOOLS.findIndex((t) => t.key === e.key);
  if (toolIndex >= 0 && useTool(state, toolIndex)) {
    if (TOOLS[toolIndex].name === 'cedar smoke') sfx.sneeze();
    refreshLines();
  }
  if (e.key === 't' || e.key === 'T') {
    state.wind.clock = state.wind.veerEvery;
  }
  if (e.key === 'r' || e.key === 'R') { state = newState(); refreshLines(); }
  if (e.key === 'n' || e.key === 'N') {
    levelIndex = (levelIndex + 1) % 160;
    state = newState();
    refreshLines();
  }
});
addEventListener('keyup', (e) => {
  keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
});
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  clickTarget = {
    x: (e.clientX - rect.left) * (VIEW.w / rect.width),
    y: (e.clientY - rect.top) * (VIEW.h / rect.height),
  };
});
