// Everything on screen: the tile board and its overlays, the units, the turn
// order, the unit card, the field log and the banners between phases.

import { drawUnit, CLASSES } from './units.js';
import { stepsBetween, tilesInRange } from './terrain.js';

export const VIEW = { w: 1280, h: 820 };
const BOARD = { x: 48, y: 168 };
const PANEL = { x: 676, w: 556 };
const TILE = 60;
const CREAM = '#f6efe2';
const GOLD = '#f2b45c';
const MINT = '#7ce7c4';
const ROSE = '#ef6f63';
const INK = '#0b0f1c';

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function tileRect(x, y) {
  return { x: BOARD.x + x * TILE, y: BOARD.y + y * TILE, w: TILE, h: TILE };
}

export function boardPoint(px, py) {
  const x = Math.floor((px - BOARD.x) / TILE);
  const y = Math.floor((py - BOARD.y) / TILE);
  if (x < 0 || y < 0 || x >= 10 || y >= 8) return null;
  return { x, y };
}

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function drawTile(ctx, t, t2, hovered) {
  const { x, y } = tileRect(t.x, t.y);
  const r = hash(t.x, t.y);
  ctx.fillStyle = t.c;
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = t.c2;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(x, y, TILE, 3);
  ctx.globalAlpha = 1;

  if (t.id === 'grass') {
    ctx.strokeStyle = '#6d9155';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      const gx = x + 8 + ((r * 40 + i * 11) % 44);
      const gy = y + 14 + ((r * 30 + i * 13) % 34);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 2, gy - 6);
      ctx.stroke();
    }
    if (r > 0.72) {
      ctx.fillStyle = '#e0c56a';
      ctx.beginPath();
      ctx.arc(x + 20 + r * 20, y + 34, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (t.id === 'road') {
    ctx.strokeStyle = '#575145';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
    ctx.fillStyle = '#8c8574';
    for (let i = 0; i < 3; i++) {
      const sx = x + 10 + ((r * 30 + i * 17) % 38);
      const sy = y + 12 + ((r * 22 + i * 19) % 34);
      ctx.fillRect(sx, sy, 6 + i * 2, 3);
    }
  } else if (t.id === 'bramble') {
    ctx.fillStyle = '#2a3a26';
    for (let i = 0; i < 4; i++) {
      const cx = x + 12 + ((r * 34 + i * 9) % 34);
      const cy = y + 14 + ((r * 26 + i * 14) % 32);
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#5a7a4a';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) {
      const bx = x + 6 + ((r * 40 + i * 13) % 48);
      const by = y + 10 + ((r * 40 + i * 7) % 42);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 6, by - 5);
      ctx.stroke();
    }
  } else if (t.id === 'high') {
    ctx.fillStyle = '#6b5c3f';
    ctx.fillRect(x, y + TILE - 8, TILE, 8);
    ctx.fillStyle = '#8d7c58';
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 10);
    ctx.strokeStyle = '#a99a72';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 12);
    ctx.lineTo(x + TILE - 10, y + 12);
    ctx.stroke();
    ctx.fillStyle = '#5d4f36';
    ctx.fillRect(x + 8, y + TILE - 14, 10, 6);
  } else if (t.id === 'water') {
    ctx.fillStyle = '#1b3742';
    ctx.fillRect(x, y, TILE, TILE);
    ctx.strokeStyle = '#4a8b94';
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      const wy = y + 16 + i * 15 + r * 6;
      ctx.beginPath();
      ctx.moveTo(x + 6, wy);
      ctx.quadraticCurveTo(x + TILE / 2, wy - 4, x + TILE - 6, wy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  ctx.strokeStyle = 'rgba(10,14,22,0.22)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

  if (hovered) {
    ctx.strokeStyle = 'rgba(246,239,226,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2);
  }
}

function overlayTile(ctx, x, y, color, dash) {
  const r = tileRect(x, y);
  ctx.save();
  ctx.fillStyle = color.fill;
  ctx.fillRect(r.x, r.y, TILE, TILE);
  ctx.strokeStyle = color.line;
  ctx.lineWidth = 1.6;
  if (dash) ctx.setLineDash([5, 4]);
  ctx.strokeRect(r.x + 1.5, r.y + 1.5, TILE - 3, TILE - 3);
  ctx.restore();
}

// The sea-wall the skirmish is named for: a crenellated parapet along the top
// of the board, with the mere below it.
function drawSeaWall(ctx, t) {
  const x0 = BOARD.x - 8;
  const w = TILE * 10 + 16;
  const y = BOARD.y - 20;
  ctx.save();
  ctx.fillStyle = '#5b5548';
  ctx.fillRect(x0, y, w, 20);
  ctx.fillStyle = '#6f6857';
  for (let x = x0 + 4; x < x0 + w - 8; x += 26) {
    ctx.fillRect(x, y - 8, 15, 10);
  }
  ctx.fillStyle = 'rgba(10,14,22,0.35)';
  ctx.fillRect(x0, y + 16, w, 6);
  ctx.strokeStyle = 'rgba(246,239,226,0.10)';
  ctx.lineWidth = 1;
  for (let x = x0 + 30; x < x0 + w; x += 52) {
    ctx.beginPath();
    ctx.moveTo(x, y + 2);
    ctx.lineTo(x, y + 16);
    ctx.stroke();
  }
  ctx.restore();
  void t;
}

export function drawBoard(ctx, battle, t) {
  const active = battle.active;
  const hover = battle.hover;
  drawSeaWall(ctx, t);

  // ground first
  for (const tile of battle.map.tiles) {
    const hovered = hover && hover.x === tile.x && hover.y === tile.y;
    drawTile(ctx, tile, t, hovered);
  }

  // reach first, then the strike ring over it, so neither hides the board
  if (active && active.side === 'player') {
    for (const [key] of battle.reach) {
      const x = key % 10;
      const y = Math.floor(key / 10);
      overlayTile(ctx, x, y, { fill: 'rgba(124,231,196,0.20)', line: 'rgba(124,231,196,0.55)' }, false);
    }
    if (!battle.abilityArmed) {
      for (const p of tilesInRange(battle.map, active, active.range)) {
        const r = tileRect(p.x, p.y);
        ctx.save();
        ctx.fillStyle = 'rgba(239,111,99,0.16)';
        ctx.fillRect(r.x, r.y, TILE, TILE);
        ctx.strokeStyle = 'rgba(255,138,127,0.85)';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 2, r.y + 2, TILE - 4, TILE - 4);
        ctx.strokeStyle = 'rgba(255,138,127,0.9)';
        ctx.lineWidth = 3;
        const c = 9;
        ctx.beginPath();
        ctx.moveTo(r.x + 2, r.y + 2 + c);
        ctx.lineTo(r.x + 2, r.y + 2);
        ctx.lineTo(r.x + 2 + c, r.y + 2);
        ctx.moveTo(r.x + TILE - 2 - c, r.y + 2);
        ctx.lineTo(r.x + TILE - 2, r.y + 2);
        ctx.lineTo(r.x + TILE - 2, r.y + 2 + c);
        ctx.moveTo(r.x + 2, r.y + TILE - 2 - c);
        ctx.lineTo(r.x + 2, r.y + TILE - 2);
        ctx.lineTo(r.x + 2 + c, r.y + TILE - 2);
        ctx.moveTo(r.x + TILE - 2 - c, r.y + TILE - 2);
        ctx.lineTo(r.x + TILE - 2, r.y + TILE - 2);
        ctx.lineTo(r.x + TILE - 2, r.y + TILE - 2 - c);
        ctx.stroke();
        ctx.restore();
      }
      for (const foe of battle.units) {
        if (foe.alive && foe.side === 'enemy' && stepsBetween(active, foe) <= active.range) {
          const r = tileRect(foe.x, foe.y);
          ctx.save();
          ctx.strokeStyle = ROSE;
          ctx.lineWidth = 3;
          const c = 12;
          ctx.beginPath();
          ctx.moveTo(r.x + 4, r.y + 4 + c);
          ctx.lineTo(r.x + 4, r.y + 4);
          ctx.lineTo(r.x + 4 + c, r.y + 4);
          ctx.moveTo(r.x + TILE - 4 - c, r.y + 4);
          ctx.lineTo(r.x + TILE - 4, r.y + 4);
          ctx.lineTo(r.x + TILE - 4, r.y + 4 + c);
          ctx.moveTo(r.x + 4, r.y + TILE - 4 - c);
          ctx.lineTo(r.x + 4, r.y + TILE - 4);
          ctx.lineTo(r.x + 4 + c, r.y + TILE - 4);
          ctx.moveTo(r.x + TILE - 4 - c, r.y + TILE - 4);
          ctx.lineTo(r.x + TILE - 4, r.y + TILE - 4);
          ctx.lineTo(r.x + TILE - 4, r.y + TILE - 4 - c);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    if (battle.abilityArmed) {
      for (const p of battlefieldAbilityTiles(battle, active)) {
        overlayTile(ctx, p.x, p.y, { fill: 'rgba(242,180,92,0.18)', line: 'rgba(242,180,92,0.8)' }, true);
      }
    }
  }

  // units, sorted so the lower rows draw in front
  const ordered = battle.units.filter((u) => u.alive).slice().sort((a, b) => a.y - b.y || a.x - b.x);
  for (const u of ordered) {
    const r = tileRect(u.x, u.y);
    const cx = r.x + TILE / 2;
    const feet = r.y + TILE - 8;
    if (u === active) {
      ctx.save();
      const pulse = 1 + Math.sin(t * 0.006) * 0.06;
      ctx.strokeStyle = u.side === 'player' ? 'rgba(242,180,92,0.9)' : 'rgba(239,111,99,0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, feet + 2, 24 * pulse, 9 * pulse, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawUnit(ctx, u, cx, feet, 1.15, t, u === battle.selected);
  }

  // floating numbers
  for (const f of battle.fx) {
    const age = (battle.now - f.at) / 1600;
    const r = tileRect(f.x, f.y);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age);
    ctx.font = '700 20px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = f.kind === 'hit' ? ROSE : f.kind === 'heal' ? MINT : GOLD;
    ctx.fillText(f.text, r.x + TILE / 2, r.y + 22 - age * 26);
    ctx.restore();
  }
}

function battlefieldAbilityTiles(battle, unit) {
  if (unit.cls === 'ember') {
    return battle.map.tiles.filter((t) => t.pass).map((t) => ({ x: t.x, y: t.y }));
  }
  if (unit.cls === 'tinker') {
    return battle.units
      .filter((u) => u.alive && u.side === 'player' && stepsBetween(u, unit) <= unit.range)
      .map((u) => ({ x: u.x, y: u.y }));
  }
  return [{ x: unit.x, y: unit.y }];
}

function drawHeader(ctx, battle) {
  ctx.save();
  ctx.fillStyle = GOLD;
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillText('THE LANTERN LINE', 48, 44);
  ctx.fillStyle = CREAM;
  ctx.font = '600 30px Georgia, serif';
  ctx.fillText('Embermere sea-wall', 48, 78);
  ctx.fillStyle = 'rgba(246,239,226,0.5)';
  ctx.font = '400 14px Georgia, serif';
  ctx.fillText('a skirmish in six turns of the tide', 48, 100);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(246,239,226,0.55)';
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText('ROUND', VIEW.w - 82, 46);
  ctx.fillStyle = CREAM;
  ctx.font = '700 26px Verdana, sans-serif';
  ctx.fillText(String(battle.round), VIEW.w - 82, 76);
  ctx.textAlign = 'right';
  ctx.restore();
}

function drawTurnOrder(ctx, battle, t) {
  const x = PANEL.x;
  const y = 120;
  ctx.save();
  ctx.fillStyle = 'rgba(246,239,226,0.55)';
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText('TURN ORDER', x, y - 10);
  const living = battle.livingOrder();
  const startIdx = Math.max(0, living.findIndex((u) => u === battle.active));
  const shown = living.slice(startIdx, startIdx + 6);
  shown.forEach((u, i) => {
    const cx = x + 22 + i * 62;
    const cy = y + 26;
    const mine = u === battle.active;
    ctx.beginPath();
    ctx.arc(cx, cy, mine ? 23 : 18, 0, Math.PI * 2);
    ctx.fillStyle = mine ? 'rgba(242,180,92,0.20)' : 'rgba(246,239,226,0.06)';
    ctx.fill();
    ctx.strokeStyle = mine ? GOLD : u.side === 'player' ? 'rgba(124,231,196,0.65)' : 'rgba(239,111,99,0.6)';
    ctx.lineWidth = mine ? 2.6 : 1.8;
    ctx.stroke();
    ctx.fillStyle = u.side === 'player' ? MINT : ROSE;
    ctx.font = '700 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(u.name.slice(0, 2).toUpperCase(), cx, cy + 5);
    ctx.fillStyle = 'rgba(246,239,226,0.55)';
    ctx.font = '400 10px Verdana, sans-serif';
    ctx.fillText(u.side === 'player' ? 'you' : 'foe', cx, cy + 38);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, back = 'rgba(246,239,226,0.12)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(4, w * frac), h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function drawUnitCard(ctx, battle) {
  const x = PANEL.x;
  const y = 210;
  const w = PANEL.w;
  const h = 250;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(246,239,226,0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,239,226,0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const u = battle.selected ?? battle.active;
  if (!u) return;
  const c = CLASSES[u.cls];
  ctx.fillStyle = GOLD;
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText(u.side === 'player' ? 'YOUR UNIT' : 'ENEMY', x + 22, y + 32);
  ctx.fillStyle = CREAM;
  ctx.font = '600 26px Georgia, serif';
  ctx.fillText(u.name, x + 22, y + 66);
  ctx.fillStyle = 'rgba(246,239,226,0.55)';
  ctx.font = '400 13px Georgia, serif';
  wrapText(ctx, c.blurb, x + 22, y + 92, w - 44, 18);

  ctx.fillStyle = 'rgba(246,239,226,0.6)';
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText('HEALTH', x + 22, y + 140);
  bar(ctx, x + 22, y + 148, 260, 12, u.hp / u.maxHp, u.side === 'player' ? MINT : ROSE);
  ctx.fillStyle = CREAM;
  ctx.font = '700 14px Verdana, sans-serif';
  ctx.fillText(`${u.hp} / ${u.maxHp}`, x + 296, y + 160);
  if (u.guard > 0) {
    ctx.fillStyle = MINT;
    ctx.font = '600 12px Verdana, sans-serif';
    ctx.fillText(`braced +${u.guard}`, x + 400, y + 160);
  }

  const stats = [
    ['MOVE', u.hasMoved ? 'spent' : `${u.move} tiles`],
    ['RANGE', `${u.range}`],
    ['DAMAGE', `${u.dmg}`],
    ['ACCURACY', `${u.acc}%`],
  ];
  stats.forEach(([label, value], i) => {
    const sx = x + 22 + i * 130;
    const sy = y + 196;
    ctx.fillStyle = 'rgba(246,239,226,0.45)';
    ctx.font = '600 10px Verdana, sans-serif';
    ctx.fillText(label, sx, sy);
    ctx.fillStyle = CREAM;
    ctx.font = '600 16px Verdana, sans-serif';
    ctx.fillText(value, sx, sy + 22);
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let ty = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, ty);
      line = word;
      ty += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, ty);
}

function drawPreview(ctx, battle) {
  const p = battle.preview;
  if (!p) return;
  const x = PANEL.x;
  const y = 452;
  const w = PANEL.w;
  roundRect(ctx, x, y, w, 124, 12);
  ctx.fillStyle = 'rgba(239,111,99,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,111,99,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = ROSE;
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText('STRIKE PREVIEW', x + 20, y + 26);
  ctx.fillStyle = CREAM;
  ctx.font = '600 20px Georgia, serif';
  ctx.fillText(`${p.chance}%  ·  ${p.dmg} damage`, x + 20, y + 54);
  ctx.fillStyle = 'rgba(246,239,226,0.7)';
  ctx.font = '400 13px Georgia, serif';
  const after = Math.max(0, p.target.hp - p.dmg);
  ctx.fillText(
    `${p.target.name} ${p.target.hp} → ${after}${p.lethal ? '  ·  this blow finishes it' : ''}`,
    x + 20,
    y + 76,
  );
  ctx.fillStyle = 'rgba(246,239,226,0.45)';
  ctx.font = '400 12px Verdana, sans-serif';
  ctx.fillText('click the foe to strike it', x + 20, y + 106);
}

function drawLog(ctx, battle) {
  const x = PANEL.x;
  const y = 610;
  const w = PANEL.w;
  ctx.fillStyle = 'rgba(246,239,226,0.5)';
  ctx.font = '600 11px Verdana, sans-serif';
  ctx.fillText('FIELD LOG', x, y - 12);
  const lines = battle.log.slice(-8);
  lines.forEach((entry, i) => {
    const ly = y + 12 + i * 18;
    const color =
      entry.kind === 'hit' ? '#f4a09a' : entry.kind === 'kill' ? GOLD : entry.kind === 'heal' ? MINT : entry.kind === 'ability' ? GOLD : 'rgba(246,239,226,0.62)';
    ctx.fillStyle = color;
    ctx.font = '400 12.5px Verdana, sans-serif';
    const text = entry.text.length > 74 ? `${entry.text.slice(0, 73)}…` : entry.text;
    ctx.fillText(text, x, ly);
  });
  ctx.fillStyle = 'rgba(246,239,226,0.5)';
  ctx.font = '400 11.5px Verdana, sans-serif';
  ctx.fillText('grass 1 · stones 1 · bramble 2 (breaks the line) · high ground 2 (+10% to hit) · mere impassable', x, 792);
}

function drawActions(ctx, battle) {
  const active = battle.active;
  const y = 700;
  const items = [
    { key: '1', label: active ? abilityName(active) : 'Ability', on: battle.abilityArmed },
    { key: 'TAB', label: 'Select next', on: false },
    { key: 'SPACE', label: 'End turn', on: false },
  ];
  let x = 48;
  for (const item of items) {
    const w = 24 + ctx.measureText(item.label).width + 78;
    roundRect(ctx, x, y, w, 44, 10);
    ctx.fillStyle = item.on ? 'rgba(242,180,92,0.22)' : 'rgba(246,239,226,0.05)';
    ctx.fill();
    ctx.strokeStyle = item.on ? GOLD : 'rgba(246,239,226,0.16)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    roundRect(ctx, x + 10, y + 11, 40, 22, 6);
    ctx.fillStyle = 'rgba(246,239,226,0.10)';
    ctx.fill();
    ctx.fillStyle = 'rgba(246,239,226,0.75)';
    ctx.font = '600 10px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.key, x + 30, y + 26);
    ctx.textAlign = 'left';
    ctx.fillStyle = CREAM;
    ctx.font = '600 13px Verdana, sans-serif';
    ctx.fillText(item.label, x + 60, y + 27);
    x += w + 14;
  }
  if (battle.abilityArmed) {
    ctx.fillStyle = GOLD;
    ctx.font = '600 12px Verdana, sans-serif';
    ctx.fillText('pick a tile for the ability', x + 6, y + 27);
  }
}

function abilityName(u) {
  if (!u) return 'Ability';
  if (u.cls === 'warden') return 'Bulwark';
  if (u.cls === 'ember') return u.cooldown > 0 ? `Ember pot (${u.cooldown})` : 'Ember pot';
  if (u.cls === 'tinker') return 'Mend';
  return 'Ability';
}

function drawBanner(ctx, battle, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,11,20,0.55)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const w = 760;
  const h = 250;
  const x = (VIEW.w - w) / 2;
  const y = 250;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(13,17,30,0.96)';
  ctx.fill();
  ctx.strokeStyle = battle.screen === 'victory' ? 'rgba(124,231,196,0.5)' : 'rgba(239,111,99,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = battle.screen === 'victory' ? MINT : ROSE;
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillText(battle.screen === 'victory' ? 'THE SEA-WALL HOLDS' : 'THE LINE IS LOST', VIEW.w / 2, y + 48);
  ctx.fillStyle = CREAM;
  ctx.font = '700 52px Georgia, serif';
  ctx.fillText(battle.screen === 'victory' ? 'Embermere keeps its light' : 'The gloam takes the wall', VIEW.w / 2, y + 116);
  ctx.fillStyle = 'rgba(246,239,226,0.66)';
  ctx.font = '400 17px Georgia, serif';
  ctx.fillText(`Round ${battle.round} · ${battle.units.filter((u) => u.alive && u.side === 'enemy').length} foes left`, VIEW.w / 2, y + 152);
  const pulse = 0.45 + Math.sin(t * 0.004) * 0.3;
  ctx.fillStyle = `rgba(246,239,226,${pulse})`;
  ctx.font = '600 15px Verdana, sans-serif';
  ctx.fillText('PRESS R TO FIGHT THE SKIRMISH AGAIN', VIEW.w / 2, y + 208);
  ctx.restore();
}

function drawTitle(ctx, battle, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,11,20,0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '700 12px Verdana, sans-serif';
  ctx.fillText('A TURN-BASED SKIRMISH', VIEW.w / 2, 190);
  ctx.fillStyle = CREAM;
  ctx.font = '700 62px Georgia, serif';
  ctx.fillText('The Lantern Line', VIEW.w / 2, 262);
  ctx.fillStyle = 'rgba(246,239,226,0.7)';
  ctx.font = '400 18px Georgia, serif';
  ctx.fillText('Three wardens hold the Embermere sea-wall against the gloam.', VIEW.w / 2, 302);
  ctx.fillText('Move, strike, brace — the tide gives you six rounds.', VIEW.w / 2, 330);

  const cards = [
    ['Warden', 'braces the line', MINT],
    ['Emberthrower', 'scatters fire', GOLD],
    ['Tinker', 'mends the hurt', '#9fd6cf'],
  ];
  const cw = 260;
  const gap = 28;
  const startX = (VIEW.w - (cw * 3 + gap * 2)) / 2;
  cards.forEach(([name, sub, color], i) => {
    const x = startX + i * (cw + gap);
    roundRect(ctx, x, 380, cw, 110, 12);
    ctx.fillStyle = 'rgba(246,239,226,0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,239,226,0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '600 20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(name, x + 22, 420);
    ctx.fillStyle = 'rgba(246,239,226,0.55)';
    ctx.font = '400 13px Georgia, serif';
    ctx.fillText(sub, x + 22, 446);
    ctx.textAlign = 'center';
  });
  const pulse = 0.5 + Math.sin(t * 0.004) * 0.3;
  ctx.fillStyle = `rgba(246,239,226,${pulse})`;
  ctx.font = '600 16px Verdana, sans-serif';
  ctx.fillText('PRESS SPACE TO TAKE THE WALL', VIEW.w / 2, 552);
  ctx.fillStyle = 'rgba(246,239,226,0.42)';
  ctx.font = '400 13px Verdana, sans-serif';
  ctx.fillText('click a green tile to move · click a foe to strike · 1 for the ability · SPACE ends your turn', VIEW.w / 2, 584);
  ctx.restore();
  void battle;
}

export function drawFrame(ctx, battle, t) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, '#0a0e1a');
  bg.addColorStop(1, '#141b2c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  drawHeader(ctx, battle);
  drawTurnOrder(ctx, battle, t);
  drawBoard(ctx, battle, t);
  drawUnitCard(ctx, battle);
  if (battle.preview) drawPreview(ctx, battle);
  drawLog(ctx, battle);
  drawActions(ctx, battle);

  if (battle.screen === 'title') drawTitle(ctx, battle, t);
  if (battle.screen === 'victory' || battle.screen === 'defeat') drawBanner(ctx, battle, t);

  // board frame
  ctx.strokeStyle = 'rgba(246,239,226,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(BOARD.x - 8, BOARD.y - 8, TILE * 10 + 16, TILE * 8 + 16);
}
