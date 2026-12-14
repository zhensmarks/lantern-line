// The battlefield: a 10 x 8 tile map of the Embermere sea-wall, the cost of
// walking each tile, and the path search every move preview uses.

export const COLS = 10;
export const ROWS = 8;
export const TILE = 60;

export const TERRAIN = {
  g: { id: 'grass', name: 'grass', cost: 1, pass: true, c: '#57794a', c2: '#688a58' },
  r: { id: 'road', name: 'old stones', cost: 1, pass: true, c: '#7b7364', c2: '#8d8473' },
  b: { id: 'bramble', name: 'bramble', cost: 2, pass: true, c: '#3b4f35', c2: '#4a6141' },
  h: { id: 'high', name: 'high ground', cost: 2, pass: true, c: '#8a7955', c2: '#a08d64', high: true },
  w: { id: 'water', name: 'the mere', cost: 9, pass: false, c: '#1f3f4a', c2: '#2b5663' },
};

const LAYOUT = [
  'hhggwwggrr',
  'hgggwggbrr',
  'ggrrggbbgg',
  'ggrrgggggh',
  'bbgggwwggh',
  'bggggwggrr',
  'ggrrggghrr',
  'ggrrggghgg',
];

export function buildMap() {
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const ch = LAYOUT[y][x];
      tiles.push({ x, y, ch, ...TERRAIN[ch] });
    }
  }
  return { cols: COLS, rows: ROWS, tile: TILE, tiles };
}

export function tileAt(map, x, y) {
  if (x < 0 || y < 0 || x >= map.cols || y >= map.rows) return null;
  return map.tiles[y * map.cols + x];
}

// A unit stands somewhere; a tile holding one cannot be entered.
export function occupantAt(units, x, y) {
  return units.find((u) => u.alive && u.x === x && u.y === y) ?? null;
}

// Every tile reachable with `move` points, with the cheapest cost to each.
export function reachable(map, units, unit) {
  const key = (x, y) => y * map.cols + x;
  const best = new Map([[key(unit.x, unit.y), 0]]);
  const open = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (open.length > 0) {
    open.sort((a, b) => a.cost - b.cost);
    const cur = open.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const t = tileAt(map, nx, ny);
      if (!t || !t.pass) continue;
      const next = cur.cost + t.cost;
      if (next > unit.move) continue;
      const k = key(nx, ny);
      if (best.has(k) && best.get(k) <= next) continue;
      if (occupantAt(units, nx, ny)) continue;
      best.set(k, next);
      open.push({ x: nx, y: ny, cost: next });
    }
  }
  best.delete(key(unit.x, unit.y));
  return best;
}

// Chebyshev distance: diagonal steps are not walked, so a step is orthogonal.
export function stepsBetween(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// The tiles a unit could strike at from where it stands.
export function tilesInRange(map, unit, range) {
  const out = [];
  for (let y = 0; y < map.rows; y++) {
    for (let x = 0; x < map.cols; x++) {
      if (Math.abs(x - unit.x) + Math.abs(y - unit.y) <= range) out.push({ x, y });
    }
  }
  return out;
}

// Bramble between shooter and target: the line test for cover.
export function brambleBetween(map, a, b) {
  const dx = Math.sign(b.x - a.x);
  const dy = Math.sign(b.y - a.y);
  let x = a.x + dx;
  let y = a.y + dy;
  let guard = 0;
  while ((x !== b.x || y !== b.y) && guard++ < 40) {
    const t = tileAt(map, x, y);
    if (t && t.id === 'bramble') return true;
    if (x !== b.x) x += dx;
    if (y !== b.y) y += dy;
  }
  return false;
}
