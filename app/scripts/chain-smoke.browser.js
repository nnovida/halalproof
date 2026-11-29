// Browser half of chain-smoke.mjs; Vite serves it so the bare imports resolve.
import { networks } from '@midnight-ntwrk/midnight-js-utils';
import { indexerPublicDataProvider } from '@midnight-ntwrk/midnight-js-indexer-public-data-provider';
import { FetchZkConfigProvider } from '@midnight-ntwrk/midnight-js-fetch-zk-config-provider';
import { levelPrivateStateProvider } from '@midnight-ntwrk/midnight-js-level-private-state-provider';
import * as chain from '../src/chain';

export async function smoke() {
  const out = {};
  const step = async (name, fn) => {
    try {
      out[name] = await fn();
    } catch (e) {
      out[name] = `FAIL: ${e?.message ?? e}`;
    }
  };
  await step('indexer', async () => {
    const pdp = indexerPublicDataProvider(networks.preview().indexer);
    return `random address -> ${await pdp.queryContractState('00'.repeat(32))}`;
  });
  await step('zk', async () => {
    const zk = new FetchZkConfigProvider(new URL('/zk/halalproof', location.origin).href, {
      fetchFunc: fetch.bind(window),
    });
    const vk = await zk.getVerifierKey('revoke');
    const zkir = await zk.getZKIR('attest');
    return `revoke.verifier ${vk.length} B, attest.bzkir ${zkir.length} B, runtime ${await zk.getArtifactRuntimeVersion()}`;
  });
  await step('privateState', async () => {
    const pass = chain.generatePassphrase();
    const psp = levelPrivateStateProvider({
      midnightDbName: 'halalproof-smoke',
      accountId: 'smoke',
      privateStoragePasswordProvider: () => pass,
    });
    const states = psp.forContract('11'.repeat(32));
    const state = {
      secretKey: new Uint8Array(32).fill(3),
      manifest: { entries: [new Uint8Array(32).fill(1)], suppliers: new Map([['ab', true]]) },
      manifestSalt: new Uint8Array(32).fill(7),
      manifestDigest: new Uint8Array(32),
      attestedDigest: null,
      attestedExpiry: 123n,
      querySupplier: null,
      supplierSalt: new Uint8Array(32).fill(9),
      supplierPath: [new Uint8Array(32).fill(2)],
      supplierIndex: 0,
    };
    await states.set('factory', state);
    const back = await states.get('factory');
    const other = levelPrivateStateProvider({
      midnightDbName: 'halalproof-smoke',
      accountId: 'smoke',
      privateStoragePasswordProvider: () => chain.generatePassphrase(),
    });
    let wrong = 'no error';
    try {
      await other.forContract('11'.repeat(32)).get('factory');
    } catch (e) {
      wrong = `${e.name} reason=${e.reason}`;
    }
    await states.clear();
    return `round trip: Uint8Array=${back.secretKey instanceof Uint8Array} Map=${back.manifest.suppliers instanceof Map} bigint=${typeof back.attestedExpiry} null=${back.attestedDigest === null}; wrong passphrase -> ${wrong}`;
  });
  await step('passphrase', async () => {
    const p = chain.generatePassphrase();
    chain.checkPassphrase(p);
    let weak = 'accepted';
    try {
      chain.checkPassphrase('short');
    } catch (e) {
      weak = `refused (${e.message.slice(0, 60)})`;
    }
    return `generated ${p.length} chars ok; weak ${weak}`;
  });
  await step('openChain', async () => {
    // A stand-in for 1AM: enough of the connected API to build the providers.
    const fake = {
      getProvingProvider: async () => ({ check: async () => [], prove: async () => new Uint8Array() }),
      getShieldedAddresses: async () => ({
        shieldedAddress: 'mn_shield-addr_preview1smoke',
        shieldedCoinPublicKey: '22'.repeat(32),
        shieldedEncryptionPublicKey: '33'.repeat(32),
      }),
      balanceUnsealedTransaction: async () => {
        throw new Error('not in smoke');
      },
      submitTransaction: async () => {
        throw new Error('not in smoke');
      },
    };
    const session = {
      api: fake,
      name: 'fake',
      icon: '',
      networkId: 'preview',
      unshieldedAddress: 'mn_addr_preview1smoke',
      shieldedAddress: 'x',
      dust: null,
    };
    const ctx = await chain.openChain(session, chain.generatePassphrase());
    const p = ctx.providers;
    return `providers ok: config=${JSON.stringify(p.config)} eras=${p.proofProvider.supportedEras}/${p.walletProvider.supportedEras}/${p.midnightProvider.supportedEras} coinKey=${String(p.walletProvider.getCoinPublicKey()).slice(0, 8)}`;
  });
  return out;
}
