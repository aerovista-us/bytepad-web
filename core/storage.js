/**
 * IndexedDB persistence layer
 * Replaces localStorage with IndexedDB for better performance and capacity
 */

const DB_NAME = 'BytePadDB';
const DB_VERSION = 1;
const STORE_BOARDS = 'boards';
const STORE_NOTES = 'notes';
const STORE_CONFIG = 'config';
const STORE_METADATA = 'metadata';

let db = null;

/**
 * Initialize IndexedDB database
 */
export async function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => {
      console.error('[Storage] Failed to open IndexedDB', request.error);
      reject(request.error);
    };
    
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create object stores if they don't exist
      if (!db.objectStoreNames.contains(STORE_BOARDS)) {
        db.createObjectStore(STORE_BOARDS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_NOTES)) {
        db.createObjectStore(STORE_NOTES, { keyPath: 'boardId' });
      }
      if (!db.objectStoreNames.contains(STORE_CONFIG)) {
        db.createObjectStore(STORE_CONFIG, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_METADATA)) {
        db.createObjectStore(STORE_METADATA, { keyPath: 'key' });
      }
    };
  });
}

/**
 * Get database instance (initialize if needed)
 */
async function getDB() {
  if (!db) {
    await initDB();
  }
  return db;
}

/**
 * Load data from IndexedDB
 */
export async function load(key, storeName) {
  try {
    const database = await getDB();
    const transaction = database.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const result = request.result;
        if (!result) {
          resolve(null);
          return;
        }
        // For config and metadata stores, result has {key, value}
        // For notes store, result has {boardId, notes}
        if (storeName === STORE_CONFIG || storeName === STORE_METADATA) {
          resolve(result?.value ?? null);
        } else if (storeName === STORE_NOTES) {
          // Return the notes array
          resolve(result?.notes ?? result ?? null);
        } else {
          resolve(result);
        }
      };
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('[Storage] Failed to load', key, 'from', storeName, e);
    return null;
  }
}

/**
 * Save data to IndexedDB
 */
export async function save(key, value, storeName) {
  try {
    const database = await getDB();
    const transaction = database.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    let data;
    if (storeName === STORE_CONFIG || storeName === STORE_METADATA) {
      // Store as {key, value}
      data = { key, value };
    } else if (storeName === STORE_NOTES) {
      // Store notes array directly with boardId as key
      data = { boardId: key, notes: value };
    } else {
      // Store directly
      data = value;
    }
    
    const request = store.put(data);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('[Storage] Failed to save', key, 'to', storeName, e);
    return false;
  }
}

/**
 * Delete data from IndexedDB
 */
export async function deleteKey(key, storeName) {
  try {
    const database = await getDB();
    const transaction = database.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('[Storage] Failed to delete', key, 'from', storeName, e);
    return false;
  }
}

/**
 * List all keys with a given prefix
 */
export async function list(prefix, storeName) {
  try {
    const database = await getDB();
    const transaction = database.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const results = request.result;
        const keys = results
          .map(item => item.key || item.id)
          .filter(key => key && key.startsWith(prefix));
        resolve(keys);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('[Storage] Failed to list keys from', storeName, e);
    return [];
  }
}

/**
 * Migrate data from localStorage to IndexedDB
 */
export async function migrateFromLocalStorage() {
  const STORAGE_PREFIX = 'bytepad_ultra_web_';
  const CONFIG_KEY = STORAGE_PREFIX + 'config';
  const META_KEY = STORAGE_PREFIX + 'metadata';
  
  // Check if migration already done
  const migrationKey = STORAGE_PREFIX + 'migrated_to_indexeddb';
  if (localStorage.getItem(migrationKey)) {
    console.log('[Storage] Migration already completed');
    return;
  }
  
  try {
    // Initialize DB first
    await initDB();
    
    // Migrate config
    const configRaw = localStorage.getItem(CONFIG_KEY);
    if (configRaw) {
      try {
        const config = JSON.parse(configRaw);
        await save('config', config, STORE_CONFIG);
      } catch (e) {
        console.error('[Storage] Failed to migrate config', e);
      }
    }
    
    // Migrate metadata
    const metaRaw = localStorage.getItem(META_KEY);
    if (metaRaw) {
      try {
        const metadata = JSON.parse(metaRaw);
        await save('metadata', metadata, STORE_METADATA);
      } catch (e) {
        console.error('[Storage] Failed to migrate metadata', e);
      }
    }
    
    // Migrate all boards
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX + 'board_')) {
        try {
          const boardId = key.replace(STORAGE_PREFIX + 'board_', '');
          const boardData = JSON.parse(localStorage.getItem(key));
          await save(boardId, boardData, STORE_NOTES);
        } catch (e) {
          console.error('[Storage] Failed to migrate board', key, e);
        }
      }
    }
    
    // Mark migration as complete
    localStorage.setItem(migrationKey, 'true');
    console.log('[Storage] Migration completed successfully');
  } catch (e) {
    console.error('[Storage] Migration failed', e);
    throw e;
  }
}

// Storage API for platform adapter
export const storageAPI = {
  async load(key) {
    // Determine store based on key pattern
    if (key.includes('config') || key === 'bytepad_ultra_web_config') {
      return await load('config', STORE_CONFIG);
    } else if (key.includes('metadata') || key === 'bytepad_ultra_web_metadata') {
      return await load('metadata', STORE_METADATA);
    } else if (key.includes('board_')) {
      const boardId = key.replace('bytepad_ultra_web_board_', '');
      const result = await load(boardId, STORE_NOTES);
      // Return the notes array from the stored object
      return result?.notes ?? result ?? null;
    }
    return null;
  },
  
  async save(key, value) {
    if (key.includes('config') || key === 'bytepad_ultra_web_config') {
      return await save('config', value, STORE_CONFIG);
    } else if (key.includes('metadata') || key === 'bytepad_ultra_web_metadata') {
      return await save('metadata', value, STORE_METADATA);
    } else if (key.includes('board_')) {
      const boardId = key.replace('bytepad_ultra_web_board_', '');
      return await save(boardId, value, STORE_NOTES);
    }
    return false;
  },
  
  async delete(key) {
    if (key.includes('config') || key === 'bytepad_ultra_web_config') {
      return await deleteKey('config', STORE_CONFIG);
    } else if (key.includes('metadata') || key === 'bytepad_ultra_web_metadata') {
      return await deleteKey('metadata', STORE_METADATA);
    } else if (key.includes('board_')) {
      const boardId = key.replace('bytepad_ultra_web_board_', '');
      return await deleteKey(boardId, STORE_NOTES);
    }
    return false;
  },
  
  async list(prefix) {
    // List from all stores
    const configKeys = await list(prefix, STORE_CONFIG);
    const metaKeys = await list(prefix, STORE_METADATA);
    const noteKeys = await list(prefix, STORE_NOTES);
    return [...configKeys, ...metaKeys, ...noteKeys];
  }
};

