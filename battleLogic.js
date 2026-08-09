// battleLogic.js - 战斗核心逻辑 + AI
import { MAP, RLBL, TERRAIN, TYPES, RARITY, NAT, ARMOR_TYPES, ERA_TYPES, ERA_INFO, ROOM_INFO } from "./config.js";
import { shuffle, rnd6, makeMap, createAmmo, effRange } from "./utils.js";
import { CARDS, CARD, UNITS_DATA } from "./data.js";
import { loadDecks, defaultDeck } from "./deckUtils.js";

// 模块局部状态（v0.6.9中的闭包变量S全局化）
let S = null;
let UIDC = 1;
let MAP_ZOOM = 85;

export function getState() { return S; }
export function setState(newS) { S = newS; }

/* ========== 战斗核心 ========== */
// let S = null, (module-local, see top)

function terrainAt(r, c) { return S && S.map && S.map[r] ? TERRAIN[S.map[r][c] || 'plain'] : TERRAIN.plain; }
function terrainKeyAt(r, c) { return S && S.map && S.map[r] ? (S.map[r][c] || 'plain') : 'plain'; }
function canEnterTerrain(r, c) { return r >= MAP.innerTop && r <= MAP.innerBottom && c >= 0 && c < MAP.cols && terrainAt(r,c).pass; }
function droneCells(u) {
    const res = [];
    for (let r = Math.max(MAP.innerTop, u.r - MAP.droneRange); r <= Math.min(MAP.innerBottom, u.r + MAP.droneRange); r++) {
        for (let c = Math.max(0, u.col - MAP.droneRange); c <= Math.min(MAP.cols - 1, u.col + MAP.droneRange); c++) {
            if (Math.abs(r-u.r) + Math.abs(c-u.col) <= MAP.droneRange) res.push([r,c]);
        }
    }
    return res;
}

function mkInst(id) {
    const c = CARD[id];
    const inst = { uid: UIDC++, c, hp: c.hp, atkLeft: 1, moved: false, lastTgt: 0, slow: false, face: 'up', eraOk: true };
    if (c.unitData && c.unitData.armor) {
        inst.era = {};
        ['front', 'left', 'right'].forEach(dir => {
            const side = c.unitData.armor[dir];
            inst.era[dir] = (side && side.era) ? ERA_TYPES[side.era].hp : 0;
        });
    } else {
        inst.era = { front: 0, left: 0, right: 0 };
    }
    // APS
    if (c.unitData && c.unitData.aps) {
        inst.aps = {
            name: c.unitData.aps.name || 'APS',
            front: c.unitData.aps.front,
            left: c.unitData.aps.left,
            right: c.unitData.aps.right,
            rear: c.unitData.aps.rear,
            interceptTypes: c.unitData.aps.interceptTypes || []
        };
    } else {
        inst.aps = null;
    }
    return inst;
}

function draw5(s) { for (let i = 0; i < 5; i++) drawCard(s); }

function drawCard(s) { if (S.hand[s].length >= 10) return; const id = S.deck[s].pop(); if (id) S.hand[s].push(mkInst(id)); }

function log(m) { const L = document.getElementById('log'); const p = document.createElement('p');
    p.textContent = m;
    L.appendChild(p); while (L.children.length > 80) L.removeChild(L.firstChild);
    L.scrollTop = L.scrollHeight; }

function unitAt(r, c) { return S.units.find(u => u.r === r && u.col === c); }

function inRangeU(u, t) { const rg = effRange(u.c); return Math.abs(u.r - t.r) <= rg[0] && Math.abs(u.col - t.col) <= rg[1]; }

function getHitDirection(attacker, target) {
    const dr = target.r - attacker.r,
        dc = target.col - attacker.col,
        face = target.face;
    if (face === 'up') { if (dr > 0) return 'front'; if (dr < 0) return 'rear'; if (dc < 0) return 'left'; return 'right'; }
    if (face === 'down') { if (dr < 0) return 'front'; if (dr > 0) return 'rear'; if (dc > 0) return 'left'; return 'right'; }
    if (face === 'left') { if (dc > 0) return 'front'; if (dc < 0) return 'rear'; if (dr < 0) return 'left'; return 'right'; }
    if (face === 'right') { if (dc < 0) return 'front'; if (dc > 0) return 'rear'; if (dr > 0) return 'left'; return 'right'; }
    return 'front';
}

function resolveDamage(attackerUnit, targetUnit, ammo) {
    const dir = getHitDirection(attackerUnit, targetUnit);
    const steps = [];
    const fmt = n => Number(n).toFixed(2);
    const isChemical = ammo.type === 'he' || ammo.type === 'heat' || ammo.type === 'atgm';
    const dirName = {front:'正面',left:'左侧',right:'右侧',rear:'后方'}[dir] || dir;

    steps.push(`▶ 伤害判定：${ammo.name} → ${targetUnit.c.n}`);
    steps.push(`方向：${dirName} · 基础伤害 ${ammo.dmg} · 穿透 ${ammo.pen}`);

    if (targetUnit.aps && targetUnit.aps.interceptTypes.includes(ammo.type)) {
        const apsDir = dir;
        if (targetUnit.aps[apsDir] > 0) {
            targetUnit.aps[apsDir]--;
            const msg = `被${targetUnit.aps.name}拦截`;
            steps.push(`APS：${targetUnit.aps.name} 可拦截 ${ammo.type}，${dirName}剩余拦截弹 ${targetUnit.aps[apsDir]+1} → 0`);
            steps.push(`判定结果：拦截成功，消耗1发，剩余 ${targetUnit.aps[apsDir]} 发`);
            steps.push(`★ 最终伤害：0`);
            log(steps.join('\n'));
            showBanner(`${targetUnit.aps.name}拦截！`, 'info');
            return { dmg: 0, msg };
        }
        steps.push(`APS：${targetUnit.aps.name} 可拦截，但${dirName}拦截弹为0 → 未拦截`);
    } else {
        steps.push('APS：该弹药不在拦截类型内/目标无APS → 继续');
    }

    const armorData = targetUnit.c.unitData.armor;
    if (!armorData || dir === 'rear') {
        const td = terrainAt(targetUnit.r,targetUnit.col);
        const raw = ammo.dmg * td.def;
        const dmg = Math.floor(raw);
        steps.push(`装甲：${dir === 'rear' ? '后方无装甲' : '无装甲数据'}`);
        steps.push(`地形：${td.name}，系数 ${td.def} → ${fmt(ammo.dmg)} × ${td.def} = ${fmt(raw)}`);
        steps.push(`★ 最终伤害：floor(${fmt(raw)}) = ${dmg}`);
        log(steps.join('\n'));
        return { dmg, msg: `${dirName}无装甲；${td.name}系数${td.def}` };
    }

    const sideArmor = armorData[dir];
    if (!sideArmor) {
        const td = terrainAt(targetUnit.r,targetUnit.col);
        const raw = ammo.dmg * td.def;
        const dmg = Math.floor(raw);
        steps.push(`装甲：该方向无装甲数据`);
        steps.push(`地形：${td.name}，系数 ${td.def} → ${fmt(ammo.dmg)} × ${td.def} = ${fmt(raw)}`);
        steps.push(`★ 最终伤害：floor(${fmt(raw)}) = ${dmg}`);
        log(steps.join('\n'));
        return { dmg, msg: `${dirName}无装甲；${td.name}系数${td.def}` };
    }

    let remDmg = ammo.dmg;
    steps.push(`初始伤害：${fmt(remDmg)}`);

    if (sideArmor.era && targetUnit.era[dir] > 0) {
        const eraType = ERA_TYPES[sideArmor.era];
        const rate = isChemical ? eraType.chemical_reduction : eraType.kinetic_reduction;
        const absorb = remDmg * rate;
        steps.push(`爆反：${eraType.name}，${isChemical ? '化学弹' : '动能弹'}减伤 ${(rate*100).toFixed(0)}%`);
        steps.push(`爆反计算：${fmt(remDmg)} × ${rate} = 吸收 ${fmt(absorb)}`);
        remDmg -= absorb;
        targetUnit.era[dir]--;
        steps.push(`爆反消耗：本方向剩余 ${Math.max(0,targetUnit.era[dir])} 次`);
    } else {
        steps.push('爆反：无/已耗尽 → 0减伤');
    }

    if (sideArmor.base) {
        const armorType = ARMOR_TYPES[sideArmor.base];
        const before = remDmg;
        remDmg *= (1 - armorType.reduction);
        steps.push(`装甲：${armorType.name}，减伤 ${(armorType.reduction*100).toFixed(0)}%`);
        steps.push(`穿深参考：${ammo.pen}；当前版本装甲类型系数仍为实际减伤依据`);
        steps.push(`装甲计算：${fmt(before)} × (1 - ${armorType.reduction}) = ${fmt(remDmg)}`);
    }

    const terrain = terrainAt(targetUnit.r, targetUnit.col);
    if (terrain.def < 1 && remDmg > 0) {
        const before = remDmg;
        remDmg *= terrain.def;
        steps.push(`地形：${terrain.name}，系数 ${terrain.def}`);
        steps.push(`地形计算：${fmt(before)} × ${terrain.def} = ${fmt(remDmg)}`);
    } else {
        steps.push(`地形：${terrain.name}，系数 1.00 → 不减伤`);
    }

    remDmg = Math.max(0, Math.floor(remDmg));
    steps.push(`★ 最终伤害：floor(${fmt(remDmg)}) = ${remDmg}`);
    log(steps.join('\n'));
    return { dmg: remDmg, msg: `${dirName}：${sideArmor.base}${sideArmor.era ? ' + 爆反' : ''}` };
}

function killUnit(t) { S.units = S.units.filter(x => x.uid !== t.uid);
    log('☠ ' + t.c.n + ' 被摧毁！');
    showBanner(t.c.n + ' 被摧毁', 'danger');
    updateOwners(); }

function startBattle() {
    const decks = loadDecks();
    let pd;
    if (CFG.deck === '__default__') pd = defaultDeck(CFG.nation, CFG.room);
    else {
        const d = decks[CFG.deck];
        if (!d || d.cards.length !== 40) { document.getElementById('setupErr').textContent = '卡组无效（需40张）'; return; }
        const illegal = d.cards.map(id => CARD[id]).find(c => !c || !cardAllowedInRoom(c, CFG.room));
        if (illegal) {
            document.getElementById('setupErr').textContent = `卡组含【${illegal.n}】等不属于${ROOM_INFO[CFG.room].label.split(' · ')[0]}的单位，请换卡组或调整时代房。`;
            return;
        }
        pd = d.cards.slice();
    }
    if (pd.length !== 40) {
        document.getElementById('setupErr').textContent = `${ROOM_INFO[CFG.room].label.split(' · ')[0]}可用卡牌不足40张，请使用该房间默认卡组或重新编辑卡组。`;
        return;
    }
    const enNat = NATION_ENEMIES[CFG.nation][Math.floor(Math.random() * NATION_ENEMIES[CFG.nation].length)];
    S = {
        round: 1,
        active: 'pl',
        pts: { pl: 6, ai: 6 },
        units: [],
        hand: { pl: [], ai: [] },
        deck: { pl: shuffle(pd), ai: shuffle(defaultDeck(enNat, CFG.room)) },
        base: { pl: { slot: rnd6(), hp: 100, revAI: false }, ai: { slot: rnd6(), hp: 100, revPl: false } },
        map: makeMap(),
        bandOwner: {},
        cram: { pl: false, ai: false },
        sel: null,
        mode: null,
        hlCells: null,
        atkSub: null,
        atkTargets: null,
        ammoSelection: null,
        planeAmmoSelection: null,
        diff: CFG.diff,
        room: CFG.room,
        over: false
    };
    draw5('pl');
    draw5('ai');
    show('scrBattle');
    log('⚔️ 战斗开始！你率领【' + NAT[CFG.nation] + '】，敌方【' + NAT[enNat] + '】（' + ({ easy: '简单', mid: '中等', hard: '困难' })[S.diff] + '，' + ROOM_INFO[S.room].label + '）');
    log('🏰 你的基地藏在后方带 ' + (S.base.pl.slot + 1) + ' 号位');
    renderAll();
}

// 清理战斗状态，返回大厅
function returnToLobby() {
    S = null;
    document.getElementById('ovl').classList.remove('on');
    document.getElementById('ammoPanel').classList.remove('on');
    show('scrLobby');
}

function renderAll() { setMapZoom(MAP_ZOOM); renderTop();
    renderBoard();
    renderHand();
    renderAct(); }

function renderTop() {
    document.getElementById('bTop').innerHTML =
        '<span>回合 ' + S.round + '</span><span class="tag">' + ROOM_INFO[S.room].label.split(' · ')[0] + '</span><span class="pts">⚡' + S.pts.pl + '</span><span>🏰❤' + S.base.pl.hp + '</span>' +
        '<span class="mut">牌库' + S.deck.pl.length + '</span><button class="warn" onclick="endTurn()"' + (S.active !== 'pl' ? ' disabled' : '') + '>⏭ 结束回合</button>';
}

function setMapZoom(v) {
    MAP_ZOOM = Math.max(0.65, Math.min(1.0, Math.round(v * 20) / 20));
    const b = document.getElementById('board');
    if (b) b.style.zoom = MAP_ZOOM;
    const z = document.getElementById('zoomLabel');
    if (z) z.textContent = '地图 ' + Math.round(MAP_ZOOM * 100) + '%';
}
function changeMapZoom(delta) { setMapZoom(MAP_ZOOM + delta); }

function renderBoard() {
    const B = document.getElementById('board');
    let h = '';
    for (let r = 0; r < MAP.rows; r++) {
        h += '<div class="rlab">' + RLBL[r] + '</div>';
        const rowPl = S.units.some(u => u.side === 'pl' && u.r === r);
        const rowAi = S.units.some(u => u.side === 'ai' && u.r === r);
        for (let c = 0; c < MAP.cols; c++) {
            let cls = 'cell';
            if (r === 0) cls += ' rearE';
            else if (r === MAP.rows - 1) cls += ' rearP';
            else {
                cls += ' terrain-' + terrainKeyAt(r, c);
                if (rowPl && rowAi) cls += ' contested';
                else cls += S.bandOwner[r] === 'pl' ? ' ownP' : ' ownE';
            }
            if (S.hlCells && S.hlCells.some(x => x[0] === r && x[1] === c)) cls += (S.mode === 'atk' || S.mode === 'sortie') ? ' hl2' : ' hl';
            h += '<div class="' + cls + '" onclick="onCell(' + r + ',' + c + ')">';
            if (r === 0) {
                const rev = S.base.ai.revPl,
                    isSlot = (c === S.base.ai.slot);
                h += '<div class="baseslot">';
                if (!rev) h += '?<span class="status">❓未侦查</span>';
                else if (isSlot) h += '🎯' + S.base.ai.hp + '<span class="status">🔍已侦查</span>';
                else h += '·<span class="status" style="color:#3d5470;">空地</span>';
                h += '</div>';
            } else if (r === MAP.rows - 1) {
                const rev = S.base.pl.revAI,
                    isSlot = (c === S.base.pl.slot);
                h += '<div class="baseslot">';
                if (isSlot) h += '🏠' + S.base.pl.hp + '<span class="status">' + (rev ? '🔍已暴露' : '🔒隐蔽') + '</span>';
                else h += '·<span class="status" style="color:#3d5470;">空地</span>';
                h += '</div>';
            }
            if (r > 0 && r < MAP.rows - 1) {
                const tt = terrainAt(r,c);
                h += '<div class=\"terrain-mark\">' + tt.icon + '</div><div class=\"terrain-name\">' + tt.name + '</div>';
            }
            const u = unitAt(r, c);
            if (u) h += unitHTML(u);
            h += '</div>';
        }
    }
    B.innerHTML = h;
}

function unitHTML(u) {
    const arrow = { up: '↑', down: '↓', left: '←', right: '→' } [u.face];
    const typeLabel = TYPES[u.c.tp].label;
    let cls = 'unit ' + u.side;
    if (u.slow) cls += ' slowed';
    if (S.sel && S.sel.kind === 'unit' && S.sel.uid === u.uid) cls += ' selected-unit';
    if (u.atkLeft === 0) cls += ' attacked-unit';

    let eraTotal = 0;
    if (u.era) eraTotal = u.era.front + u.era.left + u.era.right;
    let apsTotal = 0;
    let apsName = '';
    if (u.aps) {
        apsTotal = u.aps.front + u.aps.left + u.aps.right + u.aps.rear;
        apsName = u.aps.name || 'APS';
    }

    let defenseHTML = '';
    if (eraTotal > 0 || apsTotal > 0) {
        defenseHTML = '<div class="defense-indicators">';
        if (eraTotal > 0) defenseHTML += `<span class="era" title="爆炸反应装甲">爆反 ${eraTotal}</span>`;
        if (apsTotal > 0) defenseHTML += `<span class="aps" title="${apsName}">APS ${apsTotal}</span>`;
        defenseHTML += '</div>';
    }

    let extraCls = '';
    if (S.mode === 'atk' && S.atkTargets && S.atkTargets.indexOf(u.uid) >= 0) extraCls = ' attack-target';

    return `<div class="${cls}${extraCls}" onclick="event.stopPropagation();onUnit(${u.uid})">
    <div class="st"><span>HP ${u.hp}</span><span>${arrow}</span><span class="type-tag">${typeLabel}</span></div>
    <div class="hpbar"><i style="width:${Math.max(0,u.hp/u.c.hp*100)}%"></i></div>
    ${defenseHTML}
    <div class="nm">${u.c.n}</div>
    </div>`;
}

function renderHand() {
    document.getElementById('hand').innerHTML = S.hand.pl.map((inst, i) => {
        const c = inst.c,
            sel = (S.sel && S.sel.kind === 'hand' && S.sel.idx === i) ? ' selc' : '';
        const sub = c.tp === 'plane' ? ('出击' + c.cost + ' · HP' + inst.hp) : (TYPES[c.tp].label + ' · ' + c.cost + '点 · HP' + c.hp);
        return `<div class="hc${sel}" onclick="onHand(${i})"><div class="cn">${c.n}</div><div class="ct">${sub}</div></div>`;
    }).join('');
}

function renderAct() {
    const A = document.getElementById('actBar');
    if (S.active !== 'pl') { A.innerHTML = '<span class="mut">⏳ 敌方行动中……</span>'; return; }
    if (!S.sel) { A.innerHTML = '<span class="mut">👆 点手牌部署，点己方单位行动</span>'; return; }
    if (S.sel.kind === 'hand') {
        const inst = S.hand.pl[S.sel.idx];
        A.innerHTML = '<span class="mut">' + inst.c.n + '：' + (S.mode === 'sortie' ? (S.planeAmmoSelection ? '选择出击目标（'+S.planeAmmoSelection.ammo.name+'）' : '选择武器') : '选择部署格') + '</span><button onclick="cancelSel()">取消</button>';
        return;
    }
    const u = S.units.find(x => x.uid === S.sel.uid);
    if (!u) { S.sel = null;
        renderAll(); return; }
    let b = '<span style="color:#ffd75e;font-weight:600">' + u.c.n + '</span>';
    b += '<button onclick="actMove()"' + (S.pts.pl < 3 || u.slow ? ' disabled' : '') + '>🚗 移动3</button>';
    if (u.atkLeft > 0) b += '<button onclick="actAtk()">🔫 攻击</button>';
    else b += '<span class="mut">⚠️ 已攻击</span>';
    b += '<button onclick="actRotate()"' + (S.pts.pl < 3 ? ' disabled' : '') + '>🔄 转身3</button>';
    if (u.c.sp && (u.c.sp.indexOf('drone') >= 0 || u.c.sp.indexOf('drone0') >= 0)) {
        const free = u.c.sp.indexOf('drone0') >= 0;
        b += '<button onclick="actDrone()"' + (!free && S.pts.pl < 3 ? ' disabled' : '') + '>🛸 无人机' + (free ? '·免' : '3') + '</button>';
    }
    b += '<button onclick="cancelSel()">✖ 取消</button>';
    A.innerHTML = b;
}

function cancelSel() { S.sel = null;
    S.mode = null;
    S.hlCells = null;
    S.atkTargets = null;
    S.ammoSelection = null;
    S.planeAmmoSelection = null;
    document.getElementById('ammoPanel').classList.remove('on');
    renderAll(); }

function onHand(i) {
    if (S.active !== 'pl' || S.over) return;
    const inst = S.hand.pl[i];
    if (inst.c.cost > S.pts.pl) { showBanner('⚠️ 指挥点不足', 'warning'); return; }
    S.sel = { kind: 'hand', idx: i };
    S.atkTargets = null;
    S.ammoSelection = null;
    if (inst.c.tp === 'plane') {
        S.mode = 'sortie';
        S.planeAmmoSelection = null;
        showPlaneWeaponPanel(inst);
        return;
    } else {
        S.mode = 'deploy';
        S.hlCells = deployCells(inst.c, 'pl');
        if (!S.hlCells.length) { showBanner('⚠️ 没有可部署的空位', 'warning');
            S.sel = null;
            S.mode = null; }
    }
    renderAll();
}

function deployCells(c, side) {
    const rows = [side === 'pl' ? MAP.innerBottom : MAP.innerTop];
    if (c.sp && c.sp.indexOf('airdrop') >= 0) rows.push(side === 'pl' ? MAP.innerBottom - 1 : MAP.innerTop + 1);
    const res = [];
    for (let ri = 0; ri < rows.length; ri++) { const r = rows[ri]; for (let col = 0; col < MAP.cols; col++) if (!unitAt(r, col) && canEnterTerrain(r, col)) res.push([r, col]); }
    return res;
}

function selUnit() { return S.units.find(x => x.uid === S.sel.uid); }

function onUnit(uid) {
    if (S.active !== 'pl' || S.over) return;
    const u = S.units.find(x => x.uid === uid);
    if (!u) return;
    if (S.mode === 'sortie' && u.side === 'ai') { if (S.planeAmmoSelection) doSortie(u.r, u.col); else showBanner('⚠️ 请先选择飞机武器', 'warning'); return; }
    if (S.mode === 'atk' && S.atkTargets && S.atkTargets.indexOf(uid) >= 0) { resolveUnitAttack(uid); return; }
    if (u.side === 'pl') { S.sel = { kind: 'unit', uid };
        S.mode = null;
        S.hlCells = null;
        S.atkTargets = null;
        S.ammoSelection = null;
        S.planeAmmoSelection = null;
        document.getElementById('ammoPanel').classList.remove('on');
        renderAll(); }
}

function onCell(r, c) {
    if (S.active !== 'pl' || S.over || !S.sel) return;
    const inHl = S.hlCells && S.hlCells.some(x => x[0] === r && x[1] === c);
    if (!inHl) return;
    if (S.mode === 'deploy') {
        const inst = S.hand.pl[S.sel.idx];
        S.pts.pl -= inst.c.cost;
        const newUnit = { uid: inst.uid, c: inst.c, side: 'pl', r, col: c, hp: inst.c.hp, face: 'up', slow: false, atkLeft: 1, moved: false, eraOk: true, lastTgt: 0, era: { ...inst.era }, aps: inst.aps ? { ...inst.aps } : null };
        S.units.push(newUnit);
        S.hand.pl.splice(S.sel.idx, 1);
        S.planeAmmoSelection = null;
        log('✅ 部署 ' + inst.c.n + ' 到' + RLBL[r] + '带' + (c + 1) + '号位');
        showBanner('🚀 ' + inst.c.n + ' 部署！', 'success');
        updateOwners();
        cancelSel();
    } else if (S.mode === 'move') {
        const u = selUnit();
        S.pts.pl -= 3;
        u.r = r;
        u.col = c;
        u.moved = true;
        log('🚗 ' + u.c.n + ' 机动到' + RLBL[r] + '带' + (c + 1) + '号位');
        showBanner('🏃 ' + u.c.n + ' 机动', 'info');
        updateOwners();
        cancelSel();
    } else if (S.mode === 'sortie') { if (S.planeAmmoSelection) doSortie(r, c); else showBanner('⚠️ 请先选择飞机武器', 'warning'); } else if (S.mode === 'atk' && r === 0) { resolveBaseAttack(c); }
}

function actMove() { const u = selUnit(); if (!u) return;
    if (u.moved) { showBanner('⚠️ 本回合该单位已经移动过', 'warning'); return; }
    if (S.pts.pl < 3) { showBanner('⚠️ 指挥点不足，移动需要3点', 'warning'); return; }
    S.mode = 'move';
    S.atkTargets = null;
    S.hlCells = moveCells(u); if (!S.hlCells.length) { showBanner(u.slow ? '⚠️ 断腿中，无法移动' : '⚠️ 无处可去', 'warning');
        S.mode = null; }
    renderAll(); }

function moveCells(u) {
    if (u.slow) return [];
    const T = TYPES[u.c.tp], res = [], fwd = u.side === 'pl' ? -1 : 1;
    const latN = (u.c.sp && u.c.sp.indexOf('wheel3') >= 0) ? Math.round(T.lat * 1.5) : T.lat;
    const clearPath = (r1,c1,r2,c2) => {
        const dr = Math.sign(r2-r1), dc = Math.sign(c2-c1);
        let r=r1, c=c1;
        while (r !== r2 || c !== c2) { r += dr; c += dc; if (!canEnterTerrain(r,c) || unitAt(r,c)) return false; }
        return true;
    };
    for (let d = 1; d <= T.move; d++) for (let fi = 0; fi < 2; fi++) {
        const r = u.r + (fi === 0 ? fwd*d : -fwd*d);
        if (r >= MAP.innerTop && r <= MAP.innerBottom && clearPath(u.r,u.col,r,u.col)) res.push([r,u.col]);
    }
    for (let d = 1; d <= latN; d++) for (let si = 0; si < 2; si++) {
        const c = u.col + (si === 0 ? d : -d);
        if (c >= 0 && c < MAP.cols && clearPath(u.r,u.col,u.r,c)) res.push([u.r,c]);
    }
    return res;
}

/* ========== 飞机武器选择 ========== */
function planeAmmoList(inst) {
    return (inst.c.unitData && inst.c.unitData.ammo && inst.c.unitData.ammo.length)
        ? inst.c.unitData.ammo : [createAmmo('默认炸弹', 'he', inst.c.pdmg || 10, 50, 0.9)];
}

function showPlaneWeaponPanel(inst) {
    const panel = document.getElementById('ammoPanel');
    const ammos = planeAmmoList(inst);
    let html = '<div class="ammo-header"><span class="title">✈️ 选择挂载武器 — ' + inst.c.n + '</span><button class="back-btn" onclick="cancelAmmoPanel()">← 返回</button></div>';
    html += '<div class="mut" style="margin:-4px 0 8px">选择后再选择攻击目标；武器本身不额外消耗指挥点。</div>';
    ammos.forEach((ammo, idx) => {
        html += `<div class="ammo-item plane-weapon" onclick="selectPlaneAmmo(${idx})">
            <div class="ammo-info">
                <div class="ammo-name">${ammo.name} ${ammo.guidance ? '('+ammo.guidance+')' : ''}</div>
                <div class="ammo-desc">伤害:${ammo.dmg} · 穿透:${ammo.pen} · 命中:${(ammo.hitChance*100).toFixed(0)}%</div>
            </div><button onclick="event.stopPropagation();selectPlaneAmmo(${idx})">挂载</button>
        </div>`;
    });
    panel.innerHTML = html;
    panel.classList.add('on');
    panel.dataset.uid = inst.uid;
}

function selectPlaneAmmo(idx) {
    const panel = document.getElementById('ammoPanel');
    const uid = parseInt(panel.dataset.uid);
    const inst = S.hand.pl.find(x => x.uid === uid);
    if (!inst) return;
    const ammo = planeAmmoList(inst)[idx];
    S.planeAmmoSelection = { uid, ammo };
    panel.classList.remove('on');
    S.mode = 'sortie';
    S.hlCells = S.units.filter(u => u.side === 'ai').map(u => [u.r, u.col]);
    for (let c = 0; c < MAP.cols; c++) if (!S.base.ai.revPl || S.base.ai.slot === c) S.hlCells.push([0, c]);
    showBanner('已选择：' + ammo.name + '，请选择攻击目标', 'info');
    renderAll();
}

/* ========== 弹药选择面板 ========== */
function showAmmoPanel(unit) {
    const panel = document.getElementById('ammoPanel');
    if (!unit.c.unitData.ammo || unit.c.unitData.ammo.length === 0) {
        startAttackWithAmmo(unit, createAmmo('默认攻击', 'apfsds', 10, 10, 0.95));
        return;
    }
    let html = '<div class="ammo-header">';
    html += '<span class="title">🔫 选择弹药 — ' + unit.c.n + '</span>';
    html += '<button class="back-btn" onclick="cancelAmmoPanel()">← 返回</button>';
    html += '</div>';
    unit.c.unitData.ammo.forEach((ammo, idx) => {
        const disabled = S.pts.pl < ammo.cost ? 'disabled' : '';
        html += `<div class="ammo-item">
            <div class="ammo-info">
                <div class="ammo-name">${ammo.name} ${ammo.guidance?'('+ammo.guidance+')':''}</div>
                <div class="ammo-desc">伤害:${ammo.dmg} 穿透:${ammo.pen} 命中:${(ammo.hitChance*100).toFixed(0)}% 费用:${ammo.cost}</div>
            </div>
            <button ${disabled} onclick="selectAmmo(${idx})">选择</button>
        </div>`;
    });
    panel.innerHTML = html;
    panel.classList.add('on');
    panel.dataset.uid = unit.uid;
}

function cancelAmmoPanel() {
    document.getElementById('ammoPanel').classList.remove('on');
    S.ammoSelection = null;
    S.mode = null;
    S.atkSub = null;
    S.atkTargets = null;
    S.hlCells = null;
    renderAll();
}

function selectAmmo(idx) {
    const panel = document.getElementById('ammoPanel');
    const uid = parseInt(panel.dataset.uid);
    const unit = S.units.find(u => u.uid === uid);
    if (!unit) return;
    const ammo = unit.c.unitData.ammo[idx];
    panel.classList.remove('on');
    startAttackWithAmmo(unit, ammo);
}

function startAttackWithAmmo(unit, ammo) {
    if (!ammo) return;
    if (ammo.cost > 0) { if (S.pts.pl < ammo.cost) { showBanner('指挥点不足', 'warning'); return; }
        S.pts.pl -= ammo.cost; }
    S.ammoSelection = { uid: unit.uid, ammo };
    setAtkMode('ammo');
    renderAll();
}

function setAtkMode(sub) {
    const u = selUnit();
    if (!u) return;
    S.mode = 'atk';
    S.atkSub = sub;
    let tgts = S.units.filter(t => t.side === 'ai' && inRangeU(u, t));
    S.atkTargets = tgts.map(t => t.uid);
    S.hlCells = tgts.map(t => [t.r, t.col]);
    const rg = effRange(u.c);
    if (u.r - rg[0] <= 0) for (let c = 0; c < MAP.cols; c++) if (Math.abs(u.col - c) <= rg[1] && (!S.base.ai.revPl || S.base.ai.slot === c)) S.hlCells.push([0, c]);
    if (!S.hlCells.length) { showBanner('⚠️ 射程内没有目标', 'warning');
        S.mode = null;
        S.atkSub = null; }
    renderAll();
}

function actAtk() { const u = selUnit(); if (!u) return;
    showAmmoPanel(u); }

function actRotate() {
    const u = selUnit();
    if (!u) return;
    document.getElementById('actBar').innerHTML = '<span class="mut">' + u.c.n + ' 转向：</span>' +
        [
            ['up', '↑'],
            ['down', '↓'],
            ['left', '←'],
            ['right', '→']
        ].map(d => '<button onclick="doRotate(\'' + d[0] + '\')">' + d[1] + '</button>').join('') +
        '<button onclick="renderAct()">取消</button>';
}

function doRotate(dir) { const u = selUnit(); if (!u) return;
    S.pts.pl -= 3;
    u.face = dir;
    log('🔄 ' + u.c.n + ' 转向');
    showBanner('🔄 转向', 'info');
    cancelSel(); }

function actDrone() { const u = selUnit(); if (!u) return; const free = u.c.sp && u.c.sp.indexOf('drone0') >= 0; if (!free) S.pts.pl -= 3;
    showBanner('🛸 无人机升空，扫描周围' + MAP.droneRange + '格……', 'info');
    droneResolve('pl', u);
    cancelSel(); }

function droneResolve(side, scout) {
    const bs = side === 'pl' ? S.base.ai : S.base.pl;
    const revKey = side === 'pl' ? 'revPl' : 'revAI';
    if (bs[revKey]) { showBanner('ℹ️ 基地已侦查，无需重复', 'info'); return; }
    const enemyHasAA = S.units.some(x => x.side !== side && x.c.tp === 'aa');
    if (enemyHasAA && Math.random() < 0.5) { log('🛡️ 无人机被防空火力击落！');
        showBanner('无人机被击落', 'danger'); return; }
    const cells = scout ? droneCells(scout) : [];
    const baseRow = side === 'pl' ? 0 : MAP.rows - 1;
    const inScan = scout && cells.some(x => x[0] === baseRow && x[1] === bs.slot);
    if (!inScan) {
        log('🔭 无人机扫描完成：基地不在侦查范围内。');
        showBanner('未发现基地（侦查范围有限）', 'warning');
        return;
    }
    bs[revKey] = true;
    const msg = side === 'pl' ? '✅ 无人机成功锁定敌方基地！' : '⚠️ 敌方无人机发现了我方基地！';
    log(msg);
    showBanner(msg, 'success');
}

function resolveUnitAttack(uid) {
    const u = selUnit(),
        t = S.units.find(x => x.uid === uid);
    if (!u || !t) return;
    if (S.ammoSelection) {
        const ammo = S.ammoSelection.ammo;
        let hit = Math.random() < ammo.hitChance;
        if (!hit) {
            log(`💥 ${ammo.name} 未命中！`);
            showBanner('未命中', 'warning');
            u.atkLeft--;
            S.ammoSelection = null;
            checkWin();
            cancelSel();
            renderAll();
            return;
        }
        const result = resolveDamage(u, t, ammo);
        t.hp -= result.dmg;
        const dir = getHitDirection(u, t);
        log(`💥 结果：${u.c.n} → ${t.c.n} (${dir})，造成 ${result.dmg} 伤害，目标剩余 ${Math.max(0,t.hp)} HP`);
        showBanner(`命中 ${t.c.n}！-${result.dmg}`, 'danger');
        if (ammo.type === 'cannon' && u.c.sp && u.c.sp.includes('slow') && result.dmg > 0) { t.slow = true;
            log('🔧 ' + t.c.n + ' 断腿'); }
        if (t.hp <= 0) killUnit(t);
        u.atkLeft--;
        u.lastTgt = t.uid;
        S.ammoSelection = null;
    }
    checkWin();
    if (!S.over) cancelSel();
    renderAll();
}

function resolveBaseAttack(col) { const u = selUnit(); if (!u) return;
    u.atkLeft--;
    baseHit('pl', u, col);
    checkWin(); if (!S.over) cancelSel();
    renderAll(); }

function baseHit(side, u, col) {
    const bs = side === 'pl' ? S.base.ai : S.base.pl;
    const rev = side === 'pl' ? bs.revPl : bs.revAI;
    const dmg = baseDmgOf(u.c);
    if (rev) { bs.hp -= dmg;
        log('🏰 ' + u.c.n + ' 命中基地！' + dmg + ' 伤害，基地余 ' + bs.hp);
        showBanner('基地受击！-' + dmg, 'danger'); } else { if (col === bs.slot) bs.hp -= dmg;
        log('🏰 ' + u.c.n + ' 对后方 ' + (col + 1) + ' 号位盲打（结果未知）');
        showBanner('🔍 盲打', 'info'); }
    checkWin();
}

function baseDmgOf(c) { if (c.pdmg) return c.pdmg; if (c.tp === 'plane') return 15; return 5; }

function doSortie(r, c) {
    const inst = S.hand.pl[S.sel.idx];
    const cd = inst.c;
    S.pts.pl -= cd.cost;
    const ammo = (S.planeAmmoSelection && S.planeAmmoSelection.uid === inst.uid)
        ? S.planeAmmoSelection.ammo
        : (cd.unitData && cd.unitData.ammo ? cd.unitData.ammo[0] : createAmmo('默认炸弹', 'he', cd.pdmg || 10, 50, 0.9));
    log('✈ ' + cd.n + ' 出击！');
    showBanner(cd.n + ' 出击', 'info');
    const cover = S.units.filter(x => x.side === 'ai' && x.c.tp === 'aa' && Math.abs(x.r - r) <= effRange(x.c)[0] && Math.abs(x.col - c) <= effRange(x.c)[1]);
    let down = false;
    if (cover.length) {
        cover.sort((a, b) => b.c.aa - a.c.aa);
        const aa = cover[0];
        let aaDmg = 0;
        if (aa.c.unitData && aa.c.unitData.ammo) {
            aa.c.unitData.ammo.filter(a => a.type.startsWith('aa_')).forEach(a => { if (Math.random() < a.hitChance) aaDmg += a.dmg; });
        } else aaDmg = aa.c.aa || 0;
        inst.hp -= aaDmg;
        log('🎯 ' + aa.c.n + ' 拦截 ' + cd.n + '，造成 ' + aaDmg + ' 伤害');
        if (inst.hp <= 0) { down = true;
            log('☠ ' + cd.n + ' 被击落');
            S.hand.pl.splice(S.sel.idx, 1); }
    }
    if (!down) {
        if (r === 0) {
            const bs = S.base.ai,
                rev = bs.revPl;
            let dmg = ammo.dmg;
            if (rev) { bs.hp -= dmg;
                log('🏰 ' + cd.n + ' 命中基地！' + dmg + ' 伤害'); } else { if (c === bs.slot) bs.hp -= dmg;
                log('🏰 ' + cd.n + ' 盲炸基地'); }
        } else {
            const t = unitAt(r, c);
            if (t && t.side === 'ai') {
                const fakeAttacker = { r: 999, col: c, face: 'down' };
                const result = resolveDamage(fakeAttacker, t, ammo);
                t.hp -= result.dmg;
                log('✈ ' + cd.n + ' 投弹，' + result.msg + '，造成 ' + result.dmg + ' 伤害');
                if (t.hp <= 0) killUnit(t);
            }
        }
        if (!down && inst.hp > 0) log('✈ ' + cd.n + ' 返航 (HP' + inst.hp + ')');
    }
    checkWin();
    if (!S.over) cancelSel();
    renderAll();
}

function updateOwners() {
    for (let r = MAP.innerTop; r <= MAP.innerBottom; r++) {
        const pl = S.units.some(u => u.side === 'pl' && u.r === r);
        const ai = S.units.some(u => u.side === 'ai' && u.r === r);
        if (pl && !ai) S.bandOwner[r] = 'pl';
        else if (ai && !pl) S.bandOwner[r] = 'ai';
    }
    if (S.units.some(u => u.side === 'pl' && u.r === MAP.innerTop) && !S.base.ai.revPl) { S.base.ai.revPl = true;
        log('🔭 部队抵达敌方基地带，敌方基地点亮！');
        showBanner('基地点亮', 'success'); }
    if (S.units.some(u => u.side === 'ai' && u.r === MAP.innerBottom) && !S.base.pl.revAI) { S.base.pl.revAI = true;
        log('⚠️ 敌军推进到我方基地带，基地暴露！');
        showBanner('基地暴露', 'danger'); }
}

function checkWin() { if (S.over) return; if (S.base.ai.hp <= 0) { S.over = true;
        showOvl('🏆 胜利！', '敌方基地被摧毁！'); } else if (S.base.pl.hp <= 0) { S.over = true;
        showOvl('💀 战败', '你的基地被摧毁了……'); } }

function showOvl(t, s) {
    document.getElementById('ovlBox').innerHTML = '<h3 style="font-size:22px">' + t + '</h3><p style="margin:12px 0">' + s + '</p><button onclick="returnToLobby()">🏠 回大厅</button>';
    document.getElementById('ovl').classList.add('on');
}

function endTurn() {
    if (S.active !== 'pl' || S.over) return;
    S.units.forEach(u => { if (u.side === 'pl') { u.slow = false; u.moved = false; } });
    S.sel = null;
    S.mode = null;
    S.hlCells = null;
    S.atkTargets = null;
    S.ammoSelection = null;
    S.planeAmmoSelection = null;
    document.getElementById('ammoPanel').classList.remove('on');
    S.active = 'ai';
    renderAll();
    setTimeout(aiTurn, 500);
}



export { MAP_ZOOM, setMapZoom, changeMapZoom, startBattle, endTurn, renderAll, actMove, actAtk, actRotate, actDrone, onHand, onUnit, onCell, cancelSel, selUnit, unitAt, droneResolve, resolveUnitAttack, resolveBaseAttack, doSortie, resolveDamage, getHitDirection, inRangeU, baseHit, baseDmgOf, checkWin, returnToLobby, mkInst, drawCard, draw5, initBattle };