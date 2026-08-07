// Idempotent offline action queue. Actions are replayed one-by-one so a failed
// sync never discards the rest of a resident submission or field update.
const DB_NAME = 'gramseva-offline';
const STORE_NAME = 'pending-actions';
const DB_VERSION = 2;

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => reject(event.target.error);
  });
}

export async function queueAction(type, payload) {
  const action = { id: crypto.randomUUID(), type, payload, attempts: 0, queuedAt: Date.now() };
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(action);
    transaction.oncomplete = () => resolve(action);
    transaction.onerror = (event) => reject(event.target.error);
  });
}

// Backwards-compatible resident submission helper.
export const queueComplaint = (complaint) => queueAction('complaint_submission', complaint);

export async function getPendingActions() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
    request.onsuccess = (event) => resolve((event.target.result || []).sort((a, b) => a.queuedAt - b.queuedAt));
    request.onerror = (event) => reject(event.target.error);
  });
}

export const getPendingComplaints = getPendingActions;

async function updateAction(action) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(action);
    transaction.oncomplete = () => resolve();
    transaction.onerror = (event) => reject(event.target.error);
  });
}

async function removeAction(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = (event) => reject(event.target.error);
  });
}

export async function replayPendingActions(send) {
  const pending = await getPendingActions();
  const result = { sent: 0, failed: 0 };
  for (const action of pending) {
    try { await send(action); await removeAction(action.id); result.sent += 1; }
    catch (error) { await updateAction({ ...action, attempts: action.attempts + 1, lastError: error instanceof Error ? error.message : 'Sync failed' }); result.failed += 1; }
  }
  return result;
}

export function setupOfflineSync(onSync) {
  const handleOnline = () => replayPendingActions(onSync);
  window.addEventListener('online', handleOnline);
  if (navigator.onLine) handleOnline();
  return () => window.removeEventListener('online', handleOnline);
}
