/**
 * Application state management
 */

import { CONFIG_KEY, META_KEY, BOARD_KEY } from '../utils/helpers.js';
import { getPlatform } from './platform.js';

let state = {
  boards: [],
  currentBoardId: null,
  notes: [], // current board notes
  config: {
    defaultTheme: 'classicYellow',
    windowBgColor: '#050a12',
    windowBgGlow: 20
  },
  isDragging: null,
  isResizing: null,
  zCounter: 1
};

const noteIndex = new Map(); // id -> HTMLElement

/* PERSISTENCE */

async function loadJSON(key, fallback) {
  try {
    const platform = getPlatform();
    const value = await platform.storage.load(key);
    return value !== null ? value : fallback;
  } catch (e) {
    console.error('[BytePad] Failed to load', key, e);
    return fallback;
  }
}

async function saveJSON(key, value) {
  try {
    const platform = getPlatform();
    await platform.storage.save(key, value);
  } catch (e) {
    console.error('[BytePad] Failed to save', key, e);
  }
}

export async function loadConfig() {
  const cfg = await loadJSON(CONFIG_KEY, null);
  if (cfg && typeof cfg === 'object') {
    state.config = { ...state.config, ...cfg };
  }
}

export async function saveConfig() {
  await saveJSON(CONFIG_KEY, state.config);
}

export async function loadMetadata() {
  const meta = await loadJSON(META_KEY, null);
  if (Array.isArray(meta) && meta.length > 0) {
    state.boards = meta;
  } else {
    state.boards = [{
      id: 'default',
      name: 'Default Board',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }];
    await saveJSON(META_KEY, state.boards);
  }
}

export async function saveMetadata() {
  await saveJSON(META_KEY, state.boards);
}

export async function loadBoardNotes(boardId) {
  const notes = await loadJSON(BOARD_KEY(boardId), []);
  state.notes = Array.isArray(notes) ? notes : [];
  noteIndex.clear();
}

export async function saveBoardNotes(boardId) {
  await saveJSON(BOARD_KEY(boardId), state.notes);
}

let saveTimeout = null;
export function scheduleSave(status = 'Saved.') {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(async () => {
    if (!state.currentBoardId) return;
    await saveBoardNotes(state.currentBoardId);
    await saveMetadata();
    await saveConfig();
    if (typeof window.setStatus === 'function') {
      window.setStatus(status, 'success');
    }
  }, 400);
}

// Export for global access
window.scheduleSave = scheduleSave;

// Export state getters and setters
export function getState() {
  return state;
}

export function getNoteIndex() {
  return noteIndex;
}

export function setState(updates) {
  Object.assign(state, updates);
}

