// The page behind the label's QR code. It answers one question (is this
// product certified right now?) from the ledger, for anyone, with no wallet.
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Fingerprint,
  Globe,
  LockKeyhole,
  Package,
  RefreshCw,
  Shield,
} from 'lucide-react';
import { hex } from '@contract/witnesses';
import { catalogEntry, loadDemo } from './demo';
import { Brand, REPO_URL } from './components/Shell';
import { Alert, STATE_ICON, Spinner } from './components/ui';
import { clock, errorText, fmtDate, middle } from './lib/format';
import { issuerStanding } from './lib/issuers';
import { labelMatches } from './lib/product';
import type { LabelName } from './lib/route';
import { type CertState, STATE_LABEL, verdictCopy } from './lib/verdict';
import type { Certification } from './verify';

type Load =
  | { readonly kind: 'loading' }
  | { readonly kind: 'done'; readonly result: Certification; readonly at: string }
  /** The link names a contract the network does not have: a bad or forged label. */
  | { readonly kind: 'missing' }
  | { readonly kind: 'failed'; readonly message: string };

async function readCertification(productId: Uint8Array, contract: string | null): Promise<Certification> {
  const { certificationFrom, readContract } = await import('./verify');
  if (contract) return certificationFrom(await readContract(contract), productId);
  // No contract in the link: the simulator running in this tab.
  return certificationFrom((await loadDemo()).registry, productId);
}

/** Whether the name a link carries is the one its product id was derived from. */
type LabelCheck = 'none' | 'pending' | 'match' | 'mismatch';

/** The verdict card, in one of the five colours, with whatever the reading allows it to say. */
function VerdictCard({
  state,
  badge,
  title,
  body,
  kicker,
  children,
}: {
  readonly state: CertState;
  readonly badge: string;
  readonly title: string;
  readonly body: string;
  readonly kicker: string;
  readonly children?: ReactNode;
}) {
  const Icon = STATE_ICON[state];
  return (
    <section
      className={`verification-card verification-${state}`}
      aria-labelledby="verdict-title"
      role={state === 'certified' ? undefined : 'alert'}
    >
      <div className="verification-topline">
        <span className="verification-seal" aria-hidden="true">
          <Icon size={25} />
        </span>
        <span className={`verification-status status-${state}`}>{badge}</span>
      </div>
      <div className="verification-copy">
        <div className="verified-kicker">
          <span aria-hidden="true" /> {kicker}
        </div>
        <h1 id="verdict-title" className="public-title">
          {title}
        </h1>
        <p>{body}</p>
      </div>
      {children}
    </section>
  );
}

export function VerifyPage({
  productId,
  contract,
  label = null,
}: {
  readonly productId: Uint8Array | null;
  readonly contract: string | null;
  /** The name and maker the link carries, for a product outside the sample catalogue. */
  readonly label?: LabelName | null;
}) {
  const [load, setLoad] = useState<Load>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!productId) return;
    let live = true;
    setLoad({ kind: 'loading' });
    readCertification(productId, contract)
      .then((result) => live && setLoad({ kind: 'done', result, at: clock() }))
      .catch(
        (e: unknown) =>
          live &&
          setLoad(
            e instanceof Error && e.name === 'ContractNotFoundError'
              ? { kind: 'missing' }
              : { kind: 'failed', message: errorText(e) },
          ),
      );
    return () => {
      live = false;
    };
  }, [productId, contract, attempt]);

  const catalog = productId ? catalogEntry(productId) : null;
  const inCatalog = catalog !== null;
  const labelName = label?.name ?? null;
  const labelMaker = label?.maker ?? null;
  const [labelCheck, setLabelCheck] = useState<LabelCheck>('none');
  useEffect(() => {
    if (!productId || inCatalog || labelName === null || labelMaker === null) {
      setLabelCheck('none');
      return;
    }
    let live = true;
    setLabelCheck('pending');
    labelMatches(productId, labelName, labelMaker)
      .then((ok) => live && setLabelCheck(ok ? 'match' : 'mismatch'))
      .catch(() => live && setLabelCheck('mismatch'));
    return () => {
      live = false;
    };
  }, [productId, inCatalog, labelName, labelMaker]);
  // A name is shown only from the sample catalogue, or from the label when it
  // hashes to the very id the ledger answers for: a copied code cannot rename a product.
  const entry = catalog ?? (labelCheck === 'match' ? label : null);
  const source = contract ? 'Midnight Preview testnet' : 'Midnight simulator in this tab';

  const productBlock = productId ? (
    <div className="public-product">
      <span className="public-product-icon" aria-hidden="true">
        <Package size={19} />
      </span>
      <div>
        <span>PRODUCT</span>
        <b className="public-product-name">
          {entry?.name ?? (labelCheck === 'pending' ? 'Checking the label…' : 'Unlisted product')}
        </b>
        <small>
          {entry ? `${entry.maker} · ` : ''}
          <code title={hex(productId)}>id {middle(hex(productId), 8, 6)}</code>
        </small>
        {labelCheck === 'match' ? (
          <small className="public-note">
            The name comes from the label and matches the product id this answer is for.
          </small>
        ) : null}
      </div>
    </div>
  ) : null;

  const verdict = () => {
    if (!productId) return null;
    if (load.kind === 'loading') {
      return (
        <section className="verification-card verification-loading" role="status">
          <Spinner size={20} /> Reading the ledger…
        </section>
      );
    }
    if (load.kind === 'missing') {
      return (
        <VerdictCard
          state="unknown"
          badge="Unknown registry"
          title="Registry not found"
          body="This label points to a certification registry that does not exist on the network. Treat the label as unverified, and ask the seller where it came from."
          kicker={source.toUpperCase()}
        >
          {productBlock}
        </VerdictCard>
      );
    }
    if (load.kind === 'failed') {
      return (
        <Alert
          tone="bad"
          title="The network could not be reached"
          action={
            <button type="button" className="button button-secondary button-small" onClick={retry}>
              <RefreshCw size={14} aria-hidden="true" /> Try again
            </button>
          }
        >
          Nothing was checked, so this is not a verdict on the product. Check your connection and try again.
          <details className="public-detail">
            <summary>Technical detail</summary>
            <code>{load.message}</code>
          </details>
        </Alert>
      );
    }

    const r = load.result;
    const kicker = `CHECKED ${load.at} UTC · ${source.toUpperCase()}`;
    const unrecognised = !!contract && issuerStanding(r.issuer).kind === 'unrecognised';
    const copy = verdictCopy(r);
    const state: CertState = unrecognised ? 'revoked' : copy.state;
    return (
      <VerdictCard
        state={state}
        badge={unrecognised ? 'Unrecognised issuer' : STATE_LABEL[copy.state]}
        title={unrecognised ? 'Unrecognised registry' : copy.title}
        body={
          unrecognised
            ? 'This label was issued on a registry that is not one of the certification bodies this app recognises. Anyone can run a registry, so treat the label as unverified, whatever it claims.'
            : copy.body
        }
        kicker={kicker}
      >
        {productBlock}
        <div className="public-facts">
          <div>
            <span>STATUS</span>
            <b className={`public-fact-${copy.state}`}>
              <i aria-hidden="true" />
              {STATE_LABEL[copy.state]}
            </b>
          </div>
          <div>
            <span>{copy.state === 'expired' ? 'EXPIRED ON' : 'VALID UNTIL'}</span>
            <b>{copy.state === 'certified' || copy.state === 'expired' ? fmtDate(r.expiresAt) : 'Not valid'}</b>
          </div>
          <IssuerFact issuer={r.issuer} demo={!contract} />
        </div>
        <div className="public-privacy">
          <div className="public-lock" aria-hidden="true">
            <LockKeyhole size={17} />
          </div>
          <div>
            <b>The recipe is not shown, and never was published</b>
            <p>
              The auditor reviewed the recipe and the suppliers off chain. The ledger holds only a commitment to what it
              saw, so this page cannot show them, and neither can anyone else.
            </p>
          </div>
        </div>
        <div className="public-proof-meta">
          <span>
            <Fingerprint size={14} aria-hidden="true" /> Issuer key{' '}
            <code title={hex(r.issuer)}>{middle(hex(r.issuer), 6, 7)}</code>
          </span>
          {contract ? (
            <span>
              Contract <code title={contract}>{middle(contract, 6, 6)}</code>
            </span>
          ) : null}
          <button type="button" className="text-button" onClick={retry}>
            <RefreshCw size={13} aria-hidden="true" /> Check again
          </button>
        </div>
      </VerdictCard>
    );
  };

  return (
    <div className="public-page">
      <header className="public-nav">
        <Brand kicker="PUBLIC VERIFICATION" href={null} />
        <span className="public-demo-tag">
          <span className={`pulse-dot${contract ? ' pulse-preview' : ''}`} aria-hidden="true" />{' '}
          {contract ? 'MIDNIGHT PREVIEW' : 'SIMULATOR'}
        </span>
      </header>

      <main className="public-main">
        <div className="public-backline">
          <a href="#/">
            <ArrowLeft size={14} aria-hidden="true" /> Open the registry console
          </a>
          <span>PUBLIC CHECK</span>
        </div>

        {!productId ? (
          <VerdictCard
            state="unknown"
            badge="Unreadable link"
            title="This link is incomplete or damaged"
            body="A verification link names one product and the registry that certifies it. Scan the code on the label again, or ask the seller for the link. Until then, treat the label as unverified."
            kicker="HALALPROOF · CERTIFICATE STATUS"
          />
        ) : (
          <>
            {!contract ? (
              <div className="public-disclaimer" role="note">
                <Shield size={15} aria-hidden="true" />
                <span>
                  <b>Demo registry.</b> This link reads a simulator running in this browser, with sample data. It is not
                  a certificate. Real labels name a registry on the Midnight network.
                </span>
              </div>
            ) : null}

            {labelCheck === 'mismatch' && label ? (
              <Alert tone="warn" title="The name on this label does not match the product">
                The link says “{label.name}” by {label.maker}, but that name does not belong to the product id it points
                to. Treat the label as unverified, whatever the result below.
              </Alert>
            ) : null}

            {verdict()}

            {load.kind === 'done' ? (
              <section className="public-explainer" aria-labelledby="proof-title">
                <h2 id="proof-title">What this check tells you</h2>
                <ul>
                  <li>
                    <Globe size={16} aria-hidden="true" />
                    <span>
                      Whether an independent auditor’s attestation for this product is in force right now, and until
                      when. The answer comes from the contract’s own <code>checkCertification</code> circuit, run on the
                      public ledger.
                    </span>
                  </li>
                  <li>
                    <LockKeyhole size={16} aria-hidden="true" />
                    <span>
                      Nothing about the recipe, the suppliers or the quantities. Those never leave the manufacturer’s
                      device.
                    </span>
                  </li>
                  <li>
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>
                      Who issued it. A certificate is only as good as the registry behind it, so compare the issuer with
                      the certification body you expect.
                    </span>
                  </li>
                </ul>
              </section>
            ) : null}
          </>
        )}

        <footer className="public-footer">
          <span>
            HalalProof <span aria-hidden="true">·</span> Privacy-preserving halal certification on Midnight
          </span>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            Source on GitHub <ExternalLink size={12} aria-hidden="true" />
          </a>
        </footer>
      </main>
    </div>
  );
}

/** Who issued the reading: a pinned certification body by name, otherwise the registry key to compare. */
function IssuerFact({ issuer, demo }: { readonly issuer: Uint8Array; readonly demo: boolean }) {
  const standing = issuerStanding(issuer);
  const key = hex(issuer);
  return (
    <div>
      <span>ISSUED BY</span>
      <b>
        {demo ? (
          'Demo registry in this browser'
        ) : standing.kind === 'trusted' ? (
          standing.name
        ) : (
          <code title={key}>registry {middle(key, 6, 6)}</code>
        )}
      </b>
      {!demo && standing.kind !== 'trusted' ? (
        <small className="public-hint">
          {standing.kind === 'unrecognised'
            ? 'Not a certification body this app recognises.'
            : 'Compare this key with the one your certification body publishes.'}
        </small>
      ) : null}
    </div>
  );
}
