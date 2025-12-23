/**
 * Electron legacy platform adapter
 * Wraps window.electron.* APIs (temporary compatibility layer)
 */

export function createElectronPlatform() {
  if (typeof window === 'undefined' || !window.electron) {
    throw new Error('Electron platform not available. window.electron is not defined.');
  }
  
  const electron = window.electron;
  
  return {
    storage: {
      async load(key) {
        // Use electron.invoke('load-data', ...)
        try {
          const result = await electron.invoke('load-data', { fileName: key });
          return result.data || null;
        } catch (e) {
          console.error('[ElectronPlatform] Failed to load', key, e);
          return null;
        }
      },
      
      async save(key, value) {
        try {
          const result = await electron.invoke('save-data', { fileName: key, data: value });
          return result.success || false;
        } catch (e) {
          console.error('[ElectronPlatform] Failed to save', key, e);
          return false;
        }
      },
      
      async delete(key) {
        try {
          const result = await electron.invoke('delete-file', { fileName: key });
          return result.success || false;
        } catch (e) {
          console.error('[ElectronPlatform] Failed to delete', key, e);
          return false;
        }
      },
      
      async list(prefix) {
        // Electron doesn't have a direct list API, return empty for now
        return [];
      }
    },
    
    dialogs: {
      async openFile(options = {}) {
        // Use electron IPC for file dialogs
        try {
          const result = await electron.invoke('show-open-dialog', options);
          return result;
        } catch (e) {
          console.error('[ElectronPlatform] Failed to open file', e);
          return null;
        }
      },
      
      async saveFile(options = {}) {
        try {
          const result = await electron.invoke('show-save-dialog', options);
          return result;
        } catch (e) {
          console.error('[ElectronPlatform] Failed to save file', e);
          return false;
        }
      },
      
      async selectDirectory() {
        try {
          const result = await electron.invoke('select-save-directory');
          return result;
        } catch (e) {
          console.error('[ElectronPlatform] Failed to select directory', e);
          return null;
        }
      }
    },
    
    fs: {
      async read(path) {
        try {
          const result = await electron.invoke('read-file', { path });
          return result.content || null;
        } catch (e) {
          throw new Error(`Failed to read file: ${e.message}`);
        }
      },
      
      async write(path, data) {
        try {
          const result = await electron.invoke('write-file', { path, content: data });
          return result.success || false;
        } catch (e) {
          throw new Error(`Failed to write file: ${e.message}`);
        }
      },
      
      async exists(path) {
        try {
          const result = await electron.invoke('file-exists', { path });
          return result.exists || false;
        } catch (e) {
          return false;
        }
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
        if (electron.on) {
          electron.on(event, handler);
        } else {
          window.addEventListener(event, handler);
        }
      },
      
      off(event, handler) {
        if (electron.removeListener) {
          electron.removeListener(event, handler);
        } else {
          window.removeEventListener(event, handler);
        }
      },
      
      emit(event, data) {
        if (electron.send) {
          electron.send(event, data);
        } else {
          window.dispatchEvent(new CustomEvent(event, { detail: data }));
        }
      }
    }
  };
}

