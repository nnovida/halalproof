import { type ReactNode, forwardRef, useId } from 'react';
import { IconAlert } from '../icons';

/** A modal confirmation in front of an action that cannot be undone. Open it with `ref.current.showModal()`. */
export const ConfirmDialog = forwardRef<
  HTMLDialogElement,
  {
    readonly title: ReactNode;
    readonly body: ReactNode;
    readonly confirmLabel: string;
    readonly onConfirm: () => void;
  }
>(function ConfirmDialog({ title, body, confirmLabel, onConfirm }, ref) {
  const id = useId();
  const close = (e: { currentTarget: HTMLElement }) => e.currentTarget.closest('dialog')?.close();
  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="dialog__body">
        <span className="dialog__icon">
          <IconAlert size={20} />
        </span>
        <h2 id={`${id}-title`} className="dialog__title">
          {title}
        </h2>
        <div id={`${id}-text`} className="dialog__text">
          {body}
        </div>
        <div className="dialog__actions">
          <button type="button" className="btn btn--secondary" onClick={close} autoFocus>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger-solid"
            onClick={(e) => {
              close(e);
              onConfirm();
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
});
