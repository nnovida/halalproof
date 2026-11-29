import type { ReactNode } from 'react';
import type { Ledger } from '@contract/simulator';
import type { TxRef } from '../demo';
import { IconExternal } from '../icons';
import { explorerTxUrl } from '../lib/explorer';
import { shortTx, type Tone } from '../lib/format';

export type Role = 'Registry' | 'Auditor' | 'Manufacturer' | 'Verifier';

export type ActivityEntry = {
  readonly id: number;
  readonly at: string;
  readonly role: Role;
  readonly text: string;
  readonly tone: Tone;
  /** The transaction behind the entry, when the call went on chain. */
  readonly tx: TxRef;
};

export function ActivityRail({
  ledger,
  activity,
  note,
  children,
}: {
  readonly ledger: Ledger | null;
  readonly activity: readonly ActivityEntry[];
  readonly note: ReactNode;
  /** Extra sections between the totals and the activity log. */
  readonly children?: ReactNode;
}) {
  const stat = (v: bigint | undefined) => (v === undefined ? '–' : String(v));
  return (
    <aside className="rail" aria-label="Ledger totals and activity">
      <div className="rail__inner">
        <section className="rail__section" aria-labelledby="totals-title">
          <h2 className="rail__title" id="totals-title">
            Ledger totals
          </h2>
          <dl className="stats">
            <div className="stat">
              <dt>Products</dt>
              <dd>{stat(ledger?.registeredProducts)}</dd>
            </div>
            <div className="stat">
              <dt>Attestations</dt>
              <dd>{stat(ledger?.attestations)}</dd>
            </div>
            <div className="stat">
              <dt>Revocations</dt>
              <dd>{stat(ledger?.revocations)}</dd>
            </div>
            <div className="stat">
              <dt>Answers</dt>
              <dd>{stat(ledger?.publishedAnswers.size())}</dd>
            </div>
          </dl>
        </section>

        {children}

        <section className="rail__section" aria-labelledby="activity-title">
          <h2 className="rail__title" id="activity-title">
            Activity
          </h2>
          {activity.length === 0 ? (
            <p className="rail__empty">
              No calls yet on this backend. Attest or revoke a product, or run a supplier check, and each contract call
              is listed here.
            </p>
          ) : (
            <ol className="activity">
              {activity.map((t) => (
                <li key={t.id} className={`activity__item activity__item--${t.tone}`}>
                  <span className="activity__role">{t.role}</span>
                  <span className="activity__text">{t.text}</span>
                  {t.tx ? (
                    <a className="activity__tx" href={explorerTxUrl(t.tx.hash)} target="_blank" rel="noreferrer">
                      tx {shortTx(t.tx.hash)} · block {t.tx.block}
                      <IconExternal size={12} />
                      <span className="visually-hidden">(opens Midnight Explorer)</span>
                    </a>
                  ) : null}
                  <time className="activity__time">{t.at} UTC</time>
                </li>
              ))}
            </ol>
          )}
        </section>

        <p className="rail__note">{note}</p>
      </div>
    </aside>
  );
}
