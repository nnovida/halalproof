import { describe, expect, it } from 'vitest';
import { isIndexerLag, retryWhileLagging } from './indexer';

const named = (name: string, cause?: unknown) => Object.assign(new Error(name), { name, cause });

/** A fake clock: sleeping advances it, so the tests run instantly. */
function clock() {
  let t = 0;
  return { now: () => t, sleep: async (ms: number) => void (t += ms) };
}

describe('isIndexerLag', () => {
  it('recognises the indexer errors, also when wrapped', () => {
    expect(isIndexerLag(named('ContractNotFoundError'))).toBe(true);
    expect(isIndexerLag(named('IndexerInconsistencyError'))).toBe(true);
    expect(isIndexerLag(named('FiberFailure', named('ContractNotFoundError')))).toBe(true);
    expect(isIndexerLag(named('TxFailedError'))).toBe(false);
    expect(isIndexerLag('ContractNotFoundError')).toBe(false);
    expect(isIndexerLag(null)).toBe(false);
  });
});

describe('retryWhileLagging', () => {
  it('waits out a lagging indexer', async () => {
    let calls = 0;
    const found = await retryWhileLagging(async () => {
      if (++calls < 4) throw named('ContractNotFoundError');
      return 'state';
    }, clock());
    expect(found).toBe('state');
    expect(calls).toBe(4);
  });

  it('passes any other error straight through', async () => {
    let calls = 0;
    const failing = retryWhileLagging(async () => {
      calls++;
      throw named('TxFailedError');
    }, clock());
    await expect(failing).rejects.toThrow('TxFailedError');
    expect(calls).toBe(1);
  });

  it('gives up after the timeout with the indexer’s own error', async () => {
    let calls = 0;
    const failing = retryWhileLagging(
      async () => {
        calls++;
        throw named('ContractNotFoundError');
      },
      { ...clock(), timeoutMs: 10_000, intervalMs: 2_000 },
    );
    await expect(failing).rejects.toThrow('ContractNotFoundError');
    expect(calls).toBe(6);
  });

  it('never retries once the caller says the call is past its state read', async () => {
    let calls = 0;
    let proving = false;
    const failing = retryWhileLagging(
      async () => {
        calls++;
        proving = true;
        throw named('ContractNotFoundError');
      },
      { ...clock(), mayRetry: () => !proving },
    );
    await expect(failing).rejects.toThrow('ContractNotFoundError');
    expect(calls).toBe(1);
  });
});
