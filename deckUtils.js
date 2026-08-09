import { CARDS } from './data.js';
import { cardAllowedInRoom } from './config.js';
import { shuffle } from './utils.js';

const DKKEY = 'wtcc_decks_v3';

export function loadDecks() {
  try { return JSON.parse(localStorage.getItem(DKKEY)) || {}; } catch (e) { return {}; }
}

export function saveDecks(d) {
  localStorage.setItem(DKKEY, JSON.stringify(d));
}

export function defaultDeck(nat, room = 'late') {
  const pool = CARDS.filter(c => c.nat === nat && cardAllowedInRoom(c, room));
  if (!pool.length) return [];
  const weighted = [];
  pool.forEach(c => {
    const copies = c.rar === 'normal' ? 4 : (c.rar === 'elite' ? 2 : 1);
    for (let i = 0; i < copies; i++) weighted.push(c.id);
  });
  const deck = [];
  let i = 0;
  const shuffled = shuffle(weighted);
  while (deck.length < 25 && i < shuffled.length) {
    const id = shuffled[i];
    const count = deck.filter(x => x === id).length;
    const max = 4;
    if (count < max) deck.push(id);
    i++;
  }
  return deck;
}
