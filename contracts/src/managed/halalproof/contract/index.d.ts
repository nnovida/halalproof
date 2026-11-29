import type * as __compactRuntime from '@midnight-ntwrk/compact-runtime';

export enum AttestationStatus { NONE = 0, CERTIFIED = 1, REVOKED = 2 }

export type ProductRecord = { manifestRoot: Uint8Array;
                              manifestCommitment: Uint8Array;
                              auditor: Uint8Array;
                              manufacturer: Uint8Array;
                              status: AttestationStatus;
                              expiresAt: bigint
                            };

export type Witnesses<PS> = {
  localSecretKey(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  manifestDigest(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  manifestSalt(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array];
  manifestSiblings(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, Uint8Array[]];
  manifestBits(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, boolean[]];
  supplierApproved(context: __compactRuntime.WitnessContext<Ledger, PS>): [PS, boolean];
}

export type ImpureCircuits<PS> = {
  commitSupplier(context: __compactRuntime.CircuitContext<PS>,
                 productId_0: Uint8Array,
                 supplierId_0: Uint8Array,
                 approved_0: boolean): Promise<__compactRuntime.CircuitResults<PS, []>>;
  registerProduct(context: __compactRuntime.CircuitContext<PS>,
                  productId_0: Uint8Array,
                  manifestRoot_0: Uint8Array,
                  manifestCommitment_0: Uint8Array,
                  auditorKey_0: Uint8Array,
                  manufacturerKey_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  updateManifest(context: __compactRuntime.CircuitContext<PS>,
                 productId_0: Uint8Array,
                 newRoot_0: Uint8Array,
                 newCommitment_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  attest(context: __compactRuntime.CircuitContext<PS>,
         productId_0: Uint8Array,
         expiresAt_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
  revoke(context: __compactRuntime.CircuitContext<PS>, productId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  checkCertification(context: __compactRuntime.CircuitContext<PS>,
                     productId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, [boolean,
                                                                                            bigint]>>;
  answerSupplierQuery(context: __compactRuntime.CircuitContext<PS>,
                      productId_0: Uint8Array,
                      nonce_0: Uint8Array,
                      supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  verifyAnswer(context: __compactRuntime.CircuitContext<PS>,
               productId_0: Uint8Array,
               nonce_0: Uint8Array,
               supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
}

export type ProvableCircuits<PS> = {
  commitSupplier(context: __compactRuntime.CircuitContext<PS>,
                 productId_0: Uint8Array,
                 supplierId_0: Uint8Array,
                 approved_0: boolean): Promise<__compactRuntime.CircuitResults<PS, []>>;
  registerProduct(context: __compactRuntime.CircuitContext<PS>,
                  productId_0: Uint8Array,
                  manifestRoot_0: Uint8Array,
                  manifestCommitment_0: Uint8Array,
                  auditorKey_0: Uint8Array,
                  manufacturerKey_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  updateManifest(context: __compactRuntime.CircuitContext<PS>,
                 productId_0: Uint8Array,
                 newRoot_0: Uint8Array,
                 newCommitment_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  attest(context: __compactRuntime.CircuitContext<PS>,
         productId_0: Uint8Array,
         expiresAt_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
  revoke(context: __compactRuntime.CircuitContext<PS>, productId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  checkCertification(context: __compactRuntime.CircuitContext<PS>,
                     productId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, [boolean,
                                                                                            bigint]>>;
  answerSupplierQuery(context: __compactRuntime.CircuitContext<PS>,
                      productId_0: Uint8Array,
                      nonce_0: Uint8Array,
                      supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  verifyAnswer(context: __compactRuntime.CircuitContext<PS>,
               productId_0: Uint8Array,
               nonce_0: Uint8Array,
               supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
}

export type PureCircuits = {
  deriveKey(sk_0: Uint8Array): Uint8Array;
  manifestLeaf(entry_0: Uint8Array): Uint8Array;
  supplierLeaf(supplierId_0: Uint8Array, approved_0: boolean): Uint8Array;
  nodeHash(left_0: Uint8Array, right_0: Uint8Array): Uint8Array;
  manifestCommitment(digest_0: Uint8Array, salt_0: Uint8Array): Uint8Array;
  answerKey(productId_0: Uint8Array,
            nonce_0: Uint8Array,
            supplierId_0: Uint8Array): Uint8Array;
  supplierSaltOf(sk_0: Uint8Array): Uint8Array;
  supplierKey(productId_0: Uint8Array,
              manifestRoot_0: Uint8Array,
              supplierId_0: Uint8Array,
              salt_0: Uint8Array): Uint8Array;
  supplierBlinding(slot_0: Uint8Array, salt_0: Uint8Array): Uint8Array;
}

export type Circuits<PS> = {
  deriveKey(context: __compactRuntime.CircuitContext<PS>, sk_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  manifestLeaf(context: __compactRuntime.CircuitContext<PS>, entry_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  supplierLeaf(context: __compactRuntime.CircuitContext<PS>,
               supplierId_0: Uint8Array,
               approved_0: boolean): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  nodeHash(context: __compactRuntime.CircuitContext<PS>,
           left_0: Uint8Array,
           right_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  manifestCommitment(context: __compactRuntime.CircuitContext<PS>,
                     digest_0: Uint8Array,
                     salt_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  answerKey(context: __compactRuntime.CircuitContext<PS>,
            productId_0: Uint8Array,
            nonce_0: Uint8Array,
            supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  supplierSaltOf(context: __compactRuntime.CircuitContext<PS>, sk_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  supplierKey(context: __compactRuntime.CircuitContext<PS>,
              productId_0: Uint8Array,
              manifestRoot_0: Uint8Array,
              supplierId_0: Uint8Array,
              salt_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  supplierBlinding(context: __compactRuntime.CircuitContext<PS>,
                   slot_0: Uint8Array,
                   salt_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, Uint8Array>>;
  commitSupplier(context: __compactRuntime.CircuitContext<PS>,
                 productId_0: Uint8Array,
                 supplierId_0: Uint8Array,
                 approved_0: boolean): Promise<__compactRuntime.CircuitResults<PS, []>>;
  registerProduct(context: __compactRuntime.CircuitContext<PS>,
                  productId_0: Uint8Array,
                  manifestRoot_0: Uint8Array,
                  manifestCommitment_0: Uint8Array,
                  auditorKey_0: Uint8Array,
                  manufacturerKey_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  updateManifest(context: __compactRuntime.CircuitContext<PS>,
                 productId_0: Uint8Array,
                 newRoot_0: Uint8Array,
                 newCommitment_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  attest(context: __compactRuntime.CircuitContext<PS>,
         productId_0: Uint8Array,
         expiresAt_0: bigint): Promise<__compactRuntime.CircuitResults<PS, []>>;
  revoke(context: __compactRuntime.CircuitContext<PS>, productId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  checkCertification(context: __compactRuntime.CircuitContext<PS>,
                     productId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, [boolean,
                                                                                            bigint]>>;
  answerSupplierQuery(context: __compactRuntime.CircuitContext<PS>,
                      productId_0: Uint8Array,
                      nonce_0: Uint8Array,
                      supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, []>>;
  verifyAnswer(context: __compactRuntime.CircuitContext<PS>,
               productId_0: Uint8Array,
               nonce_0: Uint8Array,
               supplierId_0: Uint8Array): Promise<__compactRuntime.CircuitResults<PS, boolean>>;
}

export type Ledger = {
  readonly authority: Uint8Array;
  products: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): ProductRecord;
    [Symbol.iterator](): Iterator<[Uint8Array, ProductRecord]>
  };
  supplierCommitments: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): Uint8Array;
    [Symbol.iterator](): Iterator<[Uint8Array, Uint8Array]>
  };
  publishedAnswers: {
    isEmpty(): boolean;
    size(): bigint;
    member(key_0: Uint8Array): boolean;
    lookup(key_0: Uint8Array): boolean;
    [Symbol.iterator](): Iterator<[Uint8Array, boolean]>
  };
  readonly registeredProducts: bigint;
  readonly attestations: bigint;
  readonly revocations: bigint;
}

export declare class Contract<PS = any, W extends Witnesses<PS> = Witnesses<PS>> {
  witnesses: W;
  circuits: Circuits<PS>;
  impureCircuits: ImpureCircuits<PS>;
  provableCircuits: ProvableCircuits<PS>;
  constructor(witnesses: W);
  initialState(context: __compactRuntime.ConstructorContext<PS>,
               authorityKey_0: Uint8Array): Promise<__compactRuntime.ConstructorResult<PS>>;
}

export declare function ledger(state: __compactRuntime.StateValue | __compactRuntime.ChargedState): Ledger;
export declare const pureCircuits: PureCircuits;
export declare const expectedVk: Record<string, string>;
export declare const circuitSignatures: __compactRuntime.CircuitSignatures;
export declare const declaredInterfaces: __compactRuntime.DeclaredInterfaces;
