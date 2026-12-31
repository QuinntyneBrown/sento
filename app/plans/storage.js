// Read the list in the same transaction as an insert. Never expose a pending write.
export function personalPlans(draft) {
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
        transaction = db.transaction('personal', draft ? 'readwrite' : 'readonly');
        transaction.onabort = () => reject(transaction.error);
        const store = transaction.objectStore('personal');
        if (draft) store.add(draft);
        const records = store.getAll();
        transaction.oncomplete = () => resolve(records.result);
      } catch (error) {
        transaction?.abort();
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
