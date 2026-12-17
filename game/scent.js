// The stolen vial trails scent downwind. The wind veers on a
// timer; a chime warns first, then every wash swings with it.
export function makeWind(wind) {
  return { ...wind, clock: 0, veerEvery: 18, warned: false };
}
export function updateWind(wind, dt, winds, onWarn, onVeer) {
  wind.clock += dt;
  if (!wind.warned && wind.clock > wind.veerEvery - 2) {
    wind.warned = true;
    if (onWarn) onWarn(wind);
  }
  if (wind.clock >= wind.veerEvery) {
    const next = winds.find((w) => w.name === wind.veerTo) || winds[0];
    Object.assign(wind, next, { clock: 0, warned: false });
    if (onVeer) onVeer(wind);
  }
  return wind;
}
export function plumePoints(player, wind, stance) {
  const reach = stance === 'sprint' ? 210 : stance === 'crouch' ? 90 : 150;
  const width = stance === 'sprint' ? 46 : stance === 'crouch' ? 18 : 32;
  const pts = [];
  for (let i = 1; i <= 9; i++) {
    const f = i / 9;
    pts.push({
      x: player.x + wind.dx * reach * f + Math.sin(f * 5) * width * f * 0.4,
      y: player.y + wind.dy * reach * f + Math.cos(f * 4) * width * f * 0.4,
      r: 8 + width * f, strength: 1 - f * 0.75,
    });
  }
  return pts;
}
export function plumeStrengthAt(plume, x, y) {
  let best = 0;
  for (const p of plume) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < p.r) best = Math.max(best, p.strength * (1 - d / p.r));
  }
  return best;
}
