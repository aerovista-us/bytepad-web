/**
 * Resize functionality for notes
 */

import { getState, setState, scheduleSave } from '../core/state.js';
import { bringToFront } from './drag.js';

export function startResize(e, note, el) {
  e.preventDefault();
  e.stopPropagation();
  const rect = el.getBoundingClientRect();
  const containerRect = el.closest('#sticky-notes-container').getBoundingClientRect();
  const state = getState();
  
  setState({
    isResizing: {
      note,
      el,
      startX: e.clientX,
      startY: e.clientY,
      startWidth: rect.width,
      startHeight: rect.height,
      containerRect
    }
  });
  
  bringToFront(el);
  window.addEventListener('mousemove', onResizeMove);
  window.addEventListener('mouseup', stopResize, { once: true });
}

function onResizeMove(e) {
  const state = getState();
  if (!state.isResizing) return;
  
  const { note, el, startX, startY, startWidth, startHeight, containerRect } = state.isResizing;
  const dx = e.clientX - startX;
  const dy = e.clientY - startY;

  let w = startWidth + dx;
  let h = startHeight + dy;

  w = Math.max(160, Math.min(w, containerRect.width - 40));
  h = Math.max(80, Math.min(h, containerRect.height - 40));

  el.style.width = w + 'px';
  el.style.height = h + 'px';

  note.width = w;
  note.height = h;
}

function stopResize() {
  const state = getState();
  if (!state.isResizing) return;
  
  const { note } = state.isResizing;
  
  // Update note in notes array
  const notes = state.notes;
  const idx = notes.findIndex(n => n.id === note.id);
  if (idx !== -1) {
    notes[idx] = { ...note };
  }
  
  setState({ isResizing: null });
  window.removeEventListener('mousemove', onResizeMove);
  scheduleSave();
}

