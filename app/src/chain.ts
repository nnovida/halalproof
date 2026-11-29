// HalalProof on the Midnight Preview testnet, through the 1AM wallet.
//
// Loaded on demand: the simulator never pays for this bundle.
//
// Who does what:
// - 1AM proves each call (getProvingProvider), balances it with DUST and
//   submits it. The app never sees a wallet key.
// - The three HalalProof roles (registry authority, auditor, manufacturer)
//   keep their secrets as Midnight private states, encrypted in this
//   browser's IndexedDB under a passphrase. One browser plays all three here;
//   in production each role runs on its own device.
// - Reads (checkCertification, verifyAnswer) run the compiled circuits locally
//   against the state the Preview indexer returns: no transaction, no fee.
import {
  type Ledger9ContractProviders,
  type Ledger9FoundContract,
  deployContract,
  findDeployedContract,
} from '@midnight-ntwrk/midnight-js-contracts';
import {
  dappConnectorProofProvider,
  dappConnectorWalletProviders,
} from '@midnight-ntwrk/midnight-js-dapp-connector-proof-provider';
import { FetchZkConfigProvider } from '@midnight-ntwrk/midnight-js-fetch-zk-config-provider';
import { httpClientProofProvider } from '@midnight-ntwrk/midnight-js-http-client-proof-provider';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import { CostModel } from '@midnight-ntwrk/midnight-js-protocol/v9';
import { CompiledContract } from '@midnight-ntwrk/midnight-js-protocol/v9/compact-js';
import type { MidnightProvider, ProofProvider, WalletProvider } from '@midnight-ntwrk/midnight-js-types';
import { validatePassword } from '@midnight-ntwrk/midnight-js-utils';
import { Contract, pureCircuits } from '@contract/managed/halalproof/contract/index.js';
import type { Ledger } from '@contract/simulator';
import type { HalalProofReader } from '@contract/reader';
import { type HalalProofPrivateState, createInitialPrivateState, witnesses } from '@contract/witnesses';
import {
  type Demo,
  type DemoProduct,
  type Phase,
  type DemoSupplier,
  type Registry,
  type TxRef,
  auditorStateFor,
  buildCatalog,
  factoryQueryFor,
  supplierCommitted,
} from './demo';
import { retryWhileLagging } from './lib/indexer';
import { type ProductSpec, parseSpecs, productFromSpec } from './lib/product';
import { checkProofServer, isProverSizeLimit, saveProofServer, savedProofServer } from './lib/prover';
import { previewIndexer, readContract } from './verify';
import { NETWORK_ID, type WalletSession } from './wallet';

export type { Phase };

// ---------------------------------------------------------------------------
// Vocabulary

export type Role = 'authority' | 'auditor' | 'factory';
const ROLES: readonly Role[] = ['authority', 'auditor', 'factory'];

type HalalProofContract = Contract<HalalProofPrivateState>;
type Providers = Ledger9ContractProviders<HalalProofContract>;
type CircuitId = Parameters<Providers['zkConfigProvider']['getZKIR']>[0];
type Handle = Ledger9FoundContract<HalalProofContract>;

/**
 * The manufacturer's private state also carries the manifests of products
 * added after setup. It is encrypted at rest with the role keys, which is where
 * a recipe and a supplier list belong; the witnesses read only their own fields.
 */
type FactoryState = HalalProofPrivateState & { readonly catalog?: readonly ProductSpec[] };

export type PhaseListener = (phase: Phase | null) => void;

/** Where the compiler output (keys, zkir, manifest) is served from. */
const ZK_PATH = 'zk/halalproof';

// A transaction the wallet balances stays valid this long.
const TTL_SECONDS = 15 * 60;

const STORE_PREFIX = 'halalproof:preview:contract:';

// ---------------------------------------------------------------------------
// Providers

function zkBaseUrl(): string {
  return new URL(`${import.meta.env.BASE_URL}${ZK_PATH}`, window.location.origin).href;
}

/** Throws with a readable reason when `passphrase` is too weak for Midnight's storage policy. */
export function checkPassphrase(passphrase: string): void {
  validatePassword(passphrase);
}

/** A strong passphrase the user can keep, for people who do not want to invent one. */
export function generatePassphrase(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  for (;;) {
    const bytes = crypto.getRandomValues(new Uint8Array(24));
    const groups = [0, 6, 12, 18].map((at) =>
      Array.from(bytes.slice(at, at + 6), (b) => alphabet[b % alphabet.length]).join(''),
    );
    const candidate = groups.join('-');
    try {
      validatePassword(candidate);
      return candidate;
    } catch {
      // A rare draw breaks the run or class rules; draw again.
    }
  }
}

export type ChainContext = {
  readonly session: WalletSession;
  readonly providers: Providers;
  readonly compiledContract: CompiledContract.CompiledContract<HalalProofContract, HalalProofPrivateState>;
  /** The phase listener for the call in flight. */
  onPhase: PhaseListener;
  /** The proof server calls are proved on; null when 1AM proves them. */
  proofServer: string | null;
  /** Switches provers for the next call (no reload): checks the server answers, then remembers the choice. */
  setProofServer: (url: string | null) => Promise<void>;
};

/** The biggest proving key (answerSupplierQuery, 172 MB) takes a while to load and prove. */
const PROOF_TIMEOUT_MS = 10 * 60_000;

/**
 * Builds the Midnight.js providers over a connected 1AM session. Nothing is
 * sent to the network yet.
 */
export async function openChain(session: WalletSession, passphrase: string): Promise<ChainContext> {
  validatePassword(passphrase);
  const api = session.api;

  const zkConfigProvider = new FetchZkConfigProvider<CircuitId>(zkBaseUrl(), { fetchFunc: fetch.bind(window) });
  const [walletProver, wallet] = await Promise.all([
    dappConnectorProofProvider(api, zkConfigProvider, CostModel.initialCostModel()),
    dappConnectorWalletProviders(api),
  ]);

  // Every contract handle holds the one `proving` object below, so switching
  // provers takes effect on the next call without rebuilding anything.
  let prover: ProofProvider = walletProver;
  const switchProver = (url: string | null) => {
    prover = url ? httpClientProofProvider({ url, zkConfigProvider, timeout: PROOF_TIMEOUT_MS }) : walletProver;
    ctx.proofServer = url;
  };

  // Each provider reports when a transaction reaches it, so the screen can say
  // whether 1AM is proving, waiting for approval, or the block is pending.
  // (`ctx` is read when a call runs, after it exists.)
  const say = (phase: Phase) => ctx.onPhase(phase);
  const proving: ProofProvider = {
    supportedEras: walletProver.supportedEras,
    proveTx: async (tx, config) => {
      say('proving');
      const current = prover;
      try {
        return await current.proveTx(tx, config);
      } catch (e) {
        if (current === walletProver && isProverSizeLimit(e)) {
          throw new Error(
            '1AM’s prover refused this call: the circuit’s proving key is larger than it accepts. ' +
              'Prove on a proof server on this machine instead (Proofs, in the right-hand column).',
            { cause: e },
          );
        }
        throw e;
      }
    },
  };
  const signing: WalletProvider = {
    supportedEras: wallet.walletProvider.supportedEras,
    balanceTx: (tx, ttl) => {
      say('signing');
      return wallet.walletProvider.balanceTx(tx, ttl);
    },
    getCoinPublicKey: () => wallet.walletProvider.getCoinPublicKey(),
    getEncryptionPublicKey: () => wallet.walletProvider.getEncryptionPublicKey(),
  };
  const submitting: MidnightProvider = {
    supportedEras: wallet.midnightProvider.supportedEras,
    submitTx: async (tx) => {
      say('submitting');
      const id = await wallet.midnightProvider.submitTx(tx);
      say('confirming');
      return id;
    },
  };

  const ctx: ChainContext = {
    session,
    compiledContract: CompiledContract.make<HalalProofContract>('halalproof', Contract).pipe(
      CompiledContract.withWitnesses(witnesses),
      CompiledContract.withCompiledFileAssets(ZK_PATH),
    ),
    onPhase: () => {},
    proofServer: null,
    setProofServer: async (url) => {
      if (url) await checkProofServer(url);
      switchProver(url);
      saveProofServer(url);
    },
    providers: {
      privateStateProvider: levelPrivateStateProvider<Role, HalalProofPrivateState>({
        midnightDbName: 'halalproof-preview',
        accountId: session.unshieldedAddress,
        privateStoragePasswordProvider: () => passphrase,
      }),
      // Preview's indexer is public and token-free.
      publicDataProvider: previewIndexer(),
      zkConfigProvider,
      proofProvider: proving,
      walletProvider: signing,
      midnightProvider: submitting,
      config: { networkId: NETWORK_ID, ttlSeconds: TTL_SECONDS },
    },
  };
  switchProver(savedProofServer());
  return ctx;
}

// ---------------------------------------------------------------------------
// The deployment this account made, remembered per wallet address

export function savedContract(session: WalletSession): string | null {
  try {
    return window.localStorage.getItem(STORE_PREFIX + session.unshieldedAddress);
  } catch {
    return null;
  }
}

function saveContract(session: WalletSession, address: string): void {
  try {
    window.localStorage.setItem(STORE_PREFIX + session.unshieldedAddress, address);
  } catch {
    // Private mode: the user has to keep the address themselves.
  }
}

export function forgetContract(session: WalletSession): void {
  try {
    window.localStorage.removeItem(STORE_PREFIX + session.unshieldedAddress);
  } catch {
    // nothing stored
  }
}

// ---------------------------------------------------------------------------
// Deploy and join

function random32(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32));
}

async function track<T>(ctx: ChainContext, listener: PhaseListener, work: () => Promise<T>): Promise<T> {
  ctx.onPhase = listener;
  try {
    return await work();
  } finally {
    listener(null);
    ctx.onPhase = () => {};
  }
}

/**
 * Deploys a fresh HalalProof contract. Every secret is drawn here, at random:
 * the three role keys and the manifest salt (the contract derives the supplier
 * salt from the manufacturer's key). A secret known to anyone else would let
 * them brute-force a one-bit supplier flag out of its commitment, so the
 * simulator's fixed demo values never reach a chain.
 */
export async function deployRegistry(
  ctx: ChainContext,
  onPhase: PhaseListener,
): Promise<{ readonly address: string; readonly tx: TxRef }> {
  const manifestSalt = random32();
  const state = (secretKey: Uint8Array): HalalProofPrivateState =>
    createInitialPrivateState(secretKey, { manifestSalt });
  const authority = state(random32());

  const deployed = await track(ctx, onPhase, () =>
    deployContract(ctx.providers, {
      compiledContract: ctx.compiledContract,
      privateStateId: 'authority',
      initialPrivateState: authority,
      args: [pureCircuits.deriveKey(authority.secretKey)],
    }),
  );
  const { contractAddress: address, txHash, blockHeight } = deployed.deployTxData.public;

  // The authority's state was stored with the deployment; the other two roles
  // get theirs now, before anything else can go wrong.
  const states = ctx.providers.privateStateProvider.forContract(address);
  await states.set('auditor', state(random32()));
  await states.set('factory', state(random32()));
  saveContract(ctx.session, address);
  return { address, tx: { hash: txHash, block: blockHeight } };
}

export class MissingKeysError extends Error {}

/** Opens a deployment whose role secrets this browser holds. */
export async function joinRegistry(ctx: ChainContext, address: string): Promise<ChainDemo> {
  const states = ctx.providers.privateStateProvider.forContract(address);
  const held = await Promise.all(ROLES.map((r) => states.get(r)));
  if (held.some((s) => s === null)) {
    throw new MissingKeysError(
      'This browser does not hold the role keys for that contract. They stay on the device that deployed it.',
    );
  }
  const [authority, auditor, factory] = held as HalalProofPrivateState[];

  const handles = Object.fromEntries(
    await Promise.all(
      ROLES.map(async (role) => [
        role,
        // Right after a deploy the indexer may not show the contract yet.
        await retryWhileLagging(() =>
          findDeployedContract(ctx.providers, {
            compiledContract: ctx.compiledContract,
            contractAddress: address,
            privateStateId: role,
          }),
        ),
      ]),
    ),
  ) as Record<Role, Handle>;

  const registry = new ChainRegistry(
    ctx,
    address,
    handles,
    await retryWhileLagging(() => readContract(address, ctx.providers.publicDataProvider)),
    {
      manufacturerSecret: factory.secretKey,
      manifestSalt: auditor.manifestSalt,
      auditorKey: pureCircuits.deriveKey(auditor.secretKey),
      manufacturerKey: pureCircuits.deriveKey(factory.secretKey),
    },
  );
  return {
    registry,
    pure: pureCircuits,
    products: buildCatalog(pureCircuits, auditor.manifestSalt),
    authorityKey: pureCircuits.deriveKey(authority.secretKey),
    auditorKey: pureCircuits.deriveKey(auditor.secretKey),
    manufacturerKey: pureCircuits.deriveKey(factory.secretKey),
  };
}

export type ChainDemo = Demo & {
  readonly registry: ChainRegistry;
  readonly authorityKey: Uint8Array;
  readonly auditorKey: Uint8Array;
  readonly manufacturerKey: Uint8Array;
};

/** The catalogue products the ledger does not list yet. */
export function unregistered(demo: ChainDemo): DemoProduct[] {
  const l = demo.registry.ledger();
  return demo.products.filter((p) => !l.products.member(p.id));
}

/** Registers one catalogue product, as the registry authority. */
export async function registerProduct(demo: ChainDemo, product: DemoProduct, onPhase: PhaseListener): Promise<TxRef> {
  return demo.registry.register(product, demo.auditorKey, demo.manufacturerKey, onPhase);
}

// ---------------------------------------------------------------------------
// The registry on chain

export class ChainRegistry implements Registry {
  readonly kind = 'preview' as const;
  /** The listener for the call in flight; the screen sets it. */
  onPhase: PhaseListener = () => {};

  constructor(
    private readonly ctx: ChainContext,
    readonly contractAddress: string,
    private readonly handles: Record<Role, Handle>,
    private reader: HalalProofReader,
    private readonly keys: {
      readonly manufacturerSecret: Uint8Array;
      readonly manifestSalt: Uint8Array;
      readonly auditorKey: Uint8Array;
      readonly manufacturerKey: Uint8Array;
    },
  ) {}

  isSupplierCommitted(product: DemoProduct, supplier: DemoSupplier): boolean {
    return supplierCommitted(this.ledger(), pureCircuits, product, supplier, this.keys.manufacturerSecret);
  }

  private async catalog(): Promise<ProductSpec[]> {
    const states = this.ctx.providers.privateStateProvider.forContract(this.contractAddress);
    const factory = (await states.get('factory')) as FactoryState | null;
    return parseSpecs(factory?.catalog);
  }

  private async saveCatalog(catalog: readonly ProductSpec[]): Promise<void> {
    await this.patch('factory', { catalog } as Partial<FactoryState>);
  }

  async addedProducts(): Promise<DemoProduct[]> {
    return (await this.catalog()).map((spec) => productFromSpec(spec, pureCircuits, this.keys.manifestSalt));
  }

  async addProduct(spec: ProductSpec) {
    const product = productFromSpec(spec, pureCircuits, this.keys.manifestSalt);
    // Keep the manifest before anything is sent. A product on chain whose
    // manifest was lost could never be attested or answer for a supplier.
    const before = await this.catalog();
    await this.saveCatalog([...before.filter((s) => s.id !== spec.id), spec]);
    let sent = false;
    const onPhase: PhaseListener = (phase) => {
      if (phase === 'submitting' || phase === 'confirming') sent = true;
      this.onPhase(phase);
    };
    try {
      const tx = await this.send(
        () =>
          this.handles.authority.callTx.registerProduct(
            product.id,
            product.tree.root,
            product.commitment,
            this.keys.auditorKey,
            this.keys.manufacturerKey,
          ),
        onPhase,
      );
      return { product, tx };
    } catch (e) {
      // Declined or refused before it reached the network: nothing to keep.
      // Once submitted, it may still land, so the manifest stays.
      if (!sent) await this.saveCatalog(before).catch(() => {});
      throw e;
    }
  }

  ledger(): Ledger {
    return this.reader.ledger();
  }

  // Reads can overlap (a poll and a call's own refresh): only the newest one
  // may replace the snapshot, so an older answer never lands last.
  private reads = 0;

  async refresh(): Promise<Ledger> {
    const ticket = ++this.reads;
    const reader = await readContract(this.contractAddress, this.ctx.providers.publicDataProvider);
    if (ticket === this.reads) this.reader = reader;
    return this.reader.ledger();
  }

  /**
   * After a transaction is in, the indexer may lag or hiccup. Retry a few
   * times; if it still fails, keep the old snapshot rather than reporting a
   * call that went through (and was paid for) as failed. The poll catches up.
   */
  private async refreshAfterTx(): Promise<void> {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await this.refresh();
        return;
      } catch {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      }
    }
  }

  checkCertification(productId: Uint8Array): Promise<[boolean, bigint]> {
    return this.reader.checkCertification(productId);
  }

  private async patch(role: Role, change: Partial<HalalProofPrivateState>): Promise<void> {
    const states = this.ctx.providers.privateStateProvider.forContract(this.contractAddress);
    const current = await states.get(role);
    if (!current) throw new MissingKeysError(`The ${role} key for this contract is missing from this browser.`);
    await states.set(role, { ...current, ...change });
  }

  private async send(
    work: () => Promise<{ public: { txHash: string; blockHeight: number } }>,
    onPhase = this.onPhase,
  ): Promise<TxRef> {
    // The call's opening state read can race the indexer (a contract deployed
    // moments ago). Retry that, but nothing once the prover or the wallet has
    // the transaction: a second attempt then could submit it twice.
    let started = false;
    const listener: PhaseListener = (phase) => {
      if (phase) started = true;
      onPhase(phase);
    };
    const result = await track(this.ctx, listener, () => retryWhileLagging(work, { mayRetry: () => !started }));
    await this.refreshAfterTx();
    return { hash: result.public.txHash, block: result.public.blockHeight };
  }

  register(
    product: DemoProduct,
    auditorKey: Uint8Array,
    manufacturerKey: Uint8Array,
    onPhase: PhaseListener,
  ): Promise<TxRef> {
    return this.send(
      () =>
        this.handles.authority.callTx.registerProduct(
          product.id,
          product.tree.root,
          product.commitment,
          auditorKey,
          manufacturerKey,
        ),
      onPhase,
    );
  }

  async attest(product: DemoProduct, expiresAt: bigint): Promise<TxRef> {
    const states = this.ctx.providers.privateStateProvider.forContract(this.contractAddress);
    const auditor = await states.get('auditor');
    if (!auditor) throw new MissingKeysError('The auditor key for this contract is missing from this browser.');
    await this.patch('auditor', auditorStateFor(product, auditor.manifestSalt));
    return this.send(() => this.handles.auditor.callTx.attest(product.id, expiresAt));
  }

  revoke(productId: Uint8Array): Promise<TxRef> {
    return this.send(() => this.handles.auditor.callTx.revoke(productId));
  }

  commitSupplier(product: DemoProduct, supplier: DemoSupplier): Promise<TxRef> {
    return this.send(() => this.handles.factory.callTx.commitSupplier(product.id, supplier.id, supplier.approved));
  }

  async checkSupplier(product: DemoProduct, supplier: DemoSupplier, nonce: Uint8Array) {
    await this.patch('factory', factoryQueryFor(product, supplier));
    const tx = await this.send(() => this.handles.factory.callTx.answerSupplierQuery(product.id, nonce, supplier.id));
    try {
      return { approved: await this.reader.verifyAnswer(product.id, nonce, supplier.id), tx };
    } catch {
      // The snapshot predates the answer: read once more before giving up.
      await this.refreshAfterTx();
      try {
        return { approved: await this.reader.verifyAnswer(product.id, nonce, supplier.id), tx };
      } catch {
        throw new Error(
          `The answer is on chain (tx ${tx?.hash.slice(0, 12)}…), but the indexer has not shown it yet. Run the check again in a moment.`,
        );
      }
    }
  }
}
