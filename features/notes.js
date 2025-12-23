/**
 * Note creation and management
 */

import { getState, setState, getNoteIndex, scheduleSave } from '../core/state.js';
import { uuid, THEMES } from '../utils/helpers.js';
import { startDrag, bringToFront } from '../utils/drag.js';
import { startResize } from '../utils/resize.js';
import { handleMediaDrop } from './media.js';

export function createNoteData(partial = {}) {
  const state = getState();
  const container = document.getElementById('sticky-notes-container');
  if (!container) {
    return {
      id: partial.id || uuid(),
      title: partial.title || '',
      text: partial.text || '',
      x: partial.x || 100,
      y: partial.y || 100,
      width: partial.width || 260,
      height: partial.height || 140,
      theme: partial.theme || state.config.defaultTheme || 'classicYellow'
    };
  }
  
  const rect = container.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const note = {
    id: partial.id || uuid(),
    title: partial.title || '',
    text: partial.text || '',
    x: partial.x ?? (cx - rect.left - 140 + (Math.random() * 60 - 30)),
    y: partial.y ?? (cy - rect.top - 40 + (Math.random() * 40 - 20)),
    width: partial.width || 260,
    height: partial.height || 140,
    theme: partial.theme || state.config.defaultTheme || 'classicYellow'
  };
  return note;
}

export function upsertNoteData(note) {
  const state = getState();
  const idx = state.notes.findIndex(n => n.id === note.id);
  if (idx === -1) {
    state.notes.push(note);
  } else {
    state.notes[idx] = note;
  }
}

export function renderAllNotes() {
  const state = getState();
  const noteIndex = getNoteIndex();
  const container = document.getElementById('sticky-notes-container');
  if (!container) return;
  
  container.innerHTML = '';
  noteIndex.clear();
  state.zCounter = 1;
  
  for (const note of state.notes) {
    createNoteElement(note);
  }
}

export function createNoteElement(note) {
  const state = getState();
  const noteIndex = getNoteIndex();
  const container = document.getElementById('sticky-notes-container');
  if (!container) return null;
  
  const el = document.createElement('div');
  el.className = 'note';
  el.dataset.id = note.id;
  el.dataset.theme = note.theme;
  el.style.left = note.x + 'px';
  el.style.top = note.y + 'px';
  el.style.width = note.width + 'px';
  el.style.height = note.height + 'px';
  el.style.zIndex = (++state.zCounter).toString();

  const header = document.createElement('div');
  header.className = 'note-header';

  const titleInput = document.createElement('input');
  titleInput.className = 'note-title';
  titleInput.value = note.title;
  titleInput.placeholder = 'Title…';

  const themeBtn = document.createElement('button');
  themeBtn.className = 'note-btn';
  themeBtn.title = 'Cycle theme';
  themeBtn.textContent = '🎨';

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'note-btn';
  deleteBtn.title = 'Delete note';
  deleteBtn.textContent = '✕';

  header.appendChild(titleInput);
  header.appendChild(themeBtn);
  header.appendChild(deleteBtn);

  const body = document.createElement('div');
  body.className = 'note-body';
  body.contentEditable = 'true';
  body.innerText = note.text;
  
  // Add drag and drop for media
  body.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });
  
  body.addEventListener('drop', async (e) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await handleMediaDrop(files, el);
    }
  });

  const resizeHandle = document.createElement('div');
  resizeHandle.className = 'note-resize-handle';

  el.appendChild(header);
  el.appendChild(body);
  el.appendChild(resizeHandle);
  container.appendChild(el);

  noteIndex.set(note.id, el);

  // Event wiring
  header.addEventListener('mousedown', (e) => startDrag(e, note, el));
  resizeHandle.addEventListener('mousedown', (e) => startResize(e, note, el));
  
  titleInput.addEventListener('input', () => {
    note.title = titleInput.value;
    upsertNoteData(note);
    scheduleSave();
  });
  
  body.addEventListener('input', () => {
    note.text = body.innerText;
    upsertNoteData(note);
    scheduleSave();
  });

  deleteBtn.addEventListener('click', () => {
    if (!confirm('Delete this note?')) return;
    const state = getState();
    const idx = state.notes.findIndex(n => n.id === note.id);
    if (idx !== -1) state.notes.splice(idx, 1);
    noteIndex.delete(note.id);
    el.remove();
    scheduleSave('Note deleted.');
  });

  themeBtn.addEventListener('click', () => {
    const idx = THEMES.indexOf(note.theme);
    const next = THEMES[(idx + 1) % THEMES.length];
    note.theme = next;
    el.dataset.theme = next;
    upsertNoteData(note);
    scheduleSave('Theme updated.');
  });

  return el;
}

// Export for global access
window.renderAllNotes = renderAllNotes;

