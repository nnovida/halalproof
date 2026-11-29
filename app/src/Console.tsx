// The registry console: the certification body's, the auditor's and the
// manufacturer's actions on one screen, against the simulator or Preview.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AttestationStatus, type Ledger } from '@contract/simulator';
import { hex } from '@contract/witnesses';
import { type Demo, type DemoProduct, type Phase, type RegistryKind, type TxRef, loadDemo, randomNonce } from './demo';
import { PHASE_LABEL, PHASE_SHORT, PreviewGate, WalletChip, usePreview } from './preview';
import { ActivityRail, type ActivityEntry, type Role } from './components/ActivityRail';
import { ProverCard } from './components/ProverCard';
import { DisclosureCard } from './components/DisclosureCard';
import { HowItWorks } from './components/HowItWorks';
import { ProductSidebar } from './components/ProductSidebar';
import { PublicLinkCard } from './components/PublicLinkCard';
import { ConfirmDialog } from './components/ConfirmDialog';
import { RegisterProductDialog } from './components/RegisterProductDialog';
import { type Answer, SupplierChecks } from './components/SupplierChecks';
import { Toasts, useToasts } from './components/Toasts';
import { TopBar } from './components/TopBar';
import { Verdict } from './components/Verdict';
import { IconAlert, IconShieldCheck, IconSpinner, IconX } from './icons';
import { type ProductDraft, createSpec } from './lib/product';
import {
  DAY_SECONDS,
  VALIDITY_DAYS,
  bytesFromHex,
  clock,
  errorText,
  fmtDate,
  nowSeconds,
  shortAddress,
  shortHex,
  type Tone,
} from './lib/format';

const MODE_KEY = 'halalproof:mode';
const POLL_MS = 20_000;
const TX_STEPS = ['proving', 'signing', 'submitting', 'confirming'] as const;
const TX_STEP_LABEL: Record<Phase, string> = {
  proving: 'Prove',
  signing: 'Approve',
  submitting: 'Submit',
  confirming: 'Confirm',
};

function initialMode(): RegistryKind {
  try {
    return window.localStorage.getItem(MODE_KEY) === 'preview' ? 'preview' : 'simulator';
  } catch {
    return 'simulator';
  }
}

export function Console() {
  const [mode, setModeState] = useState<RegistryKind>(initialMode);
  const [simDemo, setSimDemo] = useState<Demo | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const preview = usePreview(mode === 'preview');
  const demo: Demo | null = mode === 'simulator' ? simDemo : preview.demo;
  const onChain = demo?.registry.kind === 'preview';

  const [phase, setPhase] = useState<Phase | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Products registered after setup, from the manifests this device keeps.
  const [added, setAdded] = useState<DemoProduct[]>([]);
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [activity, setActivity] = useState<Record<RegistryKind, ActivityEntry[]>>({ simulator: [], preview: [] });
  const [busy, setBusy] = useState<string | null>(null);
  // A scan result is only trusted for the ledger snapshot it was computed on.
  const [scans, setScans] = useState<Record<string, { readonly ledger: Ledger; readonly valid: boolean }>>({});
  const { toasts, notify } = useToasts();
  const seq = useRef(0);
  const revokeDialog = useRef<HTMLDialogElement>(null);
  const redeployDialog = useRef<HTMLDialogElement>(null);
  const registerDialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let live = true;
    loadDemo()
      .then((d) => live && setSimDemo(d))
      .catch((e: unknown) => live && setFatal(errorText(e)));
    return () => {
      live = false;
    };
  }, []);

  // A different backend means a different ledger: start its view clean.
  useEffect(() => {
    setLedger(demo ? demo.registry.ledger() : null);
    setAnswers({});
    setScans({});
    setError(null);
    setAdded([]);
    if (!demo) return;
    let live = true;
    demo.registry
      .addedProducts()
      .then((p) => live && setAdded(p))
      .catch((e: unknown) => live && setError(errorText(e)));
    return () => {
      live = false;
    };
  }, [demo]);

  const setMode = (next: RegistryKind) => {
    setModeState(next);
    try {
      window.localStorage.setItem(MODE_KEY, next);
    } catch {
      // Private mode: the choice lasts for this visit.
    }
  };

  // An added product shows once the ledger lists it (a registration still
  // landing appears with the next read).
  const products = useMemo(
    () => (demo ? [...demo.products, ...added.filter((p) => ledger?.products.member(p.id))] : null),
    [demo, added, ledger],
  );
  const product: DemoProduct | null = products
    ? (products.find((p) => hex(p.id) === selectedId) ?? products[0] ?? null)
    : null;
  const selectedIndex = products && product ? products.indexOf(product) : 0;

  // What a scan of the selected product returns, refreshed whenever the ledger moves.
  useEffect(() => {
    if (!demo || !product || !ledger) return;
    let live = true;
    demo.registry
      .checkCertification(product.id)
      .then(([valid]) => live && setScans((prev) => ({ ...prev, [hex(product.id)]: { ledger, valid } })))
      .catch((e: unknown) => live && setError(errorText(e)));
    return () => {
      live = false;
    };
  }, [demo, product, ledger]);

  // On chain, someone else (another auditor, another tab) can change the
  // ledger: read it again now and then while nothing is in flight.
  useEffect(() => {
    if (!demo || !onChain || busy) return;
    let live = true;
    const timer = window.setInterval(() => {
      demo.registry
        .refresh()
        .then((l) => live && setLedger(l))
        .catch(() => {
          // A missed poll is harmless; the next one tries again.
        });
    }, POLL_MS);
    return () => {
      // A poll still in flight must not paint this backend's ledger into another.
      live = false;
      window.clearInterval(timer);
    };
  }, [demo, onChain, busy]);

  const log = useCallback(
    (role: Role, text: string, tone: Tone, tx: TxRef) => {
      const id = ++seq.current;
      setActivity((prev) => ({ ...prev, [mode]: [{ id, at: clock(), role, text, tone, tx }, ...prev[mode]] }));
    },
    [mode],
  );

  const { refreshWallet } = preview;
  // `busy` is "<product id>:<action>", so a spinner shows on the product the
  // call is for, while every action stays locked until it settles.
  const run = useCallback(
    async (target: Uint8Array, action: string, fn: (d: Demo) => Promise<void>) => {
      if (!demo || busy) return;
      const registry = demo.registry;
      setBusy(`${hex(target)}:${action}`);
      setError(null);
      registry.onPhase = setPhase;
      try {
        await fn(demo);
        setLedger(registry.ledger());
        if (registry.kind === 'preview') void refreshWallet();
      } catch (e: unknown) {
        setError(errorText(e));
      } finally {
        registry.onPhase = () => {};
        setBusy(null);
        setPhase(null);
      }
    },
    [demo, busy, refreshWallet],
  );

  /** A button's busy label: the transaction's phase on chain, `fallback` otherwise. */
  const busyLabel = (fallback: string) => (onChain && phase ? PHASE_SHORT[phase] : fallback);

  // ---- actions -------------------------------------------------------------

  const attest = () =>
    product &&
    run(product.id, 'attest', async (d) => {
      const expiry = BigInt(nowSeconds() + VALIDITY_DAYS * DAY_SECONDS);
      const tx = await d.registry.attest(product, expiry);
      log('Auditor', `Attested ${product.name}, valid until ${fmtDate(expiry)}`, 'ok', tx);
      notify(`${product.name} attested for ${VALIDITY_DAYS} days`, 'ok');
    });

  const revoke = () =>
    product &&
    run(product.id, 'revoke', async (d) => {
      const tx = await d.registry.revoke(product.id);
      log('Auditor', `Revoked the certificate for ${product.name}`, 'bad', tx);
      notify(`Certificate for ${product.name} revoked`, 'bad');
    });

  const commitSupplier = (i: number) =>
    product &&
    run(product.id, `commit-${i}`, async (d) => {
      const supplier = product.suppliers[i];
      const tx = await d.registry.commitSupplier(product, supplier);
      log('Manufacturer', `Committed the approval flag for ${supplier.label}`, 'neutral', tx);
      notify(`${supplier.label}’s flag is committed`, 'ok');
    });

  const checkSupplier = (i: number) =>
    product &&
    run(product.id, `check-${i}`, async (d) => {
      const supplier = product.suppliers[i];
      const nonce = randomNonce();
      const { approved, tx } = await d.registry.checkSupplier(product, supplier, nonce);
      setAnswers((prev) => ({
        ...prev,
        [`${hex(product.id)}:${i}`]: { nonce: shortHex(nonce, 8, 4), approved, at: clock() },
      }));
      const verdict = approved ? 'approved' : 'rejected';
      log('Verifier', `Checked ${supplier.label}: ${verdict}`, approved ? 'ok' : 'bad', tx);
      notify(`${supplier.label} is ${verdict} for ${product.name}`, approved ? 'ok' : 'bad');
    });

  /** Registers a product from the form, as the registry authority. Throws for the form to show. */
  const register = async (draft: ProductDraft) => {
    if (!demo || busy) throw new Error('Another call is still running. Try again when it settles.');
    const registry = demo.registry;
    const spec = await createSpec(draft);
    const id = bytesFromHex(spec.id);
    const known = [...demo.products, ...added].some((p) => hex(p.id) === spec.id);
    if (known || (id && registry.ledger().products.member(id))) {
      throw new Error(`${spec.name} by ${spec.maker} is already registered.`);
    }
    setBusy(`${spec.id}:register`);
    setError(null);
    registry.onPhase = setPhase;
    try {
      const { product: fresh, tx } = await registry.addProduct(spec);
      setAdded((prev) => [...prev.filter((p) => hex(p.id) !== spec.id), fresh]);
      setLedger(registry.ledger());
      setSelectedId(spec.id);
      log('Registry', `Registered ${fresh.name} with ${fresh.suppliers.length} suppliers`, 'neutral', tx);
      notify(`${fresh.name} is registered`, 'ok');
      if (registry.kind === 'preview') void refreshWallet();
    } catch (e: unknown) {
      throw new Error(errorText(e));
    } finally {
      registry.onPhase = () => {};
      setBusy(null);
      setPhase(null);
    }
  };

  // ---- fatal state ---------------------------------------------------------

  if (fatal && !demo) {
    return (
      <div className="app">
        <div className="fatal" role="alert">
          <IconAlert size={28} />
          <h1>The contract could not start</h1>
          <p>
            The Midnight simulator failed to load in this browser. Reload the page; if it fails again, use a recent
            Chrome, Edge or Firefox.
          </p>
          <code className="fatal__detail">{fatal}</code>
        </div>
      </div>
    );
  }

  // ---- derived view state --------------------------------------------------

  const record = product && ledger?.products.member(product.id) ? ledger.products.lookup(product.id) : null;
  const scan = product ? (scans[hex(product.id)] ?? null) : null;
  const isRevoked = record?.status === AttestationStatus.REVOKED;
  const isCertified = record?.status === AttestationStatus.CERTIFIED;
  // Until the circuit has answered for this snapshot, read the record directly,
  // so a fresh attestation never flashes as "expired".
  const scanValid =
    scan && scan.ledger === ledger ? scan.valid : isCertified && (record?.expiresAt ?? 0n) > BigInt(nowSeconds());
  const pid = product ? hex(product.id) : '';
  const busyHere = busy?.startsWith(`${pid}:`) ? busy.slice(pid.length + 1) : null;
  const canCommit = record?.status === AttestationStatus.NONE;
  const productAnswers: Record<number, Answer> = {};
  if (product) {
    product.suppliers.forEach((_, i) => {
      const a = answers[`${hex(product.id)}:${i}`];
      if (a) productAnswers[i] = a;
    });
  }
  const checksClosed = scanValid
    ? null
    : isRevoked
      ? 'Supplier checks need a certificate in force. This one was revoked.'
      : isCertified
        ? 'Supplier checks need a certificate in force. This one has expired: renew it as the auditor first.'
        : 'Supplier checks open once the product holds a valid certificate. Commit each supplier’s flag as the manufacturer, then attest as the auditor: flags are fixed from that moment.';

  return (
    <div className="app">
      <a
        className="skip"
        href="#product"
        onClick={(e) => {
          // The hash carries the route, so move focus without touching it.
          e.preventDefault();
          document.getElementById('product')?.focus();
        }}
      >
        Skip to product details
      </a>

      <TopBar
        mode={mode}
        onMode={setMode}
        locked={busy !== null}
        wallet={mode === 'preview' ? <WalletChip preview={preview} onCopied={notify} /> : null}
        contractAddress={demo?.registry.contractAddress ?? null}
        onCopied={notify}
      />

      <div className="shell">
        <ProductSidebar
          products={products}
          ledger={ledger}
          selected={selectedIndex}
          onSelect={(i) => products?.[i] && setSelectedId(hex(products[i].id))}
          onAdd={() => registerDialog.current?.showModal()}
          addDisabled={busy !== null}
        />

        <main className="main" id="product" tabIndex={-1}>
          {mode === 'preview' && !demo ? (
            <PreviewGate preview={preview} onSimulator={() => setMode('simulator')} />
          ) : !product || !record || !demo ? (
            <div className="loading" role="status">
              <IconSpinner size={20} />
              Deploying the contract and registering the sample products…
            </div>
          ) : (
            <>
              <div className="page-head">
                <div className="page-head__text">
                  <h1 className="page-title">{product.name}</h1>
                  <p className="page-meta">
                    <span>{product.maker}</span>
                    <span className="page-meta__sep" aria-hidden="true" />
                    <span>{product.entryCount} manifest entries, all private</span>
                  </p>
                </div>
                <div className="page-head__actions" role="group" aria-label="Auditor actions">
                  <button
                    type="button"
                    className="btn btn--danger"
                    onClick={() => revokeDialog.current?.showModal()}
                    disabled={busy !== null || isRevoked}
                    title={isRevoked ? 'This certificate is already revoked.' : undefined}
                  >
                    {busyHere === 'revoke' ? <IconSpinner size={16} /> : null}
                    {busyHere === 'revoke' ? busyLabel('Revoking…') : 'Revoke certificate'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={attest}
                    disabled={busy !== null || isRevoked}
                    title={isRevoked ? 'A revoked certificate cannot be attested again.' : undefined}
                  >
                    {busyHere === 'attest' ? <IconSpinner size={16} /> : <IconShieldCheck size={16} />}
                    {busyHere === 'attest'
                      ? busyLabel('Attesting…')
                      : isCertified
                        ? 'Renew attestation'
                        : 'Attest as auditor'}
                  </button>
                </div>
              </div>

              {onChain && busy && phase ? (
                <div className="txstatus" role="status">
                  <IconSpinner size={16} />
                  <span>{PHASE_LABEL[phase]}…</span>
                  <ol className="txstatus__steps" aria-hidden="true">
                    {TX_STEPS.map((p, i) => (
                      <li
                        key={p}
                        className={p === phase ? 'is-current' : TX_STEPS.indexOf(phase) > i ? 'is-done' : undefined}
                      >
                        {TX_STEP_LABEL[p]}
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}

              {error ? (
                <div className="alert alert--bad" role="alert">
                  <IconAlert size={18} />
                  <div>
                    <p className="alert__title">
                      {onChain ? 'The call did not go through' : 'The contract refused the call'}
                    </p>
                    <p className="alert__body">{error}</p>
                  </div>
                  <button type="button" className="icon-btn" onClick={() => setError(null)} aria-label="Dismiss">
                    <IconX size={15} />
                  </button>
                </div>
              ) : null}

              <Verdict
                reading={{
                  registered: true,
                  status: record.status,
                  valid: scanValid,
                  expiresAt: record.expiresAt,
                }}
                auditor={<code>{shortHex(record.auditor)}</code>}
              />

              <SupplierChecks
                product={product}
                answers={productAnswers}
                isCommitted={(i) => demo.registry.isSupplierCommitted(product, product.suppliers[i])}
                canCheck={scanValid}
                canCommit={canCommit}
                locked={busy !== null}
                reason={checksClosed}
                busy={busyHere}
                busyLabel={busyLabel}
                onCommit={commitSupplier}
                onCheck={checkSupplier}
              />

              <PublicLinkCard
                productId={product.id}
                productName={product.name}
                label={product.added ? { name: product.name, maker: product.maker } : null}
                contract={onChain ? demo.registry.contractAddress : null}
                onCopied={notify}
              />

              <DisclosureCard record={record} answersShown={Object.keys(productAnswers).length} onCopied={notify} />

              <HowItWorks />
            </>
          )}
        </main>

        <ActivityRail
          ledger={ledger}
          activity={activity[mode]}
          note={
            mode === 'preview' ? (
              <>
                Sample data on the Midnight Preview testnet. Each call is paid in DUST and proved where the Proofs card
                says; scans and answer checks run the read-only circuits on the indexer’s copy of the ledger, with no
                transaction.
                {onChain ? (
                  <>
                    {' '}
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => redeployDialog.current?.showModal()}
                      disabled={busy !== null}
                    >
                      Deploy a new contract
                    </button>
                  </>
                ) : null}
              </>
            ) : (
              'Sample data. Product, maker and supplier names are examples; the contract itself runs unmodified in the Midnight simulator.'
            )
          }
        >
          {mode === 'preview' ? (
            <ProverCard
              proofServer={preview.proofServer}
              onChoose={preview.chooseProver}
              disabled={busy !== null || preview.phase !== null}
            />
          ) : null}
        </ActivityRail>
      </div>

      <RegisterProductDialog
        ref={registerDialog}
        onRegister={register}
        onChain={onChain}
        progress={busy?.endsWith(':register') ? busyLabel('Registering…') : null}
      />

      <ConfirmDialog
        ref={revokeDialog}
        title={`Revoke the certificate for ${product?.name ?? 'this product'}?`}
        body={
          <p>
            Every scan returns not valid immediately, and the contract does not allow a revoked certificate to be
            attested again. This cannot be undone.
          </p>
        }
        confirmLabel="Revoke certificate"
        onConfirm={revoke}
      />
      <ConfirmDialog
        ref={redeployDialog}
        title="Deploy a new contract?"
        body={
          <>
            <p>
              This browser stops managing contract <code>{shortAddress(demo?.registry.contractAddress ?? '')}</code>.
              Labels printed for it keep resolving and its certificates stay as they are, but you will no longer be able
              to attest or revoke them from here.
            </p>
            <p>Copy the contract address from the top bar first if you may need it.</p>
          </>
        }
        confirmLabel="Forget it and deploy new"
        onConfirm={() => void preview.newDeployment()}
      />
      <Toasts toasts={toasts} />
    </div>
  );
}
