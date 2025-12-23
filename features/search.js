/**
 * Search and filtering functionality
 */

import { getState } from '../core/state.js';

let searchResults = [];

/**
 * Search across all notes in current board
 */
export function searchNotes(query) {
  const state = getState();
  if (!query || !query.trim()) {
    searchResults = [];
    return [];
  }
  
  const lowerQuery = query.toLowerCase();
  searchResults = state.notes.filter(note => {
    const titleMatch = note.title?.toLowerCase().includes(lowerQuery);
    const textMatch = note.text?.toLowerCase().includes(lowerQuery);
    return titleMatch || textMatch;
  });
  
  return searchResults;
}

/**
 * Search across all boards
 */
export async function searchAllBoards(query) {
  const { BOARD_KEY } = await import('../utils/helpers.js');
  const { getPlatform } = await import('../core/platform.js');
  const platform = getPlatform();
  
  const results = [];
  const lowerQuery = query.toLowerCase();
  
  // Search through all boards
  for (const board of getState().boards) {
    const boardKey = BOARD_KEY(board.id);
    const notes = await platform.storage.load(boardKey);
    if (Array.isArray(notes)) {
      const matchingNotes = notes.filter(note => {
        const titleMatch = note.title?.toLowerCase().includes(lowerQuery);
        const textMatch = note.text?.toLowerCase().includes(lowerQuery);
        return titleMatch || textMatch;
      });
      
      if (matchingNotes.length > 0) {
        results.push({
          boardId: board.id,
          boardName: board.name,
          notes: matchingNotes
        });
      }
    }
  }
  
  return results;
}

/**
 * Filter notes by theme
 */
export function filterByTheme(theme) {
  const state = getState();
  return state.notes.filter(note => note.theme === theme);
}

/**
 * Get search results
 */
export function getSearchResults() {
  return searchResults;
}

/**
 * Highlight search terms in element
 */
export function highlightSearchTerms(element, query) {
  if (!query || !element) return;
  
  const text = element.textContent;
  const regex = new RegExp(`(${query})`, 'gi');
  const highlighted = text.replace(regex, '<mark>$1</mark>');
  element.innerHTML = highlighted;
}

