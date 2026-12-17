// The quiet floor. Snow is pale and matte; each warden's wash is
// a soft translucent stain with a clean edge. Nothing floats
// over the playfield: no labels, no chips, no percentages.
// Wardens are read by traces in the world: footprints behind
// them, a long shadow, and the wash opening from their feet.
// Every number lives in the bottom strip; one headline above.
export const VIEW = { w: 1024, h: 640, top: 56, bottom: 96 };
export const COVER = [
  [120, 300, 150, 34], [420, 190, 170, 34], [660, 470, 190, 34],
  [250, 500, 130, 30], [820, 300, 34, 150], [520, 380, 34, 130],
];
function wash(ctx, w) {
  const hot = w.suspicion > 70;
  for (let i = 5; i >= 1; i--) {
    const r = w.range * (0.82 + i * 0.045);
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + 18);
    ctx.arc(w.x, w.y + 18, r, w.facing - w.arc, w.facing + w.arc);
    ctx.closePath();
    ctx.fillStyle = hot
      ? `rgba(214,69,65,${0.075 * i})`
      : `rgba(232,164,65,${0.07 * i})`;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + 18);
  ctx.arc(w.x, w.y + 18, w.range * 0.86, w.facing - w.arc, w.facing + w.arc);
  ctx.closePath();
  ctx.strokeStyle = hot ? 'rgba(190,50,45,0.55)' : 'rgba(196,128,40,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
}
function footprints(ctx, prints, colour) {
  ctx.fillStyle = colour;
  for (const p of prints) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.globalAlpha = Math.max(0, p.life) * 0.5;
    ctx.beginPath();
    ctx.ellipse(-6, 0, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.ellipse(8, 5, 7, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
function warden(ctx, w) {
  ctx.fillStyle = 'rgba(70,90,120,0.28)';
  ctx.beginPath();
  ctx.ellipse(w.x + 34, w.y + 34, 52, 13, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = w.coat;
  ctx.beginPath();
  ctx.moveTo(w.x - 27, w.y + 34);
  ctx.quadraticCurveTo(w.x - 20, w.y - 34, w.x, w.y - 40);
  ctx.quadraticCurveTo(w.x + 20, w.y - 34, w.x + 27, w.y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(w.x, w.y - 46, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#23232e';
  if (w.hat === 'wide') ctx.fillRect(w.x - 26, w.y - 60, 52, 8);
  else if (w.hat === 'crown') {
    ctx.beginPath();
    ctx.moveTo(w.x - 16, w.y - 58);
    ctx.lineTo(w.x - 8, w.y - 76); ctx.lineTo(w.x, w.y - 60);
    ctx.lineTo(w.x + 9, w.y - 78); ctx.lineTo(w.x + 17, w.y - 58);
    ctx.closePath(); ctx.fill();
  } else ctx.fillRect(w.x - 13, w.y - 78, 26, 22);
  ctx.fillStyle = '#f4f7fa';
  ctx.beginPath();
  ctx.ellipse(w.x, w.y - 30, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const nx = w.x + Math.cos(w.facing) * 20;
  const ny = w.y - 44 + Math.sin(w.facing) * 8;
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(nx, ny, 5, 0, Math.PI * 2);
  ctx.fill();
}
function hedge(ctx, [x, y, w, h]) {
  ctx.fillStyle = 'rgba(70,90,120,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 12, y + h + 8, w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5d4b';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(x + 4, y - 7, w - 8, 16, 8);
  ctx.fill();
}
export function drawScene(ctx, state) {
  const { w: W, h: H, top, bottom } = VIEW;
  ctx.fillStyle = '#eef2f5';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(180,198,214,0.35)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % W, y = top + ((i * 97) % (H - top - bottom));
    ctx.beginPath();
    ctx.ellipse(x, y, 42, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const w of state.wardens) wash(ctx, w);
  for (const p of state.plume) {
    ctx.fillStyle = `rgba(150,90,180,${0.1 * p.strength})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const c of COVER) hedge(ctx, c);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(952, 150, 44, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(952, 150, 13, 0, Math.PI * 2);
  ctx.fill();
  for (const w of state.wardens) footprints(ctx, w.prints, '#9db4c6');
  footprints(ctx, state.playerPrints, '#7fa6b8');
  for (const w of state.wardens) warden(ctx, w);
  const p = state.player;
  ctx.fillStyle = 'rgba(70,90,120,0.3)';
  ctx.beginPath();
  ctx.ellipse(p.x + 18, p.y + 20, 30, 8, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0e7c7b';
  ctx.beginPath();
  ctx.moveTo(p.x - 17, p.y + 24);
  ctx.quadraticCurveTo(p.x, p.y - 30, p.x + 17, p.y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 28, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(p.x + 15, p.y - 4, 7, 0, Math.PI * 2);
  ctx.fill();
  drawStrips(ctx, state);
}
function drawStrips(ctx, state) {
  const { w: W, h: H, bottom } = VIEW;
  ctx.fillStyle = '#17202b';
  ctx.fillRect(0, 0, W, VIEW.top);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.headline, 22, 37);
  ctx.fillStyle = '#17202b';
  ctx.fillRect(0, H - bottom, W, bottom);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(state.decisionLine, 22, H - bottom + 28);
  ctx.fillStyle = '#dfe8ef';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(state.numbersLine, 22, H - bottom + 56);
  ctx.fillStyle = '#9fb4c4';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.footerLine, 22, H - bottom + 80);
}
