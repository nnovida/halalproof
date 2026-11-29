// Small inline icon set (24px grid, 1.75 stroke). Decorative by default:
// every icon sits next to text that already says what it means.
import type { ReactNode } from 'react';

type IconProps = { readonly size?: number; readonly className?: string };

function Svg({ size = 16, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export const IconShieldCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 2.75 19.25 6v5.5c0 4.6-3.05 8.3-7.25 9.75C7.8 19.8 4.75 16.1 4.75 11.5V6L12 2.75Z" />
    <path d="m8.75 12 2.25 2.25 4.25-4.5" />
  </Svg>
);

export const IconShieldX = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 2.75 19.25 6v5.5c0 4.6-3.05 8.3-7.25 9.75C7.8 19.8 4.75 16.1 4.75 11.5V6L12 2.75Z" />
    <path d="m9.5 9.5 5 5m0-5-5 5" />
  </Svg>
);

export const IconShieldDash = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 2.75 19.25 6v5.5c0 4.6-3.05 8.3-7.25 9.75C7.8 19.8 4.75 16.1 4.75 11.5V6L12 2.75Z" />
    <path d="M9 12h6" />
  </Svg>
);

export const IconLock = (p: IconProps) => (
  <Svg {...p}>
    <rect x="5" y="10.5" width="14" height="10" rx="2" />
    <path d="M8.5 10.5V7.75a3.5 3.5 0 0 1 7 0v2.75" />
  </Svg>
);

export const IconGlobe = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.25" />
    <path d="M3.75 12h16.5M12 3.75c2.2 2.3 3.3 5 3.3 8.25s-1.1 5.95-3.3 8.25c-2.2-2.3-3.3-5-3.3-8.25S9.8 6.05 12 3.75Z" />
  </Svg>
);

export const IconCopy = (p: IconProps) => (
  <Svg {...p}>
    <rect x="8.75" y="8.75" width="11.5" height="11.5" rx="2" />
    <path d="M15.25 8.75V5.75a2 2 0 0 0-2-2h-7.5a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h3" />
  </Svg>
);

export const IconCheck = (p: IconProps) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Svg>
);

export const IconX = (p: IconProps) => (
  <Svg {...p}>
    <path d="m6.5 6.5 11 11m0-11-11 11" />
  </Svg>
);

export const IconSearch = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="10.75" cy="10.75" r="6.5" />
    <path d="m15.5 15.5 4.75 4.75" />
  </Svg>
);

export const IconInfo = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.25" />
    <path d="M12 11v5.25M12 7.75v.01" />
  </Svg>
);

export const IconAlert = (p: IconProps) => (
  <Svg {...p}>
    <path d="M10.3 4.2 2.9 17.1A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.9L13.7 4.2a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9.5v4.25M12 16.75v.01" />
  </Svg>
);

export const IconSpinner = (p: IconProps) => (
  <Svg {...p} className={`spin ${p.className ?? ''}`}>
    <path d="M12 3.75a8.25 8.25 0 1 1-8.25 8.25" />
  </Svg>
);

export const IconWallet = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.75 7.75A2 2 0 0 1 6.75 5.75h10.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H6.75a2 2 0 0 1-2-2v-8.5Z" />
    <path d="M4.75 9.25h14.5" />
    <path d="M15.25 13.75h1.5" />
  </Svg>
);

export const IconKey = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="8.25" cy="15.75" r="3.5" />
    <path d="m10.75 13.25 8.5-8.5m-2.5 2.5 2 2m-4.5.5 1.5 1.5" />
  </Svg>
);

export const IconCube = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3.25 19.75 7.5v9L12 20.75 4.25 16.5v-9L12 3.25Z" />
    <path d="M4.5 7.75 12 12l7.5-4.25M12 12v8.5" />
  </Svg>
);

export const IconClock = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.25" />
    <path d="M12 7.75V12l3 2" />
  </Svg>
);

export const IconBolt = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13 3.25 5.5 13.5h5L11 20.75l7.5-10.5h-5L13 3.25Z" />
  </Svg>
);

export const IconArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.75 12h14.5m-5.5-5.5L19.25 12l-5.5 5.5" />
  </Svg>
);

export const IconExternal = (p: IconProps) => (
  <Svg {...p}>
    <path d="M13.75 4.75h5.5v5.5M19 5l-8.25 8.25" />
    <path d="M17.25 13.75v4a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5v-9.5a1.5 1.5 0 0 1 1.5-1.5h4" />
  </Svg>
);

export const IconQr = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.75 4.75h5v5h-5zM14.25 4.75h5v5h-5zM4.75 14.25h5v5h-5z" />
    <path d="M14.25 14.25h2v2h-2zM17.25 17.25h2v2h-2zM14.25 19.25v0M19.25 14.25v0" />
  </Svg>
);

export const IconEye = (p: IconProps) => (
  <Svg {...p}>
    <path d="M2.75 12S6 5.75 12 5.75 21.25 12 21.25 12 18 18.25 12 18.25 2.75 12 2.75 12Z" />
    <circle cx="12" cy="12" r="2.75" />
  </Svg>
);

export const IconEyeOff = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9.9 5.97A9.6 9.6 0 0 1 12 5.75C18 5.75 21.25 12 21.25 12a16 16 0 0 1-2.7 3.47M6.2 7.4C3.95 9.04 2.75 12 2.75 12S6 18.25 12 18.25a9.3 9.3 0 0 0 4.1-.94" />
    <path d="M10.05 10.1a2.75 2.75 0 0 0 3.86 3.9M3.75 3.75l16.5 16.5" />
  </Svg>
);

export const IconArrowLeft = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19.25 12H4.75m6.5-6.5L4.75 12l6.5 6.5" />
  </Svg>
);

export const IconPlus = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 5.5v13m-6.5-6.5h13" />
  </Svg>
);

export const IconTrash = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4.75 7h14.5M9.75 7V5.25h4.5V7m-7 0 .75 11.25c.05.85.75 1.5 1.6 1.5h4.8c.85 0 1.55-.65 1.6-1.5L16.75 7" />
  </Svg>
);
