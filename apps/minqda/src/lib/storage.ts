import { initial, type Workspace } from './model';

export const databaseName = 'minqda-local-v1';
const store = 'workspace';
const key = 'local';

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(store);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close other Minqda tabs to open the database.'));
  });
}

export class Conflict extends Error {}

// A read/write transaction makes first run atomic, even in two tabs. An intentionally
// empty workspace is a valid saved state. Only a missing key gets sample content.
export function workspace(db: IDBDatabase, next?: Workspace): Promise<Workspace> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, 'readwrite');
    const states = tx.objectStore(store);
    const request = states.get(key);
    let result: Workspace;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error ?? new Conflict());
    request.onsuccess = () => {
      const current = request.result as Workspace | undefined;
      if (next && current?.revision !== next.revision) {
        tx.abort();
        return;
      }
      result = next ? { ...next, revision: next.revision + 1 } : (current ?? initial());
      if (next || current === undefined) states.put(result, key);
    };
  });
}
