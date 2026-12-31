// Read the list in the same transaction as a write. Never expose a pending write.
export function personalPlans(draft, original) {
  return transact(draft ? 'readwrite' : 'readonly', store => {
    if (original) {
      const read = store.get(original.id);
      let records;
      read.onsuccess = () => {
        if (JSON.stringify(read.result) !== JSON.stringify(original)) return;
        try {
          store.put({ ...read.result, ...draft, id: original.id });
          records = store.getAll();
        } catch {
          store.transaction.abort();
        }
      };
      return () => records?.result ?? null;
    }
    if (draft) store.add(draft);
    const records = store.getAll();
    return () => records.result;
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
    const read = store.get(plan.id);
    let result = false;
    read.onsuccess = () => {
      const current = read.result;
      if (JSON.stringify(current) === JSON.stringify(plan)) {
        try {
          store.put(desired);
        } catch {
          store.transaction.abort();
          return;
        }
      } else if (JSON.stringify(current) !== JSON.stringify(desired)) return;
      result = true;
    };
    return () => result;
  });
}

function transact(mode, run) {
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
        transaction = db.transaction('personal', mode);
        transaction.onabort = () => reject(transaction.error);
        const result = run(transaction.objectStore('personal'));
        transaction.oncomplete = () => resolve(result());
      } catch (error) {
        transaction?.abort();
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
