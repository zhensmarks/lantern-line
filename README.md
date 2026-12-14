# lantern-line

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/zhensmarks/lantern-line/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/zhensmarks/lantern-line/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A turn-based skirmish on a hand-drawn tile board: three wardens hold the Embermere sea-wall against a gloamling raiding party, one initiative slot at a time.

## The skirmish

Ten by eight tiles of grass, old stones, bramble, high ground and the impassable mere. Six combatants share one initiative order — the Tinker is quickest, the Gloam Brute slowest — and each takes one move and one action when its slot comes round.

- **Warden** — 20 HP, move 4, melee. **Bulwark** braces itself and every neighbour (+3 against the next blows).
- **Emberthrower** — 13 HP, move 3, range 3. **Ember pot** scatters fire over a tile and the four around it.
- **Tinker** — 15 HP, move 4, range 2. **Mend** repairs an ally for 7.
- **Gloamling** — 10 HP, quick, hunts the nearest warden.
- **Gloam Brute** — 24 HP, slow, and its slam hits harder than its stance suggests.

Positioning is the game: bramble between shooter and target costs 20% to hit, high ground gives the shooter +10% and the defender −15%, and the mere forces the long way round. Hover a foe to see the strike preview — chance, damage, and whether the blow finishes it; the field log says why a shot missed.

Win by clearing the raiders, lose when the last warden falls. `R` refights the skirmish.

## Run it

```sh
node serve.ts                 # then open http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

The game is static files under `game/` — no build step, no network request, no external asset. Every figure and tile is drawn by the game's own code.

## Layout

```
game/index.html          one canvas, one module script
game/src/main.js         boot, frame loop, screenshot poses
game/src/state.js        the battle state machine: turns, clicks, victory
game/src/terrain.js      the map, movement costs and the path search
game/src/units.js        classes, stats and the unit silhouettes
game/src/combat.js       hit chance, cover, damage preview, abilities
game/src/ai.js           the gloamlings' turn
game/src/render.js       board, overlays, turn order, unit card, log
game/src/input.js        pointer and keyboard bindings
game/src/audio.js        synthesised clicks and chimes (WebAudio)
screenshots/             three renders taken from the game itself
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=kzwr97mw&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
