// Boot: canvas sizing, the frame loop, and the screenshot poses the maker
// used for the entry's pictures (?shot=title|battle|victory).

import { VIEW, drawFrame } from './render.js';
import { createBattle } from './state.js';
import { bindInput } from './input.js';
import { createAudio } from './audio.js';
import { reachable } from './terrain.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const audio = createAudio();
const battle = createBattle();
window.lanternLine = battle; // a handle for the maker's own render checks

function fit() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW.w * dpr);
  canvas.height = Math.round(VIEW.h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fit();
window.addEventListener('resize', fit);
bindInput(canvas, battle, audio);

const params = new URLSearchParams(window.location.search);
function pose() {
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'title') {
    battle.screen = 'title';
    return;
  }
  battle.begin();
  battle.freeze = true;
  if (shot === 'victory') {
    for (const u of battle.units) {
      if (u.side === 'enemy') u.alive = false;
    }
    battle.round = 5;
    battle.screen = 'victory';
    return;
  }
  // A mid-battle board: two turns of trading blows already logged.
  battle.round = 3;
  const at = (id) => battle.units.find((u) => u.id === id);
  at('warden').x = 4;
  at('warden').y = 5;
  at('warden').hp = 13;
  at('ember').x = 6;
  at('ember').y = 4;
  at('ember').hp = 8;
  at('tinker').x = 3;
  at('tinker').y = 4;
  at('g1').alive = false;
  at('g2').x = 5;
  at('g2').y = 5;
  at('g2').hp = 5;
  at('g3').x = 7;
  at('g3').y = 3;
  at('brute').x = 5;
  at('brute').y = 2;
  at('brute').hp = 16;
  battle.turn = battle.order.indexOf('warden');
  battle.active = at('warden');
  at('warden').hasMoved = false;
  at('warden').hasActed = false;
  battle.select(at('warden'));
  battle.reach = reachable(battle.map, battle.units, at('warden'));
  battle.log = [
    { kind: 'kill', text: 'Warden struck a Gloamling for 6 — it falls' },
    { kind: 'miss', text: 'Gloamling struck at Warden — missed (80%, bramble broke the line)' },
    { kind: 'hit', text: 'Gloam Brute struck Warden for 7 (13/20 left)' },
    { kind: 'hit', text: 'Emberthrower seared Gloamling for 5 (5/10 left)' },
    { kind: 'info', text: '— Tinker holds, the wall holds —' },
  ];
  battle.hoverTile(5, 5);
}
pose();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  battle.tick(dt);
  drawFrame(ctx, battle, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
