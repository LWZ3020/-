// ui.js - UI渲染
import { renderAll, MAP_ZOOM, setMapZoom, changeMapZoom } from './battleLogic.js';

export { renderAll, MAP_ZOOM, setMapZoom, changeMapZoom };

let toastTimer = null;
export function showBanner(msg, type = 'info', duration = 2500) {
  const el = document.getElementById('toast');
  if (!el) return;
  if (toastTimer) { clearTimeout(toastTimer); el.classList.remove('show'); }
  el.textContent = msg;
  el.className = type + ' show';
  toastTimer = setTimeout(() => { el.classList.remove('show'); }, duration);
}

export function showPage(id) {
  document.querySelectorAll('.scr').forEach(s => s.classList.remove('on'));
  const el = document.getElementById(id);
  if (el) el.classList.add('on');
}
