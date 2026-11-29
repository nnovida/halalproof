// In-memory simulator for the HalalProof contract.
// Executes the impure circuits directly (no ZK proof generation), the same way
// a test harness drives a Midnight contract: three actors share one public
// ledger state, each keeps its own private state.
import {
  type ChargedState,
  type CircuitContext,
  ContractState,
  type EncodedZswapLocalState,
  type StateValue,
  createCircuitContext,
  createConstructorContext,
  sampleContractAddress,
} from '@midnight-ntwrk/compact-runtime';
import { AttestationStatus, Contract, type Ledger, ledger, pureCircuits } from './managed/halalproof/contract/index.js';
import { type HalalProofPrivateState, createInitialPrivateState, witnesses } from './witnesses.js';

export { AttestationStatus };
export type { Ledger };

export type Actor = 'authority' | 'auditor' | 'factory';

export class HalalProofSimulator {
  private readonly contract: Contract<HalalProofPrivateState>;
  private readonly address = sampleContractAddress();
  private state!: ContractState | ChargedState;
  private zswap!: EncodedZswapLocalState;
  private readonly privateStates: Record<Actor, HalalProofPrivateState>;
  // Block time (Unix seconds) the circuits see; undefined means now.
  private time: number | undefined;

  private constructor(
    contract: Contract<HalalProofPrivateState>,
    privateStates: Record<Actor, HalalProofPrivateState>,
  ) {
    this.contract = contract;
    this.privateStates = privateStates;
  }

  // The constructor runs against the authority's private state and a zero coin
  // key: the simulator has no wallet. Each role gets fresh random salts unless
  // `salts` pins them (the demo pins them so the catalogue is reproducible).
  static async deploy(
    secrets: Record<Actor, Uint8Array>,
    authorityKey: Uint8Array,
    salts: { readonly manifestSalt?: Uint8Array } = {},
  ): Promise<HalalProofSimulator> {
    const contract = new Contract<HalalProofPrivateState>(witnesses);
    const privateStates = {
      authority: createInitialPrivateState(secrets.authority, salts),
      auditor: createInitialPrivateState(secrets.auditor, salts),
      factory: createInitialPrivateState(secrets.factory, salts),
    };
    const init = await contract.initialState(
      createConstructorContext(privateStates.authority, '0'.repeat(64)),
      authorityKey,
    );
    const sim = new HalalProofSimulator(contract, privateStates);
    sim.state = init.currentContractState;
    sim.zswap = init.currentZswapLocalState;
    return sim;
  }

  get contractAddress(): string {
    // The runtime's contract address is an encoded string.
    return this.address as unknown as string;
  }

  get authorityKey(): Uint8Array {
    return this.ledger().authority;
  }

  private ctx(actor: Actor, circuitId: string): CircuitContext<HalalProofPrivateState> {
    return createCircuitContext({
      circuitId,
      contractAddress: this.address,
      coinPublicKeyOrZswapState: this.zswap,
      contractState: this.state,
      privateState: this.privateStates[actor],
      time: this.time,
    });
  }

  private advance(actor: Actor, result: { context: CircuitContext<HalalProofPrivateState> }): void {
    const ctx = result.context;
    const ps = ctx.callContext.currentPrivateState;
    if (ps) this.privateStates[actor] = ps;
    if (ctx.callContext.currentZswapLocalState) this.zswap = ctx.callContext.currentZswapLocalState;
    const qc = ctx.callContext.currentQueryContext ?? ctx.queryContexts[ctx.callContext.contractAddress];
    if (qc) this.state = qc.state;
  }

  // A deployed contract state wraps the ledger value; a query context holds
  // the value itself.
  private ledgerValue(): StateValue | ChargedState {
    return this.state instanceof ContractState ? this.state.data : this.state;
  }

  ledger(): Ledger {
    return ledger(this.ledgerValue());
  }

  // The state as the indexer would hand it over: a serialized ContractState.
  serializedState(): Uint8Array {
    if (this.state instanceof ContractState) return this.state.serialize();
    const snapshot = new ContractState();
    snapshot.data = this.state;
    return snapshot.serialize();
  }

  // --- registry -----------------------------------------------------------
  async registerProduct(
    productId: Uint8Array,
    manifestRoot: Uint8Array,
    manifestCommitment: Uint8Array,
    auditorKey: Uint8Array,
    manufacturerKey: Uint8Array,
    actor: Actor = 'authority',
  ): Promise<Ledger> {
    const r = await this.contract.impureCircuits.registerProduct(
      this.ctx(actor, 'registerProduct'),
      productId,
      manifestRoot,
      manifestCommitment,
      auditorKey,
      manufacturerKey,
    );
    this.advance(actor, r);
    return this.ledger();
  }

  async updateManifest(
    productId: Uint8Array,
    newRoot: Uint8Array,
    newCommitment: Uint8Array,
    actor: Actor = 'authority',
  ): Promise<Ledger> {
    const r = await this.contract.impureCircuits.updateManifest(
      this.ctx(actor, 'updateManifest'),
      productId,
      newRoot,
      newCommitment,
    );
    this.advance(actor, r);
    return this.ledger();
  }

  // --- attestation --------------------------------------------------------
  async attest(actor: Actor, productId: Uint8Array, expiresAt: bigint): Promise<Ledger> {
    const r = await this.contract.impureCircuits.attest(this.ctx(actor, 'attest'), productId, expiresAt);
    this.advance(actor, r);
    return this.ledger();
  }

  async revoke(actor: Actor, productId: Uint8Array): Promise<Ledger> {
    const r = await this.contract.impureCircuits.revoke(this.ctx(actor, 'revoke'), productId);
    this.advance(actor, r);
    return this.ledger();
  }

  async commitSupplier(
    actor: Actor,
    productId: Uint8Array,
    supplierId: Uint8Array,
    approved: boolean,
  ): Promise<Ledger> {
    const r = await this.contract.impureCircuits.commitSupplier(
      this.ctx(actor, 'commitSupplier'),
      productId,
      supplierId,
      approved,
    );
    this.advance(actor, r);
    return this.ledger();
  }

  // --- verification -------------------------------------------------------
  async checkCertification(productId: Uint8Array): Promise<[boolean, bigint]> {
    const r = await this.contract.impureCircuits.checkCertification(
      this.ctx('factory', 'checkCertification'),
      productId,
    );
    this.advance('factory', r);
    return r.result as [boolean, bigint];
  }

  // --- selective disclosure ----------------------------------------------
  async answerSupplierQuery(
    productId: Uint8Array,
    nonce: Uint8Array,
    supplierId: Uint8Array,
    actor: Actor = 'factory',
  ): Promise<Ledger> {
    const r = await this.contract.impureCircuits.answerSupplierQuery(
      this.ctx(actor, 'answerSupplierQuery'),
      productId,
      nonce,
      supplierId,
    );
    this.advance(actor, r);
    return this.ledger();
  }

  async verifyAnswer(productId: Uint8Array, nonce: Uint8Array, supplierId: Uint8Array): Promise<boolean> {
    const r = await this.contract.impureCircuits.verifyAnswer(
      this.ctx('factory', 'verifyAnswer'),
      productId,
      nonce,
      supplierId,
    );
    this.advance('factory', r);
    return r.result as boolean;
  }

  /** Pins the block time the next calls see (Unix seconds); undefined is now. */
  setTime(seconds: number | undefined): void {
    this.time = seconds;
  }

  // --- private state, as each role's device holds it ----------------------
  patchPrivateState(actor: Actor, patch: Partial<HalalProofPrivateState>): void {
    this.privateStates[actor] = { ...this.privateStates[actor], ...patch };
  }

  privateState(actor: Actor): HalalProofPrivateState {
    return this.privateStates[actor];
  }

  pure() {
    return pureCircuits;
  }
}
