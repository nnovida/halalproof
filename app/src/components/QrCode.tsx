// A QR code as inline SVG: crisp at any size, printable, no canvas.
import { useMemo } from 'react';
import qrcode from 'qrcode-generator';

/** Module grid for `text` at error-correction level M (survives a scuffed label). */
export function qrModules(text: string): boolean[][] {
  const qr = qrcode(0, 'M');
  qr.addData(text, 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

export function QrCode({
  value,
  size = 168,
  label,
}: {
  readonly value: string;
  readonly size?: number;
  readonly label: string;
}) {
  const path = useMemo(() => {
    const grid = qrModules(value);
    let d = '';
    grid.forEach((row, r) =>
      row.forEach((dark, c) => {
        if (dark) d += `M${c + 4} ${r + 4}h1v1h-1z`;
      }),
    );
    return { d, n: grid.length + 8 };
  }, [value]);

  return (
    <svg
      className="qr"
      width={size}
      height={size}
      viewBox={`0 0 ${path.n} ${path.n}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      {/* Light quiet zone and modules regardless of theme: scanners need contrast. */}
      <rect width={path.n} height={path.n} fill="#ffffff" />
      <path d={path.d} fill="#0b0f14" />
    </svg>
  );
}
