// Dual detection: sight inside the wash, scent where the plume
// touches a warden. Suspicion rises in view and decays in view,
// so a near miss is a recovery you can plan around.
import { plumeStrengthAt } from './scent.js';
export function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d);
}
export function insideWash(w, x, y) {
  const d = Math.hypot(x - w.x, y - w.y);
  if (d > w.range) return 0;
  const bearing = Math.atan2(y - w.y, x - w.x);
  if (angleGap(bearing, w.facing) > w.arc) return 0;
  return 1 - d / w.range;
}
export function updateDetection(state, dt) {
  let peak = 0;
  for (const w of state.wardens) {
    const sight = insideWash(w, state.player.x, state.player.y);
    const scent = plumeStrengthAt(state.plume, w.x, w.y) * w.smell;
    const cover = state.player.hidden ? 0.25 : 1;
    const gain = Math.max(sight * 34, scent * 26) * cover;
    if (gain > 1) {
      w.suspicion = Math.min(100, w.suspicion + gain * dt);
      w.state = w.suspicion > 70 ? 'hunt' : 'wary';
    } else {
      w.suspicion = Math.max(0, w.suspicion - w.forget * dt);
      if (w.suspicion < 35) w.state = 'patrol';
    }
    if (w.state === 'hunt') {
      const dx = state.player.x - w.x, dy = state.player.y - w.y;
      const d = Math.hypot(dx, dy) || 1;
      w.x += (dx / d) * 62 * dt;
      w.y += (dy / d) * 62 * dt;
      w.facing = Math.atan2(dy, dx);
    }
    peak = Math.max(peak, w.suspicion);
  }
  state.peak = Math.max(state.peak, peak);
  state.current = peak;
  if (peak >= 100) state.caught = true;
  if (peak >= 70 && !state.nearMiss) state.nearMiss = true;
  return peak;
}
export function verdictFor(peak) {
  if (peak >= 100) return 'named';
  if (peak >= 70) return 'near miss';
  return 'never noticed';
}
