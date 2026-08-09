import { MAP, TERRAIN, TYPES } from './config.js';

export function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function rnd6() {
  return Math.floor(Math.random() * MAP.cols);
}

export function createAmmo(name, type, dmg, pen, hitChance, cost = 0, guidance = null) {
  return { name, type, dmg, pen, hitChance, cost, guidance };
}

export function makeMap() {
  const map = Array.from({ length: MAP.rows }, () => Array(MAP.cols).fill('plain'));
  for (let r = MAP.innerTop; r <= MAP.innerBottom; r++) {
    for (let c = 0; c < MAP.cols; c++) {
      const x = Math.random();
      if (x < 0.06) map[r][c] = 'jungle';
      else if (x < 0.14) map[r][c] = 'high';
      else if (x < 0.28) map[r][c] = 'mountain';
      else if (x < 0.44) map[r][c] = 'hill';
      else if (x < 0.53) map[r][c] = 'river';
    }
  }
  for (let c = 0; c < MAP.cols; c++) {
    if (!Array.from({length: MAP.innerBottom - MAP.innerTop + 1}, (_,i)=>map[MAP.innerTop+i][c]).some(t => TERRAIN[t].pass)) {
      map[MAP.innerTop + Math.floor(Math.random() * (MAP.innerBottom - MAP.innerTop + 1))][c] = 'plain';
    }
  }
  let road = Math.floor(Math.random() * MAP.cols);
  for (let r = MAP.innerTop; r <= MAP.innerBottom; r++) {
    if (r > MAP.innerTop) road = Math.max(0, Math.min(MAP.cols - 1, road + (Math.random() < 0.5 ? -1 : (Math.random() < 0.5 ? 0 : 1))));
    map[r][road] = 'plain';
  }
  return map;
}

export function terrainAt(S, r, c) {
  if (!S || !S.map || !S.map[r]) return TERRAIN.plain;
  return TERRAIN[S.map[r][c] || 'plain'] || TERRAIN.plain;
}

export function terrainKeyAt(S, r, c) {
  if (!S || !S.map || !S.map[r]) return 'plain';
  return S.map[r][c] || 'plain';
}

export function canEnterTerrain(S, r, c) {
  return r >= MAP.innerTop && r <= MAP.innerBottom && c >= 0 && c < MAP.cols && terrainAt(S, r, c).pass;
}

export function droneCells(u) {
  const res = [];
  for (let r = Math.max(MAP.innerTop, u.r - MAP.droneRange); r <= Math.min(MAP.innerBottom, u.r + MAP.droneRange); r++) {
    for (let c = Math.max(0, u.col - MAP.droneRange); c <= Math.min(MAP.cols - 1, u.col + MAP.droneRange); c++) {
      if (Math.abs(r-u.r) + Math.abs(c-u.col) <= MAP.droneRange) res.push([r,c]);
    }
  }
  return res;
}

export function effRange(c) {
  const T = TYPES[c.tp] || TYPES.mbt;
  let rd = T.rd, rl = T.rl;
  if (c.sp) {
    if (c.sp.indexOf('rd4') >= 0) rd = 4;
    if (c.sp.indexOf('rng23') >= 0) { rd = 2; rl = 3; }
  }
  return [rd, rl];
}
