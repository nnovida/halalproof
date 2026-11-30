// Small building blocks shared by the console and the public page.
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Info,
  LoaderCircle,
  type LucideIcon,
  X,
  XCircle,
} from 'lucide-react';
import { middle, type Tone } from '../lib/format';
import { type CertState, STATE_LABEL } from '../lib/verdict';

export type Notify = (text: string, tone?: Tone) => void;

export const STATE_ICON: Record<CertState, LucideIcon> = {
  certified: BadgeCheck,
  pending: Clock3,
  expired: AlertCircle,
  revoked: XCircle,
  unknown: AlertCircle,
};

export function StatusBadge({ state, label }: { readonly state: CertState; readonly label?: string }) {
  const Icon = STATE_ICON[state];
  return (
    <span className={`status-badge status-${state}`}>
      <Icon size={13} aria-hidden="true" />
      {label ?? STATE_LABEL[state]}
    </span>
  );
}

export function Spinner({ size = 15 }: { readonly size?: number }) {
  return <LoaderCircle size={size} className="spin" aria-hidden="true" />;
}

/** Copies `value`; reports the outcome through `onCopied`. */
export function CopyButton({
  value,
  label,
  onCopied,
  className = 'copy-button',
}: {
  readonly value: string;
  readonly label: string;
  readonly onCopied: Notify;
  readonly className?: string;
}) {
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setDone(true);
      onCopied(`${label} copied`, 'ok');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setDone(false), 1600);
    } catch {
      onCopied('Copy is blocked in this browser. Select the value and copy it manually.', 'warn');
    }
  };
  return (
    <button type="button" className={className} onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>
      {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
    </button>
  );
}

/** A hash shown as its head and tail; the full value is in the tooltip and the copy. */
export function Hash({
  value,
  label,
  onCopied,
  head = 10,
  tail = 8,
}: {
  readonly value: string;
  readonly label: string;
  readonly onCopied: Notify;
  readonly head?: number;
  readonly tail?: number;
}) {
  return (
    <span className="hash">
      <code title={value}>{middle(value, head, tail)}</code>
      <CopyButton value={value} label={label} onCopied={onCopied} />
    </span>
  );
}

export function Redacted({ width }: { readonly width: string }) {
  return (
    <>
      <span className="redacted" style={{ width }} aria-hidden="true" />
      <span className="visually-hidden">withheld</span>
    </>
  );
}

/** A note in the flow of a page: why something is closed, or what went wrong. */
export function Alert({
  tone,
  title,
  children,
  onDismiss,
  action,
  role,
}: {
  readonly tone: 'bad' | 'warn' | 'info';
  readonly title?: string;
  readonly children: ReactNode;
  readonly onDismiss?: () => void;
  readonly action?: ReactNode;
  readonly role?: 'alert' | 'note' | 'status';
}) {
  const Icon = tone === 'info' ? Info : AlertCircle;
  return (
    <div className={`alert alert-${tone}`} role={role ?? (tone === 'info' ? 'note' : 'alert')}>
      <Icon size={17} aria-hidden="true" />
      <div className="alert-copy">
        {title ? <b>{title}</b> : null}
        <div className="alert-body">{children}</div>
      </div>
      {action}
      {onDismiss ? (
        <button type="button" className="icon-button alert-dismiss" onClick={onDismiss} aria-label="Dismiss">
          <X size={15} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Toasts: transient confirmations in the corner, announced politely.

type Toast = { readonly id: number; readonly text: string; readonly tone: Tone };

const TOAST_MS = 4200;
const MAX_TOASTS = 3;

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  const dismiss = useCallback((id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const notify = useCallback(
    (text: string, tone: Tone = 'neutral') => {
      const id = ++seq.current;
      setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), { id, text, tone }]);
      const timer = window.setTimeout(() => {
        timers.current.delete(timer);
        dismiss(id);
      }, TOAST_MS);
      timers.current.add(timer);
    },
    [dismiss],
  );

  return { toasts, notify, dismiss };
}

export function Toasts({
  toasts,
  onDismiss,
}: {
  readonly toasts: readonly Toast[];
  readonly onDismiss: (id: number) => void;
}) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.tone}`}>
          {t.tone === 'bad' || t.tone === 'warn' ? (
            <AlertCircle size={17} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={17} aria-hidden="true" />
          )}
          <span>{t.text}</span>
          <button type="button" onClick={() => onDismiss(t.id)} aria-label="Dismiss notification">
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Modal: a native <dialog>, so focus stays inside it and Escape closes it.

export function Modal({
  labelledBy,
  onClose,
  wide = false,
  locked = false,
  children,
}: {
  readonly labelledBy: string;
  readonly onClose: () => void;
  readonly wide?: boolean;
  /** A call is in flight from this modal: it must not be dismissed. */
  readonly locked?: boolean;
  readonly children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  const close = () => {
    if (!locked) onClose();
  };
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section className={`modal-card${wide ? ' modal-wide' : ''}`}>
        <button type="button" className="modal-close" onClick={close} aria-label="Close" disabled={locked}>
          <X size={18} aria-hidden="true" />
        </button>
        {children}
      </section>
    </dialog>
  );
}
