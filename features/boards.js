/**
 * Board management functionality
 */

import { getState, setState, saveMetadata, loadBoardNotes } from '../core/state.js';

// Make saveMetadata available for synchronous calls (it's async but we can await it)
export async function saveMetadataAsync() {
  await saveMetadata();
}
import { sanitizeBoardId } from '../utils/helpers.js';

export function ensureBoard(id, name) {
  const state = getState();
  const existing = state.boards.find(b => b.id === id);
  if (existing) return existing;
  const board = { id, name, createdAt: Date.now(), updatedAt: Date.now() };
  state.boards.push(board);
  return board;
}

export async function setCurrentBoard(boardId) {
  const state = getState();
  const board = state.boards.find(b => b.id === boardId);
  if (!board) return;
  
  setState({ currentBoardId: boardId });
  board.updatedAt = Date.now();
  await saveMetadata();
  renderBoardSelect();
  await loadBoardNotes(boardId);
  
  // Trigger note rendering
  const notesModule = await import('./notes.js');
  notesModule.renderAllNotes();
  
  if (typeof window.setStatus === 'function') {
    window.setStatus(`Loaded board "${board.name}"`, 'info');
  }
}

export function renderBoardSelect() {
  const state = getState();
  const boardSelect = document.getElementById('board-select');
  if (!boardSelect) return;
  
  boardSelect.innerHTML = '';
  state.boards
    .slice()
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .forEach(board => {
      const opt = document.createElement('option');
      opt.value = board.id;
      opt.textContent = board.name;
      boardSelect.appendChild(opt);
    });
  
  if (state.currentBoardId) {
    boardSelect.value = state.currentBoardId;
  }
}

export async function createNewBoard(name) {
  const trimmed = name.trim();
  if (!trimmed) return;
  const id = sanitizeBoardId(trimmed);
  const board = ensureBoard(id, trimmed);
  await saveMetadata();
  await setCurrentBoard(board.id);
}

