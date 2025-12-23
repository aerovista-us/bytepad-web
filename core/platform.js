/**
 * Platform abstraction layer
 * BytePad core never directly calls window.electron or window.aero
 * All platform-specific code goes through this interface
 */

let platform = null;

/**
 * Platform interface that all implementations must provide
 */
export const PlatformInterface = {
  storage: {
    load: async (key) => {},
    save: async (key, value) => {},
    delete: async (key) => {},
    list: async (prefix) => {}
  },
  dialogs: {
    openFile: async (options) => {},
    saveFile: async (options) => {},
    selectDirectory: async () => {}
  },
  fs: {
    read: async (path) => {},
    write: async (path, data) => {},
    exists: async (path) => {}
  },
  media: {
    playAudio: async (src) => {},
    loadImage: async (src) => {}
  },
  events: {
    on: (event, handler) => {},
    off: (event, handler) => {},
    emit: (event, data) => {}
  }
};

/**
 * Initialize platform adapter
 * Detects environment and loads appropriate platform implementation
 */
export async function initPlatform() {
  // Check for AeroCoreOS
  if (typeof window !== 'undefined' && window.aero) {
    const aeroPlatform = await import('../platforms/aero.js');
    platform = aeroPlatform.createAeroPlatform();
    return platform;
  }
  
  // Check for Electron (legacy)
  if (typeof window !== 'undefined' && window.electron) {
    const electronPlatform = await import('../platforms/electron.js');
    platform = electronPlatform.createElectronPlatform();
    return platform;
  }
  
  // Default to browser
  const browserPlatform = await import('../platforms/browser.js');
  platform = await browserPlatform.createBrowserPlatform();
  return platform;
}

/**
 * Get the current platform instance
 */
export function getPlatform() {
  if (!platform) {
    throw new Error('Platform not initialized. Call initPlatform() first.');
  }
  return platform;
}

/**
 * Set platform instance (for testing or manual override)
 */
export function setPlatform(platformInstance) {
  platform = platformInstance;
}

