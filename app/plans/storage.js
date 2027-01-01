// Read the list in the same transaction as a write. Never expose a pending write.
export function personalPlans(draft, original) {
  return transact(draft ? 'readwrite' : 'readonly', store => {
    if (!draft) {
      const records = store.getAll();
      return () => records.result;
    }
    const desired = original ? { ...original, ...draft, id: original.id } : draft;
    let records;
    applyPlan(store, original, desired, () => { records = store.getAll(); });
    return () => records?.result ?? null;
  });
}

export function personalPlan(id) {
  return transact('readonly', store => {
    const read = store.get(id);
    return () => read.result;
  });
}

export async function appendExercise(plan, id, signal) {
  const desired = { ...plan, items: [...plan.items, { id, done: false }] };
  return await savePlan(plan, desired, signal) ? 'added' : 'conflict';
}

// Compare and write under the same lock. A matching replay needs no put.
export function savePlan(plan, desired, signal) {
  return transact('readwrite', store => {
    signal?.throwIfAborted();
    signal?.addEventListener('abort', () => store.transaction.abort(), { once: true });
    let result = false;
    applyPlan(store, plan, desired, () => { result = true; });
    return () => result;
  });
}

function applyPlan(store, original, desired, ready) {
  const read = store.get(desired.id);
  read.onsuccess = () => {
    try {
      const current = read.result;
      // A peer may have applied the identical intent since the abort.
      if (!sameSnapshot(current, desired)) {
        if (!sameSnapshot(current, original)) return;
        if (original) store.put(desired);
        else store.add(desired);
      }
      ready();
    } catch {
      store.transaction.abort();
    }
  };
}

function transact(mode, run, name = 'personal') {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('sento', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('personal', { keyPath: 'id' });
      request.result.createObjectStore('guided');
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      let transaction;
      try {
        transaction = db.transaction(name, mode);
        transaction.onabort = () => reject(transaction.error);
        const result = run(transaction.objectStore(Array.isArray(name) ? name[0] : name));
        transaction.oncomplete = () => {
          // Only Clear all writes to both stores.
          if (mode === 'readwrite') Array.isArray(name) ? dropOffline() : keepOffline();
          resolve(result());
        };
      } catch (error) {
        transaction?.abort();
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

// IndexedDB retains undefined fields, sparse arrays and cycles that JSON loses.
// Refuse unfamiliar object types rather than treating them as empty records.
function sameSnapshot(a, b, seen = new Map()) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  if (seen.has(a)) return seen.get(a) === b;
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) return false;
  if (Array.isArray(a)) {
    if (a.length !== b.length) return false;
  } else if (Object.getPrototypeOf(a) !== Object.prototype) return false;
  seen.set(a, b);
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(key => Object.hasOwn(b, key) && sameSnapshot(a[key], b[key], seen));
}

// Delete only the confirmed snapshot. Return the remaining list on commit or null on conflict.
export function discardRecord(record, signal) {
  return transact('readwrite', store => {
    signal.throwIfAborted();
    signal.addEventListener('abort', () => store.transaction.abort(), { once: true });
    const read = store.get(record.id);
    let remaining;
    read.onsuccess = () => {
      try {
        if (!sameSnapshot(record, read.result)) return;
        store.delete(record.id);
        remaining = store.getAll();
      } catch {
        store.transaction.abort();
      }
    };
    return () => remaining?.result ?? null;
  });
}

export function guidedPlan(guide, intent) {
  return transact(intent ? 'readwrite' : 'readonly', store => {
    const read = store.get(guide.id);
    let saved;
    read.onsuccess = () => {
      try {
        saved = read.result;
        if (saved === undefined && intent === 'start') {
          saved = [];
          store.put(saved, guide.id);
        }
        if (saved !== undefined && (!Array.isArray(saved) ||
            new Set(saved).size !== saved.length ||
            !Array.from(saved).every(id => typeof id === 'string'))) {
          throw Error('Invalid progress');
        }
        // A newer edition can drop a step. Keep the progress on the steps that remain.
        saved = saved?.filter(id => guide.steps.some(step => step.id === id));
        if (intent?.step && intent.done !== saved.includes(intent.step)) {
          if (!intent.done) {
            saved = saved.filter(id => id !== intent.step);
          } else {
            const current = guide.steps.find(step => !saved.includes(step.id));
            if (current?.id !== intent.step) throw Error('Step out of order');
            saved.push(intent.step);
          }
          store.put(saved, guide.id);
        }
      } catch {
        store.transaction.abort();
      }
    };
    return () => saved;
  }, 'guided');
}

export function clearWork(signal) {
  return transact('readwrite', personal => {
    signal.throwIfAborted();
    const transaction = personal.transaction;
    signal.addEventListener('abort', () => transaction.abort(), { once: true });
    personal.clear();
    transaction.objectStore('guided').clear();
    return () => [];
  }, ['personal', 'guided']);
}

export function hasSavedWork() {
  return transact('readonly', personal => {
    const plans = personal.count();
    const guides = personal.transaction.objectStore('guided').count();
    return () => {
      const saved = plans.result + guides.result > 0;
      if (saved) keepOffline();
      return saved;
    };
  }, ['personal', 'guided']);
}

// Saved work brings a copy of the plan views for use without a connection. The copy holds no
// learner records. A browser that refuses it loses nothing else.
function keepOffline() {
  navigator.serviceWorker?.register('/offline.js').catch(() => {});
}

async function dropOffline() {
  try {
    const worker = await navigator.serviceWorker?.getRegistration('/');
    await worker?.unregister();
    await globalThis.caches?.delete('sento-offline');
  } catch { /* Private modes can refuse both. */ }
}
