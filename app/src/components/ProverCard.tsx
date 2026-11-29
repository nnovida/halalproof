import { type FormEvent, useId, useState } from 'react';
import { IconSpinner } from '../icons';
import { errorText } from '../lib/format';
import { DEFAULT_PROOF_SERVER, PROOF_SERVER_IMAGE } from '../lib/prover';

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
    <section className="rail__section prover" aria-labelledby={`${id}-title`}>
      <h2 className="rail__title" id={`${id}-title`}>
        Proofs
      </h2>
      <p className="prover__now">
        {proofServer ? (
          <>
            Made by the proof server at <code>{proofServer}</code>. 1AM balances, signs and submits.
          </>
        ) : (
          <>Made by 1AM’s prover.</>
        )}
      </p>
      {proofServer ? (
        <button type="button" className="link-btn" onClick={() => void choose(null)} disabled={disabled || checking}>
          Use 1AM’s prover instead
        </button>
      ) : (
        <>
          <p className="rail__empty">
            1AM’s prover refuses the largest proving key (answering a supplier check), and it sees the keys and flags it
            proves over. A proof server on this machine has neither problem:
          </p>
          <pre className="prover__cmd">docker run -p 6300:6300 {PROOF_SERVER_IMAGE}</pre>
          <form className="prover__form" onSubmit={submit}>
            <label className="visually-hidden" htmlFor={`${id}-url`}>
              Proof server URL
            </label>
            <input
              id={`${id}-url`}
              className="pass__input"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              inputMode="url"
              aria-describedby={error ? `${id}-error` : undefined}
              aria-invalid={error ? true : undefined}
            />
            <button type="submit" className="btn btn--secondary btn--sm" disabled={disabled || checking}>
              {checking ? <IconSpinner size={14} /> : null}
              Use
            </button>
          </form>
        </>
      )}
      {error ? (
        <p className="prover__error" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
