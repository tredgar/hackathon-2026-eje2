import { useState } from "react";
import { iniciales } from "../utils/riskEngine";

const AVATARS = [
  { bg1: "#1e293b", bg2: "#334155", fg: "#38bdf8", paths: <><path d="M18 18h28v6H36v16h10v6H18v-6h10V24H18z" fill="currentColor" /><path d="M18 18h28v2H18z" fill="#fff" opacity=".35" /></> },
  { bg1: "#0284c7", bg2: "#0369a1", fg: "#ffffff", paths: <><path d="M32 14c0 0-12 14-12 22a12 12 0 0 0 24 0c0-8-12-22-12-22z" fill="currentColor" /><path d="M27 36a5 5 0 0 0 5 5" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" fill="none" /></> },
  { bg1: "#b45309", bg2: "#78350f", fg: "#fde047", paths: <path d="M32 15v34M32 21l-7-5M32 21l7-5M32 29l-8-5M32 29l8-5M32 37l-7-5M32 37l7-5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" /> },
  { bg1: "#991b1b", bg2: "#7f1d1d", fg: "#fca5a5", paths: <><circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="4" fill="none" /><path d="M32 15v5M32 44v5M15 32h5M44 32h5M20 20l3.5 3.5M40.5 40.5 44 44M44 20l-3.5 3.5M23.5 40.5 20 44" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /></> },
  { bg1: "#6d28d9", bg2: "#4c1d95", fg: "#ddd6fe", paths: <path d="M20 22h24M20 32h24M20 42h24M24 18v28M32 18v28M40 18v28" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" /> },
  { bg1: "#0f766e", bg2: "#115e59", fg: "#5eead4", paths: <><path d="M27 16h10M29 16v8l-9 18a3 3 0 0 0 2.7 4.3h18.6a3 3 0 0 0 2.7-4.3l-9-18v-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M23 37h18" stroke="currentColor" strokeWidth="2.5" /></> },
  { bg1: "#c2410c", bg2: "#9a3412", fg: "#fed7aa", paths: <><path d="M21 24h22l-2 21H23L21 24z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" fill="none" /><path d="M27 24v-4a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" fill="none" /></> },
  { bg1: "#eab308", bg2: "#ca8a04", fg: "#1e293b", paths: <><circle cx="32" cy="32" r="8" fill="currentColor" /><path d="M32 14v4M32 46v4M14 32h4M46 32h4M19.3 19.3l2.8 2.8M41.9 41.9l2.8 2.8M44.7 19.3l-2.8 2.8M22.1 41.9l-2.8 2.8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></> },
  { bg1: "#0369a1", bg2: "#1e3a8a", fg: "#93c5fd", paths: <><polygon points="32,16 45,24 45,40 32,48 19,40 19,24" stroke="currentColor" strokeWidth="3.2" fill="none" /><circle cx="32" cy="32" r="4" fill="currentColor" /></> },
  { bg1: "#3f6212", bg2: "#365314", fg: "#bef264", paths: <path d="M16 44h32M20 37h24M24 30h16M28 23h8" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" /> },
  { bg1: "#1d4ed8", bg2: "#1e40af", fg: "#bfdbfe", paths: <><rect x="19" y="19" width="26" height="16" rx="2" stroke="currentColor" strokeWidth="3" fill="none" /><path d="M25 19v16M32 19v16M39 19v16M17 42c3 2 6 2 9 0s6-2 9 0 6 2 9 0" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" fill="none" /></> },
  { bg1: "#15803d", bg2: "#166534", fg: "#bbf7d0", paths: <><path d="M32 45V25c0-6 5-10 12-10 0 7-4 12-10 12H32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /><path d="M32 33c0-5-4-8-10-8 0 6 3 10 8 10h2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></> },
  { bg1: "#4338ca", bg2: "#312e81", fg: "#c7d2fe", paths: <><polygon points="32,16 46,32 32,48 18,32" stroke="currentColor" strokeWidth="3.2" fill="none" /><path d="M18 32h28M32 16v32" stroke="currentColor" strokeWidth="2" opacity=".7" /></> },
  { bg1: "#be123c", bg2: "#881337", fg: "#fecdd3", paths: <path d="M28 18h8v10h10v8H36v10h-8V36H18v-8h10z" fill="currentColor" /> },
];

export default function ClientAvatar({ avatarIdx = 0, nombre = "", size = "" }) {
  const [failed, setFailed] = useState(false);
  const a = AVATARS[avatarIdx % AVATARS.length];
  const gradId = `grad-${avatarIdx}-${size || "md"}`;
  const cls = `tile${size ? ` ${size}` : ""}`;

  if (failed) {
    return <span className={cls}>{iniciales(nombre)}</span>;
  }

  return (
    <span className={cls} aria-hidden="true">
      <svg
        viewBox="0 0 64 64"
        width="100%"
        height="100%"
        onError={() => setFailed(true)}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={a.bg1} />
            <stop offset="100%" stopColor={a.bg2} />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill={`url(#${gradId})`} />
        <g color={a.fg}>{a.paths}</g>
      </svg>
    </span>
  );
}