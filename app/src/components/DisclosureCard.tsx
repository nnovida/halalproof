// What the ledger holds about the product, and what never leaves the
// manufacturer's device.
import { hex } from '@contract/witnesses';
import type { ProductRecord } from '@contract/managed/halalproof/contract/index.js';
import { IconGlobe, IconLock } from '../icons';
import { Hash, Redacted, type Notify } from './primitives';

const PRIVATE = [
  ['Recipe', '7rem'],
  ['Supplier list', '8.5rem'],
  ['Quantities', '5rem'],
  ['Manifest digest and salts', '6rem'],
] as const;

export function DisclosureCard({
  record,
  answersShown,
  onCopied,
}: {
  readonly record: ProductRecord;
  /** Supplier answers this session published for the product. */
  readonly answersShown: number;
  readonly onCopied: Notify;
}) {
  return (
    <section className="card disclosure-card" aria-labelledby="disclosure-title">
      <div className="card__head">
        <div>
          <h2 className="card__title" id="disclosure-title">
            What is public, what stays private
          </h2>
          <p className="card__desc">
            The ledger keeps two hashes, two role keys and the yes or no answers someone asked for. Nothing else about
            the product is written on-chain.
          </p>
        </div>
      </div>

      <div className="disclosure">
        <div className="disclosure__col">
          <h3 className="disclosure__heading">
            <IconGlobe size={15} />
            On the Midnight ledger
          </h3>
          <dl className="fields">
            <div className="field">
              <dt>Manifest root</dt>
              <dd>
                <Hash value={hex(record.manifestRoot)} label="Manifest root" onCopied={onCopied} />
              </dd>
            </div>
            <div className="field">
              <dt>Manifest commitment</dt>
              <dd>
                <Hash value={hex(record.manifestCommitment)} label="Commitment" onCopied={onCopied} />
              </dd>
            </div>
            <div className="field field--inline">
              <dt>Supplier answers this session</dt>
              <dd>{answersShown}</dd>
            </div>
          </dl>
        </div>

        <div className="disclosure__col disclosure__col--private">
          <h3 className="disclosure__heading">
            <IconLock size={15} />
            On the manufacturer’s device only
          </h3>
          <dl className="fields">
            {PRIVATE.map(([label, width]) => (
              <div className="field field--inline" key={label}>
                <dt>{label}</dt>
                <dd>
                  <Redacted width={width} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="disclosure__note">
            These are private inputs to the zero-knowledge proofs. Supplier slots on the ledger are salted with the
            manufacturer’s secret key, so nobody can test a guessed supplier name against them.
          </p>
        </div>
      </div>
    </section>
  );
}
