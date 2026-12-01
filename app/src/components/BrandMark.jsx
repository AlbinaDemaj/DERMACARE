import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#1D2A28", "L": "#F2B48C"};
const LIGHT = {"B": "#F2B48C", "L": "#1D2A28"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<path d="M32 3C45 19 53 29.5 53 41.5a21 21 0 0 1-42 0C11 29.5 19 19 32 3z" fill={c.B} />
<path d="M32 18c7.5 6.5 10 15 5.5 25-1.6 3.4-9.4 3.4-11 0C22 33 24.5 24.5 32 18z" fill={c.L} />
<path d="M32 23v22" stroke={c.B} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
