// The demo runs the real Compact contract, either in the Midnight simulator
// inside this tab or, through the 1AM wallet, on the Preview testnet
// (chain.ts). Both sit behind one Registry interface, so the screens do not
// care which: every status, answer and counter they show comes out of the
// circuits.
import './polyfill';
import { buildManifest, bytes32, pathFor, type ManifestTree } from '@contract/manifest';
import { HalalProofSimulator, type Ledger } from '@contract/simulator';
import { type HalalProofPrivateState, hex } from '@contract/witnesses';
import { type PureCircuits, pureCircuits } from '@contract/managed/halalproof/contract/index.js';
import { type ProductSpec, productFromSpec } from './lib/product';

export type DemoSupplier = {
  readonly id: Uint8Array;
  readonly label: string;
  readonly approved: boolean;
  readonly leafIndex: number;
};

export type DemoProduct = {
  readonly id: Uint8Array;
  readonly name: string;
  readonly maker: string;
  readonly tree: ManifestTree;
  readonly digest: Uint8Array;
  readonly commitment: Uint8Array;
  readonly suppliers: DemoSupplier[];
  // Recipe lines plus supplier leaves: the whole manifest, kept off-chain.
  readonly entryCount: number;
  /** Registered from the console after setup, not part of the sample catalogue. */
  readonly added?: boolean;
};

/** A transaction included on chain; null for a call that ran in the simulator. */
export type TxRef = { readonly hash: string; readonly block: number } | null;

export type RegistryKind = 'simulator' | 'preview';

/** Where an on-chain call is in its trip through the wallet and the network. */
export type Phase = 'proving' | 'signing' | 'submitting' | 'confirming';

/** The contract as the screens use it, whichever backend runs it. */
export interface Registry {
  readonly kind: RegistryKind;
  readonly contractAddress: string;
  /** Told where a call is (on chain only; the simulator answers at once). */
  onPhase?: (phase: Phase | null) => void;
  /** The last ledger snapshot read. */
  ledger(): Ledger;
  /** Reads the ledger again (from the indexer, on chain). */
  refresh(): Promise<Ledger>;
  checkCertification(productId: Uint8Array): Promise<[boolean, bigint]>;
  /**
   * Whether the manufacturer's flag for `supplier` is on the ledger for the
   * product's current manifest. Needs the manufacturer's salt, which only its
   * device holds: nobody else can tell which suppliers have slots.
   */
  isSupplierCommitted(product: DemoProduct, supplier: DemoSupplier): boolean;
  /** Products this device registered after setup, from the manifests it keeps. */
  addedProducts(): Promise<DemoProduct[]>;
  /**
   * Keeps the manifest on the manufacturer's device, then registers the product
   * as the registry authority, assigned to this deployment's auditor and manufacturer.
   */
  addProduct(spec: ProductSpec): Promise<{ readonly product: DemoProduct; readonly tx: TxRef }>;
  attest(product: DemoProduct, expiresAt: bigint): Promise<TxRef>;
  revoke(productId: Uint8Array): Promise<TxRef>;
  commitSupplier(product: DemoProduct, supplier: DemoSupplier): Promise<TxRef>;
  /** The manufacturer answers a challenge under `nonce`; the verifier reads the answer back. */
  checkSupplier(
    product: DemoProduct,
    supplier: DemoSupplier,
    nonce: Uint8Array,
  ): Promise<{ readonly approved: boolean; readonly tx: TxRef }>;
}

export type Demo = {
  readonly registry: Registry;
  readonly pure: PureCircuits;
  readonly products: DemoProduct[];
};

type CatalogItem = {
  name: string;
  maker: string;
  suppliers: { label: string; approved: boolean }[];
};

// Sample data, not claims: a demo catalogue the reader replaces.
const CATALOG: CatalogItem[] = [
  {
    name: 'Bakso Sapi Premium',
    maker: 'Example Kitchen',
    suppliers: [
      { label: 'Example Meats', approved: true },
      { label: 'Example Spice Mill', approved: true },
      { label: 'Example Packaging', approved: false },
    ],
  },
  {
    name: 'Kopi Susu Gula Aren',
    maker: 'Example Roastery',
    suppliers: [
      { label: 'Example Coffee Farm', approved: true },
      { label: 'Example Sugar Works', approved: true },
      { label: 'Example Dairy', approved: false },
    ],
  },
  {
    name: 'Sambal Bawang',
    maker: 'Example Kitchen',
    suppliers: [
      { label: 'Example Chili Growers', approved: true },
      { label: 'Example Oil Press', approved: false },
      { label: 'Example Glassworks', approved: true },
    ],
  },
];

/** The sample catalogue entry behind a product id, for labelling public pages. */
export function catalogEntry(productId: Uint8Array): { readonly name: string; readonly maker: string } | null {
  const id = hex(productId);
  const i = CATALOG.findIndex((_, j) => hex(bytes32(`product-${j}`)) === id);
  return i < 0 ? null : { name: CATALOG[i].name, maker: CATALOG[i].maker };
}

/**
 * The manufacturer's side of the catalogue: manifest trees, digests and the
 * commitments under `salt`. Nothing here touches a ledger.
 */
export function buildCatalog(pure: PureCircuits, salt: Uint8Array): DemoProduct[] {
  return CATALOG.map((item, i) => {
    const leaves = [
      ...item.suppliers.map((s) => pure.supplierLeaf(bytes32(s.label), s.approved)),
      bytes32(`recipe-line-${i}-1`),
      bytes32(`recipe-line-${i}-2`),
      bytes32(`recipe-line-${i}-3`),
    ];
    const tree = buildManifest(leaves, (l, r) => pure.nodeHash(l, r));
    const digest = bytes32(`manifest-digest-${i}`);
    return {
      id: bytes32(`product-${i}`),
      name: item.name,
      maker: item.maker,
      tree,
      digest,
      commitment: pure.manifestCommitment(digest, salt),
      entryCount: item.suppliers.length + 3,
      suppliers: item.suppliers.map((s, j) => ({
        id: bytes32(s.label),
        label: s.label,
        approved: s.approved,
        leafIndex: j,
      })),
    };
  });
}

/**
 * What the auditor's device must hold to attest `product`: the digest of the
 * manifest document it reviewed and the salt the manufacturer committed it under.
 */
export function auditorStateFor(product: DemoProduct, manifestSalt: Uint8Array): Partial<HalalProofPrivateState> {
  return { manifestDigest: product.digest, manifestSalt };
}

/**
 * Whether the ledger holds `supplier`'s flag slot for the product's current
 * manifest. Only the manufacturer can tell: the slot is keyed under a salt the
 * contract derives from its secret key.
 */
export function supplierCommitted(
  ledger: Ledger,
  pure: PureCircuits,
  product: DemoProduct,
  supplier: DemoSupplier,
  manufacturerSecret: Uint8Array,
): boolean {
  if (!ledger.products.member(product.id)) return false;
  const root = ledger.products.lookup(product.id).manifestRoot;
  const salt = pure.supplierSaltOf(manufacturerSecret);
  return ledger.supplierCommitments.member(pure.supplierKey(product.id, root, supplier.id, salt));
}

/** What the manufacturer's device feeds the circuit to answer for one supplier. */
export function factoryQueryFor(product: DemoProduct, supplier: DemoSupplier): Partial<HalalProofPrivateState> {
  const path = pathFor(product.tree, supplier.leafIndex);
  return {
    manifest: { entries: [supplier.id], suppliers: new Map([[hex(supplier.id), supplier.approved]]) },
    querySupplier: supplier.id,
    supplierPath: path.siblings,
    supplierIndex: path.index,
  };
}

// ---------------------------------------------------------------------------
// The simulator backend

const SECRETS = {
  authority: new Uint8Array(32).fill(1),
  auditor: new Uint8Array(32).fill(2),
  factory: new Uint8Array(32).fill(3),
};

// The manifest salt is pinned so the simulator's catalogue is reproducible.
// These fixed values never reach a chain: Preview draws its own at random.
const SALT = new Uint8Array(32).fill(7);

class SimulatorRegistry implements Registry {
  readonly kind = 'simulator' as const;
  // Products added in this tab; the simulator, and they, last until a reload.
  private readonly added: DemoProduct[] = [];

  constructor(
    readonly sim: HalalProofSimulator,
    private readonly salt: Uint8Array,
    private readonly keys: { readonly auditor: Uint8Array; readonly manufacturer: Uint8Array },
  ) {}

  async addedProducts(): Promise<DemoProduct[]> {
    return [...this.added];
  }

  async addProduct(spec: ProductSpec) {
    const product = productFromSpec(spec, pureCircuits, this.salt);
    await this.sim.registerProduct(
      product.id,
      product.tree.root,
      product.commitment,
      this.keys.auditor,
      this.keys.manufacturer,
    );
    this.added.push(product);
    return { product, tx: null };
  }

  isSupplierCommitted(product: DemoProduct, supplier: DemoSupplier): boolean {
    return supplierCommitted(
      this.ledger(),
      pureCircuits,
      product,
      supplier,
      this.sim.privateState('factory').secretKey,
    );
  }

  get contractAddress(): string {
    return this.sim.contractAddress;
  }

  ledger(): Ledger {
    return this.sim.ledger();
  }

  async refresh(): Promise<Ledger> {
    return this.sim.ledger();
  }

  checkCertification(productId: Uint8Array): Promise<[boolean, bigint]> {
    return this.sim.checkCertification(productId);
  }

  async attest(product: DemoProduct, expiresAt: bigint): Promise<TxRef> {
    this.sim.patchPrivateState('auditor', auditorStateFor(product, this.salt));
    await this.sim.attest('auditor', product.id, expiresAt);
    return null;
  }

  async revoke(productId: Uint8Array): Promise<TxRef> {
    await this.sim.revoke('auditor', productId);
    return null;
  }

  async commitSupplier(product: DemoProduct, supplier: DemoSupplier): Promise<TxRef> {
    await this.sim.commitSupplier('factory', product.id, supplier.id, supplier.approved);
    return null;
  }

  async checkSupplier(product: DemoProduct, supplier: DemoSupplier, nonce: Uint8Array) {
    this.sim.patchPrivateState('factory', factoryQueryFor(product, supplier));
    await this.sim.answerSupplierQuery(product.id, nonce, supplier.id);
    const approved = await this.sim.verifyAnswer(product.id, nonce, supplier.id);
    return { approved, tx: null };
  }
}

export type SimulatorDemo = Demo & { readonly sim: HalalProofSimulator };

// One deployment per page, even under StrictMode's double mount.
let cached: Promise<SimulatorDemo> | null = null;

export function loadDemo(): Promise<SimulatorDemo> {
  cached ??= createDemo();
  return cached;
}

export function randomNonce(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32));
}

export async function createDemo(): Promise<SimulatorDemo> {
  const pure = pureCircuits;
  const auditorKey = pure.deriveKey(SECRETS.auditor);
  const manufacturerKey = pure.deriveKey(SECRETS.factory);
  const sim = await HalalProofSimulator.deploy(SECRETS, pure.deriveKey(SECRETS.authority), { manifestSalt: SALT });
  const registry = new SimulatorRegistry(sim, SALT, { auditor: auditorKey, manufacturer: manufacturerKey });
  const products = buildCatalog(pure, SALT);

  for (const p of products) {
    await sim.registerProduct(p.id, p.tree.root, p.commitment, auditorKey, manufacturerKey);
    for (const s of p.suppliers) await registry.commitSupplier(p, s);
  }

  // One certified product, one never attested, one revoked.
  const expiry = BigInt(Math.floor(Date.now() / 1000)) + 90n * 86400n;
  await registry.attest(products[0], expiry);
  await registry.revoke(products[2].id);

  return { registry, pure, products, sim };
}
