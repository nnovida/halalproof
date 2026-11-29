import type { ReactNode } from 'react';
import type { RegistryKind } from '../demo';
import { IconCube, IconShieldCheck } from '../icons';
import { shortAddress } from '../lib/format';
import { CopyButton, type Notify } from './primitives';

/** The wordmark; a link home in the console, plain text on public pages (`href={null}`). */
export function Brand({ href = '#/' }: { readonly href?: string | null }) {
  const word = (
    <>
      <span className="brand__mark">
        <IconShieldCheck size={18} />
      </span>
      <span className="brand__name">HalalProof</span>
    </>
  );
  return href === null ? (
    <span className="brand">{word}</span>
  ) : (
    <a className="brand" href={href} aria-label="HalalProof, home">
      {word}
    </a>
  );
}

export function TopBar({
  mode,
  onMode,
  locked,
  wallet,
  contractAddress,
  onCopied,
}: {
  readonly mode: RegistryKind;
  readonly onMode: (mode: RegistryKind) => void;
  /** A call is in flight: switching backends would orphan it. */
  readonly locked: boolean;
  readonly wallet: ReactNode;
  readonly contractAddress: string | null;
  readonly onCopied: Notify;
}) {
  return (
    <header className="topbar">
      <Brand />
      <span className="topbar__divider" aria-hidden="true" />
      <span className="topbar__context">Halal certification registry on Midnight</span>

      <div className="topbar__meta">
        <div className="mode" role="group" aria-label="Where the contract runs">
          <button
            type="button"
            className="mode__btn"
            aria-pressed={mode === 'simulator'}
            onClick={() => onMode('simulator')}
            disabled={locked}
            title="The contract runs in the Midnight simulator inside this browser tab."
          >
            Simulator
          </button>
          <button
            type="button"
            className="mode__btn"
            aria-pressed={mode === 'preview'}
            onClick={() => onMode('preview')}
            disabled={locked}
            title="The contract runs on the Midnight Preview testnet, through the 1AM wallet."
          >
            <span className="env__dot" aria-hidden="true" />
            Preview testnet
          </button>
        </div>
        {wallet}
        <span className="contract">
          <span className="contract__label">
            <IconCube size={15} />
            <span>Contract</span>
          </span>
          {contractAddress ? (
            <>
              <code className="contract__value" title={contractAddress}>
                {shortAddress(contractAddress)}
              </code>
              <CopyButton value={contractAddress} label="Contract address" onCopied={onCopied} />
            </>
          ) : (
            <span className="contract__value contract__value--pending">
              {mode === 'preview' ? 'Not open' : 'Deploying…'}
            </span>
          )}
        </span>
      </div>
    </header>
  );
}
