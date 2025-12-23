/**
 * Utility functions for BytePad
 */

export function uuid() {
  return 'n-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function sanitizeBoardId(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'default';
}

export const THEMES = ['classicYellow', 'whiteout', 'smokeSilver', 'purple', 'blackout'];

export const STORAGE_PREFIX = 'bytepad_ultra_web_';
export const CONFIG_KEY = STORAGE_PREFIX + 'config';
export const META_KEY = STORAGE_PREFIX + 'metadata';
export const BOARD_KEY = (id) => STORAGE_PREFIX + 'board_' + id;

