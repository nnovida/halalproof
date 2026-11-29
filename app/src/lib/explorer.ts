// Links into Midnight Explorer (community-run), which serves the Preview
// testnet with transactions at /transactions/0x<64-hex hash>.
export const PREVIEW_EXPLORER = 'https://preview.midnightexplorer.com';

export function explorerTxUrl(hash: string): string {
  return `${PREVIEW_EXPLORER}/transactions/0x${hash.replace(/^0x/i, '')}`;
}
