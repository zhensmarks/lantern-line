// The cast: three Embermere wardens and the gloamlings holding the sea-wall.
// Stats live here with the silhouettes, so a class reads in one place.

export const CLASSES = {
  warden: {
    name: 'Warden',
    side: 'player',
    hp: 20,
    move: 4,
    range: 1,
    dmg: 6,
    acc: 95,
    init: 12,
    ability: 'bulwark',
    blurb: 'Shield of the line. Bulwark braces itself and every neighbour.',
  },
  ember: {
    name: 'Emberthrower',
    side: 'player',
    hp: 13,
    move: 3,
    range: 3,
    dmg: 5,
    acc: 85,
    init: 9,
    ability: 'emberpot',
    blurb: 'Lobbed fire. The pot scatters over a whole tile and its neighbours.',
  },
  tinker: {
    name: 'Tinker',
    side: 'player',
    hp: 15,
    move: 4,
    range: 2,
    dmg: 3,
    acc: 90,
    init: 15,
    ability: 'mend',
    blurb: 'Field repairs. Mends an ally for 7 from two tiles away.',
  },
  gloam: {
    name: 'Gloamling',
    side: 'enemy',
    hp: 10,
    move: 4,
    range: 1,
    dmg: 4,
    acc: 85,
    init: 10,
    blurb: 'Quick, low, and always in pairs.',
  },
  brute: {
    name: 'Gloam Brute',
    side: 'enemy',
    hp: 24,
    move: 3,
    range: 1,
    dmg: 7,
    acc: 80,
    init: 6,
    blurb: 'Slow, horned, and it does not stop.',
  },
};

export function makeUnit(id, cls, x, y) {
  const c = CLASSES[cls];
  return {
    id,
    cls,
    name: c.name,
    side: c.side,
    x,
    y,
    hp: c.hp,
    maxHp: c.hp,
    move: c.move,
    range: c.range,
    dmg: c.dmg,
    acc: c.acc,
    init: c.init,
    alive: true,
    guard: 0,
    cooldown: 0,
    hasMoved: false,
    hasActed: false,
    facing: c.side === 'player' ? -1 : 1,
  };
}

export function roster() {
  return [
    makeUnit('warden', 'warden', 3, 6),
    makeUnit('ember', 'ember', 5, 7),
    makeUnit('tinker', 'tinker', 6, 6),
    makeUnit('g1', 'gloam', 2, 1),
    makeUnit('g2', 'gloam', 6, 1),
    makeUnit('g3', 'gloam', 8, 2),
    makeUnit('brute', 'brute', 5, 0),
  ];
}

const PALETTE = {
  player: { cloth: '#3f8f8a', cloth2: '#59a8a0', trim: '#f2b45c', skin: '#e8d3b5', dark: '#22343c' },
  enemy: { cloth: '#6a4a7a', cloth2: '#835c93', trim: '#e2685f', skin: '#4a3a58', dark: '#1d1526' },
};

// Feet sit on the tile's lower edge; every class is drawn from the same anchor
// so a hovered tile reads correctly under any silhouette.
export function drawUnit(ctx, unit, cx, feetY, s, t, selected) {
  const p = PALETTE[unit.side];
  const bob = selected ? Math.sin(t * 0.005) * 1.6 : 0;
  const y = feetY + bob;
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(s, s);
  if (unit.side === 'player') ctx.scale(1, 1);
  else ctx.scale(-1, 1);
  ctx.lineJoin = 'round';

  // shadow
  ctx.beginPath();
  ctx.ellipse(0, 2, 15, 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(6,8,14,0.38)';
  ctx.fill();

  if (unit.cls === 'warden') {
    ctx.fillStyle = p.dark;
    ctx.fillRect(-7, -20, 5, 18);
    ctx.fillRect(2, -20, 5, 18);
    ctx.fillStyle = p.cloth;
    ctx.beginPath();
    ctx.moveTo(-10, -18);
    ctx.lineTo(10, -18);
    ctx.lineTo(8, -38);
    ctx.lineTo(-8, -38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.cloth2;
    ctx.fillRect(-9, -34, 18, 5);
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(0, -44, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.trim;
    ctx.fillRect(-7, -49, 14, 3);
    // shield
    ctx.fillStyle = '#2f3f4a';
    ctx.beginPath();
    ctx.moveTo(-15, -36);
    ctx.lineTo(-6, -38);
    ctx.lineTo(-6, -20);
    ctx.lineTo(-15, -17);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = p.trim;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // lantern staff
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(13, -4);
    ctx.lineTo(15, -44);
    ctx.stroke();
    ctx.fillStyle = '#ffe2a0';
    ctx.beginPath();
    ctx.arc(15.5, -46, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,226,160,0.30)';
    ctx.beginPath();
    ctx.arc(15.5, -46, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (unit.cls === 'ember') {
    ctx.fillStyle = p.dark;
    ctx.fillRect(-6, -18, 4.5, 16);
    ctx.fillRect(2, -18, 4.5, 16);
    ctx.fillStyle = p.cloth;
    ctx.beginPath();
    ctx.moveTo(-9, -16);
    ctx.lineTo(9, -16);
    ctx.lineTo(7, -34);
    ctx.lineTo(-7, -34);
    ctx.closePath();
    ctx.fill();
    // hood
    ctx.fillStyle = p.cloth2;
    ctx.beginPath();
    ctx.moveTo(-8, -34);
    ctx.quadraticCurveTo(0, -50, 8, -34);
    ctx.lineTo(4, -32);
    ctx.quadraticCurveTo(0, -42, -4, -32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#12181f';
    ctx.beginPath();
    ctx.arc(0.5, -36, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(-2, -37, 2, 2);
    ctx.fillRect(2, -37, 2, 2);
    // flask arm
    ctx.strokeStyle = p.skin;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(7, -28);
    ctx.lineTo(15, -33);
    ctx.stroke();
    ctx.fillStyle = '#e2685f';
    ctx.beginPath();
    ctx.arc(17, -35, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,150,80,0.35)';
    ctx.beginPath();
    ctx.arc(17, -35, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (unit.cls === 'tinker') {
    ctx.fillStyle = p.dark;
    ctx.fillRect(-6, -14, 4.5, 12);
    ctx.fillRect(2, -14, 4.5, 12);
    ctx.fillStyle = p.cloth;
    ctx.beginPath();
    ctx.moveTo(-8, -13);
    ctx.lineTo(8, -13);
    ctx.lineTo(6, -30);
    ctx.lineTo(-6, -30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(0, -35, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a4450';
    ctx.beginPath();
    ctx.arc(0, -38, 6.4, Math.PI, Math.PI * 2);
    ctx.fill();
    // pack
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(-14, -30, 8, 14);
    ctx.fillStyle = p.trim;
    ctx.fillRect(-13, -26, 6, 3);
    ctx.strokeStyle = p.skin;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(7, -26);
    ctx.lineTo(14, -20);
    ctx.stroke();
    ctx.strokeStyle = '#c9c2b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(16, -18, 3.4, 0, Math.PI * 2);
    ctx.stroke();
  } else if (unit.cls === 'gloam') {
    ctx.fillStyle = p.cloth;
    ctx.beginPath();
    ctx.ellipse(0, -12, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.dark;
    ctx.beginPath();
    ctx.arc(0, -14, 12, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    // legs
    ctx.strokeStyle = p.dark;
    ctx.lineWidth = 3;
    [-9, -3, 4, 10].forEach((lx) => {
      ctx.beginPath();
      ctx.moveTo(lx, -8);
      ctx.lineTo(lx + (lx > 0 ? 2 : -2), 0);
      ctx.stroke();
    });
    // spine
    ctx.fillStyle = p.trim;
    [-6, 0, 6].forEach((sx) => {
      ctx.beginPath();
      ctx.moveTo(sx - 3, -20);
      ctx.lineTo(sx, -27);
      ctx.lineTo(sx + 3, -20);
      ctx.closePath();
      ctx.fill();
    });
    // eyes
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(9, -14, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3, -16, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // tail
    ctx.strokeStyle = p.cloth2;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-13, -12);
    ctx.quadraticCurveTo(-22, -18, -20, -26);
    ctx.stroke();
  } else if (unit.cls === 'brute') {
    ctx.fillStyle = p.dark;
    ctx.fillRect(-9, -18, 7, 18);
    ctx.fillRect(2, -18, 7, 18);
    ctx.fillStyle = p.cloth;
    ctx.beginPath();
    ctx.moveTo(-14, -16);
    ctx.lineTo(14, -16);
    ctx.lineTo(11, -42);
    ctx.lineTo(-11, -42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(0, -48, 8, 0, Math.PI * 2);
    ctx.fill();
    // horns
    ctx.fillStyle = '#d8cdb6';
    ctx.beginPath();
    ctx.moveTo(-7, -54);
    ctx.lineTo(-13, -62);
    ctx.lineTo(-3, -55);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(7, -54);
    ctx.lineTo(13, -62);
    ctx.lineTo(3, -55);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.trim;
    ctx.fillRect(-4, -50, 3, 3);
    ctx.fillRect(2, -50, 3, 3);
    // arms
    ctx.strokeStyle = p.cloth2;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, -36);
    ctx.lineTo(-20, -20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12, -36);
    ctx.lineTo(20, -22);
    ctx.stroke();
  }

  if (unit.guard > 0) {
    ctx.strokeStyle = 'rgba(124,231,196,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -26, 20, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // health bar and its number, above the head
  const w = 34;
  const bx = cx - w / 2;
  const by = y - 78 * s;
  ctx.fillStyle = 'rgba(8,10,18,0.7)';
  ctx.fillRect(bx - 1, by - 1, w + 2, 6);
  ctx.fillStyle = unit.side === 'player' ? '#7ce7c4' : '#ef6f63';
  ctx.fillRect(bx, by, (w * unit.hp) / unit.maxHp, 4);
  ctx.fillStyle = 'rgba(246,239,226,0.85)';
  ctx.font = '700 9px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(unit.hp), cx, by - 3);
  ctx.textAlign = 'left';
}
