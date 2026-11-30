// The console's modals: registering a product, the auditor's two actions,
// the label code, the privacy model and a fresh Preview deployment.
import { type FormEvent, useId, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  ExternalLink,
  FileCheck2,
  FilePlus2,
  Fingerprint,
  LockKeyhole,
  Plus,
  QrCode as QrIcon,
  ScanLine,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { DAY_SECONDS, VALIDITY_DAYS, fmtDate, nowSeconds, shortAddress } from '../lib/format';
import { LIMITS, type ProductDraft, draftProblem } from '../lib/product';
import { absoluteLink } from '../lib/route';
import { type ProductView, publicHash } from './Products';
import { QrCode } from './QrCode';
import { CopyButton, Modal, type Notify, Spinner } from './ui';

// ---------------------------------------------------------------------------
// Register a product

type SupplierRow = { readonly key: number; readonly label: string; readonly approved: boolean };

export function RegisterModal({
  onRegister,
  onClose,
  onChain,
  progress,
}: {
  /** Registers the draft; throws with a reason the form shows. */
  readonly onRegister: (draft: ProductDraft) => Promise<void>;
  readonly onClose: () => void;
  /** True when registering is a Preview transaction approved in 1AM. */
  readonly onChain: boolean;
  /** What the call in flight is doing, for the submit button. */
  readonly progress: string | null;
}) {
  const id = useId();
  const [name, setName] = useState('');
  const [maker, setMaker] = useState('');
  const [rows, setRows] = useState<SupplierRow[]>([{ key: 0, label: '', approved: true }]);
  const [nextKey, setNextKey] = useState(1);
  const [recipe, setRecipe] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const draft: ProductDraft = {
    name,
    maker,
    suppliers: rows.map((r) => ({ label: r.label, approved: r.approved })),
    recipe: recipe.split('\n'),
  };

  // Any edit retires the last complaint; submitting checks again.
  const edited =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      setError(null);
      set(v);
    };
  const setRow = (key: number, change: Partial<SupplierRow>) => {
    setError(null);
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...change } : r)));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const problem = draftProblem(draft);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSending(true);
    try {
      await onRegister(draft);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setSending(false);
    }
  };

  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose} wide locked={sending}>
      <div className="modal-symbol" aria-hidden="true">
        <FilePlus2 size={20} />
      </div>
      <span className="modal-eyebrow">REGISTRY AUTHORITY · NEW PRODUCT</span>
      <h2 id={`${id}-title`}>Register product</h2>
      <p className="modal-intro">
        The product is assigned to this registry’s auditor and manufacturer. The supplier list and recipe stay on this
        device{onChain ? ', encrypted with the manufacturer’s key' : ''}; the ledger gets only a Merkle root and a
        salted commitment.
      </p>
      <form className="register-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <label>
            <span className="field-label">
              Product name <span aria-hidden="true">*</span>
            </span>
            <input
              value={name}
              onChange={(e) => edited(setName)(e.target.value)}
              maxLength={LIMITS.name}
              autoComplete="off"
              placeholder="e.g. Rendang Daging"
              required
              autoFocus
            />
          </label>
          <label>
            <span className="field-label">
              Manufacturer <span aria-hidden="true">*</span>
            </span>
            <input
              value={maker}
              onChange={(e) => edited(setMaker)(e.target.value)}
              maxLength={LIMITS.maker}
              autoComplete="off"
              placeholder="Company or brand"
              required
            />
          </label>
        </div>

        <fieldset className="supplier-fieldset">
          <legend>Suppliers, with the manufacturer’s approval flag for each</legend>
          <ul className="supplier-inputs">
            {rows.map((r, i) => (
              <li key={r.key} className="supplier-input-row">
                <label className="visually-hidden" htmlFor={`${id}-s${r.key}`}>
                  Supplier {i + 1}
                </label>
                <input
                  id={`${id}-s${r.key}`}
                  className="supplier-name-input"
                  value={r.label}
                  placeholder={`Supplier ${i + 1}`}
                  onChange={(e) => setRow(r.key, { label: e.target.value })}
                  maxLength={LIMITS.supplier}
                  autoComplete="off"
                />
                <label className="flag-toggle">
                  <input
                    type="checkbox"
                    checked={r.approved}
                    onChange={(e) => setRow(r.key, { approved: e.target.checked })}
                  />
                  Approved
                </label>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
                  disabled={rows.length === 1}
                  aria-label={`Remove supplier ${i + 1}`}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setRows((prev) => [...prev, { key: nextKey, label: '', approved: true }]);
              setNextKey((k) => k + 1);
            }}
            disabled={rows.length >= LIMITS.suppliers}
          >
            <Plus size={14} aria-hidden="true" /> Add a supplier
          </button>
        </fieldset>

        <label>
          <span className="field-label">
            Recipe lines <small>· optional, one per line, never published</small>
          </span>
          <textarea
            value={recipe}
            onChange={(e) => edited(setRecipe)(e.target.value)}
            rows={3}
            placeholder={'Beef 70%\nTapioca starch\nGarlic, salt, pepper'}
          />
        </label>

        <div className="form-privacy">
          <LockKeyhole size={15} aria-hidden="true" />
          <span>
            Each recipe line is hashed with a random blinding value before it enters the manifest, so nobody can rebuild
            the public root from guessed ingredients or supplier names.
          </span>
        </div>

        {error ? (
          <p className="form-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" /> {error}
          </p>
        ) : null}

        <div className="modal-actions">
          <button type="button" className="button button-secondary" onClick={onClose} disabled={sending}>
            Cancel
          </button>
          <button type="submit" className="button button-primary" disabled={sending}>
            {sending ? <Spinner /> : <Plus size={15} aria-hidden="true" />}
            {sending ? (progress ?? 'Registering…') : onChain ? 'Register on Preview' : 'Register product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// The auditor's attestation

function ChainNote({ onChain }: { readonly onChain: boolean }) {
  return (
    <div className="form-privacy">
      <Fingerprint size={15} aria-hidden="true" />
      <span>
        {onChain
          ? 'This is a Preview transaction: 1AM shows it for your approval and pays the fee in DUST.'
          : 'Runs in the Midnight simulator in this tab, with the same circuits. No transaction is sent.'}
      </span>
    </div>
  );
}

export function AttestModal({
  view,
  onChain,
  onConfirm,
  onClose,
}: {
  readonly view: ProductView;
  readonly onChain: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}) {
  const id = useId();
  const renew = view.state !== 'pending';
  const until = fmtDate(nowSeconds() + VALIDITY_DAYS * DAY_SECONDS);
  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose}>
      <div className="modal-symbol modal-symbol-green" aria-hidden="true">
        <BadgeCheck size={20} />
      </div>
      <span className="modal-eyebrow">ASSIGNED AUDITOR · ATTESTATION</span>
      <h2 id={`${id}-title`}>{renew ? 'Renew the certificate?' : 'Attest this product?'}</h2>
      <p className="modal-intro">
        The circuit proves that you, the auditor assigned to <b>{view.product.name}</b>, hold the manifest behind the
        commitment the registry recorded. The certificate is then in force for {VALIDITY_DAYS} days.
      </p>
      <dl className="confirm-summary">
        <dt>PRODUCT</dt>
        <dd>{view.product.name}</dd>
        <dt>PRIVATE MANIFEST</dt>
        <dd>{view.product.entryCount} entries, never published</dd>
        <dt>VALID UNTIL</dt>
        <dd>{until}</dd>
      </dl>
      <ChainNote onChain={onChain} />
      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            onClose();
            onConfirm();
          }}
        >
          <Check size={15} aria-hidden="true" /> {renew ? 'Renew attestation' : 'Attest as auditor'}
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Revocation: permanent

export function RevokeModal({
  view,
  onChain,
  onConfirm,
  onClose,
}: {
  readonly view: ProductView;
  readonly onChain: boolean;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}) {
  const id = useId();
  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose}>
      <div className="modal-symbol modal-symbol-red" aria-hidden="true">
        <ShieldAlert size={20} />
      </div>
      <span className="modal-eyebrow modal-eyebrow-red">PERMANENT ACTION</span>
      <h2 id={`${id}-title`}>Revoke the certificate for {view.product.name}?</h2>
      <p className="modal-intro">
        Every scan returns not valid immediately, and the contract does not allow a revoked certificate to be attested
        again. This cannot be undone.
      </p>
      <ChainNote onChain={onChain} />
      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onClose} autoFocus>
          Keep certificate
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={() => {
            onClose();
            onConfirm();
          }}
        >
          <ShieldAlert size={15} aria-hidden="true" /> Revoke certificate
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// The label code, large

export function QrModal({
  view,
  contract,
  onClose,
  onCopied,
}: {
  readonly view: ProductView;
  readonly contract: string | null;
  readonly onClose: () => void;
  readonly onCopied: Notify;
}) {
  const id = useId();
  const hash = publicHash(view, contract);
  const link = absoluteLink(hash);
  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose}>
      <div className="modal-symbol modal-symbol-green" aria-hidden="true">
        <QrIcon size={20} />
      </div>
      <span className="modal-eyebrow">PUBLIC VERIFICATION LABEL</span>
      <h2 id={`${id}-title`}>Label code</h2>
      <p className="modal-intro">
        Anyone who scans it sees whether the certificate is in force, read from the ledger with no wallet or account.
        {contract ? '' : ' Simulator mode: the page reads this tab’s simulator, so open it here.'}
      </p>
      <div className="qr-display">
        <QrCode
          value={link}
          size={190}
          label={`QR code linking to the public verification page for ${view.product.name}`}
        />
        <b>{view.product.name}</b>
        <span>
          {view.product.maker} · {contract ? 'Midnight Preview' : 'Midnight simulator'}
        </span>
      </div>
      <div className="copy-url">
        <code title={link}>{link}</code>
        <CopyButton value={link} label="Verification link" onCopied={onCopied} />
      </div>
      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onClose}>
          Close
        </button>
        <a className="button button-primary" href={hash} onClick={onClose}>
          <ExternalLink size={15} aria-hidden="true" /> Open the public page
        </a>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// How it works and what stays private

const STEPS = [
  {
    Icon: FilePlus2,
    title: 'Register',
    text: 'The certification body records the product with its manifest root, a salted commitment, the assigned auditor and the manufacturer.',
  },
  {
    Icon: LockKeyhole,
    title: 'Commit suppliers',
    text: 'Before certification, the manufacturer commits each supplier’s approval flag, once. From then on it cannot be changed.',
  },
  {
    Icon: FileCheck2,
    title: 'Attest',
    text: 'The auditor proves it holds the opening of the manifest commitment, and sets an expiry.',
  },
  {
    Icon: ScanLine,
    title: 'Verify',
    text: 'Anyone scans the label, or challenges one supplier, and receives a single yes or no.',
  },
] as const;

export function PrivacyModal({ onClose }: { readonly onClose: () => void }) {
  const id = useId();
  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose} wide>
      <div className="modal-symbol modal-symbol-green" aria-hidden="true">
        <LockKeyhole size={20} />
      </div>
      <span className="modal-eyebrow">HOW IT WORKS</span>
      <h2 id={`${id}-title`}>Prove it without revealing the recipe</h2>
      <p className="modal-intro">
        Four roles share one Compact contract. For each product the ledger keeps two hashes, two role keys, the status
        and expiry, salted supplier flags, and the yes or no answers someone asked for. The recipe and the supplier
        names are never written on chain.
      </p>
      <ol className="privacy-explainer">
        {STEPS.map(({ Icon, title, text }) => (
          <li key={title}>
            <span className="explainer-icon" aria-hidden="true">
              <Icon size={16} />
            </span>
            <div>
              <b>{title}</b>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="modal-actions">
        <button type="button" className="button button-primary" onClick={onClose} autoFocus>
          Got it
        </button>
      </div>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// A fresh Preview deployment

export function RedeployModal({
  contract,
  onConfirm,
  onClose,
}: {
  readonly contract: string;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}) {
  const id = useId();
  return (
    <Modal labelledBy={`${id}-title`} onClose={onClose}>
      <div className="modal-symbol modal-symbol-red" aria-hidden="true">
        <AlertCircle size={20} />
      </div>
      <span className="modal-eyebrow modal-eyebrow-red">PREVIEW TESTNET</span>
      <h2 id={`${id}-title`}>Deploy a new contract?</h2>
      <p className="modal-intro">
        This browser stops managing contract <code>{shortAddress(contract)}</code>. Labels printed for it keep resolving
        and its certificates stay as they are, but you will no longer be able to attest or revoke them from here. Copy
        the contract address from the sidebar first if you may need it.
      </p>
      <div className="modal-actions">
        <button type="button" className="button button-secondary" onClick={onClose} autoFocus>
          Cancel
        </button>
        <button
          type="button"
          className="button button-danger"
          onClick={() => {
            onClose();
            onConfirm();
          }}
        >
          Forget it and deploy new
        </button>
      </div>
    </Modal>
  );
}
