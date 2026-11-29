// Transient confirmations in the corner, announced politely to screen readers.
import { useCallback, useEffect, useRef, useState } from 'react';
import { IconAlert, IconCheck, IconInfo } from '../icons';
import type { Tone } from '../lib/format';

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

  const notify = useCallback((text: string, tone: Tone = 'neutral') => {
    const id = ++seq.current;
    setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), { id, text, tone }]);
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, TOAST_MS);
    timers.current.add(timer);
  }, []);

  return { toasts, notify };
}

export function Toasts({ toasts }: { readonly toasts: readonly Toast[] }) {
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.tone}`}>
          {t.tone === 'ok' ? (
            <IconCheck size={16} />
          ) : t.tone === 'bad' ? (
            <IconAlert size={16} />
          ) : (
            <IconInfo size={16} />
          )}
          {t.text}
        </div>
      ))}
    </div>
  );
}
