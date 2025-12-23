/**
 * AeroCoreOS platform adapter
 * Wraps window.aero.* APIs
 */

export function createAeroPlatform() {
  if (typeof window === 'undefined' || !window.aero) {
    throw new Error('AeroCoreOS platform not available. window.aero is not defined.');
  }
  
  const aero = window.aero;
  
  return {
    storage: {
      async load(key) {
        // Use aero.storage or aero.legacy for storage
        if (aero.storage && aero.storage.loadJson) {
          return await aero.storage.loadJson(key);
        } else if (aero.legacy && aero.legacy.loadData) {
          const result = await aero.legacy.loadData({ fileName: key });
          return result.data || null;
        }
        return null;
      },
      
      async save(key, value) {
        if (aero.storage && aero.storage.saveJson) {
          return await aero.storage.saveJson(key, value);
        } else if (aero.legacy && aero.legacy.saveData) {
          return await aero.legacy.saveData({ fileName: key, data: value });
        }
        return false;
      },
      
      async delete(key) {
        if (aero.storage && aero.storage.delete) {
          return await aero.storage.delete(key);
        }
        return false;
      },
      
      async list(prefix) {
        if (aero.storage && aero.storage.list) {
          return await aero.storage.list(prefix);
        }
        return [];
      }
    },
    
    dialogs: {
      async openFile(options = {}) {
        if (aero.dialog && aero.dialog.openFile) {
          return await aero.dialog.openFile(options);
        }
        return null;
      },
      
      async saveFile(options = {}) {
        if (aero.dialog && aero.dialog.saveFile) {
          return await aero.dialog.saveFile(options);
        }
        return false;
      },
      
      async selectDirectory() {
        if (aero.dialog && aero.dialog.selectDirectory) {
          return await aero.dialog.selectDirectory();
        }
        return null;
      }
    },
    
    fs: {
      async read(path) {
        if (aero.fs && aero.fs.read) {
          return await aero.fs.read(path);
        }
        throw new Error('File system read not available');
      },
      
      async write(path, data) {
        if (aero.fs && aero.fs.write) {
          return await aero.fs.write(path, data);
        }
        throw new Error('File system write not available');
      },
      
      async exists(path) {
        if (aero.fs && aero.fs.exists) {
          return await aero.fs.exists(path);
        }
        return false;
      }
    },
    
    media: {
      async playAudio(src) {
        // Use aero media APIs if available, otherwise fall back to browser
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
        if (aero.events && aero.events.on) {
          aero.events.on(event, handler);
        } else {
          window.addEventListener(event, handler);
        }
      },
      
      off(event, handler) {
        if (aero.events && aero.events.off) {
          aero.events.off(event, handler);
        } else {
          window.removeEventListener(event, handler);
        }
      },
      
      emit(event, data) {
        if (aero.events && aero.events.emit) {
          aero.events.emit(event, data);
        } else {
          window.dispatchEvent(new CustomEvent(event, { detail: data }));
        }
      }
    }
  };
}

