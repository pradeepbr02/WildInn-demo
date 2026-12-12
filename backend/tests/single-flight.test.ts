import { describe, it, expect, vi } from 'vitest';
import { createSingleFlight } from '../src/shared/single-flight.js';

describe('catalog in-flight read sharing', () => {
  it('collapses a burst, then reads fresh data after completion', async () => {
    const singleFlight = createSingleFlight();
    let stock = 3;
    const query = vi.fn(async () => stock);
    expect(
      await Promise.all(Array.from({ length: 1000 }, () => singleFlight('products', query))),
    ).toEqual(Array(1000).fill(3));
    expect(query).toHaveBeenCalledTimes(1);
    stock = 0;
    expect(await singleFlight('products', query)).toBe(0);
    expect(query).toHaveBeenCalledTimes(2);
  });
  it('does not retain failures or merge distinct query parameters', async () => {
    const singleFlight = createSingleFlight();
    await expect(
      singleFlight('a', async () => {
        throw new Error('Database unavailable');
      }),
    ).rejects.toThrow();
    expect(await singleFlight('a', async () => 1)).toBe(1);
    expect(
      await Promise.all([singleFlight('a', async () => 2), singleFlight('b', async () => 3)]),
    ).toEqual([2, 3]);
  });
});
