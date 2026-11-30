// The frame around every console section: the sidebar with the navigation,
// the contract and the wallet; the top bar with the network switch; the footer.
import type { ReactNode } from 'react';
import {
  Activity as ActivityIcon,
  ArrowRight,
  Boxes,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Cpu,
  ExternalLink,
  LockKeyhole,
  Menu,
  Package,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type { RegistryKind } from '../demo';
import { shortAddress } from '../lib/format';
import { type Section, sectionHash } from '../lib/route';
import { CopyButton, type Notify } from './ui';

export const SECTION_LABEL: Record<Section, string> = {
  overview: 'Overview',
  products: 'Products',
  checks: 'Checks',
  activity: 'Activity',
};

const NAV: readonly (readonly [Section, LucideIcon])[] = [
  ['overview', ActivityIcon],
  ['products', Package],
  ['checks', ClipboardCheck],
  ['activity', Clock3],
];

export const REPO_URL = 'https://github.com/nnovida/halalproof';

/** The wordmark; a link home in the console, plain on public pages. */
export function Brand({ kicker, href = '#/' }: { readonly kicker: string; readonly href?: string | null }) {
  const body = (
    <>
      <span className="brand-symbol" aria-hidden="true">
        <ShieldCheck size={21} strokeWidth={2.2} />
      </span>
      <span className="brand-copy">
        <strong>HalalProof</strong>
        <small>{kicker}</small>
      </span>
    </>
  );
  return href === null ? (
    <span className="brand">{body}</span>
  ) : (
    <a className="brand" href={href} aria-label="HalalProof, registry overview">
      {body}
    </a>
  );
}

export function Sidebar({
  open,
  section,
  mode,
  contractAddress,
  checks,
  wallet,
  onPrivacy,
  onCopied,
}: {
  /** Shown over the page on a phone. */
  readonly open: boolean;
  readonly section: Section;
  readonly mode: RegistryKind;
  readonly contractAddress: string | null;
  /** Supplier answers published from this browser on this backend. */
  readonly checks: number;
  /** The wallet's state on Preview, or null in the simulator. */
  readonly wallet: ReactNode;
  readonly onPrivacy: () => void;
  readonly onCopied: Notify;
}) {
  return (
    <aside className={`sidebar${open ? ' sidebar-open' : ''}`} aria-label="Registry navigation">
      <Brand kicker="VERIFICATION REGISTRY" />

      <div className="workspace-switch contract-card">
        <span className="workspace-mark" aria-hidden="true">
          <Boxes size={16} />
        </span>
        <span className="workspace-copy">
          <b>Contract</b>
          <small>
            {contractAddress ? (
              <code title={contractAddress}>{shortAddress(contractAddress)}</code>
            ) : mode === 'preview' ? (
              'Not open yet'
            ) : (
              'Deploying…'
            )}
          </small>
        </span>
        {contractAddress ? <CopyButton value={contractAddress} label="Contract address" onCopied={onCopied} /> : null}
      </div>

      <span className="nav-caption" id="nav-caption">
        REGISTRY
      </span>
      <nav className="side-nav" aria-labelledby="nav-caption">
        {NAV.map(([key, Icon]) => (
          <a
            key={key}
            href={sectionHash(key)}
            className={`nav-item${section === key ? ' nav-active' : ''}`}
            aria-current={section === key ? 'page' : undefined}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{SECTION_LABEL[key]}</span>
            {key === 'checks' && checks > 0 ? (
              <span className="nav-count" aria-label={`${checks} answers published`}>
                {checks}
              </span>
            ) : null}
          </a>
        ))}
      </nav>

      <div className="sidebar-spacer" />

      <div className="privacy-card">
        <div className="privacy-icon" aria-hidden="true">
          <LockKeyhole size={16} />
        </div>
        <b>The recipe never leaves</b>
        <p>
          Recipes and supplier lists stay on the manufacturer’s device. The ledger holds a Merkle root and a salted
          commitment.
        </p>
        <button type="button" onClick={onPrivacy}>
          How the privacy works <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>

      <div className="sidebar-bottom">
        <div className="network-line">
          <span className={`pulse-dot${mode === 'preview' ? ' pulse-preview' : ''}`} aria-hidden="true" />
          <span>{mode === 'preview' ? 'MIDNIGHT PREVIEW' : 'MIDNIGHT SIMULATOR'}</span>
        </div>
        {wallet ?? (
          <div className="wallet-state">
            <span className="wallet-orb" aria-hidden="true">
              <Cpu size={16} />
            </span>
            <span>
              <b>No wallet needed</b>
              <small>All four roles run in this tab</small>
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}

export function Topbar({
  section,
  mode,
  onMode,
  locked,
  onMenu,
}: {
  readonly section: Section;
  readonly mode: RegistryKind;
  readonly onMode: (mode: RegistryKind) => void;
  /** A call is in flight: switching backends would orphan it. */
  readonly locked: boolean;
  readonly onMenu: () => void;
}) {
  return (
    <header className="topbar">
      <div className="breadcrumbs">
        <button type="button" className="mobile-menu-button" onClick={onMenu} aria-label="Open navigation">
          <Menu size={20} aria-hidden="true" />
        </button>
        <span className="crumb-root">Registry</span>
        <ChevronRight className="crumb-root" size={14} aria-hidden="true" />
        <b>{SECTION_LABEL[section]}</b>
      </div>
      <div className="top-actions">
        <div className="mode-switch" role="group" aria-label="Where the contract runs">
          <button
            type="button"
            aria-pressed={mode === 'simulator'}
            onClick={() => onMode('simulator')}
            disabled={locked}
            title="The contract runs in the Midnight simulator inside this browser tab."
          >
            <span className="pulse-dot" aria-hidden="true" /> Simulator
          </button>
          <button
            type="button"
            aria-pressed={mode === 'preview'}
            onClick={() => onMode('preview')}
            disabled={locked}
            title="The contract runs on the Midnight Preview testnet, through the 1AM wallet."
          >
            <span className="preview-dot" aria-hidden="true" /> Preview<span className="mode-extra"> testnet</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer({ mode, onChain }: { readonly mode: RegistryKind; readonly onChain: boolean }) {
  return (
    <footer className="app-footer">
      <span>
        HalalProof Registry <span className="footer-sep">·</span> Midnight Buildathon, Wave 3
      </span>
      <span>
        <span className={`pulse-dot${mode === 'preview' ? ' pulse-preview' : ''}`} aria-hidden="true" />{' '}
        {mode === 'simulator'
          ? 'Contract running in the Midnight simulator'
          : onChain
            ? 'Reading the Midnight Preview ledger'
            : 'Preview testnet: no contract open yet'}
      </span>
      <a href={REPO_URL} target="_blank" rel="noreferrer">
        Source on GitHub <ExternalLink size={12} aria-hidden="true" />
      </a>
    </footer>
  );
}
