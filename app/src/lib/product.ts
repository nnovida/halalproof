// Products added after setup: the manufacturer's manifest for one product,
// the way its device keeps it, and the public id that names it.
//
// The sample catalogue keeps its fixed ids and leaves (those are on chain
// already). A product added here gets:
//   - an id that hashes its name and maker, so the public page can show the
//     name a label carries and prove it belongs to the product the ledger
//     answers for (a copied QR cannot rename a certified product);
//   - recipe leaves and one extra leaf derived from a fresh random blinding
//     value, so nobody can rebuild the public manifest root from guessed
//     supplier names and learn their flags;
//   - a manifest digest over the whole document, which the auditor's
//     attestation then proves it holds.
import { TREE_LEAVES, buildManifest } from '@contract/manifest';
import type { PureCircuits } from '@contract/managed/halalproof/contract/index.js';
import { hex } from '@contract/witnesses';
import type { DemoProduct } from '../demo';
import { bytesFromHex } from './format';

export const LIMITS = {
  name: 60,
  maker: 60,
  supplier: 60,
  suppliers: 24,
  recipeLines: 48,
  recipeLine: 200,
} as const;

export type ProductDraft = {
  readonly name: string;
  readonly maker: string;
  readonly suppliers: readonly { readonly label: string; readonly approved: boolean }[];
  /** Ingredient and process lines. They stay on this device; only blinded hashes enter the manifest. */
  readonly recipe: readonly string[];
};

/** A product's manifest as the manufacturer's device stores it (encrypted, with its key). */
export type ProductSpec = {
  readonly v: 1;
  readonly id: string;
  readonly name: string;
  readonly maker: string;
  readonly suppliers: readonly { readonly label: string; readonly id: string; readonly approved: boolean }[];
  readonly recipe: readonly string[];
  /** One hex leaf entry per recipe line. */
  readonly recipeEntries: readonly string[];
  readonly blinding: string;
  readonly digest: string;
};

/** The form of a name that is compared and hashed: NFC, single spaces, trimmed. */
export function normalizeLabel(s: string): string {
  return s.normalize('NFC').replace(/\s+/g, ' ').trim();
}

const key = (s: string) => normalizeLabel(s).toLowerCase();

const HEX32 = /^[0-9a-f]{64}$/;

function fromHex(h: string): Uint8Array {
  const b = bytesFromHex(h);
  if (!b) throw new Error('This product’s stored manifest is damaged.');
  return b;
}

async function sha256(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}

/** The public id of an added product: a hash of its name and maker (case and spacing ignored). */
export function productIdFor(name: string, maker: string): Promise<Uint8Array> {
  return sha256(`halalproof:product:v1\u0000${key(name)}\u0000${key(maker)}`);
}

/** A supplier's id, which anyone who knows the supplier's name can derive to ask about it. */
export function supplierIdFor(label: string): Promise<Uint8Array> {
  return sha256(`halalproof:supplier-id:v1\u0000${key(label)}`);
}

/** Whether a label's name and maker are the ones `productId` was derived from. */
export async function labelMatches(productId: Uint8Array, name: string, maker: string): Promise<boolean> {
  return hex(await productIdFor(name, maker)) === hex(productId);
}

/** The first problem with a draft, in words for the form; null when it can be registered. */
export function draftProblem(d: ProductDraft): string | null {
  const name = normalizeLabel(d.name);
  const maker = normalizeLabel(d.maker);
  if (!name) return 'Enter the product name.';
  if (name.length > LIMITS.name) return `Keep the product name under ${LIMITS.name} characters.`;
  if (!maker) return 'Enter the maker.';
  if (maker.length > LIMITS.maker) return `Keep the maker under ${LIMITS.maker} characters.`;
  if (d.suppliers.length === 0) return 'Add at least one supplier.';
  if (d.suppliers.length > LIMITS.suppliers) return `A product can list up to ${LIMITS.suppliers} suppliers.`;
  const seen = new Set<string>();
  for (const [i, s] of d.suppliers.entries()) {
    const label = normalizeLabel(s.label);
    if (!label) return `Name supplier ${i + 1}, or remove the row.`;
    if (label.length > LIMITS.supplier) return `Keep supplier names under ${LIMITS.supplier} characters.`;
    if (seen.has(key(label))) return `${label} is listed twice.`;
    seen.add(key(label));
  }
  const recipe = d.recipe.map(normalizeLabel).filter(Boolean);
  if (recipe.length > LIMITS.recipeLines) return `Keep the recipe under ${LIMITS.recipeLines} lines.`;
  if (recipe.some((l) => l.length > LIMITS.recipeLine)) {
    return `Keep each recipe line under ${LIMITS.recipeLine} characters.`;
  }
  return null;
}

/**
 * Turns a valid draft into the manifest the device keeps. Draws the blinding
 * value here; `random` is injectable for tests.
 */
export async function createSpec(
  d: ProductDraft,
  random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n)),
): Promise<ProductSpec> {
  const problem = draftProblem(d);
  if (problem) throw new Error(problem);
  const name = normalizeLabel(d.name);
  const maker = normalizeLabel(d.maker);
  const recipe = d.recipe.map(normalizeLabel).filter(Boolean);
  const blinding = hex(random(32));
  const suppliers = await Promise.all(
    d.suppliers.map(async (s) => {
      const label = normalizeLabel(s.label);
      return { label, id: hex(await supplierIdFor(label)), approved: s.approved };
    }),
  );
  const recipeEntries = await Promise.all(
    recipe.map(async (line, i) =>
      hex(await sha256(`halalproof:recipe-line:v1\u0000${blinding}\u0000${i}\u0000${line}`)),
    ),
  );
  // The document the auditor reviews, in a fixed order: its hash is the digest
  // the attestation proves the auditor holds.
  const document = JSON.stringify({
    v: 1,
    name,
    maker,
    suppliers: suppliers.map((s) => [s.label, s.approved]),
    recipe,
    blinding,
  });
  return {
    v: 1,
    id: hex(await productIdFor(name, maker)),
    name,
    maker,
    suppliers,
    recipe,
    recipeEntries,
    blinding,
    digest: hex(await sha256(`halalproof:manifest-document:v1\u0000${document}`)),
  };
}

/** The manufacturer's working view of an added product, its commitment under `manifestSalt`. */
export function productFromSpec(spec: ProductSpec, pure: PureCircuits, manifestSalt: Uint8Array): DemoProduct {
  const leaves = [
    ...spec.suppliers.map((s) => pure.supplierLeaf(fromHex(s.id), s.approved)),
    ...spec.recipeEntries.map((e) => pure.manifestLeaf(fromHex(e))),
    pure.manifestLeaf(fromHex(spec.blinding)),
  ];
  if (leaves.length > TREE_LEAVES) throw new Error(`A manifest holds at most ${TREE_LEAVES} entries.`);
  const digest = fromHex(spec.digest);
  return {
    id: fromHex(spec.id),
    name: spec.name,
    maker: spec.maker,
    tree: buildManifest(leaves, (l, r) => pure.nodeHash(l, r)),
    digest,
    commitment: pure.manifestCommitment(digest, manifestSalt),
    entryCount: spec.suppliers.length + spec.recipe.length,
    suppliers: spec.suppliers.map((s, i) => ({
      id: fromHex(s.id),
      label: s.label,
      approved: s.approved,
      leafIndex: i,
    })),
    added: true,
  };
}

/** Stored specs, read defensively: anything malformed is dropped, not trusted. */
export function parseSpecs(value: unknown): ProductSpec[] {
  if (!Array.isArray(value)) return [];
  return value.filter((s): s is ProductSpec => {
    if (typeof s !== 'object' || s === null) return false;
    const x = s as Partial<ProductSpec>;
    return (
      x.v === 1 &&
      typeof x.id === 'string' &&
      HEX32.test(x.id) &&
      typeof x.name === 'string' &&
      typeof x.maker === 'string' &&
      Array.isArray(x.suppliers) &&
      x.suppliers.every(
        (p) => typeof p?.label === 'string' && HEX32.test(String(p?.id)) && typeof p?.approved === 'boolean',
      ) &&
      Array.isArray(x.recipe) &&
      Array.isArray(x.recipeEntries) &&
      x.recipeEntries.every((e) => HEX32.test(String(e))) &&
      typeof x.blinding === 'string' &&
      HEX32.test(x.blinding) &&
      typeof x.digest === 'string' &&
      HEX32.test(x.digest)
    );
  });
}
