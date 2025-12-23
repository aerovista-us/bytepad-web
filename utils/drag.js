/**
 * Drag functionality for notes
 */

import { getState, setState, scheduleSave, getNoteIndex } from '../core/state.js';

export function startDrag(e, note, el) {
  e.preventDefault();
  bringToFront(el);
  const rect = el.getBoundingClientRect();
  const containerRect = el.closest('#sticky-notes-container').getBoundingClientRect();
  const state = getState();
  
  setState({
    isDragging: {
      note,
      el,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      containerRect
    }
  });
  
  el.classList.add('dragging');
  window.addEventListener('mousemove', onDragMove);
  window.addEventListener('mouseup', stopDrag, { once: true });
}

function onDragMove(e) {
  const state = getState();
  if (!state.isDragging) return;
  
  const { note, el, offsetX, offsetY, containerRect } = state.isDragging;
  let x = e.clientX - containerRect.left - offsetX;
  let y = e.clientY - containerRect.top - offsetY;

  const maxX = containerRect.width - 80;
  const maxY = containerRect.height - 40;

  x = Math.max(-40, Math.min(x, maxX));
  y = Math.max(-40, Math.min(y, maxY));

  el.style.left = x + 'px';
  el.style.top = y + 'px';

  note.x = x;
  note.y = y;
}

function stopDrag() {
  const state = getState();
  if (!state.isDragging) return;
  
  const { note } = state.isDragging;
  
  // Update note in notes array
  const notes = state.notes;
  const idx = notes.findIndex(n => n.id === note.id);
  if (idx !== -1) {
    notes[idx] = { ...note };
  }
  
  state.isDragging.el.classList.remove('dragging');
  setState({ isDragging: null });
  window.removeEventListener('mousemove', onDragMove);
  scheduleSave();
}

export function bringToFront(el) {
  const state = getState();
  state.zCounter++;
  el.style.zIndex = state.zCounter.toString();
}

