// main.js - 大厅UI与初始化
import { showPage, showBanner } from "./ui.js";
import { NAT, ROOM_INFO, ERA_INFO, cardAllowedInRoom, cardEra, RARITY } from "./config.js";
import { CARDS, CARD } from "./data.js";
import { loadDecks, saveDecks, defaultDeck } from "./deckUtils.js";
import { startBattle, returnToLobby, renderAll } from "./battleLogic.js";

// 全局配置
export const CFG = { nation: "ussr", deck: "__default__", diff: "easy", room: "late" };
export const DK = { nat: "ussr", room: "late", cards: [] };

// 注册到window以保持HTML onclick兼容
window.CFG = CFG;
window.DK = DK;
window.NAT = NAT;
window.ROOM_INFO = ROOM_INFO;
window.ERA_INFO = ERA_INFO;
window.CARDS = CARDS;
window.CARD = CARD;
window.RARITY = RARITY;
window.cardAllowedInRoom = cardAllowedInRoom;
window.cardEra = cardEra;
window.loadDecks = loadDecks;
window.saveDecks = saveDecks;
window.defaultDeck = defaultDeck;

// 大厅页面
export function openSetup() {
  showPage("scrSetup");
  const decks = loadDecks();
  const mine = Object.keys(decks).filter(k => decks[k].nat === CFG.nation);
  let html = "";
  Object.keys(NAT).forEach(n => {
    html += `<button class="${CFG.nation==='"+n+"'?'sel':''}" onclick="CFG.nation='${n}';openSetup()">${NAT[n]}</button>`;
  });
  document.getElementById("setNation").innerHTML = html;
  
  let dhtml = `<button class="${CFG.deck==='__default__'?'sel':''}" onclick="CFG.deck='__default__';openSetup()">默认卡组</button>`;
  mine.forEach(k => {
    dhtml += `<button class="${CFG.deck===k?'sel':''}" onclick="CFG.deck='${k}';openSetup()">${k}</button>`;
  });
  document.getElementById("setDeck").innerHTML = dhtml;
  
  document.getElementById("setDiff").innerHTML = ["easy","normal","hard"].map(d =>
    `<button class="${CFG.diff===d?'sel':''}" onclick="CFG.diff='${d}';openSetup()">${d==="easy"?"简单":d==="normal"?"中等":"困难"}</button>`
  ).join("");
  
  document.getElementById("setRoom").innerHTML = Object.keys(ROOM_INFO).map(r =>
    `<button class="${CFG.room===r?'sel':''}" onclick="CFG.room='${r}';openSetup()">${ROOM_INFO[r].label}</button>`
  ).join("");
  
  document.getElementById("setupErr").textContent = "";
}

export function openDeck() {
  showPage("scrDeck");
  DK.cards = defaultDeck(DK.nat, DK.room);
  window.renderDeck();
}

window.openSetup = openSetup;
window.openDeck = openDeck;

// 卡组编辑（通过window访问状态）
window.renderDeck = function() {
  document.getElementById("dkNation").innerHTML =
    Object.keys(NAT).map(n => `<button class="${DK.nat===n?'sel':''}" onclick="DK.nat='${n}';DK.cards=defaultDeck('${n}',DK.room);renderDeck()">${NAT[n]}</button>`).join("") +
    Object.keys(ROOM_INFO).map(r => `<button class="${DK.room===r?'sel':''}" onclick="DK.room='${r}';DK.cards=defaultDeck(DK.nat,DK.room);renderDeck()">${ROOM_INFO[r].label.split(" · ")[0]}</button>`).join("");
  const decks = loadDecks();
  document.getElementById("dkPresets").innerHTML = Object.keys(decks).filter(k => decks[k].nat === DK.nat).map(k => `<button onclick="dkLoad('${k}')">${k}</button><button class="warn" onclick="dkDel('${k}')">删</button>`).join("") || '<span class="mut">无已存方案</span>';
  const cnt = {};
  DK.cards.forEach(id => cnt[id] = (cnt[id] || 0) + 1);
  document.getElementById("dkInfo").textContent = `共 ${DK.cards.length}/40 张`;
  document.getElementById("dkList").innerHTML = Object.keys(cnt).map(id => {
    const c = CARD[id];
    return `<div class="deckline"><span>${c.n} <span class="mut">×${cnt[id]}</span></span><span><button onclick="dkRm('${id}')">−</button></span></div>`;
  }).join("");
  const pool = CARDS.filter(c => c.nat === DK.nat && cardAllowedInRoom(c, DK.room));
  document.getElementById("dkPool").innerHTML = Object.keys(ERA_INFO).map(era => {
    const cards = pool.filter(c => cardEra(c) === era);
    if (!cards.length) return "";
    return `<div class="era-section"><h3 class="era-title">${ERA_INFO[era].label}</h3>` + cards.map(c => {
      const n2 = cnt[c.id] || 0;
      return cardHTML(c, `<div class="row" style="margin-top:6px"><button onclick="dkAdd('${c.id}')" ${n2>=(c.rar==='ace'?2:4)||DK.cards.length>=40?'disabled':''}>＋添加 (${n2}/${RARITY[c.rar].max})</button></div>`);
    }).join("") + "</div>";
  }).join("");
};

window.dkAdd = function(id) { if (DK.cards.length >= 40) return; DK.cards.push(id); renderDeck(); };
window.dkRm = function(id) { const i = DK.cards.indexOf(id); if (i >= 0) DK.cards.splice(i, 1); renderDeck(); };
window.dkSave = function() {
  const n = document.getElementById("dkName").value.trim();
  if (!n) { showBanner("请输入方案名", "warn"); return; }
  const decks = loadDecks();
  decks[n] = { nat: DK.nat, room: DK.room, cards: DK.cards.slice() };
  saveDecks(decks);
  showBanner("已保存: " + n);
  renderDeck();
};
window.dkLoad = function(k) {
  const decks = loadDecks();
  const d = decks[k];
  if (d) { DK.nat = d.nat; DK.room = d.room; DK.cards = d.cards.slice(); renderDeck(); }
};
window.dkDel = function(k) {
  const decks = loadDecks();
  delete decks[k];
  saveDecks(decks);
  renderDeck();
};

// 画廊
export function openGallery() {
  showPage("scrGallery");
  document.getElementById("glFilter").innerHTML = Object.keys(NAT).map(n =>
    `<button onclick="window._glNat='${n}';openGallery()">${NAT[n]}</button>`
  ).join("") + '<button onclick="window._glNat=null;openGallery()">全部</button>';
  const nat = window._glNat;
  const pool = nat ? CARDS.filter(c => c.nat === nat) : CARDS;
  document.getElementById("glList").innerHTML = pool.map(c => cardHTML(c, renderEquipmentDetail(c))).join("");
}
window.openGallery = openGallery;

// 卡牌HTML工具函数
function cardHTML(c, extra = "") {
  const u = c.unitData || {};
  const ammo = u.ammo || [];
  return `<div class="card"><div class="cardName">${c.n} <span class="rar rar-${c.rar}">${RARITY[c.rar].label}</span></div>` +
    `<div class="cardMeta">${NAT[c.nat]} · ${c.tp ? ({"mbt":"主战","lt":"轻坦","spg":"火炮","atgm":"导弹车","aa":"防空","plane":"飞机"}[c.tp]||c.tp) : ""} · SP ${c.cost}</div>` +
    `<div class="cardStat">HP ${c.hp} · 攻 ${c.atk || 1} · ERA ${c.era||"暂无"}</div>` +
    (ammo.length ? `<div class="cardAmmo">${ammo.map(a => a.name).join(" · ")}</div>` : "") +
    extra + `</div>`;
}

// 新手教程
export function openTut() {
  showPage("scrTut");
  document.getElementById("tutText").innerHTML = `
<h4>基础规则</h4>
<div class="tip">雷霆卡牌是一款回合制战术卡牌游戏。指挥你的载具推进战线，攻占敌方基地！</div>
<div class="step"><b>回合流程：</b>部署→移动→攻击→结束回合。每回合获得指挥点(SP)。</div>
<div class="step"><b>地形效果：</b>平原(·)无影响、丘陵(⛰)轻微降命中、山地(▲)中等降命中、高山(◆)不可通行、河流(≈)轻微降命中、丛林(🌳)可隐蔽单位。</div>
<div class="step"><b>卡牌类型：</b>主战/轻坦/火炮/导弹车/防空/飞机。飞机无视地形直接轰炸。</div>
<div class="step"><b>无人机：</b>部分轻坦配备无人机，可侦查敌方基地位置。</div>
<h4>操作指南</h4>
<div class="step">点击手牌部署单位→点击棋盘格子→点击已部署单位选择行动→移动/攻击/转向</div>
<div class="step">飞机从手牌直接出击（出击），选择弹药和目标区域</div>
<h4>胜利条件</h4>
<div class="tip">摧毁敌方基地（HP归零）即可获胜！保护好你的基地。</div>
`;
}
window.openTut = openTut;

// 战斗启动
window.startBattle = function() {
  const deck = CFG.deck === "__default__" ? defaultDeck(CFG.nation, CFG.room) : (loadDecks()[CFG.deck]?.cards || defaultDeck(CFG.nation, CFG.room));
  const enemies = { ussr: "us", us: "ussr", ger: "ussr", chn: "us" };
  const enemyNat = enemies[CFG.nation] || "ussr";
  showPage("scrBattle");
  startBattle(CFG.nation, enemyNat, deck, CFG.room, CFG.diff);
};

// 初始化
document.addEventListener("DOMContentLoaded", () => {
  showPage("scrLobby");
  
  // 绑定按钮（如果HTML中没用onclick）
  const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
  bind("btnSetup", openSetup);
  bind("btnDeck", openDeck);
  bind("btnGallery", openGallery);
  bind("btnTut", openTut);
  bind("setupBack", () => showPage("scrLobby"));
  bind("deckBack", () => showPage("scrLobby"));
  bind("galleryBack", () => showPage("scrLobby"));
  bind("tutBack", () => showPage("scrLobby"));
  bind("btnStartBattle", startBattle);
  bind("dkSave", dkSave);
  
  // 移动端修复
  const isTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
  if (isTouch) {
    document.addEventListener("touchstart", function(e) {
      const t = e.target;
      if (t.tagName === "BUTTON") { t.click(); e.preventDefault(); }
    }, { passive: false });
  }
});
