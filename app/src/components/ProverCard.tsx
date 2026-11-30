import { type FormEvent, useId, useState } from 'react';
import { Cpu } from 'lucide-react';
import { errorText } from '../lib/format';
import { DEFAULT_PROOF_SERVER, PROOF_SERVER_IMAGE } from '../lib/prover';
import { Spinner } from './ui';

/**
 * Where this browser's proofs are made. 1AM's own prover refuses the largest
 * proving key (answerSupplierQuery, 172 MB) and sees every witness; a proof
 * server on this machine has no size cap and keeps them local.
 */
export function ProverCard({
  proofServer,
  onChoose,
  disabled,
}: {
  readonly proofServer: string | null;
  readonly onChoose: (url: string | null) => Promise<void>;
  readonly disabled: boolean;
}) {
  const id = useId();
  const [url, setUrl] = useState(proofServer ?? DEFAULT_PROOF_SERVER);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const choose = async (next: string | null) => {
    setError(null);
    setChecking(true);
    try {
      await onChoose(next);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setChecking(false);
    }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void choose(url);
  };

  return (
    <section className="panel prover-panel" aria-labelledby={`${id}-title`}>
      <div className="trust-header">
        <div className="trust-seal" aria-hidden="true">
          <Cpu size={18} />
        </div>
        <div>
          <span className="trust-overline">PROOFS</span>
          <b id={`${id}-title`}>{proofServer ? 'Local proof server' : '1AM’s prover'}</b>
          <small>{proofServer ? <code>{proofServer}</code> : 'Proves inside the wallet'}</small>
        </div>
      </div>
      <div className="prover-body">
        {proofServer ? (
          <>
            <p>The proof server makes every proof; 1AM balances, signs and submits.</p>
            <button
              type="button"
              className="text-button"
              onClick={() => void choose(null)}
              disabled={disabled || checking}
            >
              Use 1AM’s prover instead
            </button>
          </>
        ) : (
          <>
            <p>
              1AM’s prover refuses the largest proving key (answering a supplier check), and it sees the keys and flags
              it proves over. A proof server on this machine has neither problem:
            </p>
            <pre className="prover-cmd">docker run -p 6300:6300 {PROOF_SERVER_IMAGE}</pre>
            <form className="prover-form" onSubmit={submit}>
              <label className="visually-hidden" htmlFor={`${id}-url`}>
                Proof server URL
              </label>
              <input
                id={`${id}-url`}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                spellCheck={false}
                autoComplete="off"
                inputMode="url"
                aria-describedby={error ? `${id}-error` : undefined}
                aria-invalid={error ? true : undefined}
              />
              <button type="submit" className="button button-secondary button-small" disabled={disabled || checking}>
                {checking ? <Spinner size={13} /> : null}
                Use
              </button>
            </form>
          </>
        )}
        {error ? (
          <p className="prover-error" id={`${id}-error`} role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
