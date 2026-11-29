// The code printed on the label: a link to the product's public verification
// page, which reads the ledger with no wallet and no account.
import { type LabelName, absoluteLink, verifyHash } from '../lib/route';
import { CopyButton, type Notify } from './primitives';
import { QrCode } from './QrCode';

export function PublicLinkCard({
  productId,
  productName,
  label = null,
  contract,
  onCopied,
}: {
  readonly productId: Uint8Array;
  readonly productName: string;
  /** For a product added after setup: the name the link carries, which the public page checks against the id. */
  readonly label?: LabelName | null;
  /** The Preview contract, or null for the simulator in this tab. */
  readonly contract: string | null;
  readonly onCopied: Notify;
}) {
  const hash = verifyHash(productId, contract, label);
  const link = absoluteLink(hash);
  return (
    <section className="card share" aria-labelledby="share-title">
      <div className="card__head">
        <div>
          <h2 className="card__title" id="share-title">
            Label code
          </h2>
          <p className="card__desc">
            Print it on the packaging. A scan shows the certificate status, read from the ledger with no wallet or
            account.
          </p>
        </div>
      </div>
      <div className="share__body">
        <QrCode value={link} size={112} label={`QR code linking to the public verification page for ${productName}`} />
        <div className="share__text">
          <div className="share__link">
            <code title={link}>{link}</code>
            <CopyButton value={link} label="Verification link" onCopied={onCopied} />
          </div>
          <a className="btn btn--secondary btn--sm share__open" href={hash}>
            Open the public page
          </a>
          <p className="share__note">
            {contract
              ? 'Works from any phone for as long as the contract is on Preview.'
              : 'Simulator mode: the page reads this tab’s simulator, so open it here.'}
          </p>
        </div>
      </div>
    </section>
  );
}
