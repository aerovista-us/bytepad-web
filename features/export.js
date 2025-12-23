/**
 * Export/import functionality
 */

import { getState } from '../core/state.js';
import { getPlatform } from '../core/platform.js';
import { BOARD_KEY } from '../utils/helpers.js';

/**
 * Export single board as JSON
 */
export async function exportBoard(boardId) {
  const state = getState();
  const board = state.boards.find(b => b.id === boardId);
  if (!board) return null;
  
  const platform = getPlatform();
  const boardKey = BOARD_KEY(boardId);
  const notes = await platform.storage.load(boardKey);
  
  const exportData = {
    version: '1.0',
    board: {
      id: board.id,
      name: board.name,
      createdAt: board.createdAt,
      updatedAt: board.updatedAt
    },
    notes: notes || []
  };
  
  return JSON.stringify(exportData, null, 2);
}

/**
 * Export all boards as archive
 */
export async function exportAllBoards() {
  const state = getState();
  const platform = getPlatform();
  
  const archive = {
    version: '1.0',
    exportedAt: Date.now(),
    boards: [],
    config: state.config
  };
  
  for (const board of state.boards) {
    const boardKey = BOARD_KEY(board.id);
    const notes = await platform.storage.load(boardKey);
    
    archive.boards.push({
      id: board.id,
      name: board.name,
      createdAt: board.createdAt,
      updatedAt: board.updatedAt,
      notes: notes || []
    });
  }
  
  return JSON.stringify(archive, null, 2);
}

/**
 * Import board from JSON
 */
export async function importBoard(jsonData) {
  try {
    const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    
    if (!data.board || !data.notes) {
      throw new Error('Invalid board format');
    }
    
    const { ensureBoard, setCurrentBoard } = await import('./boards.js');
    const { getState, setState, saveBoardNotes, saveMetadata } = await import('../core/state.js');
    
    // Create or update board
    const board = ensureBoard(data.board.id, data.board.name);
    board.createdAt = data.board.createdAt || Date.now();
    board.updatedAt = data.board.updatedAt || Date.now();
    
    // Set notes in state and save
    const state = getState();
    setState({ notes: data.notes });
    await saveBoardNotes(board.id);
    await saveMetadata();
    
    // Switch to imported board
    await setCurrentBoard(board.id);
    
    return board;
  } catch (e) {
    console.error('[Export] Failed to import board', e);
    throw e;
  }
}

/**
 * Download board as JSON file
 */
export async function downloadBoard(boardId) {
  const json = await exportBoard(boardId);
  if (!json) return;
  
  const state = getState();
  const board = state.boards.find(b => b.id === boardId);
  const filename = `${board?.name || 'board'}-${boardId}.json`;
  
  const platform = getPlatform();
  await platform.dialogs.saveFile({
    filename,
    content: json,
    type: 'application/json'
  });
}

/**
 * Import board from file
 */
export async function importBoardFromFile() {
  const platform = getPlatform();
  const file = await platform.dialogs.openFile({
    accept: '.json,application/json'
  });
  
  if (file && file.content) {
    await importBoard(file.content);
    return true;
  }
  
  return false;
}

