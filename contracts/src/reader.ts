// Read-only access to a HalalProof ledger snapshot.
//
// checkCertification and verifyAnswer only read the ledger, so a buyer or a
// regulator does not need to send a transaction to ask them. The reader runs
// the same compiled circuits locally against a state snapshot (for a deployed
// contract, the bytes the indexer returns) and holds no secret: the private
// state it passes in is an empty one, which these two circuits never read.
import { ContractState, createCircuitContext } from '@midnight-ntwrk/compact-runtime';
import { Contract, type Ledger, ledger } from './managed/halalproof/contract/index.js';
import { type HalalProofPrivateState, createInitialPrivateState, witnesses } from './witnesses.js';

const NO_COIN_KEY = '0'.repeat(64);

export class HalalProofReader {
  private readonly contract = new Contract<HalalProofPrivateState>(witnesses);
  private readonly blank = createInitialPrivateState(new Uint8Array(32));

  constructor(
    readonly contractAddress: string,
    private readonly state: ContractState,
  ) {}

  static fromBytes(contractAddress: string, bytes: Uint8Array): HalalProofReader {
    return new HalalProofReader(contractAddress, ContractState.deserialize(bytes));
  }

  ledger(): Ledger {
    return ledger(this.state.data);
  }

  // `time` is Unix seconds; it defaults to now, which is what a scan means.
  private ctx(circuitId: string, time?: number) {
    return createCircuitContext({
      circuitId,
      contractAddress: this.contractAddress,
      coinPublicKeyOrZswapState: NO_COIN_KEY,
      contractState: this.state,
      privateState: this.blank,
      time,
    });
  }

  async checkCertification(productId: Uint8Array, time?: number): Promise<[boolean, bigint]> {
    const r = await this.contract.impureCircuits.checkCertification(this.ctx('checkCertification', time), productId);
    return r.result as [boolean, bigint];
  }

  async verifyAnswer(productId: Uint8Array, nonce: Uint8Array, supplierId: Uint8Array): Promise<boolean> {
    const r = await this.contract.impureCircuits.verifyAnswer(this.ctx('verifyAnswer'), productId, nonce, supplierId);
    return r.result as boolean;
  }
}
