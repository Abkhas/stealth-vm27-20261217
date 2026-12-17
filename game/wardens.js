// Nine warden kinds. A kind is read from its silhouette and the
// wash it lays on the snow, never from a label over the field.
export const WARDEN_KINDS = [
  { kind: 'Sniffer', coat: '#7a2e35', hat: 'tall', range: 300, arc: 0.62, smell: 1.25, forget: 9 },
  { kind: 'Watcher', coat: '#274156', hat: 'wide', range: 340, arc: 0.5, smell: 0.8, forget: 8 },
  { kind: 'Dozer', coat: '#5b4a68', hat: 'soft', range: 240, arc: 0.7, smell: 0.7, forget: 12 },
  { kind: 'Searcher', coat: '#8a5a1d', hat: 'tall', range: 320, arc: 0.58, smell: 1.1, forget: 6 },
  { kind: 'Lantern', coat: '#31572c', hat: 'wide', range: 360, arc: 0.46, smell: 0.75, forget: 8 },
  { kind: 'Houndkeeper', coat: '#6d3b47', hat: 'soft', range: 280, arc: 0.78, smell: 1.4, forget: 7 },
  { kind: 'Bellwarden', coat: '#3d348b', hat: 'tall', range: 310, arc: 0.55, smell: 0.95, forget: 10 },
  { kind: 'Frostguard', coat: '#38618c', hat: 'wide', range: 330, arc: 0.52, smell: 0.85, forget: 8 },
  { kind: 'Master Nose', coat: '#1d1d2b', hat: 'crown', range: 380, arc: 0.6, smell: 1.5, forget: 5 },
];
export function makeWardens(level) {
  const spots = [
    [300, 210], [560, 330], [780, 200], [460, 430], [860, 410], [180, 400],
  ];
  const count = 3 + (level % 4);
  return spots.slice(0, count).map(([x, y], i) => {
    const def = WARDEN_KINDS[(level + i * 3) % WARDEN_KINDS.length];
    return {
      ...def, x, y, homeX: x, homeY: y,
      facing: [0.4, 2.6, -2.2, 1.4, -0.7, 3.0][i],
      phase: i * 1.7, suspicion: 0, state: 'patrol',
      prints: [], stepClock: 0,
    };
  });
}
export function patrolWarden(w, t, dt) {
  if (w.state === 'hunt') return;
  const sway = Math.sin(t * 0.35 + w.phase);
  w.x = w.homeX + Math.sin(t * 0.22 + w.phase) * 46;
  w.y = w.homeY + Math.cos(t * 0.18 + w.phase) * 22;
  w.facing += sway * dt * 0.35;
  w.stepClock += dt;
  if (w.stepClock > 0.42) {
    w.stepClock = 0;
    w.prints.push({ x: w.x, y: w.y + 26, a: w.facing, life: 1 });
    if (w.prints.length > 14) w.prints.shift();
  }
  for (const p of w.prints) p.life -= dt * 0.05;
}
