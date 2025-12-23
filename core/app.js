/**
 * Main application orchestrator
 */

import { getState, loadConfig, loadMetadata } from './state.js';
import { saveMetadata } from './state.js';
import { initPlatform } from './platform.js';
import { ensureBoard, renderBoardSelect } from '../features/boards.js';
import { renderSplashBoardList, initSplash, hideSplash } from '../ui/splash.js';
import { initSettingsPanel } from '../ui/settings.js';
import { initMediaDropHandling } from '../features/media.js';
import { initCollaboration } from '../features/collaboration.js';
import { initHistoryKeyboard } from './history.js';
import { initIntegration } from './integration.js';

function initKeyboard() {
  window.addEventListener('keydown', async (e) => {
    if (e.key === 'n' || e.key === 'N') {
      const state = getState();
      if (!state.currentBoardId) return;
      
      // Import dynamically to avoid circular dependency
      const notesModule = await import('../features/notes.js');
      const dragModule = await import('../utils/drag.js');
      const { scheduleSave } = await import('./state.js');
      
      const note = notesModule.createNoteData();
      notesModule.upsertNoteData(note);
      const el = notesModule.createNoteElement(note);
      if (el) {
        dragModule.bringToFront(el);
      }
      scheduleSave('Note created.');
    }
  });
}

function initSearch() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;
  
  searchInput.addEventListener('input', async (e) => {
    const query = e.target.value.trim();
    if (!query) {
      // Clear search, show all notes
      const { renderAllNotes } = await import('../features/notes.js');
      renderAllNotes();
      return;
    }
    
    const { searchNotes, getSearchResults } = await import('../features/search.js');
    const results = searchNotes(query);
    
    // Highlight matching notes
    const { renderAllNotes } = await import('../features/notes.js');
    renderAllNotes();
    
    // Highlight search terms in visible notes
    const state = getState();
    results.forEach(result => {
      const noteEl = document.querySelector(`[data-id="${result.id}"]`);
      if (noteEl) {
        noteEl.style.border = '2px solid #00ffff';
        const body = noteEl.querySelector('.note-body');
        if (body) {
          const { highlightSearchTerms } = await import('../features/search.js');
          highlightSearchTerms(body, query);
        }
      }
    });
  });
}

function initDOM() {
  const dom = {
    container: document.getElementById('sticky-notes-container'),
    boardSelect: document.getElementById('board-select'),
    newBoardBtn: document.getElementById('new-board-btn')
  };

  if (!dom.container) {
    console.error('[BytePad] Missing sticky-notes-container');
    return;
  }

  if (dom.boardSelect) {
    dom.boardSelect.addEventListener('change', async () => {
      const id = dom.boardSelect.value;
      if (!id) return;
      const boardsModule = await import('../features/boards.js');
      await boardsModule.setCurrentBoard(id);
    });
  }

  if (dom.newBoardBtn) {
    dom.newBoardBtn.addEventListener('click', async () => {
      const name = prompt('New board name?');
      if (!name) return;
      const boardsModule = await import('../features/boards.js');
      await boardsModule.createNewBoard(name);
    });
  }
}

export async function init() {
  // Initialize platform first
  await initPlatform();
  
  initDOM();
  await loadConfig();
  await loadMetadata();
  renderBoardSelect();
  renderSplashBoardList();
  await initSplash();
  initSettingsPanel();
  initKeyboard();
  initSearch();
  initMediaDropHandling();
  initCollaboration();
  initHistoryKeyboard();
  initIntegration();

  // Apply window background
  const state = getState();
  const color = state.config.windowBgColor;
  const glow = state.config.windowBgGlow;
  document.body.style.background =
    `radial-gradient(circle at top left, ${color} 0, #02040a 55%, #010107 100%)`;
  document.body.style.boxShadow =
    `inset 0 0 120px rgba(0, 0, 0, 0.8), 0 0 ${glow * 1.5}px rgba(0, 255, 255, 0.15)`;

  // Auto select last board or default
  let initialBoardId = state.boards[0]?.id;
  if (!initialBoardId) {
    initialBoardId = 'default';
    ensureBoard(initialBoardId, 'Default Board');
    await saveMetadata();
  }
  // Don't load board until splash acknowledges it.
  // If you want to skip splash, uncomment:
  // hideSplash();
  // import('../features/boards.js').then(boardsModule => {
  //   boardsModule.setCurrentBoard(initialBoardId);
  // });
}

document.addEventListener('DOMContentLoaded', init);

