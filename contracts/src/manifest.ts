// A Merkle manifest for HalalProof, shared by the tests and the demo.
//
// Leaves are opaque 32-byte entries. The tree is fixed at 256 leaves
// (depth 8), matching the contract's unrolled fold.

export const TREE_DEPTH = 8;
export const TREE_LEAVES = 1 << TREE_DEPTH;

export type ManifestTree = {
  readonly leaves: Uint8Array[];
  readonly levels: Uint8Array[][];
  readonly root: Uint8Array;
};

function emptyLeaf(): Uint8Array {
  return new Uint8Array(32);
}

/**
 * Builds a manifest tree from opaque leaves.
 * @param nodeHash the contract's pure node hash, so the tree matches on-chain logic.
 */
export function buildManifest(
  leaves: Uint8Array[],
  nodeHash: (l: Uint8Array, r: Uint8Array) => Uint8Array,
): ManifestTree {
  if (leaves.length > TREE_LEAVES) throw new Error(`Manifest exceeds ${TREE_LEAVES} leaves`);
  const base: Uint8Array[] = [];
  for (let i = 0; i < TREE_LEAVES; i++) base.push(leaves[i] ?? emptyLeaf());
  const levels: Uint8Array[][] = [base];
  let current = base;
  for (let d = 0; d < TREE_DEPTH; d++) {
    const next: Uint8Array[] = [];
    for (let i = 0; i < current.length; i += 2) next.push(nodeHash(current[i], current[i + 1]));
    levels.push(next);
    current = next;
  }
  return { leaves: base, levels, root: current[0] };
}

/** Sibling path and leaf index for a leaf index. */
export function pathFor(tree: ManifestTree, leafIndex: number): { siblings: Uint8Array[]; index: number } {
  const siblings: Uint8Array[] = [];
  let idx = leafIndex;
  for (let d = 0; d < TREE_DEPTH; d++) {
    siblings.push(tree.levels[d][idx ^ 1]);
    idx >>= 1;
  }
  return { siblings, index: leafIndex };
}

/** Recomputes a root from a leaf and its path, independent of the contract. */
export function rootFromPath(
  leaf: Uint8Array,
  siblings: Uint8Array[],
  index: number,
  nodeHash: (l: Uint8Array, r: Uint8Array) => Uint8Array,
): Uint8Array {
  let current = leaf;
  for (let d = 0; d < TREE_DEPTH; d++) {
    const goRight = ((index >> d) & 1) === 1;
    current = goRight ? nodeHash(siblings[d], current) : nodeHash(current, siblings[d]);
  }
  return current;
}

export function bytes32(seed: number | string): Uint8Array {
  const out = new Uint8Array(32);
  const text = String(seed);
  for (let i = 0; i < text.length && i < 32; i++) out[i] = text.charCodeAt(i);
  return out;
}
