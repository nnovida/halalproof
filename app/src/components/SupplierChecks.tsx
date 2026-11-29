// Supplier challenges: the manufacturer commits each flag once, a verifier asks
// about one supplier under a fresh nonce and reads back a single yes or no.
import type { DemoProduct } from '../demo';
import { IconBolt, IconCheck, IconInfo, IconSpinner } from '../icons';
import { Badge } from './primitives';

export type Answer = { readonly nonce: string; readonly approved: boolean; readonly at: string };

export function SupplierChecks({
  product,
  answers,
  isCommitted,
  canCheck,
  canCommit,
  locked,
  reason,
  busy,
  busyLabel,
  onCommit,
  onCheck,
}: {
  readonly product: DemoProduct;
  /** By supplier index, this session's answers for the product. */
  readonly answers: Readonly<Record<number, Answer>>;
  readonly isCommitted: (supplierIndex: number) => boolean;
  /** Checks need a certificate in force. */
  readonly canCheck: boolean;
  /** Flags can be committed only before the product is certified. */
  readonly canCommit: boolean;
  /** A call is in flight, on this product or another. */
  readonly locked: boolean;
  /** Why checks are closed, when they are. */
  readonly reason: string | null;
  /** The action in flight on this product ("check-0", "commit-1"), if any. */
  readonly busy: string | null;
  readonly busyLabel: (fallback: string) => string;
  readonly onCommit: (supplierIndex: number) => void;
  readonly onCheck: (supplierIndex: number) => void;
}) {
  return (
    <section className="card" aria-labelledby="suppliers-title">
      <div className="card__head">
        <div>
          <h2 className="card__title" id="suppliers-title">
            Supplier checks
          </h2>
          <p className="card__desc">
            Ask whether one supplier is approved. The manufacturer proves the answer against the certified manifest;
            only a yes or no is published, under a fresh nonce.
          </p>
        </div>
      </div>

      {reason ? (
        <div className="alert alert--info">
          <IconInfo size={18} />
          <p className="alert__body">{reason}</p>
        </div>
      ) : null}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Supplier</th>
              <th scope="col">Flag committed</th>
              <th scope="col">Result</th>
              <th scope="col">
                <span className="visually-hidden">Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {product.suppliers.map((s, i) => {
              const a = answers[i];
              const committed = isCommitted(i);
              const checkKey = `check-${i}`;
              const commitKey = `commit-${i}`;
              return (
                <tr key={s.label}>
                  <th scope="row" className="table__name">
                    {s.label}
                  </th>
                  <td data-label="Flag committed">
                    {committed ? (
                      <span className="inline-state inline-state--ok">
                        <IconCheck size={15} />
                        On ledger
                      </span>
                    ) : !canCommit ? (
                      <span
                        className="muted"
                        title="Flags are fixed once the product is certified. A manifest rotation opens fresh slots."
                      >
                        Not committed (locked)
                      </span>
                    ) : (
                      <span className="inline-state inline-state--action">
                        Missing
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          disabled={locked}
                          onClick={() => onCommit(i)}
                          title="As the manufacturer, commit this supplier's approval flag. It cannot change for this manifest afterwards."
                        >
                          {busy === commitKey ? <IconSpinner size={14} /> : <IconBolt size={14} />}
                          {busy === commitKey ? busyLabel('Committing…') : 'Commit flag'}
                        </button>
                      </span>
                    )}
                  </td>
                  <td data-label="Result">
                    {a ? (
                      <span className="result">
                        <Badge tone={a.approved ? 'ok' : 'bad'}>{a.approved ? 'Approved' : 'Rejected'}</Badge>
                        <span className="result__meta">
                          nonce <code>{a.nonce}</code>
                        </span>
                      </span>
                    ) : (
                      <span className="muted">Not checked</span>
                    )}
                  </td>
                  <td className="table__action">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={locked || !canCheck || !committed}
                      onClick={() => onCheck(i)}
                      title={!committed ? 'Commit the supplier’s flag first.' : undefined}
                    >
                      {busy === checkKey ? <IconSpinner size={14} /> : <IconBolt size={14} />}
                      {busy === checkKey ? busyLabel('Proving…') : a ? 'Check again' : 'Run check'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
