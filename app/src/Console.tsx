// The registry console: the certification body's, the auditor's and the
// manufacturer's actions, against the simulator in this tab or a Preview
// contract. Every status, count and answer on it comes out of the circuits.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  ExternalLink,
  LockKeyhole,
  type LucideIcon,
  Package,
  Plus,
  QrCode as QrIcon,
  ScanLine,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AttestationStatus, type Ledger } from '@contract/simulator';
import { hex } from '@contract/witnesses';
import { type Demo, type DemoProduct, type Phase, type RegistryKind, type TxRef, loadDemo, randomNonce } from './demo';
import { PHASE_LABEL, PHASE_SHORT, PreviewGate, WalletState, usePreview } from './preview';
import { type ActivityEntry, type ActivityKind, ActivityList, ActivityPage, type Role } from './components/Activity';
import { AttestModal, PrivacyModal, QrModal, RedeployModal, RegisterModal, RevokeModal } from './components/Modals';
import {
  type Answer,
  AuditorButtons,
  type DetailTab,
  type ProductControls,
  ProductDetail,
  ProductTable,
  type ProductView,
  SupplierChecks,
  publicHash,
} from './components/Products';
import { ProverCard } from './components/ProverCard';
import { Footer, SECTION_LABEL, Sidebar, Topbar } from './components/Shell';
import { Alert, CopyButton, Spinner, StatusBadge, Toasts, useToasts } from './components/ui';
import { issuerStanding } from './lib/issuers';
import { type ProductDraft, createSpec } from './lib/product';
import type { Section } from './lib/route';
import { certState, recordReading } from './lib/verdict';
import {
  DAY_SECONDS,
  VALIDITY_DAYS,
  bytesFromHex,
  errorText,
  fmtDate,
  middle,
  nowSeconds,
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
const TINTS = ['', 'product-kopi', 'product-sambal'];

type ModalState =
  | { readonly kind: 'register' | 'privacy' | 'redeploy' }
  | { readonly kind: 'attest' | 'revoke' | 'qr'; readonly key: string }
  | null;

function initialMode(): RegistryKind {
  try {
    return window.localStorage.getItem(MODE_KEY) === 'preview' ? 'preview' : 'simulator';
  } catch {
    return 'simulator';
  }
}

const pad = (n: bigint | number) => String(n).padStart(2, '0');
const plural = (n: bigint | number, word: string) => `${n} ${word}${Number(n) === 1 ? '' : 's'}`;

const HEADING: Record<Section, { readonly title: string; readonly text: (preview: boolean) => string }> = {
  overview: {
    title: 'Registry overview',
    text: (preview) =>
      preview
        ? 'Your HalalProof contract on the Midnight Preview testnet. Every status, count and answer below is read from its ledger.'
        : 'The HalalProof contract, running unmodified in the Midnight simulator in this tab. Every status, count and answer below comes out of its circuits.',
  },
  products: {
    title: 'Product catalog',
    text: () =>
      'Each product’s certificate as the ledger records it. Recipes and supplier lists stay on the manufacturer’s device.',
  },
  checks: {
    title: 'Supplier checks',
    text: () =>
      'Ask whether one supplier is approved. The manufacturer proves the answer, and only a yes or no is published, under a fresh nonce.',
  },
  activity: {
    title: 'Registry activity',
    text: (preview) =>
      preview
        ? 'Every call this browser made to your Preview contract this session, with its transaction.'
        : 'Every call this browser made to the simulated contract this session.',
  },
};

export function Console({ section }: { readonly section: Section }) {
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
  const [tab, setTab] = useState<DetailTab>('overview');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState<ModalState>(null);
  const [menu, setMenu] = useState(false);
  const { toasts, notify, dismiss } = useToasts();
  const seq = useRef(0);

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

  // The phone menu closes once a section is picked.
  useEffect(() => {
    setMenu(false);
  }, [section]);

  const setMode = (next: RegistryKind) => {
    setModeState(next);
    setModal(null);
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

  const views: ProductView[] = useMemo(() => {
    if (!products) return [];
    const now = nowSeconds();
    return products.map((product, i) => {
      const key = hex(product.id);
      const record = ledger?.products.member(product.id) ? ledger.products.lookup(product.id) : null;
      const scan = scans[key];
      const base = recordReading(record, now);
      // The circuit's own answer wins, for the snapshot it was computed on.
      const reading = record && scan && scan.ledger === ledger ? { ...base, valid: scan.valid } : base;
      return { product, key, record, reading, state: certState(reading), tint: TINTS[i % TINTS.length] };
    });
  }, [products, ledger, scans]);

  const selected = views.find((v) => v.key === selectedId) ?? views[0] ?? null;
  const selectedProduct = selected?.product ?? null;

  // What a scan of the selected product returns, refreshed whenever the ledger moves.
  useEffect(() => {
    if (!demo || !selectedProduct || !ledger) return;
    let live = true;
    demo.registry
      .checkCertification(selectedProduct.id)
      .then(([valid]) => live && setScans((prev) => ({ ...prev, [hex(selectedProduct.id)]: { ledger, valid } })))
      .catch((e: unknown) => live && setError(errorText(e)));
    return () => {
      live = false;
    };
  }, [demo, selectedProduct, ledger]);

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
    (kind: ActivityKind, role: Role, title: string, detail: string, tone: Tone, tx: TxRef) => {
      const id = ++seq.current;
      const entry: ActivityEntry = { id, at: new Date(), kind, role, title, detail, tone, tx };
      setActivity((prev) => ({ ...prev, [mode]: [entry, ...prev[mode]] }));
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

  const attest = (product: DemoProduct) =>
    run(product.id, 'attest', async (d) => {
      const expiry = BigInt(nowSeconds() + VALIDITY_DAYS * DAY_SECONDS);
      const tx = await d.registry.attest(product, expiry);
      log('attest', 'Auditor', `Attested ${product.name}`, `valid until ${fmtDate(expiry)}`, 'ok', tx);
      notify(`${product.name} attested for ${VALIDITY_DAYS} days`, 'ok');
    });

  const revoke = (product: DemoProduct) =>
    run(product.id, 'revoke', async (d) => {
      const tx = await d.registry.revoke(product.id);
      log(
        'revoke',
        'Auditor',
        `Revoked the certificate for ${product.name}`,
        'final: it cannot be attested again',
        'bad',
        tx,
      );
      notify(`Certificate for ${product.name} revoked`, 'bad');
    });

  const commitSupplier = (product: DemoProduct, i: number) =>
    run(product.id, `commit-${i}`, async (d) => {
      const supplier = product.suppliers[i];
      const tx = await d.registry.commitSupplier(product, supplier);
      log('commit', 'Manufacturer', `Committed the approval flag for ${supplier.label}`, product.name, 'neutral', tx);
      notify(`${supplier.label}’s flag is committed`, 'ok');
    });

  const checkSupplier = (product: DemoProduct, i: number) =>
    run(product.id, `check-${i}`, async (d) => {
      const supplier = product.suppliers[i];
      const nonce = randomNonce();
      const { approved, tx } = await d.registry.checkSupplier(product, supplier, nonce);
      const short = shortHex(nonce, 8, 4);
      setAnswers((prev) => ({ ...prev, [`${hex(product.id)}:${i}`]: { nonce: short, approved, at: new Date() } }));
      const verdict = approved ? 'approved' : 'rejected';
      log(
        'check',
        'Verifier',
        `Checked ${supplier.label}: ${verdict}`,
        `${product.name} · nonce ${short}`,
        approved ? 'ok' : 'bad',
        tx,
      );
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
      setTab('overview');
      log(
        'register',
        'Registry',
        `Registered ${fresh.name}`,
        `${fresh.suppliers.length} suppliers; the manifest stays on this device`,
        'neutral',
        tx,
      );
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

  // ---- per-product controls --------------------------------------------------

  const contract = onChain && demo ? demo.registry.contractAddress : null;

  const controlsFor = (v: ProductView): ProductControls => {
    const productAnswers: Record<number, Answer> = {};
    v.product.suppliers.forEach((_, i) => {
      const a = answers[`${v.key}:${i}`];
      if (a) productAnswers[i] = a;
    });
    return {
      busy: busy?.startsWith(`${v.key}:`) ? busy.slice(v.key.length + 1) : null,
      locked: busy !== null,
      busyLabel,
      canCommit: v.record?.status === AttestationStatus.NONE,
      isCommitted: (i) => !!demo && demo.registry.isSupplierCommitted(v.product, v.product.suppliers[i]),
      answers: productAnswers,
      checksClosed:
        v.state === 'certified'
          ? null
          : v.state === 'revoked'
            ? 'Supplier checks need a certificate in force. This one was revoked.'
            : v.state === 'expired'
              ? 'Supplier checks need a certificate in force. This one has expired: renew it as the auditor first.'
              : 'Supplier checks open once the product holds a valid certificate. Commit each supplier’s flag as the manufacturer, then attest as the auditor: flags are fixed from that moment.',
      contract,
      onCommit: (i) => void commitSupplier(v.product, i),
      onCheck: (i) => void checkSupplier(v.product, i),
      onAttest: () => setModal({ kind: 'attest', key: v.key }),
      onRevoke: () => setModal({ kind: 'revoke', key: v.key }),
      onQr: () => setModal({ kind: 'qr', key: v.key }),
      onCopied: notify,
    };
  };

  const select = (key: string) => {
    setSelectedId(key);
    setTab('overview');
  };

  // ---- derived counts -------------------------------------------------------

  const entries = activity[mode];
  const inForce = views.filter((v) => v.state === 'certified').length;
  const pending = views.filter((v) => v.state === 'pending').length;
  const needle = query.trim().toLowerCase();
  const filtered = needle
    ? views.filter((v) => `${v.product.name} ${v.product.maker}`.toLowerCase().includes(needle))
    : views;
  const sessionAnswers = Object.keys(answers).length;
  const sourceNote = onChain
    ? 'Read from your contract on the Midnight Preview ledger'
    : 'Read from the contract in the Midnight simulator in this tab';
  const ready = !!demo && !!ledger && views.length > 0;
  const modalView = modal && 'key' in modal ? (views.find((v) => v.key === modal.key) ?? null) : null;
  const heading = HEADING[section];

  // ---- sections -------------------------------------------------------------

  const searchBox = (
    <div className="table-tools">
      <div className="search-box">
        <Search size={15} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products or manufacturers"
          aria-label="Search products or manufacturers"
        />
      </div>
    </div>
  );

  const overview = () =>
    ledger && (
      <>
        <section className="metrics-row" aria-label="Ledger totals">
          <Metric
            label="Registered products"
            value={pad(ledger.registeredProducts)}
            note="Counted by the contract"
            detail={plural(ledger.attestations, 'attestation')}
            Icon={Package}
            tone="sage"
          />
          <Metric
            label="Certificates in force"
            value={pad(inForce)}
            note="Scans return valid"
            detail={`${ledger.revocations} revoked`}
            Icon={ShieldCheck}
            tone="green"
          />
          <Metric
            label="Awaiting attestation"
            value={pad(pending)}
            note="Needs the assigned auditor"
            detail="auditor action"
            Icon={Clock3}
            tone="sand"
          />
          <Metric
            label="Supplier answers"
            value={pad(ledger.publishedAnswers.size())}
            note="Yes or no, on the ledger"
            detail={`${sessionAnswers} this session`}
            Icon={ScanLine}
            tone="blue"
          />
        </section>

        <section className="overview-layout">
          <div className="left-column">
            <section className="panel product-panel" aria-labelledby="registry-products-title">
              <div className="panel-heading">
                <div>
                  <div className="panel-title-line">
                    <h2 id="registry-products-title">Products in the registry</h2>
                    <span className="soft-count">{views.length}</span>
                  </div>
                  <p>Pick a product to see its certificate, its supplier checks and its label code.</p>
                </div>
                <a className="text-button" href="#/products">
                  View all <ArrowRight size={14} aria-hidden="true" />
                </a>
              </div>
              {searchBox}
              <ProductTable
                views={filtered}
                selected={selected?.key ?? null}
                onSelect={select}
                onQr={(key) => setModal({ kind: 'qr', key })}
                empty="No products match your search."
              />
              <div className="table-foot">
                <span>
                  Showing <b>{filtered.length}</b> of <b>{views.length}</b> products
                </span>
                <span className="local-data-note">
                  <LockKeyhole size={12} aria-hidden="true" /> Manifests stay off chain
                </span>
              </div>
            </section>

            {selected ? (
              <ProductDetail
                view={selected}
                tab={tab}
                onTab={setTab}
                controls={controlsFor(selected)}
                sourceNote={sourceNote}
              />
            ) : null}
          </div>

          <aside className="right-column" aria-label="Activity and registry">
            <section className="panel activity-panel" aria-labelledby="recent-activity-title">
              <div className="panel-heading">
                <div>
                  <div className="panel-title-line">
                    <h2 id="recent-activity-title">Recent activity</h2>
                    {onChain ? (
                      <span className="live-tag">
                        <i aria-hidden="true" /> LIVE
                      </span>
                    ) : null}
                  </div>
                  <p>{onChain ? 'Calls to your Preview contract' : 'Calls to the simulated contract'}</p>
                </div>
              </div>
              <ActivityList
                entries={entries.slice(0, 5)}
                empty="No calls yet. Attest or revoke a product, or run a supplier check, and each contract call is listed here."
              />
              <a className="activity-link" href="#/activity">
                View all activity <ArrowRight size={14} aria-hidden="true" />
              </a>
              <div className="activity-note">
                <LockKeyhole size={13} aria-hidden="true" />
                <span>
                  {onChain
                    ? 'Each call is paid in DUST; scans run the read-only circuits with no transaction.'
                    : 'Sample data: the names are examples, the contract and its circuits are real.'}
                </span>
              </div>
            </section>

            <RegistryPanel
              authority={ledger.authority}
              mode={mode}
              attestations={ledger.attestations}
              revocations={ledger.revocations}
              locked={busy !== null}
              onRedeploy={onChain ? () => setModal({ kind: 'redeploy' }) : null}
              onCopied={notify}
            />

            {mode === 'preview' ? (
              <ProverCard
                proofServer={preview.proofServer}
                onChoose={preview.chooseProver}
                disabled={busy !== null || preview.phase !== null}
              />
            ) : null}

            <div className="security-tip">
              <div className="tip-icon" aria-hidden="true">
                <Sparkles size={16} />
              </div>
              <div>
                <b>Verifiable by anyone</b>
                <p>
                  The public page runs the contract’s checkCertification circuit on the ledger: no wallet, no account,
                  and no trust in this app.
                </p>
                <button type="button" onClick={() => setModal({ kind: 'privacy' })}>
                  How a certificate is issued <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </section>
      </>
    );

  const productsPage = () => (
    <div className="section-page-stack">
      <div className="page-summary-strip">
        <div>
          <Package size={16} aria-hidden="true" />
          <span>
            <b>{views.length} products</b>
            <small>registered on this contract</small>
          </span>
        </div>
        <div>
          <ShieldCheck size={16} aria-hidden="true" />
          <span>
            <b>{inForce} in force</b>
            <small>a scan returns valid</small>
          </span>
        </div>
        <div>
          <Clock3 size={16} aria-hidden="true" />
          <span>
            <b>{pending} awaiting attestation</b>
            <small>the auditor acts next</small>
          </span>
        </div>
      </div>
      <div className="products-workspace">
        <section className="panel products-page-panel" aria-labelledby="all-products-title">
          <div className="panel-heading">
            <div>
              <div className="panel-title-line">
                <h2 id="all-products-title">All products</h2>
                <span className="soft-count">{views.length}</span>
              </div>
              <p>Select a product to see its details and the auditor’s actions.</p>
            </div>
          </div>
          {searchBox}
          <ProductTable
            views={filtered}
            selected={selected?.key ?? null}
            onSelect={select}
            onQr={(key) => setModal({ kind: 'qr', key })}
            empty="No products match your search."
          />
          <div className="table-foot">
            <span>
              Showing <b>{filtered.length}</b> of <b>{views.length}</b> products
            </span>
            <span className="local-data-note">
              <LockKeyhole size={12} aria-hidden="true" /> Manifests stay off chain
            </span>
          </div>
        </section>
        {selected ? (
          <aside className="panel product-inspector" aria-label={`${selected.product.name}, selected`}>
            <div className="inspector-label">SELECTED PRODUCT</div>
            <div className={`detail-product-icon ${selected.tint}`} aria-hidden="true">
              <Package size={20} />
            </div>
            <h2>{selected.product.name}</h2>
            <p>{selected.product.maker}</p>
            <StatusBadge state={selected.state} />
            <div className="inspector-facts">
              <div>
                <span>{selected.state === 'expired' ? 'EXPIRED ON' : 'VALID UNTIL'}</span>
                <b>
                  {selected.state === 'certified' || selected.state === 'expired'
                    ? fmtDate(selected.reading.expiresAt)
                    : selected.state === 'revoked'
                      ? 'Revoked'
                      : 'Not set'}
                </b>
              </div>
              <div>
                <span>PRIVATE MANIFEST</span>
                <b>{selected.product.entryCount} entries</b>
              </div>
              <div>
                <span>SUPPLIERS</span>
                <b>{selected.product.suppliers.length} with a private flag</b>
              </div>
            </div>
            <div className="inspector-actions">
              <AuditorButtons view={selected} controls={controlsFor(selected)} />
              <a className="button button-secondary" href={publicHash(selected, contract)}>
                <ExternalLink size={14} aria-hidden="true" /> Verification page
              </a>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setModal({ kind: 'qr', key: selected.key })}
              >
                <QrIcon size={15} aria-hidden="true" /> Label code
              </button>
              <a className="text-button" href="#/">
                Supplier checks and ledger record <ChevronRight size={14} aria-hidden="true" />
              </a>
            </div>
            <div className="inspector-disclaimer">
              <LockKeyhole size={13} aria-hidden="true" /> The recipe and the supplier list never leave the
              manufacturer’s device.
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );

  const checksPage = () => {
    const eligible = views.filter((v) => v.state === 'certified');
    const target = eligible.find((v) => v.key === selected?.key) ?? eligible[0] ?? null;
    return (
      <div className="section-page-stack">
        <section className="panel check-products-panel" aria-labelledby="check-products-title">
          <div className="panel-heading">
            <div>
              <div className="panel-title-line">
                <h2 id="check-products-title">Pick a product</h2>
                <span className="soft-count">{eligible.length} in force</span>
              </div>
              <p>Checks need a certificate in force, so only those products are listed.</p>
            </div>
          </div>
          {eligible.length ? (
            <div className="check-product-grid">
              {eligible.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  className={`check-product-card${target?.key === v.key ? ' check-product-active' : ''}`}
                  aria-pressed={target?.key === v.key}
                  onClick={() => setSelectedId(v.key)}
                >
                  <span className={`product-mini ${v.tint}`} aria-hidden="true">
                    <Package size={16} />
                  </span>
                  <span className="check-product-copy">
                    <b>{v.product.name}</b>
                    <small>{v.product.maker}</small>
                  </span>
                  <StatusBadge state={v.state} />
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              No product has a certificate in force. Attest one as the auditor first, from the overview.
            </div>
          )}
        </section>
        {target ? (
          <section className="panel checks-page-panel" aria-labelledby="check-target-title">
            <div className="panel-heading">
              <div>
                <div className="panel-title-line">
                  <h2 id="check-target-title">{target.product.name}</h2>
                  <StatusBadge state={target.state} />
                </div>
                <p>
                  {target.product.maker} · {target.product.suppliers.length} suppliers, each with a private flag
                </p>
              </div>
              <span className="check-page-lock">
                <LockKeyhole size={13} aria-hidden="true" /> Flags never leave the device
              </span>
            </div>
            <SupplierChecks view={target} controls={controlsFor(target)} />
          </section>
        ) : null}
      </div>
    );
  };

  const body = () => {
    if (fatal && !demo) {
      return (
        <div className="panel fatal-panel" role="alert">
          <AlertCircle size={28} aria-hidden="true" />
          <h2>The contract could not start</h2>
          <p>
            The Midnight simulator failed to load in this browser. Reload the page; if it fails again, use a recent
            Chrome, Edge or Firefox.
          </p>
          <code>{fatal}</code>
        </div>
      );
    }
    if (mode === 'preview' && !demo) return <PreviewGate preview={preview} onSimulator={() => setMode('simulator')} />;
    if (!ready) {
      return (
        <div className="panel loading-panel" role="status">
          <Spinner size={20} />
          Deploying the contract and registering the sample products…
        </div>
      );
    }
    switch (section) {
      case 'overview':
        return overview();
      case 'products':
        return productsPage();
      case 'checks':
        return checksPage();
      case 'activity':
        return <ActivityPage entries={entries} onChain={onChain} />;
    }
  };

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          // The hash carries the route, so move focus without touching it.
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Skip to content
      </a>

      <Sidebar
        open={menu}
        section={section}
        mode={mode}
        contractAddress={demo?.registry.contractAddress ?? null}
        checks={sessionAnswers}
        wallet={mode === 'preview' ? <WalletState preview={preview} onCopied={notify} /> : null}
        onPrivacy={() => setModal({ kind: 'privacy' })}
        onCopied={notify}
      />
      {menu ? (
        <button type="button" className="mobile-scrim" aria-label="Close navigation" onClick={() => setMenu(false)} />
      ) : null}

      <div className="main-area">
        <Topbar section={section} mode={mode} onMode={setMode} locked={busy !== null} onMenu={() => setMenu(true)} />

        <main className="content-wrap" id="main" tabIndex={-1}>
          <section className="page-heading">
            <div className="eyebrow">
              <span className="eyebrow-rule" aria-hidden="true" /> HALALPROOF REGISTRY{' '}
              <span className="eyebrow-sep" aria-hidden="true">
                /
              </span>{' '}
              {SECTION_LABEL[section].toUpperCase()}
            </div>
            <div className="heading-row">
              <div>
                <h1>{heading.title}</h1>
                <p>{heading.text(mode === 'preview')}</p>
              </div>
              <div className="heading-actions">
                <button type="button" className="button button-secondary" onClick={() => setModal({ kind: 'privacy' })}>
                  <CircleHelp size={16} aria-hidden="true" /> How it works
                </button>
                <button
                  type="button"
                  className="button button-primary"
                  onClick={() => setModal({ kind: 'register' })}
                  disabled={!ready || busy !== null}
                >
                  <Plus size={17} aria-hidden="true" /> Register product
                </button>
              </div>
            </div>
          </section>

          {onChain && busy && phase ? (
            <div className="tx-status" role="status">
              <Spinner />
              <span>{PHASE_LABEL[phase]}…</span>
              <ol className="tx-steps" aria-hidden="true">
                {TX_STEPS.map((p, i) => (
                  <li
                    key={p}
                    className={p === phase ? 'tx-current' : TX_STEPS.indexOf(phase) > i ? 'tx-done' : undefined}
                  >
                    {TX_STEP_LABEL[p]}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {error ? (
            <Alert
              tone="bad"
              title={onChain ? 'The call did not go through' : 'The contract refused the call'}
              onDismiss={() => setError(null)}
            >
              {error}
            </Alert>
          ) : null}

          {body()}

          <Footer mode={mode} onChain={onChain} />
        </main>
      </div>

      {modal?.kind === 'register' ? (
        <RegisterModal
          onRegister={register}
          onClose={() => setModal(null)}
          onChain={onChain}
          progress={busy?.endsWith(':register') ? busyLabel('Registering…') : null}
        />
      ) : null}
      {modal?.kind === 'attest' && modalView ? (
        <AttestModal
          view={modalView}
          onChain={onChain}
          onConfirm={() => void attest(modalView.product)}
          onClose={() => setModal(null)}
        />
      ) : null}
      {modal?.kind === 'revoke' && modalView ? (
        <RevokeModal
          view={modalView}
          onChain={onChain}
          onConfirm={() => void revoke(modalView.product)}
          onClose={() => setModal(null)}
        />
      ) : null}
      {modal?.kind === 'qr' && modalView ? (
        <QrModal view={modalView} contract={contract} onClose={() => setModal(null)} onCopied={notify} />
      ) : null}
      {modal?.kind === 'privacy' ? <PrivacyModal onClose={() => setModal(null)} /> : null}
      {modal?.kind === 'redeploy' && demo ? (
        <RedeployModal
          contract={demo.registry.contractAddress}
          onConfirm={() => void preview.newDeployment()}
          onClose={() => setModal(null)}
        />
      ) : null}
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}

function Metric({
  label,
  value,
  note,
  detail,
  Icon,
  tone,
}: {
  readonly label: string;
  readonly value: string;
  readonly note: string;
  readonly detail: string;
  readonly Icon: LucideIcon;
  readonly tone: 'sage' | 'green' | 'sand' | 'blue';
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon metric-${tone}`} aria-hidden="true">
        <Icon size={17} />
      </div>
      <div className="metric-meta">
        <span>{label}</span>
        <b>{value}</b>
      </div>
      <div className="metric-bottom">
        <span>{note}</span>
        <small>{detail}</small>
      </div>
    </div>
  );
}

/** Who issues every certificate on this contract: the registry authority's key. */
function RegistryPanel({
  authority,
  mode,
  attestations,
  revocations,
  locked,
  onRedeploy,
  onCopied,
}: {
  readonly authority: Uint8Array;
  readonly mode: RegistryKind;
  readonly attestations: bigint;
  readonly revocations: bigint;
  readonly locked: boolean;
  readonly onRedeploy: (() => void) | null;
  readonly onCopied: (text: string, tone?: Tone) => void;
}) {
  const key = hex(authority);
  const standing = issuerStanding(authority);
  return (
    <section className="panel trust-panel" aria-labelledby="registry-authority-title">
      <div className="trust-header">
        <div className="trust-seal" aria-hidden="true">
          <Shield size={20} />
        </div>
        <div>
          <span className="trust-overline">REGISTRY AUTHORITY</span>
          <b id="registry-authority-title">
            {standing.kind === 'trusted'
              ? standing.name
              : mode === 'preview'
                ? 'Your Preview registry'
                : 'Simulator registry'}
          </b>
          <small>Issues every certificate on this contract</small>
        </div>
      </div>
      <div className="trust-divider" />
      <div className="trust-stat">
        <span>Authority key</span>
        <code title={key}>{middle(key, 6, 7)}</code>
        <CopyButton value={key} label="Authority key" onCopied={onCopied} />
      </div>
      <div className="trust-foot">
        <span>
          <CheckCircle2 size={13} aria-hidden="true" /> {String(attestations)} attested · {String(revocations)} revoked
        </span>
        {onRedeploy ? (
          <button type="button" onClick={onRedeploy} disabled={locked}>
            Deploy a new contract
          </button>
        ) : null}
      </div>
    </section>
  );
}
