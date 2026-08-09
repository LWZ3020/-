// gameState.js - 游戏状态管理
import { getState as bl_getState, setState as bl_setState, startBattle as bl_startBattle } from './battleLogic.js';

export function getState() { return bl_getState(); }
export function setState(newS) { bl_setState(newS); }
export function initBattle(playerNation, enemyNation, playerDeck, room, diff) {
  return bl_startBattle(playerNation, enemyNation, playerDeck, room, diff);
}
