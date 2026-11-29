// The page behind the label's QR code. It answers one question — is this
// product certified right now? — from the ledger, for anyone, with no wallet.
import { useCallback, useEffect, useState } from 'react';
import { hex } from '@contract/witnesses';
import { catalogEntry, loadDemo } from './demo';
import { Brand } from './components/TopBar';
import { Verdict } from './components/Verdict';
import { IconAlert, IconArrowLeft, IconGlobe, IconLock, IconSpinner } from './icons';
import { clock, errorText, middle } from './lib/format';
import { issuerStanding } from './lib/issuers';
import { labelMatches } from './lib/product';
import type { LabelName } from './lib/route';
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

  return (
    <div className="public">
      <header className="public__bar">
        <Brand href={null} />
        <span className="public__context">Public verification</span>
      </header>

      <main className="public__main">
        {!productId ? (
          <div className="card public__card" role="alert">
            <div className="public__empty">
              <IconAlert size={22} />
              <h1 className="public__title">This link is incomplete or damaged</h1>
              <p className="public__text">
                A verification link names one product and the registry that certifies it. Scan the code on the label
                again, or ask the seller for the link. Until then, treat the label as unverified.
              </p>
            </div>
          </div>
        ) : (
          <>
            {!contract ? (
              <div className="alert alert--warn public__demo" role="note">
                <IconAlert size={18} />
                <div>
                  <p className="alert__title">Demo registry</p>
                  <p className="alert__body">
                    This link reads a simulator running in this browser, with sample data. It is not a certificate. Real
                    labels name a registry on the Midnight network.
                  </p>
                </div>
              </div>
            ) : null}

            {labelCheck === 'mismatch' && label ? (
              <div className="alert alert--warn" role="alert">
                <IconAlert size={18} />
                <div>
                  <p className="alert__title">The name on this label does not match the product</p>
                  <p className="alert__body">
                    The link says “{label.name}” by {label.maker}, but that name does not belong to the product id it
                    points to. Treat the label as unverified, whatever the result below.
                  </p>
                </div>
              </div>
            ) : null}

            <div className="public__head">
              <p className="public__kicker">Product</p>
              <h1 className="public__title">
                {entry?.name ?? (labelCheck === 'pending' ? 'Checking the label…' : 'Unlisted product')}
              </h1>
              <p className="public__meta">
                {entry ? <span>{entry.maker}</span> : null}
                <code title={hex(productId)}>id {middle(hex(productId), 8, 6)}</code>
              </p>
              {labelCheck === 'match' ? (
                <p className="public__note">
                  The name comes from the label and matches the product id this answer is for.
                </p>
              ) : null}
            </div>

            {load.kind === 'loading' ? (
              <div className="card public__card loading" role="status">
                <IconSpinner size={20} />
                Reading the ledger…
              </div>
            ) : load.kind === 'missing' ? (
              <section className="verdict verdict--bad" aria-labelledby="missing-title" role="alert">
                <div className="verdict__main">
                  <span className="verdict__seal">
                    <IconAlert size={28} />
                  </span>
                  <div>
                    <p className="verdict__kicker">{source}</p>
                    <h2 className="verdict__title" id="missing-title">
                      Registry not found
                    </h2>
                    <p className="verdict__body">
                      This label points to a certification registry that does not exist on the network. Treat the label
                      as unverified, and ask the seller where it came from.
                    </p>
                  </div>
                </div>
              </section>
            ) : load.kind === 'failed' ? (
              <div className="alert alert--bad" role="alert">
                <IconAlert size={18} />
                <div>
                  <p className="alert__title">The network could not be reached</p>
                  <p className="alert__body">
                    Nothing was checked, so this is not a verdict on the product. Check your connection and try again.
                  </p>
                  <details className="public__detail">
                    <summary>Technical detail</summary>
                    <code>{load.message}</code>
                  </details>
                </div>
                <button type="button" className="btn btn--secondary btn--sm" onClick={retry}>
                  Try again
                </button>
              </div>
            ) : (
              <>
                {contract && issuerStanding(load.result.issuer).kind === 'unrecognised' ? (
                  <section className="verdict verdict--bad" aria-labelledby="unrecognised-title" role="alert">
                    <div className="verdict__main">
                      <span className="verdict__seal">
                        <IconAlert size={28} />
                      </span>
                      <div>
                        <p className="verdict__kicker">{`Checked ${load.at} UTC · ${source}`}</p>
                        <h2 className="verdict__title" id="unrecognised-title">
                          Unrecognised registry
                        </h2>
                        <p className="verdict__body">
                          This label was issued on a registry that is not one of the certification bodies this app
                          recognises. Anyone can run a registry, so treat the label as unverified, whatever it claims.
                        </p>
                      </div>
                    </div>
                  </section>
                ) : (
                  <Verdict reading={load.result} kicker={`Checked ${load.at} UTC · ${source}`} />
                )}

                <section className="card public__card" aria-labelledby="proof-title">
                  <h2 className="card__title" id="proof-title">
                    What this check tells you
                  </h2>
                  <ul className="public__list">
                    <li>
                      <IconGlobe size={16} />
                      <span>
                        Whether an independent auditor’s attestation for this product is in force right now, and until
                        when. The answer comes from the contract’s own <code>checkCertification</code> circuit, run on
                        the public ledger.
                      </span>
                    </li>
                    <li>
                      <IconLock size={16} />
                      <span>
                        Nothing about the recipe, the suppliers or the quantities. The auditor reviewed them off-chain;
                        the ledger holds only a commitment to what it saw.
                      </span>
                    </li>
                  </ul>
                  <dl className="public__facts">
                    <div>
                      <dt>Source</dt>
                      <dd>{source}</dd>
                    </div>
                    <IssuerFact issuer={load.result.issuer} demo={!contract} />
                    {contract ? (
                      <div>
                        <dt>Contract</dt>
                        <dd>
                          <code title={contract}>{middle(contract, 10, 8)}</code>
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                  <div className="public__actions">
                    <button type="button" className="btn btn--secondary btn--sm" onClick={retry}>
                      Check again
                    </button>
                  </div>
                </section>
              </>
            )}
          </>
        )}

        <a className="link-btn public__back" href="#/">
          <IconArrowLeft size={14} />
          Open the registry console
        </a>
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
      <dt>Issued by</dt>
      <dd>
        {demo ? (
          'Demo registry in this browser'
        ) : standing.kind === 'trusted' ? (
          standing.name
        ) : (
          <>
            <code title={key}>registry {middle(key, 10, 8)}</code>
            <span className="public__hint">
              {standing.kind === 'unrecognised'
                ? 'Not a certification body this app recognises.'
                : 'Compare this key with the one your certification body publishes.'}
            </span>
          </>
        )}
      </dd>
    </div>
  );
}
