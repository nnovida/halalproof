// The Preview indexer can lag a deployment, and its answers are not monotonic:
// one read finds a fresh contract and the next one does not. (Seen on 27 Nov
// 2026 with a contract deployed through 1AM.) Midnight.js reads the state once
// and gives up, so reads that may race a fresh deployment go through here.

/** Errors that mean "the indexer has not caught up", not "this is wrong". */
const LAGGING = new Set(['ContractNotFoundError', 'IndexerInconsistencyError']);

/** Whether `e` (or an error it wraps) says the indexer is behind. */
export function isIndexerLag(e: unknown): boolean {
  let x: unknown = e;
  for (let depth = 0; depth < 4 && typeof x === 'object' && x !== null; depth++) {
    if (LAGGING.has(String((x as { name?: unknown }).name))) return true;
    x = (x as { cause?: unknown }).cause;
  }
  return false;
}

export type RetryOptions = {
  /** Give up after this long. Default 2 min. */
  readonly timeoutMs?: number;
  /** Pause between attempts. Default 2 s. */
  readonly intervalMs?: number;
  /**
   * Asked before each retry. A transaction must not be retried once it has
   * reached the prover or the wallet: only its opening state read may race
   * the indexer.
   */
  readonly mayRetry?: () => boolean;
  readonly now?: () => number;
  readonly sleep?: (ms: number) => Promise<void>;
};

/** Runs `work` again while it fails because the indexer is behind, up to `timeoutMs`. Other errors pass straight through. */
export async function retryWhileLagging<T>(
  work: () => Promise<T>,
  {
    timeoutMs = 120_000,
    intervalMs = 2_000,
    mayRetry = () => true,
    now = Date.now,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  }: RetryOptions = {},
): Promise<T> {
  const start = now();
  for (;;) {
    try {
      return await work();
    } catch (e) {
      const waited = now() - start;
      if (!isIndexerLag(e) || waited >= timeoutMs || !mayRetry()) throw e;
      await sleep(Math.min(intervalMs, timeoutMs - waited));
    }
  }
}
