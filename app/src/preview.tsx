// The way into the Preview testnet: find 1AM, connect it, unlock the role
// keys stored in this browser, deploy (or reopen) the contract and register
// the sample products. When all of that is done, the registry screen takes
// over with a ChainRegistry in place of the simulator.
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import type { InitialAPI } from '@midnightntwrk/dapp-connector-api';
import type * as Chain from './chain';
import type { ChainContext, ChainDemo, Phase } from './chain';
import type { TxRef } from './demo';
import { explorerTxUrl } from './lib/explorer';
import { pureCircuits } from '@contract/managed/halalproof/contract/index.js';
import { type DemoProduct, buildCatalog } from './demo';
import { errorText, shortHex, shortTx } from './lib/format';
import { checkProofServer, proofServerUrl, saveProofServer, savedProofServer } from './lib/prover';
import {
  FAUCET_URL,
  NETWORK_ID,
  ONEAM_INSTALL_URL,
  type WalletSession,
  isDustReady,
  openSession,
  refreshDust,
  shortWalletAddress,
  waitForOneAm,
} from './wallet';
import { Check, ExternalLink, Eye, EyeOff, KeyRound, ShieldCheck, Wallet, X } from 'lucide-react';
import { Alert, Spinner } from './components/ui';

type ChainModule = typeof Chain;
let chainModule: Promise<ChainModule> | null = null;
const loadChain = () => (chainModule ??= import('./chain'));

export const PHASE_LABEL: Record<Phase, string> = {
  proving: '1AM is proving the call',
  signing: 'Approve the transaction in 1AM',
  submitting: 'Submitting to Preview',
  confirming: 'Waiting for the block',
};

export const PHASE_SHORT: Record<Phase, string> = {
  proving: 'Proving…',
  signing: 'Approve in 1AM…',
  submitting: 'Submitting…',
  confirming: 'Confirming…',
};

// "Stay unlocked" keeps the passphrase for this tab only (sessionStorage), never
// across browser restarts. Earlier builds kept it in localStorage; that copy
// is wiped on load.
const PASS_KEY = 'halalproof:preview:passphrase:';

function purgeLegacyPassphrases(): void {
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const key = window.localStorage.key(i);
      if (key?.startsWith(PASS_KEY)) window.localStorage.removeItem(key);
    }
  } catch {
    // Storage unavailable: nothing was stored either.
  }
}
purgeLegacyPassphrases();

// Product names and ids do not depend on the deployment's salt, so the setup
// can list every step before the contract exists.
const CATALOG_PREVIEW = buildCatalog(pureCircuits, new Uint8Array(32));

type SetupStep = { readonly key: string; readonly label: string; readonly done: boolean; readonly tx?: TxRef };

export type Stage =
  | { kind: 'off' }
  | { kind: 'detecting' }
  | { kind: 'missing' }
  | { kind: 'disconnected'; wallet: InitialAPI }
  | { kind: 'connecting'; wallet: InitialAPI }
  | { kind: 'locked'; session: WalletSession }
  | { kind: 'opening'; session: WalletSession }
  | { kind: 'setup'; session: WalletSession; ctx: ChainContext; demo: ChainDemo | null; running: boolean }
  | { kind: 'ready'; session: WalletSession; ctx: ChainContext; demo: ChainDemo };

export type Preview = ReturnType<typeof usePreview>;

function rememberedPass(session: WalletSession): string | null {
  try {
    return window.sessionStorage.getItem(PASS_KEY + session.unshieldedAddress);
  } catch {
    return null;
  }
}

function rememberPass(session: WalletSession, pass: string | null): void {
  try {
    const key = PASS_KEY + session.unshieldedAddress;
    if (pass) window.sessionStorage.setItem(key, pass);
    else window.sessionStorage.removeItem(key);
  } catch {
    // Private mode: the user types it again next time.
  }
}

function rejected(e: unknown): boolean {
  const code = (e as { code?: string } | null)?.code;
  return code === 'Rejected' || code === 'PermissionRejected' || /reject/i.test(errorText(e));
}

export function usePreview(active: boolean) {
  const [stage, setStage] = useState<Stage>({ kind: 'off' });
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase | null>(null);
  const [steps, setSteps] = useState<SetupStep[]>([]);
  const [passphrase, setPassphrase] = useState('');
  const [remember, setRemember] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [proofServer, setProofServerState] = useState<string | null>(savedProofServer);
  const started = useRef(false);
  // Bumped on disconnect. Work started under an older generation (an unlock,
  // a setup run) finishes its await but must not touch state or storage.
  const generation = useRef(0);

  const detect = useCallback(async () => {
    setError(null);
    setStage({ kind: 'detecting' });
    const wallet = await waitForOneAm();
    setStage(wallet ? { kind: 'disconnected', wallet } : { kind: 'missing' });
  }, []);

  // Look for the wallet the first time someone opens Preview.
  useEffect(() => {
    if (active && !started.current) {
      started.current = true;
      void detect();
    }
  }, [active, detect]);

  const stepsFor = useCallback((demo: ChainDemo | null, products: DemoProduct[] | null): SetupStep[] => {
    const registered = demo ? demo.registry.ledger() : null;
    return [
      { key: 'deploy', label: 'Deploy the HalalProof contract', done: !!demo },
      ...(products ?? CATALOG_PREVIEW).map((p) => ({
        key: `register-${shortHex(p.id)}`,
        label: `Register ${p.name}`,
        done: !!registered?.products.member(p.id),
      })),
    ];
  }, []);

  // Opens the chain with a passphrase: the providers, then the saved
  // deployment if this wallet has one.
  const open = useCallback(
    async (session: WalletSession, pass: string, keep: boolean) => {
      const gen = generation.current;
      setError(null);
      setStage({ kind: 'opening', session });
      try {
        const chain = await loadChain();
        const ctx = await chain.openChain(session, pass);
        if (gen !== generation.current) return;
        const saved = chain.savedContract(session);
        const demo = saved ? await chain.joinRegistry(ctx, saved) : null;
        if (gen !== generation.current) return;
        rememberPass(session, keep ? pass : null);
        if (demo && chain.unregistered(demo).length === 0) {
          setStage({ kind: 'ready', session, ctx, demo });
        } else {
          setSteps(stepsFor(demo, demo?.products ?? null));
          setStage({ kind: 'setup', session, ctx, demo, running: false });
        }
      } catch (first) {
        const chain = await loadChain();
        if (gen !== generation.current) return;
        let e: unknown = first;
        if (first instanceof chain.MissingKeysError) {
          // The saved deployment belongs to another device: start fresh.
          chain.forgetContract(session);
          setError(`${errorText(first)} Deploy a new contract below, or open the original device.`);
          try {
            const ctx = await chain.openChain(session, pass);
            if (gen !== generation.current) return;
            setSteps(stepsFor(null, null));
            setStage({ kind: 'setup', session, ctx, demo: null, running: false });
            return;
          } catch (inner) {
            if (gen !== generation.current) return;
            e = inner;
          }
        }
        if ((e as { reason?: string } | null)?.reason === 'wrong-key') rememberPass(session, null);
        const wrongKey = (e as { reason?: string } | null)?.reason === 'wrong-key';
        setError(
          wrongKey
            ? 'That passphrase does not open the role keys stored for this wallet in this browser.'
            : errorText(e),
        );
        setStage({ kind: 'locked', session });
      }
    },
    [stepsFor],
  );

  // 1AM may open a pop-up, so connect() runs in the click, before any await.
  const connect = useCallback(() => {
    if (stage.kind !== 'disconnected') return;
    const wallet = stage.wallet;
    setError(null);
    let pending;
    try {
      pending = wallet.connect(NETWORK_ID);
    } catch (e) {
      setError(errorText(e));
      return;
    }
    setStage({ kind: 'connecting', wallet });
    openSession(wallet, pending)
      .then((session) => {
        const pass = rememberedPass(session);
        if (pass) void open(session, pass, true);
        else setStage({ kind: 'locked', session });
      })
      .catch((e: unknown) => {
        setError(rejected(e) ? 'The connection was declined in 1AM.' : errorText(e));
        setStage({ kind: 'disconnected', wallet });
      });
  }, [stage, open]);

  const unlock = useCallback(async () => {
    if (stage.kind !== 'locked') return;
    const chain = await loadChain();
    try {
      chain.checkPassphrase(passphrase);
    } catch (e) {
      setError(errorText(e));
      return;
    }
    await open(stage.session, passphrase, remember);
  }, [stage, passphrase, remember, open]);

  const generate = useCallback(async () => {
    const chain = await loadChain();
    setPassphrase(chain.generatePassphrase());
    setReveal(true);
    setError(null);
  }, []);

  const disconnect = useCallback(() => {
    // The connector has no disconnect call: the app forgets the session (and
    // any passphrase kept for this tab), and 1AM keeps the site authorised
    // until it is removed there.
    generation.current += 1;
    if ('session' in stage) rememberPass(stage.session, null);
    setError(null);
    setPhase(null);
    setPassphrase('');
    setReveal(false);
    void detect();
  }, [detect, stage]);

  /** Deploys if needed, then registers what the ledger does not list yet. Resumable. */
  const runSetup = useCallback(async () => {
    if (stage.kind !== 'setup' || stage.running) return;
    const { session, ctx } = stage;
    const gen = generation.current;
    const live = () => gen === generation.current;
    let demo = stage.demo;
    setError(null);
    setStage({ ...stage, running: true });
    const chain = await loadChain();
    try {
      if (!demo) {
        const { address, tx } = await chain.deployRegistry(ctx, setPhase);
        // The indexer can take a moment to show a fresh contract; joining waits for it.
        if (live()) setPhase('confirming');
        demo = await chain.joinRegistry(ctx, address);
        if (live()) setPhase(null);
        if (!live()) return;
        setSteps(stepsFor(demo, demo.products).map((x) => (x.key === 'deploy' ? { ...x, tx } : x)));
        setStage({ kind: 'setup', session, ctx, demo, running: true });
      }
      for (const product of chain.unregistered(demo)) {
        // A transaction already approved in 1AM cannot be called back, but
        // after a disconnect no new one is started.
        if (!live()) return;
        const tx = await chain.registerProduct(demo, product, setPhase);
        const key = `register-${shortHex(product.id)}`;
        if (live()) setSteps((s) => s.map((x) => (x.key === key ? { ...x, done: true, tx } : x)));
      }
      const fresh = await refreshDust(session).catch(() => session);
      if (!live()) return;
      setStage({ kind: 'ready', session: fresh, ctx, demo });
    } catch (e) {
      if (!live()) return;
      setError(rejected(e) ? 'The transaction was declined in 1AM. Run the setup again to continue.' : errorText(e));
      setStage({ kind: 'setup', session, ctx, demo, running: false });
    } finally {
      if (live()) setPhase(null);
    }
  }, [stage, stepsFor]);

  const newDeployment = useCallback(async () => {
    if (stage.kind !== 'ready' && stage.kind !== 'setup') return;
    const chain = await loadChain();
    chain.forgetContract(stage.session);
    setError(null);
    setSteps(stepsFor(null, null));
    setStage({ kind: 'setup', session: stage.session, ctx: stage.ctx, demo: null, running: false });
  }, [stage, stepsFor]);

  /** Where proofs are made: a proof server URL, or null for 1AM's prover. Throws when the server is unusable. */
  const chooseProver = useCallback(
    async (input: string | null) => {
      const url = input === null ? null : proofServerUrl(input);
      if (stage.kind === 'setup' || stage.kind === 'ready') {
        await stage.ctx.setProofServer(url);
      } else {
        // Not connected yet: the chain context reads the saved choice when it opens.
        if (url) await checkProofServer(url);
        saveProofServer(url);
      }
      setProofServerState(url);
    },
    [stage],
  );

  const refreshWallet = useCallback(async () => {
    if (stage.kind !== 'ready') return;
    const session = await refreshDust(stage.session).catch(() => stage.session);
    setStage((s) => (s.kind === 'ready' ? { ...s, session } : s));
  }, [stage]);

  const session =
    stage.kind === 'locked' || stage.kind === 'opening' || stage.kind === 'setup' || stage.kind === 'ready'
      ? stage.session
      : null;

  return {
    stage,
    error,
    setError,
    phase,
    steps,
    passphrase,
    setPassphrase,
    remember,
    setRemember,
    reveal,
    setReveal,
    session,
    demo: stage.kind === 'ready' ? stage.demo : null,
    detect,
    connect,
    unlock,
    generate,
    disconnect,
    runSetup,
    newDeployment,
    refreshWallet,
    proofServer,
    chooseProver,
  };
}

// ---------------------------------------------------------------------------
// The wallet, at the foot of the sidebar

export function WalletState({ preview, onCopied }: { preview: Preview; onCopied: (t: string) => void }) {
  const { stage, session } = preview;
  if (stage.kind === 'off' || stage.kind === 'detecting' || stage.kind === 'connecting') {
    return (
      <div className="wallet-state" role="status">
        <span className="wallet-orb" aria-hidden="true">
          <Spinner size={16} />
        </span>
        <span>
          <b>{stage.kind === 'connecting' ? 'Connecting…' : 'Looking for 1AM…'}</b>
          <small>Midnight Preview wallet</small>
        </span>
      </div>
    );
  }
  if (stage.kind === 'missing' || stage.kind === 'disconnected') {
    return (
      <div className="wallet-state">
        <span className="wallet-orb" aria-hidden="true">
          <Wallet size={16} />
        </span>
        <span>
          <b>{stage.kind === 'missing' ? '1AM not installed' : '1AM not connected'}</b>
          <small>Needed for Preview calls</small>
        </span>
        {stage.kind === 'disconnected' ? (
          <button type="button" className="wallet-action" onClick={preview.connect}>
            Connect
          </button>
        ) : null}
      </div>
    );
  }
  if (!session) return null;
  const dustReady = isDustReady(session.dust);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(session.unshieldedAddress);
      onCopied('Wallet address copied');
    } catch {
      onCopied('Copy is blocked in this browser. Select the value and copy it manually.');
    }
  };
  return (
    <div className="wallet-state">
      <span className="wallet-orb" aria-hidden="true">
        {/* Only inline icons: a hosted one would tell its server who opened the app. */}
        {/^data:image\/(png|jpeg|gif|webp|svg\+xml)[;,]/i.test(session.icon) ? (
          <img src={session.icon} alt="" width={18} height={18} />
        ) : (
          <Wallet size={16} />
        )}
      </span>
      <span>
        <button
          type="button"
          className="wallet-address"
          onClick={copy}
          title={`${session.unshieldedAddress}\nClick to copy`}
        >
          {shortWalletAddress(session.unshieldedAddress)}
        </button>
        <small
          className={dustReady ? 'dust-ok' : 'dust-warn'}
          title={
            session.dust
              ? `DUST balance ${session.dust.balance} SPECK, cap ${session.dust.cap} SPECK`
              : '1AM did not report a DUST balance'
          }
        >
          <span className="dust-dot" aria-hidden="true" />
          {dustReady ? 'DUST ready' : 'No DUST'}
        </small>
      </span>
      <button type="button" className="icon-button" onClick={preview.disconnect} aria-label="Disconnect 1AM">
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The gate that stands in for the registry until Preview is ready

function Panel({ icon, title, step, children }: { icon: ReactNode; title: string; step: string; children: ReactNode }) {
  return (
    <section className="panel gate" aria-labelledby="gate-title">
      <div className="gate-top">
        <span className="gate-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="gate-step">{step}</span>
      </div>
      <h2 className="gate-title" id="gate-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

function GateError({ preview }: { preview: Preview }) {
  if (!preview.error) return null;
  return (
    <Alert tone="bad" onDismiss={() => preview.setError(null)}>
      {preview.error}
    </Alert>
  );
}

export function PreviewGate({ preview, onSimulator }: { preview: Preview; onSimulator: () => void }) {
  const { stage } = preview;

  if (stage.kind === 'off' || stage.kind === 'detecting') {
    return (
      <div className="panel loading-panel" role="status">
        <Spinner size={20} />
        Looking for the 1AM wallet in this browser…
      </div>
    );
  }

  if (stage.kind === 'missing') {
    return (
      <Panel icon={<Wallet size={22} />} title="1AM is not installed in this browser" step="Step 1 of 3 · Install">
        <p className="gate-text">
          Preview runs HalalProof on the Midnight Preview testnet. Every call is signed and paid for by the 1AM wallet,
          so the extension has to be installed and set to the {NETWORK_ID} network.
        </p>
        <div className="gate-actions">
          <a className="button button-primary" href={ONEAM_INSTALL_URL} target="_blank" rel="noreferrer">
            Get 1AM
            <ExternalLink size={15} aria-hidden="true" />
          </a>
          <button type="button" className="button button-secondary" onClick={() => void preview.detect()}>
            Check again
          </button>
          <button type="button" className="text-button" onClick={onSimulator}>
            Back to the simulator
          </button>
        </div>
      </Panel>
    );
  }

  if (stage.kind === 'disconnected' || stage.kind === 'connecting') {
    return (
      <Panel icon={<Wallet size={22} />} title="Connect 1AM to use the Preview testnet" step="Step 1 of 3 · Connect">
        <p className="gate-text">
          HalalProof asks 1AM for your addresses, for proofs and for DUST to pay fees. 1AM shows each transaction for
          approval; nothing is sent without it.
        </p>
        <GateError preview={preview} />
        <div className="gate-actions">
          <button
            type="button"
            className="button button-primary"
            onClick={preview.connect}
            disabled={stage.kind === 'connecting'}
          >
            {stage.kind === 'connecting' ? <Spinner /> : <Wallet size={16} aria-hidden="true" />}
            {stage.kind === 'connecting' ? 'Waiting for 1AM…' : 'Connect 1AM'}
          </button>
          <button type="button" className="text-button" onClick={onSimulator}>
            Back to the simulator
          </button>
        </div>
      </Panel>
    );
  }

  if (stage.kind === 'locked' || stage.kind === 'opening') {
    const opening = stage.kind === 'opening';
    return (
      <Panel icon={<KeyRound size={22} />} title="Unlock the role keys" step="Step 2 of 3 · Unlock">
        <p className="gate-text">
          The registry, auditor and manufacturer keys, the manifest salt and the supplier salt are stored only in this
          browser, encrypted with a passphrase. 1AM never sees them. Use the same passphrase each time you come back.
        </p>
        <GateError preview={preview} />
        <form
          className="pass"
          onSubmit={(e) => {
            e.preventDefault();
            void preview.unlock();
          }}
        >
          <label className="pass-label" htmlFor="passphrase">
            Passphrase
          </label>
          <div className="pass-row">
            <span className="pass-field">
              <input
                id="passphrase"
                type={preview.reveal ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                value={preview.passphrase}
                onChange={(e) => preview.setPassphrase(e.target.value)}
                disabled={opening}
                aria-describedby="pass-hint"
              />
              <button
                type="button"
                className="icon-button pass-reveal"
                onClick={() => preview.setReveal(!preview.reveal)}
                aria-label={preview.reveal ? 'Hide passphrase' : 'Show passphrase'}
                aria-pressed={preview.reveal}
              >
                {preview.reveal ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
              </button>
            </span>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => void preview.generate()}
              disabled={opening}
            >
              Generate
            </button>
          </div>
          <p className="pass-hint" id="pass-hint">
            At least 16 characters from three of: upper case, lower case, digits, symbols. Write it down; it cannot be
            recovered.
          </p>
          <label className="check-line">
            <input
              type="checkbox"
              checked={preview.remember}
              onChange={(e) => preview.setRemember(e.target.checked)}
              disabled={opening}
            />
            Stay unlocked until this tab closes
          </label>
          <div className="gate-actions">
            <button type="submit" className="button button-primary" disabled={opening || !preview.passphrase}>
              {opening ? <Spinner /> : <KeyRound size={16} aria-hidden="true" />}
              {opening ? 'Opening…' : 'Unlock'}
            </button>
          </div>
        </form>
      </Panel>
    );
  }

  if (stage.kind === 'setup') {
    const dustReady = isDustReady(stage.session.dust);
    const firstOpen = preview.steps.findIndex((s) => !s.done);
    return (
      <Panel
        icon={<ShieldCheck size={22} />}
        title={stage.demo ? 'Finish registering the products' : 'Deploy HalalProof to Preview'}
        step="Step 3 of 3 · Deploy"
      >
        <p className="gate-text">
          {stage.demo
            ? 'The contract is on Preview. The sample products still have to be registered by the registry authority, one transaction each.'
            : 'This deploys your own copy of the contract and registers the three sample products: four transactions, each approved by you in 1AM. 1AM proves the three registrations itself, which can take a minute each.'}
        </p>
        {!dustReady ? (
          <Alert tone="info">
            1AM reports no DUST, and every transaction pays its fee in DUST. Get tNIGHT from the{' '}
            <a href={FAUCET_URL} target="_blank" rel="noreferrer">
              Preview faucet
            </a>{' '}
            and designate it for DUST in 1AM first.
          </Alert>
        ) : null}
        <GateError preview={preview} />
        <ol className="setup">
          {preview.steps.map((s, i) => {
            const current = stage.running && i === firstOpen;
            return (
              <li key={s.key} className={`setup-step${s.done ? ' setup-done' : ''}${current ? ' setup-current' : ''}`}>
                <span className="setup-mark" aria-hidden="true">
                  {s.done ? <Check size={14} /> : current ? <Spinner size={14} /> : i + 1}
                </span>
                <span className="setup-label">
                  {s.label}
                  {current && preview.phase ? <span className="setup-phase">{PHASE_LABEL[preview.phase]}…</span> : null}
                  {s.tx ? (
                    <a className="tx-link" href={explorerTxUrl(s.tx.hash)} target="_blank" rel="noreferrer">
                      tx {shortTx(s.tx.hash)} · block {s.tx.block}
                    </a>
                  ) : null}
                </span>
                <span className="visually-hidden">{s.done ? 'done' : current ? 'in progress' : 'to do'}</span>
              </li>
            );
          })}
        </ol>
        <div className="gate-actions">
          <button
            type="button"
            className="button button-primary"
            onClick={() => void preview.runSetup()}
            disabled={stage.running}
          >
            {stage.running ? <Spinner /> : <ShieldCheck size={16} aria-hidden="true" />}
            {stage.running ? 'Working…' : stage.demo ? 'Register the products' : 'Deploy and register'}
          </button>
          {stage.running ? (
            <span className="gate-note">Keep this tab open until the last step is confirmed.</span>
          ) : null}
        </div>
      </Panel>
    );
  }

  return null;
}
