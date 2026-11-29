// HalalProof contract tests.
// They drive the compiled Compact contract through the Midnight simulator and
// assert real ledger state: who may act, what is published, what is refused.
import { describe, expect, it } from 'vitest';
import { AttestationStatus, HalalProofSimulator } from './halalproof-simulator.js';
import { buildManifest, bytes32, pathFor, rootFromPath } from '../manifest.js';
import {
  EXPIRY,
  MANIFEST_SALT,
  NOW,
  PRODUCT,
  SECRETS,
  certified,
  hex,
  prepareAnswer,
  registered,
  setup,
} from './fixtures.js';

describe('registration', () => {
  it('registers a product and publishes only roots, commitments and role keys', async () => {
    const { sim, tree, auditorKey, manufacturerKey, commitment } = await setup();
    const l = await sim.registerProduct(PRODUCT, tree.root, commitment, auditorKey, manufacturerKey);
    const record = l.products.lookup(PRODUCT);
    expect(record.status).toBe(AttestationStatus.NONE);
    expect(record.expiresAt).toBe(0n);
    expect(hex(record.manifestRoot)).toBe(hex(tree.root));
    expect(hex(record.manifestCommitment)).toBe(hex(commitment));
    expect(hex(record.auditor)).toBe(hex(auditorKey));
    expect(hex(record.manufacturer)).toBe(hex(manufacturerKey));
    expect(l.registeredProducts).toBe(1n);
    expect(l.supplierCommitments.size()).toBe(0n);
    expect(l.publishedAnswers.size()).toBe(0n);
  });

  it('refuses a second registration of the same product', async () => {
    const { sim, tree, auditorKey, manufacturerKey, commitment } = await registered();
    await expect(sim.registerProduct(PRODUCT, tree.root, commitment, auditorKey, manufacturerKey)).rejects.toThrow(
      /already registered/,
    );
  });

  it('refuses registration and rotation from anyone but the registry authority', async () => {
    const { sim, tree, auditorKey, manufacturerKey, commitment } = await setup();
    await expect(
      sim.registerProduct(PRODUCT, tree.root, commitment, auditorKey, manufacturerKey, 'auditor'),
    ).rejects.toThrow(/registry authority/);
    await sim.registerProduct(PRODUCT, tree.root, commitment, auditorKey, manufacturerKey);
    await expect(sim.updateManifest(PRODUCT, bytes32('rotated'), bytes32('c'), 'factory')).rejects.toThrow(
      /registry authority/,
    );
  });

  it('refuses to rotate a product the registry does not know', async () => {
    const { sim } = await setup();
    await expect(sim.updateManifest(bytes32('nope'), bytes32('r'), bytes32('c'))).rejects.toThrow(/not registered/);
  });

  it('voids the attestation when the manifest rotates', async () => {
    const f = await certified();
    const l = await f.sim.updateManifest(PRODUCT, bytes32('rotated-root'), bytes32('rotated-commitment'));
    const record = l.products.lookup(PRODUCT);
    expect(record.status).toBe(AttestationStatus.NONE);
    expect(record.expiresAt).toBe(0n);
    expect(hex(record.auditor)).toBe(hex(f.auditorKey));
    expect(hex(record.manufacturer)).toBe(hex(f.manufacturerKey));
    expect((await f.sim.checkCertification(PRODUCT))[0]).toBe(false);
  });
});

describe('attestation', () => {
  it('certifies when the auditor holds the opening of the published commitment', async () => {
    const { sim } = await registered();
    const l = await sim.attest('auditor', PRODUCT, EXPIRY);
    expect(l.products.lookup(PRODUCT).status).toBe(AttestationStatus.CERTIFIED);
    expect(l.products.lookup(PRODUCT).expiresAt).toBe(EXPIRY);
    expect(l.attestations).toBe(1n);
    expect(await sim.checkCertification(PRODUCT)).toEqual([true, EXPIRY]);
  });

  it('refuses an auditor that holds a different manifest digest', async () => {
    const { sim } = await registered();
    sim.patchPrivateState('auditor', { manifestDigest: bytes32('another-manifest') });
    await expect(sim.attest('auditor', PRODUCT, EXPIRY)).rejects.toThrow(/did not see this manifest/);
  });

  it('refuses an auditor that holds the right digest under the wrong salt', async () => {
    const { sim } = await registered();
    sim.patchPrivateState('auditor', { manifestSalt: new Uint8Array(32).fill(8) });
    await expect(sim.attest('auditor', PRODUCT, EXPIRY)).rejects.toThrow(/did not see this manifest/);
  });

  it('refuses an attestation from anyone but the assigned auditor', async () => {
    const { sim } = await registered();
    sim.patchPrivateState('factory', { manifestSalt: MANIFEST_SALT, manifestDigest: bytes32('manifest-digest') });
    await expect(sim.attest('factory', PRODUCT, EXPIRY)).rejects.toThrow(/assigned auditor/);
    await expect(sim.attest('authority', PRODUCT, EXPIRY)).rejects.toThrow(/assigned auditor/);
  });

  it('refuses an expiry that is not in the future', async () => {
    const { sim } = await registered();
    await expect(sim.attest('auditor', PRODUCT, BigInt(NOW - 10))).rejects.toThrow(/future/);
  });

  it('refuses to attest a product the registry does not know', async () => {
    const { sim } = await registered();
    await expect(sim.attest('auditor', bytes32('unknown'), EXPIRY)).rejects.toThrow(/not registered/);
  });

  it('renews an attestation with a later expiry', async () => {
    const { sim } = await certified();
    const later = EXPIRY + 86_400n;
    const l = await sim.attest('auditor', PRODUCT, later);
    expect(l.products.lookup(PRODUCT).expiresAt).toBe(later);
    expect(l.attestations).toBe(2n);
  });
});

describe('revocation', () => {
  it('revokes, and every scan turns not valid', async () => {
    const { sim } = await certified();
    expect((await sim.checkCertification(PRODUCT))[0]).toBe(true);
    await sim.revoke('auditor', PRODUCT);
    expect(sim.ledger().products.lookup(PRODUCT).status).toBe(AttestationStatus.REVOKED);
    expect((await sim.checkCertification(PRODUCT))[0]).toBe(false);
    expect(sim.ledger().revocations).toBe(1n);
  });

  it('lets the registry authority revoke too', async () => {
    const { sim } = await certified();
    await sim.revoke('authority', PRODUCT);
    expect(sim.ledger().products.lookup(PRODUCT).status).toBe(AttestationStatus.REVOKED);
  });

  it('refuses a revocation from the manufacturer', async () => {
    const { sim } = await certified();
    await expect(sim.revoke('factory', PRODUCT)).rejects.toThrow(/auditor or the registry authority/);
  });

  it('refuses a double revocation', async () => {
    const { sim } = await certified();
    await sim.revoke('auditor', PRODUCT);
    await expect(sim.revoke('auditor', PRODUCT)).rejects.toThrow(/Already revoked/);
  });

  it('is final: no new attestation, rotation or supplier commitment afterwards', async () => {
    const f = await certified();
    await f.sim.revoke('auditor', PRODUCT);
    await expect(f.sim.attest('auditor', PRODUCT, EXPIRY + 1n)).rejects.toThrow(/revoked/);
    await expect(f.sim.updateManifest(PRODUCT, bytes32('r'), bytes32('c'))).rejects.toThrow(/revoked/);
    await expect(f.sim.commitSupplier('factory', PRODUCT, bytes32('new-supplier'), true)).rejects.toThrow(/revoked/);
  });
});

describe('certification check', () => {
  it('reads an id the registry does not know as not certified, without failing', async () => {
    const { sim } = await certified();
    expect(await sim.checkCertification(bytes32('counterfeit-label'))).toEqual([false, 0n]);
  });

  it('reads a registered but never attested product as not certified', async () => {
    const { sim } = await registered();
    expect(await sim.checkCertification(PRODUCT)).toEqual([false, 0n]);
  });

  it('reads an expired certificate as not valid', async () => {
    const { sim } = await certified();
    sim.setTime(Number(EXPIRY) + 60);
    expect(await sim.checkCertification(PRODUCT)).toEqual([false, EXPIRY]);
  });
});

describe('supplier commitments', () => {
  it('lets only the product’s manufacturer commit a supplier flag', async () => {
    const f = await registered();
    // A third party trying to squat the slot before the manufacturer.
    await expect(f.sim.commitSupplier('auditor', PRODUCT, f.supplierA, false)).rejects.toThrow(/manufacturer/);
    await expect(f.sim.commitSupplier('authority', PRODUCT, f.supplierA, false)).rejects.toThrow(/manufacturer/);
    await f.sim.commitSupplier('factory', PRODUCT, f.supplierA, true);
    expect(f.sim.ledger().supplierCommitments.size()).toBe(1n);
  });

  it('refuses a second commitment for the same supplier and manifest', async () => {
    const f = await registered();
    await f.sim.commitSupplier('factory', PRODUCT, f.supplierA, true);
    await expect(f.sim.commitSupplier('factory', PRODUCT, f.supplierA, false)).rejects.toThrow(/already committed/);
  });

  it('refuses a commitment for a product the registry does not know', async () => {
    const f = await registered();
    await expect(f.sim.commitSupplier('factory', bytes32('unknown'), f.supplierA, true)).rejects.toThrow(
      /not registered/,
    );
  });

  it('keeps supplier slots unguessable without the manufacturer’s secret key', async () => {
    const f = await certified();
    const ledger = f.sim.ledger();
    const salt = f.pure.supplierSaltOf(SECRETS.factory);
    // The manufacturer finds its own slot...
    expect(ledger.supplierCommitments.member(f.pure.supplierKey(PRODUCT, f.tree.root, f.supplierA, salt))).toBe(true);
    // ...but someone guessing supplier names finds nothing, even with the
    // manufacturer's public key in hand.
    for (const guess of [
      new Uint8Array(32),
      f.manufacturerKey,
      MANIFEST_SALT,
      f.pure.supplierSaltOf(SECRETS.auditor),
    ]) {
      expect(ledger.supplierCommitments.member(f.pure.supplierKey(PRODUCT, f.tree.root, f.supplierA, guess))).toBe(
        false,
      );
    }
  });

  it('fixes supplier flags once the product is certified, expired or not', async () => {
    const f = await certified();
    const late = bytes32('supplier-late');
    await expect(f.sim.commitSupplier('factory', PRODUCT, late, true)).rejects.toThrow(
      /fixed once the product is certified/,
    );
    f.sim.setTime(Number(EXPIRY) + 1);
    await expect(f.sim.commitSupplier('factory', PRODUCT, late, true)).rejects.toThrow(
      /fixed once the product is certified/,
    );
  });

  it('never publishes the same commitment value for two suppliers with the same flag', async () => {
    const f = await registered();
    const others = [bytes32('supplier-7'), bytes32('supplier-8'), bytes32('supplier-9')];
    for (const s of [f.supplierA, ...others]) await f.sim.commitSupplier('factory', PRODUCT, s, true);
    const values = [...f.sim.ledger().supplierCommitments].map(([, v]) => hex(v));
    expect(values).toHaveLength(4);
    expect(new Set(values).size).toBe(4);
  });

  it('opens fresh slots when the manifest rotates, so a changed flag can be committed', async () => {
    const f = await certified();
    // The packaging supplier is approved in the new recipe.
    const leaves = [f.pure.supplierLeaf(f.supplierA, true), f.pure.supplierLeaf(f.supplierB, true), bytes32('line')];
    const tree = buildManifest(leaves, f.nodeHash);
    const digest = bytes32('manifest-digest-v2');
    await f.sim.updateManifest(PRODUCT, tree.root, f.pure.manifestCommitment(digest, MANIFEST_SALT));
    await f.sim.commitSupplier('factory', PRODUCT, f.supplierB, true);
    f.sim.patchPrivateState('auditor', { manifestDigest: digest });
    await f.sim.attest('auditor', PRODUCT, EXPIRY);

    prepareAnswer(f, f.supplierB, true, 1, tree);
    const nonce = bytes32('after-rotation');
    await f.sim.answerSupplierQuery(PRODUCT, nonce, f.supplierB);
    expect(await f.sim.verifyAnswer(PRODUCT, nonce, f.supplierB)).toBe(true);
  });
});

describe('selective disclosure', () => {
  it('answers an approved supplier and publishes only the answer', async () => {
    const f = await certified();
    const path = pathFor(f.tree, 0);
    // The path checks out independently of the contract.
    expect(hex(rootFromPath(f.leaves[0], path.siblings, path.index, f.nodeHash))).toBe(hex(f.tree.root));
    prepareAnswer(f, f.supplierA, true, 0);
    const before = [...f.sim.ledger().supplierCommitments].map(([k, v]) => hex(k) + hex(v));

    const nonce = bytes32('challenge-1');
    await f.sim.answerSupplierQuery(PRODUCT, nonce, f.supplierA);
    expect(await f.sim.verifyAnswer(PRODUCT, nonce, f.supplierA)).toBe(true);

    const ledger = f.sim.ledger();
    const answers = [...ledger.publishedAnswers];
    expect(answers).toHaveLength(1);
    expect(hex(answers[0][0])).toBe(hex(f.pure.answerKey(PRODUCT, nonce, f.supplierA)));
    expect(hex(answers[0][0])).not.toContain(hex(f.supplierA));
    // Answering leaves the supplier commitments untouched.
    expect([...ledger.supplierCommitments].map(([k, v]) => hex(k) + hex(v))).toEqual(before);
  });

  it('reports a rejected supplier honestly', async () => {
    const f = await certified();
    prepareAnswer(f, f.supplierB, false, 1);
    const nonce = bytes32('challenge-2');
    await f.sim.answerSupplierQuery(PRODUCT, nonce, f.supplierB);
    expect(await f.sim.verifyAnswer(PRODUCT, nonce, f.supplierB)).toBe(false);
  });

  it('refuses a supplier that is not in the manifest', async () => {
    const f = await certified();
    const unknown = bytes32('supplier-unknown');
    prepareAnswer(f, unknown, true, 0);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('c3'), unknown)).rejects.toThrow(
      /not part of this manifest/,
    );
  });

  it('refuses to flip a rejected supplier to approved with the real path', async () => {
    const f = await certified();
    prepareAnswer(f, f.supplierB, true, 1);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('c-lie'), f.supplierB)).rejects.toThrow(
      /not part of this manifest/,
    );
  });

  it('refuses the committed-flag lie even when the manifest carries both leaves', async () => {
    // A dishonest manufacturer slips both "approved" and "rejected" leaves for
    // one supplier into the manifest. Its one commitment still decides: the
    // contract derives the slot salt from its key, so there is no second slot
    // to commit the other flag under.
    const f = await setup();
    const leaves = [f.pure.supplierLeaf(f.supplierB, false), f.pure.supplierLeaf(f.supplierB, true)];
    const tree = buildManifest(leaves, f.nodeHash);
    await f.sim.registerProduct(PRODUCT, tree.root, f.commitment, f.auditorKey, f.manufacturerKey);
    await f.sim.commitSupplier('factory', PRODUCT, f.supplierB, false);
    await expect(f.sim.commitSupplier('factory', PRODUCT, f.supplierB, true)).rejects.toThrow(/already committed/);
    f.sim.patchPrivateState('auditor', { manifestSalt: MANIFEST_SALT, manifestDigest: f.digest });
    await f.sim.attest('auditor', PRODUCT, EXPIRY);

    prepareAnswer(f, f.supplierB, true, 1, tree);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('c-both'), f.supplierB)).rejects.toThrow(
      /does not match its commitment/,
    );
    prepareAnswer(f, f.supplierB, false, 0, tree);
    await f.sim.answerSupplierQuery(PRODUCT, bytes32('c-both'), f.supplierB);
    expect(await f.sim.verifyAnswer(PRODUCT, bytes32('c-both'), f.supplierB)).toBe(false);
  });

  it('refuses a supplier whose flag was never committed', async () => {
    const f = await registered();
    await f.sim.attest('auditor', PRODUCT, EXPIRY);
    prepareAnswer(f, f.supplierA, true, 0);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('c-none'), f.supplierA)).rejects.toThrow(/never committed/);
  });

  it('refuses an answer from anyone but the product’s manufacturer', async () => {
    const f = await certified();
    prepareAnswer(f, f.supplierA, true, 0);
    f.sim.patchPrivateState('factory', { secretKey: new Uint8Array(32).fill(5) });
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('c-key'), f.supplierA)).rejects.toThrow(
      /Only the product's manufacturer may answer/,
    );
  });

  it('refuses to answer the same challenge twice', async () => {
    const f = await certified();
    prepareAnswer(f, f.supplierA, true, 0);
    const nonce = bytes32('challenge-4');
    await f.sim.answerSupplierQuery(PRODUCT, nonce, f.supplierA);
    await expect(f.sim.answerSupplierQuery(PRODUCT, nonce, f.supplierA)).rejects.toThrow(/already published/);
  });

  it('cannot verify an answer under a different challenge nonce', async () => {
    const f = await certified();
    prepareAnswer(f, f.supplierA, true, 0);
    await f.sim.answerSupplierQuery(PRODUCT, bytes32('nonce-a'), f.supplierA);
    await expect(f.sim.verifyAnswer(PRODUCT, bytes32('nonce-b'), f.supplierA)).rejects.toThrow(/No published answer/);
  });

  it('refuses queries against a product that is not certified', async () => {
    const f = await registered();
    prepareAnswer(f, f.supplierA, true, 0);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('n'), f.supplierA)).rejects.toThrow(/not certified/);
  });

  it('refuses queries against a revoked product', async () => {
    const f = await certified();
    await f.sim.revoke('auditor', PRODUCT);
    prepareAnswer(f, f.supplierA, true, 0);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('n'), f.supplierA)).rejects.toThrow(/not certified/);
  });

  it('refuses queries once the certificate has expired', async () => {
    const f = await certified();
    f.sim.setTime(Number(EXPIRY) + 60);
    prepareAnswer(f, f.supplierA, true, 0);
    await expect(f.sim.answerSupplierQuery(PRODUCT, bytes32('n'), f.supplierA)).rejects.toThrow(/expired/);
  });

  it('refuses queries against a product the registry does not know', async () => {
    const f = await certified();
    prepareAnswer(f, f.supplierA, true, 0);
    await expect(f.sim.answerSupplierQuery(bytes32('unknown'), bytes32('n'), f.supplierA)).rejects.toThrow(
      /not registered/,
    );
  });
});

describe('deployment', () => {
  it('records the authority key given to the constructor', async () => {
    const probe = await HalalProofSimulator.deploy(SECRETS, new Uint8Array(32));
    const key = probe.pure().deriveKey(SECRETS.authority);
    const sim = await HalalProofSimulator.deploy(SECRETS, key);
    expect(hex(sim.authorityKey)).toBe(hex(key));
    expect(sim.ledger().registeredProducts).toBe(0n);
  });
});
