// The battle as a state machine: whose turn it is, what the player has
// selected, what a click means, and when the field is won or lost.

import { buildMap, reachable, stepsBetween, tilesInRange, occupantAt, tileAt } from './terrain.js';
import { roster } from './units.js';
import { previewAttack, resolveAttack, emberPot, mend, bulwark } from './combat.js';
import { takeEnemyTurn } from './ai.js';

export function createBattle() {
  const map = buildMap();
  const units = roster();
  const battle = {
    screen: 'title',
    map,
    units,
    round: 1,
    order: [],
    turn: 0,
    active: null,
    selected: null,
    reach: new Map(),
    mode: 'move',
    log: [],
    fx: [],
    hover: null,
    preview: null,
    enemyTimer: 0,
    now: 0,
    abilityArmed: false,

    begin() {
      battle.screen = 'battle';
      battle.round = 1;
      battle.order = units.slice().sort((a, b) => b.init - a.init || a.id.localeCompare(b.id)).map((u) => u.id);
      battle.turn = -1;
      battle.log = [{ kind: 'info', text: 'The gloamlings come over the sea-wall. Hold the lantern line.' }];
      battle.fx = [];
      beginNextTurn();
    },

    unitById(id) {
      return battle.units.find((u) => u.id === id) ?? null;
    },

    livingOrder() {
      return battle.order.map((id) => battle.unitById(id)).filter((u) => u && u.alive);
    },

    select(unit) {
      battle.selected = unit;
      battle.mode = 'move';
      battle.abilityArmed = false;
      battle.reach = unit && unit.side === 'player' && !unit.hasMoved ? reachable(map, battle.units, unit) : new Map();
      battle.preview = null;
    },

    // What a click on a board tile does, in the order the rules allow it.
    clickTile(x, y) {
      if (battle.screen !== 'battle' || !battle.active || battle.active.side !== 'player') return;
      const active = battle.active;
      const target = occupantAt(battle.units, x, y);

      if (battle.abilityArmed) {
        battle.castAt(x, y);
        return;
      }
      if (target && target.side === 'enemy' && !active.hasActed && stepsBetween(active, target) <= active.range) {
        battle.attack(active, target);
        return;
      }
      if (target && target.side === 'player' && target !== active) {
        battle.select(target === active ? active : target);
        return;
      }
      if (!active.hasMoved && battle.reach.has(y * map.cols + x)) {
        active.x = x;
        active.y = y;
        active.hasMoved = true;
        battle.reach = new Map();
        battle.mode = 'move';
        battle.log.push({ kind: 'move', text: `${active.name} moved to (${x}, ${y})` });
        return;
      }
      if (target === active) battle.select(active);
    },

    attack(attacker, target) {
      const result = resolveAttack(battle, attacker, target);
      battle.fx.push({ x: target.x, y: target.y, text: result.hit ? `-${result.dmg}` : 'miss', kind: result.hit ? 'hit' : 'miss', at: battle.now });
      attacker.hasActed = true;
      battle.active = attacker;
      battle.select(attacker);
      battle.checkEnd();
    },

    castAt(x, y) {
      const active = battle.active;
      if (!active || active.hasActed) return;
      if (active.cls === 'ember') {
        emitTargets(battle);
        const res = emberPot(battle, active, x, y);
        if (res.caught === 0) {
          battle.abilityArmed = false;
          return;
        }
        battle.fx.push({ x, y, text: 'scorch', kind: 'ability', at: battle.now });
      } else if (active.cls === 'tinker') {
        const ally = occupantAt(battle.units, x, y);
        if (!ally || ally.side !== active.side || stepsBetween(active, ally) > active.range) return;
        mend(battle, active, ally);
        battle.fx.push({ x, y, text: '+7', kind: 'heal', at: battle.now });
      } else if (active.cls === 'warden') {
        if (stepsBetween(active, { x, y }) > 0) return;
        bulwark(battle, active);
        battle.fx.push({ x: active.x, y: active.y, text: 'braced', kind: 'heal', at: battle.now });
      }
      active.hasActed = true;
      battle.abilityArmed = false;
      battle.checkEnd();
    },

    armAbility() {
      const active = battle.active;
      if (!active || active.side !== 'player' || active.hasActed) return;
      if (active.cls === 'ember' && active.cooldown > 0) return;
      battle.abilityArmed = !battle.abilityArmed;
    },

    hoverTile(x, y) {
      battle.hover = { x, y };
      const active = battle.active;
      battle.preview = null;
      if (!active || active.side !== 'player') return;
      const target = occupantAt(battle.units, x, y);
      if (target && target.side === 'enemy' && stepsBetween(active, target) <= active.range) {
        battle.preview = { target, ...previewAttack(map, active, target) };
      }
    },

    endTurn() {
      if (battle.screen !== 'battle') return;
      const active = battle.active;
      if (!active) return;
      if (active.side === 'player') {
        battle.log.push({ kind: 'info', text: `— ${active.name} holds —` });
      }
      beginNextTurn();
    },

    checkEnd() {
      const foes = battle.units.filter((u) => u.alive && u.side === 'enemy');
      const allies = battle.units.filter((u) => u.alive && u.side === 'player');
      if (foes.length === 0) {
        battle.screen = 'victory';
        battle.log.push({ kind: 'kill', text: 'The sea-wall holds. Every gloamling is down.' });
      } else if (allies.length === 0) {
        battle.screen = 'defeat';
        battle.log.push({ kind: 'miss', text: 'The lantern line breaks.' });
      }
    },

    tick(dt) {
      battle.now += dt * 1000;
      battle.fx = battle.fx.filter((f) => battle.now - f.at < 1600);
      if (battle.screen === 'battle' && battle.active && battle.active.side === 'enemy') {
        battle.enemyTimer -= dt;
        if (battle.enemyTimer <= 0) {
          const done = takeEnemyTurn(battle, battle.active);
          if (done) beginNextTurn();
        }
      }
    },
  };

  function beginNextTurn() {
    let guard = 0;
    do {
      battle.turn += 1;
      if (battle.turn >= battle.order.length) {
        battle.turn = 0;
        battle.round += 1;
        for (const u of battle.units) {
          if (u.cooldown > 0) u.cooldown -= 1;
        }
      }
      battle.active = battle.unitById(battle.order[battle.turn]);
      guard += 1;
    } while ((!battle.active || !battle.active.alive) && guard < 60);

    const active = battle.active;
    if (!active) return;
    active.hasMoved = false;
    active.hasActed = false;
    active.guard = active.cls === 'warden' && active.guard > 0 ? active.guard : 0;
    battle.abilityArmed = false;
    battle.selected = active.side === 'player' ? active : null;
    battle.reach = active.side === 'player' ? reachable(battle.map, battle.units, active) : new Map();
    battle.preview = null;
    if (active.side === 'enemy') {
      battle.enemyTimer = 0.75;
      battle.log.push({ kind: 'info', text: `${active.name} stirs.` });
    }
  }

  return battle;
}

function emitTargets(battle) {
  battle.log.push({ kind: 'info', text: `${battle.active.name} readies the ember pot — pick a tile.` });
}
