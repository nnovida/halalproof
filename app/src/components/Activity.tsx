// The log of contract calls made from this browser, per backend: a short
// list on the overview and a filterable page of its own.
import { useState } from 'react';
import {
  BadgeCheck,
  ClipboardCheck,
  ExternalLink,
  FilePlus2,
  LockKeyhole,
  ShieldAlert,
  type LucideIcon,
} from 'lucide-react';
import type { TxRef } from '../demo';
import { explorerTxUrl } from '../lib/explorer';
import { clock, shortTx, type Tone } from '../lib/format';

export type Role = 'Registry' | 'Auditor' | 'Manufacturer' | 'Verifier';
export type ActivityKind = 'register' | 'commit' | 'attest' | 'revoke' | 'check';

export type ActivityEntry = {
  readonly id: number;
  readonly at: Date;
  readonly kind: ActivityKind;
  readonly role: Role;
  readonly title: string;
  readonly detail: string;
  readonly tone: Tone;
  /** The transaction behind the entry, when the call went on chain. */
  readonly tx: TxRef;
};

const ICON: Record<ActivityKind, { readonly Icon: LucideIcon; readonly className: string }> = {
  register: { Icon: FilePlus2, className: 'act-blue' },
  commit: { Icon: LockKeyhole, className: 'act-blue' },
  attest: { Icon: BadgeCheck, className: 'act-green' },
  revoke: { Icon: ShieldAlert, className: 'act-red' },
  check: { Icon: ClipboardCheck, className: 'act-sand' },
};

export function timeAgo(at: Date, now = Date.now()): string {
  const minutes = Math.floor((now - at.getTime()) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours} hr ago` : `${Math.floor(hours / 24)} days ago`;
}

export function ActivityItem({ entry }: { readonly entry: ActivityEntry }) {
  const { Icon, className } = ICON[entry.kind];
  return (
    <li className="activity-item">
      <span className={`activity-icon ${className}`} aria-hidden="true">
        <Icon size={15} />
      </span>
      <div className="activity-copy">
        <b>{entry.title}</b>
        <p>
          {entry.role} <span aria-hidden="true">·</span> {entry.detail}
        </p>
        <small>
          <time dateTime={entry.at.toISOString()} title={`${clock(entry.at)} UTC`}>
            {timeAgo(entry.at)}
          </time>
          {entry.tx ? (
            <>
              {' · '}
              <a className="tx-link" href={explorerTxUrl(entry.tx.hash)} target="_blank" rel="noreferrer">
                tx {shortTx(entry.tx.hash)} · block {entry.tx.block}
                <ExternalLink size={11} aria-hidden="true" />
                <span className="visually-hidden">(opens Midnight Explorer)</span>
              </a>
            </>
          ) : null}
        </small>
      </div>
    </li>
  );
}

export function ActivityList({
  entries,
  empty,
}: {
  readonly entries: readonly ActivityEntry[];
  readonly empty: string;
}) {
  if (!entries.length) return <p className="empty-state">{empty}</p>;
  return (
    <ol className="activity-list">
      {entries.map((e) => (
        <ActivityItem key={e.id} entry={e} />
      ))}
    </ol>
  );
}

const FILTERS: readonly (readonly [string, ActivityKind | null])[] = [
  ['All', null],
  ['Registration', 'register'],
  ['Supplier flags', 'commit'],
  ['Attestation', 'attest'],
  ['Revocation', 'revoke'],
  ['Checks', 'check'],
];

export function ActivityPage({
  entries,
  onChain,
}: {
  readonly entries: readonly ActivityEntry[];
  /** Calls on this backend are Preview transactions. */
  readonly onChain: boolean;
}) {
  const [filter, setFilter] = useState<ActivityKind | null>(null);
  const visible = filter ? entries.filter((e) => e.kind === filter) : entries;
  const auditor = entries.filter((e) => e.kind === 'attest' || e.kind === 'revoke').length;
  return (
    <div className="section-page-stack">
      <div className="activity-summary-row">
        <div className="panel">
          <span>CONTRACT CALLS</span>
          <b>{entries.length}</b>
          <small>made from this browser, this session</small>
        </div>
        <div className="panel">
          <span>{onChain ? 'PREVIEW TRANSACTIONS' : 'SUPPLIER CHECKS'}</span>
          <b>{onChain ? entries.filter((e) => e.tx).length : entries.filter((e) => e.kind === 'check').length}</b>
          <small>{onChain ? 'each one links to Midnight Explorer' : 'answered with a fresh nonce each'}</small>
        </div>
        <div className="panel">
          <span>AUDITOR ACTIONS</span>
          <b>{auditor}</b>
          <small>attestations and revocations</small>
        </div>
      </div>
      <section className="panel full-activity-panel" aria-labelledby="activity-history-title">
        <div className="panel-heading">
          <div>
            <div className="panel-title-line">
              <h2 id="activity-history-title">Activity history</h2>
              <span className="soft-count">{visible.length}</span>
            </div>
            <p>
              {onChain
                ? 'Calls to your contract on the Midnight Preview testnet, newest first.'
                : 'Calls to the contract in the Midnight simulator in this tab, newest first. No transactions are sent.'}
            </p>
          </div>
        </div>
        <div className="activity-filter-row" role="group" aria-label="Filter activity">
          {FILTERS.map(([name, kind]) => (
            <button
              key={name}
              type="button"
              className={filter === kind ? 'activity-filter-active' : ''}
              aria-pressed={filter === kind}
              onClick={() => setFilter(kind)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="full-activity-list">
          <ActivityList
            entries={visible}
            empty={
              entries.length
                ? 'No calls of this kind yet.'
                : 'No calls yet on this backend. Register, attest or revoke a product, or run a supplier check, and each contract call is listed here.'
            }
          />
        </div>
      </section>
    </div>
  );
}
