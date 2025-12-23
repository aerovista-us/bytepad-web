/**
 * Integration API for embedding BytePad in iframes or other hosts
 * Uses postMessage for communication
 */

let isEmbedded = false;
let hostOrigin = null;

/**
 * Initialize integration mode
 */
export function initIntegration() {
  // Check if we're in an iframe
  if (window.self !== window.top) {
    isEmbedded = true;
    hostOrigin = document.referrer ? new URL(document.referrer).origin : '*';
  }
  
  // Listen for messages from host
  window.addEventListener('message', handleHostMessage);
  
  // Send ready message to host
  if (isEmbedded) {
    sendToHost('bytepad-ready', {
      version: '1.0',
      features: ['boards', 'notes', 'media', 'markdown', 'search', 'export']
    });
  }
}

/**
 * Handle messages from host
 */
function handleHostMessage(event) {
  // In production, verify origin for security
  // if (event.origin !== hostOrigin) return;
  
  const { type, data } = event.data;
  
  switch (type) {
    case 'bytepad-load-board':
      loadBoardFromHost(data.boardId);
      break;
    case 'bytepad-create-note':
      createNoteFromHost(data);
      break;
    case 'bytepad-get-state':
      handleGetState();
      break;
    default:
      console.log('[Integration] Unknown message type:', type);
  }
}

/**
 * Send message to host
 */
export function sendToHost(type, data) {
  if (!isEmbedded) return;
  
  window.parent.postMessage({
    type,
    data,
    source: 'bytepad'
  }, hostOrigin || '*');
}

/**
 * Load board from host request
 */
async function loadBoardFromHost(boardId) {
  const { setCurrentBoard } = await import('../features/boards.js');
  await setCurrentBoard(boardId);
  sendToHost('bytepad-board-loaded', { boardId });
}

/**
 * Create note from host request
 */
async function createNoteFromHost(noteData) {
  const { createNoteData, createNoteElement, upsertNoteData } = await import('../features/notes.js');
  const { bringToFront } = await import('../utils/drag.js');
  const { scheduleSave } = await import('./state.js');
  
  const note = createNoteData(noteData);
  upsertNoteData(note);
  const el = createNoteElement(note);
  if (el) {
    bringToFront(el);
  }
  scheduleSave('Note created from host.');
  sendToHost('bytepad-note-created', { noteId: note.id });
}

/**
 * Get current state snapshot
 */
async function getStateSnapshot() {
  const { getState } = await import('./state.js');
  const state = getState();
  return {
    currentBoardId: state.currentBoardId,
    boardCount: state.boards.length,
    noteCount: state.notes.length
  };
}

/**
 * Handle get-state message
 */
async function handleGetState() {
  const snapshot = await getStateSnapshot();
  sendToHost('bytepad-state', snapshot);
}

/**
 * Check if BytePad is in embedded mode
 */
export function isEmbeddedMode() {
  return isEmbedded;
}

