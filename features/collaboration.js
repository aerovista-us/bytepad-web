/**
 * Collaboration features (sharing, URL-based access)
 * Foundation for future real-time sync
 */

import { getState } from '../core/state.js';

/**
 * Generate shareable link for a board (read-only)
 */
export function generateShareLink(boardId) {
  const state = getState();
  const board = state.boards.find(b => b.id === boardId);
  if (!board) return null;
  
  // For now, generate a URL with board ID
  // In a full implementation, this would create a share token
  const baseUrl = window.location.origin + window.location.pathname;
  const shareUrl = `${baseUrl}?board=${boardId}&mode=readonly`;
  
  return shareUrl;
}

/**
 * Copy share link to clipboard
 */
export async function copyShareLink(boardId) {
  const link = generateShareLink(boardId);
  if (!link) return false;
  
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch (e) {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = link;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch (err) {
      document.body.removeChild(textarea);
      return false;
    }
  }
}

/**
 * Check if app is in readonly mode from URL
 */
export function isReadOnlyMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'readonly';
}

/**
 * Get board ID from URL
 */
export function getBoardIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return params.get('board');
}

/**
 * Initialize collaboration features
 */
export function initCollaboration() {
  // Check if we're in readonly mode
  if (isReadOnlyMode()) {
    const boardId = getBoardIdFromURL();
    if (boardId) {
      // Disable editing
      document.addEventListener('DOMContentLoaded', () => {
        const container = document.getElementById('sticky-notes-container');
        if (container) {
          container.style.pointerEvents = 'none';
        }
        
        // Hide edit controls
        const settingsBtn = document.getElementById('settings-toggle-btn');
        const newBoardBtn = document.getElementById('new-board-btn');
        if (settingsBtn) settingsBtn.style.display = 'none';
        if (newBoardBtn) newBoardBtn.style.display = 'none';
      });
    }
  }
}

