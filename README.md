# THE SNOW REMEMBERS EVERY STEP

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm27-20261217/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm27-20261217/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**The floor is snow, pale and quiet. Each warden lays a soft
wash of scent on it — washed snow is unsafe snow. Nothing
floats over the garden: no labels, no chips, no percentages.
You read the wardens by their footprints, their long shadows,
and the wash opening from their feet.**

A top-down stealth game in the winter perfume gardens: **40
gardens x 4 winds = 160 levels, 10 districts, 9 warden kinds,
480 medals, 720 warden shifts, 1,436 hides, $64,320 of vials**
(summed from the campaign data by `tools/verify.mjs`, never
typed twice). Detection is dual: sight inside the wash, and
scent where your stolen vial's plume — trailing downwind —
touches a warden before the wash sees you. Suspicion rises in
the wash and decays in view outside it, so a near miss is a
recovery you can plan around, and the watch hunts the scent
ghost where the plume says you are. The wind **veers on a
timer** with a chime warning and every wash swings with it.
All numbers live in one bottom strip under one headline.

In level 65, Camphor Garden 17 in a North wind, you carry the
**$500 vial** with an $84 purse: **sprint Sable Vane's wash
edge for 4s** free, **wash for $16** and lose the medal, or
**cedar smoke for $22** so they sneeze and search 2s longer
after. Caught at 100%, the vial is **Sable Vane's** — the
Master Nose names it in 2.2 seconds. Nine warden kinds wash
differently: Sniffers smell farthest, Watchers hold a narrow
wash, Dozers wake on a sneeze, Searchers forget slowest.
Six priced tools each carry a loss: wash $16, cedar $22,
onion $28, rose water $35, borrowed coat $44, fountain key
$55. Peaking at 70–99% is a near miss — *she smelled you, not
saw you*, a sneeze sounds and the watch turns wary; under 70%
is *never noticed* and earns the third medal. A headless bot
searching sprint / walk / crouch / wash / cedar / wait-for-veer
per wash crossing finishes **all 160 levels never noticed**,
worst peak 65.9% — measured by `tools/verify.mjs`, not
claimed. Sneezes, snow footsteps and the veer chime are
synthesized in code.

Play: WASD or arrows move, Shift sprint (plume widens), C
crouch (plume thins), 1–6 tools, T next wind, N next level,
R retry, click to step. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build.
Verify counts, wash rules and the bot campaign with
`node tools/verify.mjs`; re-render the screenshots with
`python3 tools/render-screenshots.py`.
