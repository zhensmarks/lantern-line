// The gloamlings' turn: close on the nearest warden by the cheapest walk,
// then strike whatever is in reach. One call acts for one unit.

import { reachable, stepsBetween, tileAt } from './terrain.js';
import { resolveAttack } from './combat.js';

export function takeEnemyTurn(battle, unit) {
  if (!unit || !unit.alive) return true;
  const foes = battle.units.filter((u) => u.alive && u.side === 'player');
  if (foes.length === 0) return true;

  let best = foes[0];
  let bestDist = stepsBetween(unit, best);
  for (const f of foes) {
    const d = stepsBetween(unit, f);
    if (d < bestDist) {
      best = f;
      bestDist = d;
    }
  }

  if (!unit.hasMoved) {
    const reach = reachable(battle.map, battle.units, unit);
    let target = null;
    let targetScore = Infinity;
    for (const [key, cost] of reach) {
      const x = key % battle.map.cols;
      const y = Math.floor(key / battle.map.cols);
      const dist = Math.abs(x - best.x) + Math.abs(y - best.y);
      // Prefer closing the distance; break ties by cheaper ground and by
      // standing beside a bramble rather than in the open.
      const cover = tileAt(battle.map, x, y)?.id === 'bramble' ? -0.2 : 0;
      const score = dist + cost * 0.15 + cover;
      if (score < targetScore) {
        targetScore = score;
        target = { x, y };
      }
    }
    if (target && (target.x !== unit.x || target.y !== unit.y)) {
      unit.x = target.x;
      unit.y = target.y;
      battle.log.push({ kind: 'info', text: `${unit.name} crept to (${unit.x}, ${unit.y})` });
    }
    unit.hasMoved = true;
  }

  const adjacent = foes.filter((f) => stepsBetween(unit, f) <= unit.range);
  if (adjacent.length > 0 && !unit.hasActed) {
    const pick = adjacent.sort((a, b) => a.hp - b.hp)[0];
    if (unit.cls === 'brute') {
      const before = pick.hp;
      unit.dmg += 2;
      resolveAttack(battle, unit, pick);
      unit.dmg -= 2;
      if (before !== pick.hp) battle.log.push({ kind: 'info', text: `${unit.name} slams the ground.` });
    } else {
      resolveAttack(battle, unit, pick);
    }
    unit.hasActed = true;
  }

  battle.selected = null;
  battle.reach = new Map();
  battle.checkEnd();
  return true;
}
