// Pointer and keyboard bindings. Coordinates are mapped from the CSS-scaled
// canvas back into the 1280 x 820 view before the board is asked what they hit.

import { VIEW, boardPoint } from './render.js';

function point(canvas, event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * VIEW.w,
    y: ((event.clientY - r.top) / r.height) * VIEW.h,
  };
}

export function bindInput(canvas, battle, audio) {
  canvas.addEventListener('pointerdown', (event) => {
    audio.unlock();
    if (battle.screen === 'title') {
      battle.begin();
      audio.start();
      return;
    }
    if (battle.screen === 'victory' || battle.screen === 'defeat') {
      battle.begin();
      return;
    }
    const p = point(canvas, event);
    const tile = boardPoint(p.x, p.y);
    if (tile) battle.clickTile(tile.x, tile.y);
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = point(canvas, event);
    const tile = boardPoint(p.x, p.y);
    if (tile) battle.hoverTile(tile.x, tile.y);
    else battle.hover = null;
    canvas.style.cursor = tile ? 'pointer' : 'default';
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      event.preventDefault();
      if (battle.screen === 'title') {
        battle.begin();
        audio.start();
      } else if (battle.screen === 'victory' || battle.screen === 'defeat') {
        battle.begin();
      } else {
        battle.endTurn();
        audio.turn();
      }
      return;
    }
    if (key === 'r') {
      battle.begin();
      audio.start();
    }
    if (key === '1' || key === 'e') {
      battle.armAbility();
      audio.select();
    }
    if (key === 'tab') {
      event.preventDefault();
      const mine = battle.units.filter((u) => u.alive && u.side === 'player');
      const at = mine.indexOf(battle.selected);
      battle.select(mine[(at + 1) % mine.length]);
      audio.select();
    }
  });
}
