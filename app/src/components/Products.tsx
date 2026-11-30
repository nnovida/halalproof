// The product views: the catalogue table, the selected product's detail with
// its tabs, the supplier checks and the label code.
import { useId } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ExternalLink,
  FileCheck2,
  Globe,
  LockKeyhole,
  Package,
  QrCode as QrIcon,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ProductRecord } from '@contract/managed/halalproof/contract/index.js';
import { hex } from '@contract/witnesses';
import type { DemoProduct } from '../demo';
import { daysLeft, fmtDate, shortHex } from '../lib/format';
import { type LabelName, absoluteLink, verifyHash } from '../lib/route';
import { type CertState, type Reading, verdictCopy } from '../lib/verdict';
import { timeAgo } from './Activity';
import { QrCode } from './QrCode';
import { CopyButton, Hash, type Notify, Redacted, Spinner, StatusBadge } from './ui';

/** One product as every view shows it: the manufacturer's side plus its ledger record. */
export type ProductView = {
  readonly product: DemoProduct;
  readonly key: string;
  readonly record: ProductRecord | null;
  readonly reading: Reading;
  readonly state: CertState;
  /** Its colour in lists. */
  readonly tint: string;
};

export type Answer = { readonly nonce: string; readonly approved: boolean; readonly at: Date };

/** Everything the selected product's actions need from the console. */
export type ProductControls = {
  /** The action in flight on this product ("attest", "check-0"…), if any. */
  readonly busy: string | null;
  /** A call is in flight somewhere: every action waits. */
  readonly locked: boolean;
  readonly busyLabel: (fallback: string) => string;
  /** Flags can be committed only before the product is certified. */
  readonly canCommit: boolean;
  readonly isCommitted: (supplierIndex: number) => boolean;
  /** This session's answers for the product, by supplier index. */
  readonly answers: Readonly<Record<number, Answer>>;
  /** Why supplier checks are closed, when they are. */
  readonly checksClosed: string | null;
  /** The Preview contract, or null for the simulator in this tab. */
  readonly contract: string | null;
  readonly onCommit: (supplierIndex: number) => void;
  readonly onCheck: (supplierIndex: number) => void;
  readonly onAttest: () => void;
  readonly onRevoke: () => void;
  readonly onQr: () => void;
  readonly onCopied: Notify;
};

/** The name a product's label link carries: only products added after setup need it. */
export function labelOf(product: DemoProduct): LabelName | null {
  return product.added ? { name: product.name, maker: product.maker } : null;
}

export function publicHash(view: ProductView, contract: string | null): string {
  return verifyHash(view.product.id, contract, labelOf(view.product));
}

function validUntil(view: ProductView): { readonly value: string; readonly note: string } {
  const { state, reading } = view;
  if (state === 'certified') {
    const left = daysLeft(reading.expiresAt);
    return { value: fmtDate(reading.expiresAt), note: `${left} ${left === 1 ? 'day' : 'days'} remaining` };
  }
  if (state === 'expired') return { value: fmtDate(reading.expiresAt), note: 'Expired: renew as the auditor' };
  if (state === 'revoked') return { value: 'Revoked', note: 'Final: cannot be attested again' };
  return { value: 'Not set', note: 'Needs the auditor’s attestation' };
}

// ---------------------------------------------------------------------------
// The catalogue table

export function ProductTable({
  views,
  selected,
  onSelect,
  onQr,
  empty,
}: {
  readonly views: readonly ProductView[];
  readonly selected: string | null;
  readonly onSelect: (key: string) => void;
  readonly onQr: (key: string) => void;
  readonly empty: string;
}) {
  return (
    <div className="product-table-wrap">
      <table className="product-table">
        <thead>
          <tr>
            <th scope="col">PRODUCT</th>
            <th scope="col">STATUS</th>
            <th scope="col">VALID UNTIL</th>
            <th scope="col">MANIFEST</th>
            <th scope="col">
              <span className="visually-hidden">Label code</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {views.map((v) => {
            const until = validUntil(v);
            const active = v.key === selected;
            return (
              <tr
                key={v.key}
                className={active ? 'row-selected' : undefined}
                aria-current={active ? 'true' : undefined}
                tabIndex={0}
                onClick={() => onSelect(v.key)}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(v.key);
                  }
                }}
              >
                <td>
                  <div className="product-cell">
                    <span className={`product-mini ${v.tint}`} aria-hidden="true">
                      <Package size={17} />
                    </span>
                    <span>
                      <b>{v.product.name}</b>
                      <small>{v.product.maker}</small>
                    </span>
                  </div>
                </td>
                <td>
                  <StatusBadge state={v.state} />
                </td>
                <td>
                  <span className="expiry-cell">
                    {v.state === 'certified' || v.state === 'expired' ? (
                      <>
                        <b>{until.value}</b>
                        <small>{until.note}</small>
                      </>
                    ) : (
                      <span className="muted-cell">{until.value}</span>
                    )}
                  </span>
                </td>
                <td>
                  <span
                    className="manifest-tag"
                    title="Recipe lines and supplier entries, kept on the manufacturer’s device"
                  >
                    <LockKeyhole size={12} aria-hidden="true" />
                    {v.product.entryCount} private
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="row-qr"
                    aria-label={`Label code for ${v.product.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onQr(v.key);
                    }}
                  >
                    <QrIcon size={15} aria-hidden="true" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {views.length === 0 ? <div className="empty-state">{empty}</div> : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The auditor's buttons, shared by the detail panel and the inspector

export function AuditorButtons({
  view,
  controls,
  small = false,
}: {
  readonly view: ProductView;
  readonly controls: ProductControls;
  readonly small?: boolean;
}) {
  const { busy, locked, busyLabel } = controls;
  const size = small ? ' button-small' : '';
  if (view.state === 'revoked') return null;
  return (
    <>
      <button
        type="button"
        className={`button button-danger-ghost${size}`}
        onClick={controls.onRevoke}
        disabled={locked}
      >
        {busy === 'revoke' ? <Spinner /> : <ShieldAlert size={15} aria-hidden="true" />}
        {busy === 'revoke' ? busyLabel('Revoking…') : 'Revoke certificate'}
      </button>
      <button type="button" className={`button button-primary${size}`} onClick={controls.onAttest} disabled={locked}>
        {busy === 'attest' ? <Spinner /> : <FileCheck2 size={15} aria-hidden="true" />}
        {busy === 'attest'
          ? busyLabel('Attesting…')
          : view.state === 'pending'
            ? 'Attest as auditor'
            : 'Renew attestation'}
      </button>
    </>
  );
}

// ---------------------------------------------------------------------------
// The selected product, with its tabs

export type DetailTab = 'overview' | 'suppliers' | 'label' | 'ledger';

const TABS: readonly (readonly [DetailTab, string])[] = [
  ['overview', 'Overview'],
  ['suppliers', 'Supplier checks'],
  ['label', 'Label code'],
  ['ledger', 'On the ledger'],
];

export function ProductDetail({
  view,
  tab,
  onTab,
  controls,
  sourceNote,
}: {
  readonly view: ProductView;
  readonly tab: DetailTab;
  readonly onTab: (tab: DetailTab) => void;
  readonly controls: ProductControls;
  /** Where the reading comes from, for the footer. */
  readonly sourceNote: string;
}) {
  const id = useId();
  const verdict = verdictCopy(view.reading);
  const until = validUntil(view);
  const record = view.record;
  return (
    <section className="panel detail-panel" id="product" tabIndex={-1} aria-labelledby={`${id}-name`}>
      <div className="detail-top">
        <div className={`detail-product-icon ${view.tint}`} aria-hidden="true">
          <Package size={20} />
        </div>
        <div className="detail-heading">
          <div className="detail-kicker">
            SELECTED PRODUCT <span aria-hidden="true">·</span> <code>{shortHex(view.product.id, 8, 4)}</code>
          </div>
          <h2 id={`${id}-name`}>{view.product.name}</h2>
          <p>{view.product.maker}</p>
        </div>
        <StatusBadge state={view.state} />
      </div>

      <div className="detail-tabs" role="tablist" aria-label="Product details">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${id}-tab-${key}`}
            aria-selected={tab === key}
            aria-controls={`${id}-panel`}
            className={tab === key ? 'tab-active' : ''}
            onClick={() => onTab(key)}
          >
            {label}
            {key === 'suppliers' ? <span>{view.product.suppliers.length}</span> : null}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`}>
        {tab === 'overview' ? (
          <div className="detail-body">
            <div className="detail-facts">
              <div className="fact-block">
                <span className="fact-label">{view.state === 'expired' ? 'EXPIRED ON' : 'VALID UNTIL'}</span>
                <strong>{until.value}</strong>
                <small>{until.note}</small>
              </div>
              <div className="fact-block">
                <span className="fact-label">PRIVATE MANIFEST</span>
                <strong>
                  <LockKeyhole size={14} aria-hidden="true" /> {view.product.entryCount} entries
                </strong>
                <small>Kept on the manufacturer’s device</small>
              </div>
              <div className="fact-block">
                <span className="fact-label">ASSIGNED AUDITOR</span>
                <strong>
                  <code title={record ? hex(record.auditor) : undefined}>
                    {record ? shortHex(record.auditor, 6, 4) : '–'}
                  </code>
                </strong>
                <small>Role key on the ledger</small>
              </div>
            </div>
            <div className={`certificate-banner certificate-${verdict.state}`}>
              <div className="certificate-icon" aria-hidden="true">
                {verdict.state === 'certified' ? <ShieldCheck size={18} /> : <AlertCircle size={18} />}
              </div>
              <div>
                <b>{verdict.title}</b>
                <p>{verdict.body}</p>
              </div>
              {view.state === 'pending' || view.state === 'expired' ? (
                <button
                  type="button"
                  className="button button-light"
                  onClick={controls.onAttest}
                  disabled={controls.locked}
                >
                  {view.state === 'pending' ? 'Attest product' : 'Renew attestation'}{' '}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              ) : (
                <a className="button button-light" href={publicHash(view, controls.contract)}>
                  View public page <ArrowRight size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        ) : tab === 'suppliers' ? (
          <SupplierChecks view={view} controls={controls} />
        ) : tab === 'label' ? (
          <LabelPanel view={view} controls={controls} />
        ) : record ? (
          <LedgerPanel record={record} answers={Object.keys(controls.answers).length} onCopied={controls.onCopied} />
        ) : null}
      </div>

      <div className="detail-footer">
        <span>
          <span className="ledger-dot" aria-hidden="true" /> {sourceNote}
        </span>
        <div className="detail-actions" role="group" aria-label="Auditor actions">
          <AuditorButtons view={view} controls={controls} small />
          <button type="button" className="button button-ghost button-small" onClick={controls.onQr}>
            <QrIcon size={15} aria-hidden="true" /> Label code
          </button>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Supplier checks

export function SupplierChecks({ view, controls }: { readonly view: ProductView; readonly controls: ProductControls }) {
  const { product } = view;
  const { busy, locked, busyLabel, answers } = controls;
  const answered = product.suppliers
    .map((s, i) => [s, answers[i]] as const)
    .filter((x): x is readonly [(typeof product.suppliers)[number], Answer] => !!x[1])
    .sort((a, b) => b[1].at.getTime() - a[1].at.getTime());
  return (
    <div className="supplier-area">
      <div className="privacy-callout">
        <div aria-hidden="true">
          <LockKeyhole size={15} />
        </div>
        <p>
          <b>Selective disclosure</b>
          <span>
            Ask whether one supplier is approved. The manufacturer proves the answer against the certified manifest;
            only a yes or no is published, under a fresh nonce.
          </span>
        </p>
        <span className="zk-pill">ZK PROOF</span>
      </div>

      {controls.checksClosed ? (
        <div className="check-blocked" role="note">
          <AlertCircle size={14} aria-hidden="true" /> {controls.checksClosed}
        </div>
      ) : null}

      <div className="supplier-table-head" aria-hidden="true">
        <span>SUPPLIER</span>
        <span>APPROVAL FLAG</span>
        <span>CHECK</span>
      </div>
      <ul className="supplier-list">
        {product.suppliers.map((s, i) => {
          const committed = controls.isCommitted(i);
          const answer = answers[i];
          const checkKey = `check-${i}`;
          const commitKey = `commit-${i}`;
          return (
            <li className="supplier-row" key={s.label}>
              <span className="supplier-identity">
                <span className="supplier-avatar" aria-hidden="true">
                  {s.label
                    .split(/\s+/)
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </span>
                <b>{s.label}</b>
              </span>
              <span className="supplier-flag">
                <span className="visually-hidden">Approval flag: </span>
                {committed ? (
                  <span className="committed-status">
                    <span className="tiny-green" aria-hidden="true" /> On ledger
                  </span>
                ) : !controls.canCommit ? (
                  <span
                    className="committed-status committed-locked"
                    title="Flags are fixed once the product is certified. A manifest rotation opens fresh slots."
                  >
                    Not committed (locked)
                  </span>
                ) : (
                  <button
                    type="button"
                    className="button button-outline button-xs"
                    disabled={locked}
                    onClick={() => controls.onCommit(i)}
                    title="As the manufacturer, commit this supplier’s approval flag. It cannot change for this manifest afterwards."
                  >
                    {busy === commitKey ? <Spinner size={13} /> : <LockKeyhole size={13} aria-hidden="true" />}
                    {busy === commitKey ? busyLabel('Committing…') : 'Commit flag'}
                  </button>
                )}
              </span>
              <button
                type="button"
                className="button button-outline button-xs"
                disabled={locked || !!controls.checksClosed || !committed}
                onClick={() => controls.onCheck(i)}
                title={!committed ? 'Commit the supplier’s flag first.' : undefined}
              >
                {busy === checkKey ? <Spinner size={13} /> : <ScanLine size={13} aria-hidden="true" />}
                {busy === checkKey ? busyLabel('Proving…') : answer ? 'Check again' : 'Run check'}
              </button>
            </li>
          );
        })}
      </ul>

      {answered.length ? (
        <div className="check-result-list">
          <div className="result-heading">
            <b>Answers published this session</b>
            <span>
              {answered.length} {answered.length === 1 ? 'answer' : 'answers'}
            </span>
          </div>
          <ul>
            {answered.map(([s, a]) => (
              <li className="check-result" key={s.label}>
                <span className={a.approved ? 'result-check' : 'result-cross'} aria-hidden="true">
                  {a.approved ? <Check size={12} /> : <X size={12} />}
                </span>
                <div>
                  <b>
                    {s.label}: {a.approved ? 'Approved' : 'Rejected'}
                  </b>
                  <small>
                    Nonce <code>{a.nonce}</code> · {timeAgo(a.at)}
                  </small>
                </div>
                <span className="result-redacted">
                  <LockKeyhole size={12} aria-hidden="true" /> yes or no only
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The label code

export function LabelPanel({ view, controls }: { readonly view: ProductView; readonly controls: ProductControls }) {
  const hash = publicHash(view, controls.contract);
  const link = absoluteLink(hash);
  const until = validUntil(view);
  return (
    <div className="label-area">
      <div className="label-preview">
        <div className="label-preview-head">
          <span>
            <QrIcon size={15} aria-hidden="true" /> HALALPROOF LABEL
          </span>
          <span className="label-demo">{controls.contract ? 'PREVIEW' : 'SIMULATOR'}</span>
        </div>
        <div className="label-preview-content">
          <QrCode
            value={link}
            size={104}
            label={`QR code linking to the public verification page for ${view.product.name}`}
          />
          <div>
            <StatusBadge state={view.state} />
            <h3>{view.product.name}</h3>
            <p>{view.product.maker}</p>
            <span className="label-expiry">
              {view.state === 'certified'
                ? `Valid until ${until.value}`
                : view.state === 'expired'
                  ? `Expired ${until.value}`
                  : view.state === 'revoked'
                    ? 'Revoked · not valid'
                    : 'Not yet valid'}
            </span>
          </div>
        </div>
        <div className="label-preview-footer">
          <span>
            <ShieldCheck size={13} aria-hidden="true" /> Read from the ledger on every scan
          </span>
          <span>HP · {hex(view.product.id).slice(0, 8).toUpperCase()}</span>
        </div>
      </div>
      <div className="label-actions">
        <h3>Public verification</h3>
        <p>
          Print it on the packaging. A scan shows the certificate status, read from the ledger with no wallet or
          account.{' '}
          {controls.contract
            ? 'Works from any phone for as long as the contract is on Preview.'
            : 'Simulator mode: the page reads this tab’s simulator, so open it here.'}
        </p>
        <div className="copy-url">
          <code title={link}>{link}</code>
          <CopyButton value={link} label="Verification link" onCopied={controls.onCopied} />
        </div>
        <a className="button button-primary" href={hash}>
          <ExternalLink size={15} aria-hidden="true" /> Open the public page
        </a>
        <button type="button" className="button button-secondary" onClick={controls.onQr}>
          <QrIcon size={15} aria-hidden="true" /> Enlarge QR code
        </button>
        <div className="privacy-footnote">
          <LockKeyhole size={13} aria-hidden="true" /> The public page never shows the recipe or the supplier list.
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// What the ledger holds, and what it never sees

const PRIVATE = [
  ['Recipe', '7rem'],
  ['Supplier list', '8.5rem'],
  ['Quantities', '5rem'],
  ['Manifest digest and salts', '6rem'],
] as const;

export function LedgerPanel({
  record,
  answers,
  onCopied,
}: {
  readonly record: ProductRecord;
  /** Supplier answers this session published for the product. */
  readonly answers: number;
  readonly onCopied: Notify;
}) {
  return (
    <div className="disclosure">
      <div className="disclosure-col">
        <h3>
          <Globe size={15} aria-hidden="true" /> On the Midnight ledger
        </h3>
        <dl>
          <div>
            <dt>Manifest root</dt>
            <dd>
              <Hash value={hex(record.manifestRoot)} label="Manifest root" onCopied={onCopied} />
            </dd>
          </div>
          <div>
            <dt>Manifest commitment</dt>
            <dd>
              <Hash value={hex(record.manifestCommitment)} label="Manifest commitment" onCopied={onCopied} />
            </dd>
          </div>
          <div>
            <dt>Auditor key</dt>
            <dd>
              <Hash value={hex(record.auditor)} label="Auditor key" onCopied={onCopied} />
            </dd>
          </div>
          <div>
            <dt>Manufacturer key</dt>
            <dd>
              <Hash value={hex(record.manufacturer)} label="Manufacturer key" onCopied={onCopied} />
            </dd>
          </div>
          <div className="disclosure-inline">
            <dt>Supplier answers this session</dt>
            <dd>{answers}</dd>
          </div>
        </dl>
      </div>
      <div className="disclosure-col disclosure-private">
        <h3>
          <LockKeyhole size={15} aria-hidden="true" /> On the manufacturer’s device only
        </h3>
        <dl>
          {PRIVATE.map(([label, width]) => (
            <div className="disclosure-inline" key={label}>
              <dt>{label}</dt>
              <dd>
                <Redacted width={width} />
              </dd>
            </div>
          ))}
        </dl>
        <p>
          These are private inputs to the zero-knowledge proofs. Supplier slots on the ledger are salted with the
          manufacturer’s secret key, so nobody can test a guessed supplier name against them.
        </p>
      </div>
    </div>
  );
}
