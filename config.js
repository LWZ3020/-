export const TYPES = {
  mbt: { move: 1, lat: 2, rd: 2, rl: 3, label: '主战' },
  lt:   { move: 2, lat: 4, rd: 2, rl: 3, label: '轻坦' },
  spg:  { move: 1, lat: 2, rd: 3, rl: 4, label: '火炮' },
  atgm: { move: 1, lat: 2, rd: 3, rl: 4, label: '导弹车' },
  aa:   { move: 1, lat: 2, rd: 3, rl: 6, label: '防空' },
  plane:{ move: 0, lat: 0, rd: 99, rl: 99, label: '飞机' }
};

export const RARITY = {
  normal: { max: 4, label: '普通' },
  elite:  { max: 2, label: '精英' },
  ace:    { max: 1, label: '王牌' }
};

export const NAT = { ussr: '苏联', us: '美国', ger: '德国', chn: '中国' };
export const NATION_ENEMIES = {
  ussr: ['us','ger','chn'],
  us:   ['ussr','ger','chn'],
  ger:  ['us','ussr','chn'],
  chn:  ['us','ussr','ger']
};

export const ARMOR_TYPES = {
  thin_steel:   { name: '薄均质钢', reduction: 0.05 },
  medium_steel: { name: '中等均质钢', reduction: 0.15 },
  thick_steel:  { name: '厚均质钢', reduction: 0.25 },
  composite:    { name: '复合装甲', reduction: 0.50 },
  spaced:       { name: '间隙装甲', reduction: 0.30 }
};

export const ERA_TYPES = {
  kontakt1:  { name: '接触-1', hp: 1, kinetic_reduction: 0.1,  chemical_reduction: 1.0 },
  kontakt5:  { name: '接触-5', hp: 2, kinetic_reduction: 0.15, chemical_reduction: 1.0 },
  relikt:    { name: '化石',   hp: 3, kinetic_reduction: 0.2,  chemical_reduction: 1.0 },
  era_light: { name: '轻型爆反', hp: 1, kinetic_reduction: 0.05, chemical_reduction: 0.8 },
  arat1:     { name: 'ARAT-1', hp: 1, kinetic_reduction: 0.1,  chemical_reduction: 0.9 },
  arat2:     { name: 'ARAT-2', hp: 2, kinetic_reduction: 0.15, chemical_reduction: 0.95 }
};

export const ERA_INFO = {
  early:  { label:'早期 · 二战末期/早期冷战', order:1 },
  mid:    { label:'中期 · 冷战中期', order:2 },
  late:   { label:'后期 · 冷战后期', order:3 },
  modern: { label:'现代 · 90年代后', order:4 }
};

export const ROOM_INFO = {
  early:  { label:'早期房 · 1944–1955', eras:['early'] },
  mid:    { label:'中期房 · 1956–1969', eras:['early','mid'] },
  late:   { label:'后期房 · 1970–1989', eras:['mid','late'] },
  modern: { label:'现代房 · 1990至今', eras:['late','modern'] }
};

export const MAP = { rows: 9, cols: 6, innerTop: 1, innerBottom: 7, droneRange: 3 };
export const RLBL = ['敌后','敌基','敌纵','中央','我纵','我纵','我基','我基','我后'];

export const TERRAIN = {
  plain:    { name: '平原',   icon: '·',  cls: 'plain',    def: 1.0, pass: true, stealth: false },
  hill:     { name: '丘陵',   icon: '⛰', cls: 'hill',     def: 0.88, pass: true, stealth: false },
  mountain: { name: '山地',   icon: '▲', cls: 'mountain', def: 0.78, pass: true, stealth: false },
  high:     { name: '高山',   icon: '◆', cls: 'high',     def: 0.70, pass: false, stealth: false },
  river:    { name: '河流',   icon: '≈', cls: 'river',    def: 0.92, pass: true, stealth: false },
  jungle:   { name: '丛林',   icon: '🌳', cls: 'jungle',   def: 0.90, pass: true, stealth: true }

export function cardAllowedInRoom(c, room) {
    return !!ROOM_INFO[room] && ROOM_INFO[room].eras.includes(cardEra(c));
}
export const ERA_BY_ID = {
    t34_85:'early', is2:'early', is3:'early', m4a3e2:'early', m26:'early',
    t54_49:'early', t54_51:'early', m47:'mid', t92:'mid',
    t62m1:'mid', t72a:'late', t72b:'late', t72b89:'late', t72b3:'modern',
    t55am1:'mid', t72av:'late', t80b:'late', t80bv:'late', t80u:'late', t80ud:'late', t80bvm:'modern',
    t90a:'late', t90a2006:'modern', t90m:'modern', sprut2s25:'late',
    bmp1am:'mid', bmp2:'late', bmp2m:'modern', bmp3:'late', bmd4:'modern', btr82a:'modern', m551:'mid', m3a3:'modern', m901:'late', xm800t:'mid',
    m48a2:'mid', m60a1:'mid', m60a3:'late', m60a2:'late', m1ip:'late', m1:'late', m1a1:'late', m1a1ha:'late', m1a2:'modern', sep2:'modern', sep3:'modern', m1a1hc:'modern', m1a1click:'modern',
    m109:'late', m109a1:'late', m109a7:'modern', msta:'late', akatsiya:'late', gvozdika2s1:'late', bm21:'late', mlrs:'modern',
    m163:'late', m247:'late', avenger:'modern', lav_ad:'modern', tung:'late', pantsir:'modern', shilka:'mid', strela10:'late',
    su17:'late', su25:'late', su25t:'modern', su27:'late', mig23mld:'late', mig29:'late', su34:'modern',
    f84:'early', f86f2:'mid', f4e:'late', f5e:'late', a10:'late', a10c:'modern', f16c:'modern', f15e:'modern',
    bradley:'late', bradleya4:'modern', m1128:'modern',
    kv1:'early', kv2:'early', su85:'early', su100:'early', isu152:'early', t34_57:'early', t44:'early', t10m:'mid', zsu57:'mid', il10:'early', mig15bis:'early', mig17:'mid', bmp1:'mid', zsu37:'early', t62:'mid',
    m4a1:'early', m4a3:'early', m6a1:'early', m36:'early', m41:'mid', m46:'early', m103:'mid', m42:'early', m19:'early', f80:'early', f9f:'mid', f100:'mid', m48a1:'early', m60:'mid', m551a1:'mid', m109g:'mid', f4c:'late', f8e:'mid'
};
export function cardEra(c){ return c.era || ERA_BY_ID[c.id] || 'late'; }

