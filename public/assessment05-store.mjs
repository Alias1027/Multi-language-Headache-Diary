import {localVault} from './offline.mjs';
import {JOURNAL_KEY} from './offline-queue.mjs';

// The diary's private store is erased at logout. Only a temporary demo uses
// that lifetime. Normal accounts each have a separate, non-exportable device
// key. This is local browser storage, not protection from compromised JS.
const encode = value => new TextEncoder().encode(value);
const empty = () => ({schema:1, drafts:[], records:[]});
const changed = () => new Error('assessmentAccountChanged');
const notice = 'headache-assessment-local-change';
let dbPromise, sender;
function request(mode, action) {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('headache-assessment-local', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('accounts');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise.then(db => new Promise((resolve, reject) => {
    const tx = db.transaction('accounts', mode);
    const req = action(tx.objectStore('accounts'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  }));
}

export function invalidateAssessmentTabs() {
  // No identity, dates or answers in the cross-tab signal.
  try { localStorage.setItem(notice, crypto.randomUUID()); } catch {}
  if (globalThis.BroadcastChannel) {
    const channel = new BroadcastChannel(notice);
    channel.postMessage(sender ??= crypto.randomUUID());
    channel.close();
  }
}

export function createAssessmentStore(userId, alive) {
  const demoKey = 'assessment05-demo-' + userId;
  const scope = encode('assessment05:' + userId);
  // Use the same exclusive lock as account reset, including key creation.
  async function locked(action) {
    if (!navigator.locks?.request) throw new Error('storageLockUnavailable');
    return navigator.locks.request('headache-diary-journal', async () => {
      const base = (await localVault.get(JOURNAL_KEY))?.baseState;
      if (!alive() || !userId || base?.user?.id !== userId || base.user.role !== 'patient') throw changed();
      return action(base.vault.synthetic);
    });
  }
  async function transact(change, clear = false) {
    return locked(async demo => {
      const id = await crypto.subtle.digest('SHA-256', scope);
      if (clear) {
        if (demo) await localVault.remove(demoKey);
        else await request('readwrite', table => table.delete(id));
        invalidateAssessmentTabs();
        return empty();
      }
      const current = demo ? null : await request('readonly', table => table.get(id));
      let bag = empty();
      if (demo) bag = (await localVault.get(demoKey)) ?? bag;
      else if (current !== undefined) {
        const bytes = await crypto.subtle.decrypt({name:'AES-GCM', iv:current.iv, additionalData:scope}, current.key, current.data);
        bag = JSON.parse(new TextDecoder().decode(bytes));
      }
      if (bag.schema !== 1 || !Array.isArray(bag.records) || !Array.isArray(bag.drafts)) throw new Error('assessmentStorage');
      if (!change) return bag;
      change(bag);
      if (!alive()) throw changed();
      if (demo) await localVault.put(demoKey, bag);
      else {
        const key = current?.key ?? await crypto.subtle.generateKey({name:'AES-GCM', length:256}, false, ['encrypt', 'decrypt']);
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const data = await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:scope}, key, encode(JSON.stringify(bag)));
        await request('readwrite', table => table.put({key, iv, data}, id));
      }
      return bag;
    });
  }
  return {
    read: () => transact(),
    update: change => transact(change),
    clear: () => transact(null, true),
    watch(close) {
      const channel = globalThis.BroadcastChannel ? new BroadcastChannel(notice) : null;
      const receive = event => { if (event.key === notice || event.key === null) close(); };
      const verify = () => { if (!document.hidden) locked(() => {}).catch(close); };
      if (channel) channel.onmessage = event => { if (event.data !== sender) close(); };
      window.addEventListener('storage', receive);
      window.addEventListener('pageshow', verify);
      document.addEventListener('visibilitychange', verify);
      return () => {
        channel?.close();
        window.removeEventListener('storage', receive);
        window.removeEventListener('pageshow', verify);
        document.removeEventListener('visibilitychange', verify);
      };
    }
  };
}
