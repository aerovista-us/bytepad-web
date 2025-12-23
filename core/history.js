/**
 * Undo/Redo system using command pattern
 */

const MAX_HISTORY = 50;

let history = [];
let historyIndex = -1;

/**
 * Command interface
 */
export class Command {
  execute() {}
  undo() {}
}

/**
 * Add command to history
 */
export function executeCommand(command) {
  // Remove any commands after current index (when undoing and then doing something new)
  if (historyIndex < history.length - 1) {
    history = history.slice(0, historyIndex + 1);
  }
  
  // Execute command
  command.execute();
  
  // Add to history
  history.push(command);
  historyIndex++;
  
  // Limit history size
  if (history.length > MAX_HISTORY) {
    history.shift();
    historyIndex--;
  }
}

/**
 * Undo last command
 */
export function undo() {
  if (historyIndex >= 0) {
    const command = history[historyIndex];
    command.undo();
    historyIndex--;
    return true;
  }
  return false;
}

/**
 * Redo last undone command
 */
export function redo() {
  if (historyIndex < history.length - 1) {
    historyIndex++;
    const command = history[historyIndex];
    command.execute();
    return true;
  }
  return false;
}

/**
 * Clear history
 */
export function clearHistory() {
  history = [];
  historyIndex = -1;
}

/**
 * Check if undo is available
 */
export function canUndo() {
  return historyIndex >= 0;
}

/**
 * Check if redo is available
 */
export function canRedo() {
  return historyIndex < history.length - 1;
}

/**
 * Initialize keyboard shortcuts for undo/redo
 */
export function initHistoryKeyboard() {
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.key === 'y') || (e.key === 'z' && e.shiftKey)) {
        e.preventDefault();
        redo();
      }
    }
  });
}

