import { motion } from 'motion/react';

export function OrganizeCalendarSvg({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect
        x="12"
        y="14"
        width="40"
        height="38"
        rx="8"
        fill="var(--surface)"
        stroke="var(--ink)"
        strokeWidth="2.2"
      />
      <path d="M12 24H52" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M21 10V17M32 10V17M43 10V17" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      <rect
        x="19"
        y="30"
        width="12"
        height="12"
        rx="3"
        fill="var(--accent)"
        fillOpacity="0.22"
        stroke="var(--accent-display)"
        strokeWidth="1.8"
      />
      <path d="M36 33H45M36 40H42" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M42 41L46 53L49.5 48.5L55 48L42 41Z"
        fill="var(--surface)"
        stroke="var(--ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SyncNotesSvg({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect
        x="10"
        y="18"
        width="26"
        height="30"
        rx="5"
        transform="rotate(-8 10 18)"
        fill="var(--accent-soft)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      <rect
        x="26"
        y="16"
        width="26"
        height="30"
        rx="5"
        transform="rotate(6 26 16)"
        fill="var(--surface)"
        stroke="var(--ink)"
        strokeWidth="2"
      />
      <path
        d="M32 25H44M31 32H43M30 39H38"
        stroke="var(--accent-display)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="20" cy="44" r="7" fill="var(--accent)" />
      <path
        d="M17.5 44L19.5 46L23 42"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CollaborateBoardSvg({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect
        x="10"
        y="14"
        width="44"
        height="32"
        rx="6"
        fill="var(--surface)"
        stroke="var(--ink)"
        strokeWidth="2.2"
      />
      <rect
        x="16"
        y="21"
        width="18"
        height="7"
        rx="2.5"
        fill="var(--accent)"
        fillOpacity="0.24"
        stroke="var(--accent-display)"
        strokeWidth="1.6"
      />
      <rect
        x="16"
        y="32"
        width="12"
        height="8"
        rx="2"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth="1.6"
      />
      <rect
        x="32"
        y="32"
        width="16"
        height="8"
        rx="2"
        fill="var(--paper-2)"
        stroke="var(--ink)"
        strokeWidth="1.6"
      />
      <circle cx="44" cy="24" r="4" fill="var(--accent)" />
      <path d="M22 52H42" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function GiftSparkSvg({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={className} aria-hidden="true">
      <circle cx="36" cy="36" r="26" fill="rgba(255,255,255,0.14)" />
      <rect x="20" y="31" width="32" height="22" rx="4" fill="#17182c" stroke="white" strokeWidth="2" />
      <rect x="18" y="25" width="36" height="8" rx="3" fill="#232544" stroke="white" strokeWidth="2" />
      <path d="M36 25V53" stroke="#9d96ff" strokeWidth="3" />
      <path
        d="M36 25C32 25 26 20 29 16C31.5 13 35 18 36 25ZM36 25C40 25 46 20 43 16C40.5 13 37 18 36 25Z"
        stroke="white"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M14 19L16 23M58 18L55 22M13 38H16M56 38H59"
        stroke="white"
        strokeOpacity="0.8"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DisciplineDeviceSvg({
  tintColor = 'var(--accent)',
  className = 'w-24 h-16',
}: {
  tintColor?: string;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 112 76" fill="none" className={className} aria-hidden="true">
      <rect x="24" y="10" width="56" height="40" rx="5" fill="#121426" />
      <rect x="28" y="14" width="48" height="28" rx="3" fill="var(--surface)" />
      <rect x="32" y="18" width="22" height="10" rx="2" fill={tintColor} fillOpacity="0.85" />
      <path
        d="M32 33H52M32 37H46"
        stroke="var(--ink)"
        strokeOpacity="0.3"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M46 50H58L60 58H44L46 50Z" fill="#121426" />
      <path d="M38 58H66" stroke="#121426" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="14" y="28" width="20" height="32" rx="4" fill="#121426" />
      <rect x="16.5" y="31" width="15" height="24" rx="2" fill="var(--surface)" />
      <circle cx="24" cy="39" r="4" fill={tintColor} fillOpacity="0.9" />
      <rect x="70" y="24" width="28" height="36" rx="4" fill="#121426" />
      <rect x="73" y="27" width="22" height="30" rx="2" fill="var(--surface)" />
      <rect x="76" y="31" width="16" height="9" rx="2" fill={tintColor} fillOpacity="0.35" />
      <path
        d="M76 45H91M76 50H87"
        stroke="var(--ink)"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CircularProgressRing({
  percent,
  color = 'var(--ok)',
  size = 56,
}: {
  percent: number;
  color?: string;
  size?: number;
}) {
  const stroke = 5.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--rule)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: offset }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums text-[var(--ink)]">{percent}%</span>
    </div>
  );
}

export function MiniAreaWaveSvg({ className = 'w-full h-14' }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 180 60"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      initial={{ opacity: 0.3, scaleY: 0.4 }}
      whileInView={{ opacity: 1, scaleY: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: 'bottom' }}
    >
      <defs>
        <linearGradient id="areaIndigoGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.92" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <path
        d="M0 44 C18 28, 30 34, 48 22 C66 10, 82 26, 102 18 C122 10, 140 24, 158 14 C168 9, 174 16, 180 20 L180 60 L0 60 Z"
        fill="url(#areaIndigoGrad)"
      />
    </motion.svg>
  );
}

export function MiniLineChartSvg({ className = 'w-full h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 60" fill="none" className={className} aria-hidden="true">
      <motion.path
        d="M4 36 C28 32, 42 46, 62 40 C82 34, 96 14, 118 20 C140 26, 154 14, 176 22"
        stroke="var(--ok)"
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
      />
      <circle cx="62" cy="40" r="4" fill="var(--surface)" stroke="var(--ok)" strokeWidth="2.5" />
      <circle cx="118" cy="20" r="4" fill="var(--surface)" stroke="var(--ok)" strokeWidth="2.5" />
      <circle cx="164" cy="18" r="4.5" fill="var(--ok)" />
    </svg>
  );
}

export function MiniBarWaveSvg({ className = 'w-full h-14' }: { className?: string }) {
  const heights = [24, 38, 18, 48, 28, 42, 22, 34, 44, 26, 36];
  return (
    <svg viewBox="0 0 180 60" className={className} aria-hidden="true">
      {heights.map((h, i) => (
        <motion.rect
          key={i}
          x={i * 16 + 4}
          y={56 - h}
          width="8"
          height={h}
          rx="4"
          fill={i % 2 === 0 ? 'var(--accent)' : 'var(--accent-display)'}
          fillOpacity={i % 2 === 0 ? 0.92 : 0.45}
          initial={{ scaleY: 0.15, opacity: 0.4 }}
          whileInView={{ scaleY: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.48, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
          style={{ transformOrigin: `${i * 16 + 8}px 56px` }}
        />
      ))}
    </svg>
  );
}

export function MiniDonutSvg({
  percent = 94,
  className = 'w-16 h-16',
}: {
  percent?: number;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <circle cx="40" cy="40" r="28" fill="none" stroke="var(--accent-soft)" strokeWidth="13" />
      <motion.circle
        cx="40"
        cy="40"
        r="28"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="13"
        strokeDasharray="112 176"
        initial={{ strokeDashoffset: 112 }}
        whileInView={{ strokeDashoffset: -12 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        strokeLinecap="butt"
      />
      <circle
        cx="40"
        cy="40"
        r="28"
        fill="none"
        stroke="var(--ok)"
        strokeWidth="13"
        strokeDasharray="36 176"
        strokeDashoffset="-130"
        strokeLinecap="butt"
      />
      <text
        x="40"
        y="44"
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="13"
        fontWeight="700"
        className="tabular-nums"
      >
        {percent}%
      </text>
    </svg>
  );
}

export function CrextioDotBars({ className = 'w-full h-24' }: { className?: string }) {
  const days = [
    { d: 'M', h: 36, active: false },
    { d: 'T', h: 24, active: false },
    { d: 'W', h: 18, active: false },
    { d: 'T', h: 34, active: false },
    { d: 'F', h: 48, active: true },
    { d: 'S', h: 22, active: false },
  ];
  return (
    <div className={`flex items-end justify-between gap-2 ${className}`}>
      {days.map((item, idx) => (
        <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
          <div className="h-14 w-full flex flex-col items-center justify-end relative">
            {item.active && (
              <span className="px-1.5 py-0.5 mb-1 rounded-full bg-[#f4c44e] text-[#17182c] text-[10px] font-bold leading-none tabular-nums">
                94%
              </span>
            )}
            <motion.div
              className="w-2 rounded-full"
              initial={{ scaleY: 0.2 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              style={{
                height: `${item.h}px`,
                transformOrigin: 'bottom',
                backgroundColor: item.active ? '#f4c44e' : 'var(--ink)',
                opacity: item.active ? 1 : 0.78,
              }}
            />
            <span
              className="w-2 h-2 rounded-full mt-1"
              style={{
                backgroundColor: item.active ? '#f4c44e' : 'var(--rule-strong)',
              }}
            />
          </div>
          <span className="font-mono-label text-[11px] text-[var(--mute)]">{item.d}</span>
        </div>
      ))}
    </div>
  );
}

export function CrextioRadialDial({
  valueLabel = '32h',
  subLabel = 'Sprint Focus',
}: {
  valueLabel?: string;
  subLabel?: string;
}) {
  const ticks = Array.from({ length: 24 }, (_, i) => i * 15);
  return (
    <div className="relative w-28 h-28 inline-flex items-center justify-center shrink-0">
      <svg viewBox="0 0 112 112" className="w-full h-full" aria-hidden="true">
        {ticks.map((deg) => (
          <line
            key={deg}
            x1="56"
            y1="10"
            x2="56"
            y2="16"
            stroke="var(--rule-strong)"
            strokeWidth="1.8"
            strokeLinecap="round"
            transform={`rotate(${deg} 56 56)`}
          />
        ))}
        <circle
          cx="56"
          cy="56"
          r="42"
          fill="none"
          stroke="#f4c44e"
          strokeWidth="6"
          strokeDasharray="172 264"
          strokeLinecap="round"
          transform="rotate(-90 56 56)"
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-lg leading-none tabular-nums">{valueLabel}</div>
        <div className="text-[11px] text-[var(--mute)] mt-0.5">{subLabel}</div>
      </div>
    </div>
  );
}
