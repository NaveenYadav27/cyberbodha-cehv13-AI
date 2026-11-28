import { StudentState } from '../types/app';

const DB_NAME = 'cyberbodha_cehv13_m02_db';
const DB_VERSION = 1;
const STORE_NAME = 'student_state';
const STATE_KEY = 'primary_v1';
const LS_FALLBACK_KEY = 'cyberbodha_cehv13_m02_state_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function loadStudentState(): Promise<{
  state: StudentState | null;
  engine: 'indexeddb' | 'localstorage' | 'none';
}> {
  try {
    const db = await openDatabase();
    const record = await new Promise<StudentState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as StudentState | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record && typeof record === 'object') {
      return { state: record, engine: 'indexeddb' };
    }
  } catch {
    // Fall back to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StudentState;
      return { state: parsed, engine: 'localstorage' };
    }
  } catch {
    // Ignore parse/storage errors
  }

  return { state: null, engine: 'none' };
}

export async function saveStudentState(
  state: StudentState
): Promise<{ ok: boolean; engine: 'indexeddb' | 'localstorage' | 'error'; error?: string }> {
  let idbOk = false;
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    idbOk = true;
  } catch {
    idbOk = false;
  }

  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
    return { ok: true, engine: idbOk ? 'indexeddb' : 'localstorage' };
  } catch (err) {
    if (idbOk) {
      return { ok: true, engine: 'indexeddb' };
    }
    return {
      ok: false,
      engine: 'error',
      error: err instanceof Error ? err.message : 'Unable to persist local data.',
    };
  }
}

export async function clearStudentState(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore
  }
}
