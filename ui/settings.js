/**
 * Settings panel UI
 */

import { getState, saveConfig, saveBoardNotes, saveMetadata, scheduleSave } from '../core/state.js';
import { THEMES } from '../utils/helpers.js';
import { renderAllNotes } from '../features/notes.js';
import { downloadBoard, importBoardFromFile, exportAllBoards } from '../features/export.js';
import { getPlatform } from '../core/platform.js';

export function setStatus(message, type = 'info') {
  const status = document.getElementById('status-message-display');
  if (!status) return;
  
  status.textContent = message;
  status.className = 'setting-value-display';
  if (type === 'error') status.classList.add('error');
  else if (type === 'success') status.classList.add('success');
  
  if (type !== 'error') {
    setTimeout(() => {
      if (status.textContent === message) {
        status.textContent = 'Idle';
        status.className = 'setting-value-display';
      }
    }, 2500);
  }
}

// Export for global access
window.setStatus = setStatus;

function applyWindowBackground() {
  const state = getState();
  const color = state.config.windowBgColor;
  const glow = state.config.windowBgGlow;
  document.body.style.background =
    `radial-gradient(circle at top left, ${color} 0, #02040a 55%, #010107 100%)`;
  document.body.style.boxShadow =
    `inset 0 0 120px rgba(0, 0, 0, 0.8), 0 0 ${glow * 1.5}px rgba(0, 255, 255, 0.15)`;
}

export function initSettingsPanel() {
  const state = getState();
  
  // Populate themes
  const defaultThemeSelect = document.getElementById('default-theme-select');
  if (defaultThemeSelect) {
    defaultThemeSelect.innerHTML = '';
    THEMES.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t;
      opt.textContent = t.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
      defaultThemeSelect.appendChild(opt);
    });
    defaultThemeSelect.value = state.config.defaultTheme;
  }

  const saveLocationDisplay = document.getElementById('save-location-display');
  if (saveLocationDisplay) {
    saveLocationDisplay.textContent = '(Browser storage)';
  }

  const windowBgColor = document.getElementById('window-bg-color');
  const windowTransparency = document.getElementById('window-transparency');
  const transparencyValue = document.getElementById('transparency-value');
  
  if (windowBgColor) {
    windowBgColor.value = state.config.windowBgColor;
  }
  if (windowTransparency) {
    windowTransparency.value = state.config.windowBgGlow;
  }
  if (transparencyValue) {
    transparencyValue.textContent = `${state.config.windowBgGlow}%`;
  }
  
  applyWindowBackground();

  const settingsToggleBtn = document.getElementById('settings-toggle-btn');
  const settingsCloseBtn = document.getElementById('settings-close-btn');
  const settingsPanel = document.getElementById('settings-panel');
  const settingsOverlay = document.getElementById('settings-overlay');

  if (settingsToggleBtn && settingsPanel && settingsOverlay) {
    settingsToggleBtn.addEventListener('click', () => {
      settingsPanel.classList.add('visible');
      settingsOverlay.classList.add('visible');
    });
  }

  if (settingsCloseBtn && settingsPanel && settingsOverlay) {
    settingsCloseBtn.addEventListener('click', () => {
      settingsPanel.classList.remove('visible');
      settingsOverlay.classList.remove('visible');
    });
  }

  if (settingsOverlay && settingsPanel) {
    settingsOverlay.addEventListener('click', () => {
      settingsPanel.classList.remove('visible');
      settingsOverlay.classList.remove('visible');
    });
  }

  if (defaultThemeSelect) {
    defaultThemeSelect.addEventListener('change', async () => {
      state.config.defaultTheme = defaultThemeSelect.value;
      await saveConfig();
      setStatus('Default theme updated.', 'success');
    });
  }

  const manualSaveBtn = document.getElementById('manual-save-btn');
  if (manualSaveBtn) {
    manualSaveBtn.addEventListener('click', async () => {
      if (!state.currentBoardId) return;
      await saveBoardNotes(state.currentBoardId);
      await saveMetadata();
      await saveConfig();
      setStatus('Notes saved.', 'success');
    });
  }

  const clearAllBtn = document.getElementById('clear-all-btn');
  if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
      if (!confirm('Clear all notes on this board?')) return;
      state.notes = [];
      renderAllNotes();
      scheduleSave('All notes cleared.');
    });
  }

  if (windowBgColor) {
    windowBgColor.addEventListener('input', async () => {
      state.config.windowBgColor = windowBgColor.value;
      await saveConfig();
      applyWindowBackground();
    });
  }

  if (windowTransparency && transparencyValue) {
    windowTransparency.addEventListener('input', async () => {
      const val = parseInt(windowTransparency.value, 10) || 0;
      state.config.windowBgGlow = val;
      transparencyValue.textContent = `${val}%`;
      await saveConfig();
      applyWindowBackground();
    });
  }

  const resetWindowBg = document.getElementById('reset-window-bg');
  if (resetWindowBg && windowBgColor && windowTransparency && transparencyValue) {
    resetWindowBg.addEventListener('click', async () => {
      state.config.windowBgColor = '#050a12';
      state.config.windowBgGlow = 20;
      windowBgColor.value = state.config.windowBgColor;
      windowTransparency.value = state.config.windowBgGlow;
      transparencyValue.textContent = `${state.config.windowBgGlow}%`;
      await saveConfig();
      applyWindowBackground();
      setStatus('Window background reset.', 'success');
    });
  }

  // Export/Import buttons
  const exportBoardBtn = document.getElementById('export-board-btn');
  if (exportBoardBtn) {
    exportBoardBtn.addEventListener('click', async () => {
      if (!state.currentBoardId) {
        setStatus('No board selected.', 'error');
        return;
      }
      try {
        await downloadBoard(state.currentBoardId);
        setStatus('Board exported.', 'success');
      } catch (e) {
        setStatus('Export failed.', 'error');
      }
    });
  }

  const importBoardBtn = document.getElementById('import-board-btn');
  if (importBoardBtn) {
    importBoardBtn.addEventListener('click', async () => {
      try {
        const success = await importBoardFromFile();
        if (success) {
          setStatus('Board imported.', 'success');
        }
      } catch (e) {
        setStatus('Import failed.', 'error');
      }
    });
  }

  const exportAllBtn = document.getElementById('export-all-btn');
  if (exportAllBtn) {
    exportAllBtn.addEventListener('click', async () => {
      try {
        const json = await exportAllBoards();
        const platform = getPlatform();
        await platform.dialogs.saveFile({
          filename: 'bytepad-export-all.json',
          content: json,
          type: 'application/json'
        });
        setStatus('All boards exported.', 'success');
      } catch (e) {
        setStatus('Export failed.', 'error');
      }
    });
  }
}

