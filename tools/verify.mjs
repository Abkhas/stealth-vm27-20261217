// Verify counts, wash rules and the bot campaign from the data.
import { campaignCounts, levelAt } from '../game/campaign.js';
import { WARDEN_KINDS, makeWardens } from '../game/wardens.js';
import { insideWash, verdictFor } from '../game/detection.js';
import { TOOLS } from '../game/tools.js';
import { solveCampaign } from '../game/bot.js';

const counts = campaignCounts();
const bot = solveCampaign();
console.log('counts', counts);
console.log('warden kinds', WARDEN_KINDS.length,
  WARDEN_KINDS.map((w) => w.kind).join(', '));
console.log('tools', TOOLS.map((t) => `${t.name} $${t.price}`).join(', '));
console.log('level 65', levelAt(64));
console.log('bot', bot);
const w = makeWardens(64)[0];
const ahead = insideWash(w,
  w.x + Math.cos(w.facing) * 60, w.y + Math.sin(w.facing) * 60);
const behind = insideWash(w,
  w.x - Math.cos(w.facing) * 60, w.y - Math.sin(w.facing) * 60);
console.log('wash ahead/behind', ahead.toFixed(2), behind.toFixed(2));
console.log('verdicts', verdictFor(40), '/', verdictFor(87), '/',
  verdictFor(100));
if (counts.levels !== 160 || bot.unseen !== 160) process.exit(1);
if (!(ahead > 0 && behind === 0)) process.exit(1);
console.log('verify ok');
