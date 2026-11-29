// Small building blocks shared by the console and the public pages.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconCheck, IconCopy } from '../icons';
import { middle, type Tone } from '../lib/format';

export type Notify = (text: string, tone?: Tone) => void;

export function Badge({ tone, children }: { readonly tone: Tone; readonly children: ReactNode }) {
  return (
    <span className={`badge badge--${tone}`}>
      <span className="badge__dot" aria-hidden="true" />
      {children}
    </span>
  );
}

/** Copies `value`; reports the outcome through `onCopied`. */
export function CopyButton({
  value,
  label,
  onCopied,
}: {
  readonly value: string;
  readonly label: string;
  readonly onCopied: Notify;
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
    <button type="button" className="icon-btn" onClick={copy} aria-label={`Copy ${label.toLowerCase()}`}>
      {done ? <IconCheck size={15} /> : <IconCopy size={15} />}
    </button>
  );
}

/** A hash shown as its head and tail; the full value is in the tooltip and the copy. */
export function Hash({
  value,
  label,
  onCopied,
}: {
  readonly value: string;
  readonly label: string;
  readonly onCopied: Notify;
}) {
  return (
    <span className="hash">
      <code className="hash__value" title={value}>
        {middle(value, 12, 10)}
      </code>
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
