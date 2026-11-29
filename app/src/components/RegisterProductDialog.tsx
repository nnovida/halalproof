// The registry authority adds a product after setup. The manufacturer's
// manifest (suppliers, their flags, recipe lines) is entered here and kept on
// this device; the ledger receives only a Merkle root and a salted commitment.
import { type FormEvent, forwardRef, useId, useState } from 'react';
import { IconPlus, IconSpinner, IconTrash } from '../icons';
import { LIMITS, type ProductDraft, draftProblem } from '../lib/product';

type Row = { readonly key: number; readonly label: string; readonly approved: boolean };

const emptyRows = (): Row[] => [{ key: 0, label: '', approved: true }];

export const RegisterProductDialog = forwardRef<
  HTMLDialogElement,
  {
    /** Registers the draft; throws with a reason the form shows. */
    readonly onRegister: (draft: ProductDraft) => Promise<void>;
    /** True when registering is a Preview transaction approved in 1AM. */
    readonly onChain: boolean;
    /** What the call in flight is doing, for the submit button. */
    readonly progress: string | null;
  }
>(function RegisterProductDialog({ onRegister, onChain, progress }, ref) {
  const id = useId();
  const [name, setName] = useState('');
  const [maker, setMaker] = useState('');
  const [rows, setRows] = useState<Row[]>(emptyRows);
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

  const reset = () => {
    setName('');
    setMaker('');
    setRows(emptyRows());
    setNextKey(1);
    setRecipe('');
    setError(null);
  };

  const close = (dialog: HTMLDialogElement | null) => {
    if (sending) return;
    setError(null);
    dialog?.close();
  };
  // Any edit retires the last complaint; submitting checks again.
  const edited =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      setError(null);
      set(v);
    };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const dialog = e.currentTarget.closest('dialog');
    const problem = draftProblem(draft);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSending(true);
    try {
      await onRegister(draft);
      reset();
      dialog?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSending(false);
    }
  };

  const setRow = (key: number, change: Partial<Row>) => {
    setError(null);
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...change } : r)));
  };

  return (
    <dialog
      ref={ref}
      className="dialog dialog--wide"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(e) => {
        // Escape must not hide a transaction that is still in flight.
        if (sending) e.preventDefault();
      }}
      onClick={(e) => e.target === e.currentTarget && close(e.currentTarget)}
    >
      <form className="dialog__body register" onSubmit={submit} noValidate>
        <h2 id={`${id}-title`} className="dialog__title">
          Register a product
        </h2>
        <p id={`${id}-text`} className="dialog__text">
          As the registry authority. The product is assigned to this registry’s auditor and manufacturer. The supplier
          list and recipe stay on this device{onChain ? ', encrypted with the manufacturer’s key' : ''}; the ledger gets
          only a Merkle root and a salted commitment.
        </p>

        <div className="register__grid">
          <label className="register__field">
            <span className="register__label">Product name</span>
            <input
              className="pass__input register__input"
              value={name}
              onChange={(e) => edited(setName)(e.target.value)}
              maxLength={LIMITS.name}
              autoComplete="off"
              required
              autoFocus
            />
          </label>
          <label className="register__field">
            <span className="register__label">Maker</span>
            <input
              className="pass__input register__input"
              value={maker}
              onChange={(e) => edited(setMaker)(e.target.value)}
              maxLength={LIMITS.maker}
              autoComplete="off"
              required
            />
          </label>
        </div>

        <fieldset className="register__suppliers">
          <legend className="register__label">Suppliers and the manufacturer’s approval flag for each</legend>
          <ul className="register__rows">
            {rows.map((r, i) => (
              <li key={r.key} className="register__row">
                <label className="visually-hidden" htmlFor={`${id}-s${r.key}`}>
                  Supplier {i + 1}
                </label>
                <input
                  id={`${id}-s${r.key}`}
                  className="pass__input register__input"
                  value={r.label}
                  placeholder={`Supplier ${i + 1}`}
                  onChange={(e) => setRow(r.key, { label: e.target.value })}
                  maxLength={LIMITS.supplier}
                  autoComplete="off"
                />
                <label className="check register__flag">
                  <input
                    type="checkbox"
                    checked={r.approved}
                    onChange={(e) => setRow(r.key, { approved: e.target.checked })}
                  />
                  Approved
                </label>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
                  disabled={rows.length === 1}
                  aria-label={`Remove supplier ${i + 1}`}
                >
                  <IconTrash size={15} />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="link-btn register__add"
            onClick={() => {
              setRows((prev) => [...prev, { key: nextKey, label: '', approved: true }]);
              setNextKey((k) => k + 1);
            }}
            disabled={rows.length >= LIMITS.suppliers}
          >
            <IconPlus size={14} />
            Add a supplier
          </button>
        </fieldset>

        <label className="register__field">
          <span className="register__label">
            Recipe lines <span className="register__hint">(optional, one per line, never published)</span>
          </span>
          <textarea
            className="pass__input register__input register__recipe"
            value={recipe}
            onChange={(e) => edited(setRecipe)(e.target.value)}
            rows={3}
            placeholder={'Beef 70%\nTapioca starch\nGarlic, salt, pepper'}
          />
        </label>

        {error ? (
          <p className="register__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="dialog__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={(e) => close(e.currentTarget.closest('dialog'))}
            disabled={sending}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={sending}>
            {sending ? <IconSpinner size={16} /> : null}
            {sending ? (progress ?? 'Registering…') : onChain ? 'Register on Preview' : 'Register product'}
          </button>
        </div>
      </form>
    </dialog>
  );
});
