// Share only work that is currently running. Results and failures are never cached.
// Bounded keys prevent a flood of distinct queries retaining unbounded promises.
export function createSingleFlight(maxKeys = 200) {
  const pending = new Map<string, Promise<unknown>>();
  return function singleFlight<T>(key: string, work: () => Promise<T>): Promise<T> {
    const existing = pending.get(key);
    if (existing) return existing as Promise<T>;
    if (pending.size >= maxKeys) return work();
    const promise = Promise.resolve()
      .then(work)
      .finally(() => {
        if (pending.get(key) === promise) pending.delete(key);
      });
    pending.set(key, promise);
    return promise;
  };
}
