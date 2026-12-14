// Combat maths: the chance a strike lands, how much it hurts, and the lines
// the field log keeps. Everything the preview shows comes from here, so the
// card and the result can never disagree.

import { brambleBetween, tileAt, stepsBetween } from './terrain.js';

// Cover and height are the whole of it: bramble between the two breaks the
// line, high ground steadies the shooter and shelters the target.
export function hitChance(map, attacker, target) {
  let chance = attacker.acc;
  const from = tileAt(map, attacker.x, attacker.y);
  const to = tileAt(map, target.x, target.y);
  if (from?.high) chance += 10;
  if (to?.high) chance -= 15;
  if (brambleBetween(map, attacker, target)) chance -= 20;
  return Math.max(35, Math.min(99, Math.round(chance)));
}

export function previewAttack(map, attacker, target) {
  const chance = hitChance(map, attacker, target);
  const dmg = Math.max(1, attacker.dmg - (target.guard ?? 0));
  return { chance, dmg, lethal: dmg >= target.hp, guard: target.guard ?? 0 };
}

export function attackReason(map, attacker, target) {
  const reasons = [];
  if (tileAt(map, attacker.x, attacker.y)?.high) reasons.push('firing from high ground');
  if (tileAt(map, target.x, target.y)?.high) reasons.push('they hold the high ground');
  if (brambleBetween(map, attacker, target)) reasons.push('bramble broke the line');
  return reasons.length > 0 ? reasons.join(', ') : 'clean line';
}

// Returns the line it wrote to the log and whether the blow landed.
export function resolveAttack(state, attacker, target) {
  const { chance, dmg } = previewAttack(state.map, attacker, target);
  const roll = Math.floor(Math.random() * 100) + 1;
  const hit = roll <= chance;
  const who = attacker.side === 'player' ? attacker.name : target.name;
  if (!hit) {
    const line = `${attacker.name} struck at ${target.name} — missed (${chance}%, ${attackReason(state.map, attacker, target)})`;
    state.log.push({ kind: 'miss', text: line });
    return { hit: false, line, chance };
  }
  target.hp = Math.max(0, target.hp - dmg);
  const killed = target.hp === 0;
  if (killed) target.alive = false;
  const verb = attacker.cls === 'ember' ? 'seared' : attacker.cls === 'tinker' ? 'snapped at' : 'struck';
  const line = killed
    ? `${attacker.name} ${verb} ${target.name} for ${dmg} — it falls`
    : `${attacker.name} ${verb} ${target.name} for ${dmg} (${target.hp}/${target.maxHp} left)`;
  state.log.push({ kind: killed ? 'kill' : 'hit', text: line });
  void who;
  return { hit: true, killed, dmg, line, chance };
}

export function rollDamage(base, guard = 0) {
  return Math.max(1, base - guard);
}

export function emberPot(state, caster, tx, ty) {
  const caught = [];
  for (const u of state.units) {
    if (!u.alive || u.side === caster.side) continue;
    if (Math.abs(u.x - tx) + Math.abs(u.y - ty) <= 1) caught.push(u);
  }
  if (caught.length === 0) return { caught: 0 };
  for (const u of caught) {
    const dmg = rollDamage(6, u.guard);
    u.hp = Math.max(0, u.hp - dmg);
    if (u.hp === 0) u.alive = false;
  }
  state.log.push({
    kind: 'ability',
    text: `${caster.name} lobbed an ember pot into (${tx}, ${ty}) — ${caught.length} caught, ${caught.map((u) => `${u.name} ${u.hp}/${u.maxHp}`).join(', ')}`,
  });
  return { caught: caught.length };
}

export function mend(state, healer, ally) {
  const healed = Math.min(7, ally.maxHp - ally.hp);
  ally.hp += healed;
  state.log.push({ kind: 'ability', text: `${healer.name} mended ${ally.name} for ${healed} (${ally.hp}/${ally.maxHp})` });
  return healed;
}

export function bulwark(state, warden) {
  const braced = state.units.filter(
    (u) => u.alive && u.side === warden.side && stepsBetween(u, warden) <= 1,
  );
  for (const u of braced) u.guard = 3;
  state.log.push({ kind: 'ability', text: `${warden.name} raised the bulwark — ${braced.map((u) => u.name).join(' and ')} braced (+3)` });
  return braced.length;
}
