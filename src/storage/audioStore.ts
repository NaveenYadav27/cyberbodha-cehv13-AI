const AUDIO_DB_NAME = 'cyberbodha_cehv13_audio_db';
const AUDIO_DB_VERSION = 1;
const AUDIO_STORE_NAME = 'audio_blobs';

interface StoredAudioRecord {
  id: string;
  blob: Blob;
  mimeType: string;
  fileName: string;
  savedAt: string;
}

function openAudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = indexedDB.open(AUDIO_DB_NAME, AUDIO_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
        db.createObjectStore(AUDIO_STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Unable to open audio IndexedDB.'));
  });
}

// In-memory fallback map if IndexedDB is blocked in strict file:// mode
const memoryAudioCache = new Map<string, Blob>();

export async function saveAudioBlob(
  id: string,
  file: Blob,
  fileName: string
): Promise<{ ok: boolean; storage: 'indexeddb' | 'memory'; error?: string }> {
  memoryAudioCache.set(id, file);
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const record: StoredAudioRecord = {
        id,
        blob: file,
        mimeType: file.type || 'audio/mpeg',
        fileName,
        savedAt: new Date().toISOString(),
      };
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return { ok: true, storage: 'indexeddb' };
  } catch (err) {
    return {
      ok: true,
      storage: 'memory',
      error: err instanceof Error ? err.message : 'Stored in session memory only.',
    };
  }
}

export async function loadAudioBlob(id: string): Promise<Blob | null> {
  const cached = memoryAudioCache.get(id);
  if (cached) return cached;

  try {
    const db = await openAudioDb();
    const rec = await new Promise<StoredAudioRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result as StoredAudioRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (rec?.blob) {
      memoryAudioCache.set(id, rec.blob);
      return rec.blob;
    }
  } catch {
    // Fallback to memory cache already checked
  }
  return null;
}

export async function deleteAudioBlob(id: string): Promise<void> {
  memoryAudioCache.delete(id);
  try {
    const db = await openAudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      tx.objectStore(AUDIO_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export async function readAudioDuration(file: Blob): Promise<number | null> {
  return new Promise((resolve) => {
    try {
      const url = URL.createObjectURL(file);
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.onloadedmetadata = () => {
        const dur = Number.isFinite(audio.duration) ? Math.round(audio.duration) : null;
        URL.revokeObjectURL(url);
        resolve(dur);
      };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(null);
      };
      audio.src = url;
    } catch {
      resolve(null);
    }
  });
}
