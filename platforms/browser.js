/**
 * Browser platform implementation
 * Uses IndexedDB for storage, native browser APIs for everything else
 */

import { storageAPI, migrateFromLocalStorage } from '../core/storage.js';

let storageInitialized = false;

async function ensureStorageInitialized() {
  if (!storageInitialized) {
    // Migrate from localStorage if needed
    await migrateFromLocalStorage();
    storageInitialized = true;
  }
}

export async function createBrowserPlatform() {
  // Initialize storage and migrate if needed
  await ensureStorageInitialized();
  
  return {
    storage: {
      async load(key) {
        await ensureStorageInitialized();
        return await storageAPI.load(key);
      },
      
      async save(key, value) {
        await ensureStorageInitialized();
        return await storageAPI.save(key, value);
      },
      
      async delete(key) {
        await ensureStorageInitialized();
        return await storageAPI.delete(key);
      },
      
      async list(prefix) {
        await ensureStorageInitialized();
        return await storageAPI.list(prefix);
      }
    },
    
    dialogs: {
      async openFile(options = {}) {
        return new Promise((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          if (options.accept) {
            input.accept = options.accept;
          }
          input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
              const reader = new FileReader();
              reader.onload = (event) => {
                resolve({
                  name: file.name,
                  content: event.target.result,
                  type: file.type
                });
              };
              reader.readAsText(file);
            } else {
              resolve(null);
            }
          };
          input.click();
        });
      },
      
      async saveFile(options = {}) {
        // Browser can't directly save files, so we create a download
        const blob = new Blob([options.content || ''], { type: options.type || 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = options.filename || 'download';
        a.click();
        URL.revokeObjectURL(url);
        return true;
      },
      
      async selectDirectory() {
        // Browser can't select directories directly
        // This will be a no-op in browser mode
        console.warn('[BrowserPlatform] Directory selection not available in browser');
        return null;
      }
    },
    
    fs: {
      async read(path) {
        // Not available in browser
        throw new Error('File system access not available in browser mode');
      },
      
      async write(path, data) {
        // Not available in browser
        throw new Error('File system access not available in browser mode');
      },
      
      async exists(path) {
        // Not available in browser
        return false;
      }
    },
    
    media: {
      async playAudio(src) {
        const audio = new Audio(src);
        return {
          play: () => audio.play(),
          pause: () => audio.pause(),
          stop: () => {
            audio.pause();
            audio.currentTime = 0;
          },
          setVolume: (vol) => { audio.volume = vol; },
          element: audio
        };
      },
      
      async loadImage(src) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      }
    },
    
    events: {
      on(event, handler) {
        window.addEventListener(event, handler);
      },
      
      off(event, handler) {
        window.removeEventListener(event, handler);
      },
      
      emit(event, data) {
        window.dispatchEvent(new CustomEvent(event, { detail: data }));
      }
    }
  };
}

