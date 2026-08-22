/**
 * High-Capacity IndexedDB Storage Engine for Sticky Uploader
 * 
 * Supports storing dozens to hundreds of MBs of sticky data, high-resolution base64 images,
 * and multi-version markdown articles without browser localStorage quota limitations.
 * Fully compatible with Firebase Firestore / JSON documents format.
 */

const DB_NAME = 'sticky_uploader_db';
const DB_VERSION = 1;
const STORE_NAME = 'stickies_store';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB is not supported in this environment.'));
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error || new Error('Failed to open IndexedDB database'));
    };
  });
}

export const idbStorage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);

        req.onsuccess = () => {
          resolve(req.result !== undefined ? (req.result as T) : null);
        };

        req.onerror = () => {
          reject(req.error);
        };
      });
    } catch (err) {
      console.warn('[idbStorage] Failed to read from IndexedDB, falling back to localStorage', err);
      try {
        const item = localStorage.getItem(`sticky_idb_fallback:${key}`);
        return item ? JSON.parse(item) : null;
      } catch {
        return null;
      }
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, key);

        req.onsuccess = () => {
          resolve();
        };

        req.onerror = () => {
          reject(req.error);
        };
      });
    } catch (err) {
      console.warn('[idbStorage] Failed to write to IndexedDB, trying localStorage fallback', err);
      try {
        localStorage.setItem(`sticky_idb_fallback:${key}`, JSON.stringify(value));
      } catch (storageErr) {
        console.error('[idbStorage] Storage quota exceeded on fallback', storageErr);
      }
    }
  },

  async remove(key: string): Promise<void> {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(key);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('[idbStorage] Failed to delete from IndexedDB', err);
      try {
        localStorage.removeItem(`sticky_idb_fallback:${key}`);
      } catch {
        // Ignore fallback removal errors
      }
    }
  },

  async clear(): Promise<void> {
    try {
      const db = await openDatabase();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.clear();

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    } catch (err) {
      console.warn('[idbStorage] Failed to clear IndexedDB', err);
    }
  }
};
