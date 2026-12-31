// Acceptance Test — Transaction completion faults
// Traces to: L2-021.1, L2-021.2
// Description: Abort after request success and count durable personal mutations.
export class WriteFault {
  constructor(page) { this.page = page; }

  install(name) {
    return this.page.evaluate(fault => {
      window.writes = { fault, aborted: [], committed: [] };
      for (const method of ['add', 'put', 'delete']) {
        const original = IDBObjectStore.prototype[method];
        IDBObjectStore.prototype[method] = function (...args) {
          const request = original.apply(this, args);
          if (this.name !== 'personal') return request;
          const tx = this.transaction;
          const key = method === 'delete' ? args[0] : args[0].id;
          tx.addEventListener('complete', () => writes.committed.push({ method, key }));
          request.addEventListener('success', () => {
            if (!writes.fault) return;
            const error = new DOMException('Write failed', writes.fault);
            Object.defineProperty(tx, 'error', { value: error });
            tx.addEventListener('abort', () => writes.aborted.push({ name: tx.error.name, key }));
            tx.abort();
          });
          return request;
        };
      }
    }, name);
  }

  inspect() { return this.page.evaluate(() => window.writes); }
  restore() { return this.page.evaluate(() => { window.writes.fault = null; }); }
}
