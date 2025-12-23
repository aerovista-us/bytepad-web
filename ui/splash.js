/**
 * Splash screen and board selection UI
 */

import { getState } from '../core/state.js';

export function renderSplashBoardList() {
  const state = getState();
  const splashBoards = document.getElementById('splash-boards');
  if (!splashBoards) return;
  
  splashBoards.innerHTML = '';
  state.boards
    .slice()
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    .forEach(board => {
      const row = document.createElement('div');
      row.className = 'splash-board-item';
      row.dataset.id = board.id;

      const name = document.createElement('div');
      name.className = 'splash-board-name';
      name.textContent = board.name;

      const meta = document.createElement('div');
      meta.className = 'splash-board-meta';
      const date = new Date(board.updatedAt || board.createdAt);
      meta.textContent = `${date.toLocaleDateString()} · ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

      row.appendChild(name);
      row.appendChild(meta);
      row.addEventListener('click', async () => {
        hideSplash();
        const boardsModule = await import('../features/boards.js');
        await boardsModule.setCurrentBoard(board.id);
      });

      splashBoards.appendChild(row);
    });
}

export function hideSplash() {
  const splashRoot = document.getElementById('splash-root');
  if (!splashRoot) return;
  
  splashRoot.classList.add('hidden');
  setTimeout(() => {
    splashRoot.style.display = 'none';
  }, 260);
}

export async function initSplash() {
  const splashNewBtn = document.getElementById('splash-new-btn');
  const splashNewInput = document.getElementById('splash-new-input');
  
  if (splashNewBtn) {
    splashNewBtn.addEventListener('click', async () => {
      if (!splashNewInput) return;
      const name = splashNewInput.value;
      if (!name.trim()) return;
      const boardsModule = await import('../features/boards.js');
      await boardsModule.createNewBoard(name);
      hideSplash();
    });
  }
  
  if (splashNewInput) {
    splashNewInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && splashNewBtn) {
        splashNewBtn.click();
      }
    });
  }
  
  renderSplashBoardList();
}

