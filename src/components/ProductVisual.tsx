import { useState } from 'react';
import type { Product } from '../types/shop.ts';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

function SvgHardwareArt({ product }: { product: Product }) {
  const variant = product.visualVariant;
  const accent = product.accentColor || '#1E3A8A';

  if (variant.startsWith('phone-')) {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="204" rx="54" ry="8" fill="currentColor" opacity="0.08" />
        <rect x="114" y="26" width="92" height="174" rx="16" fill="#0F172A" stroke="#475569" strokeWidth="2" />
        <rect x="120" y="34" width="80" height="158" rx="11" fill={accent} opacity="0.92" />
        <circle cx="160" cy="43" r="3" fill="#0F172A" />
        <rect x="142" y="178" width="36" height="3" rx="1.5" fill="#E2E8F0" opacity="0.7" />
      </svg>
    );
  }

  if (variant.startsWith('laptop-')) {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="196" rx="108" ry="8" fill="currentColor" opacity="0.08" />
        <rect x="64" y="44" width="192" height="122" rx="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        <rect x="72" y="52" width="176" height="106" rx="5" fill={accent} />
        <polygon points="72,158 248,52 248,158" fill="#FFFFFF" opacity="0.1" />
        <path d="M42 168 H278 L266 188 C264 191 260 192 256 192 H64 C60 192 56 191 54 188 Z" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="136" y="174" width="48" height="4" rx="2" fill="#64748B" />
      </svg>
    );
  }

  if (variant === 'earbuds-tws') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="196" rx="76" ry="8" fill="currentColor" opacity="0.08" />
        <rect x="104" y="64" width="112" height="122" rx="32" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <path d="M104 108 H216" stroke="#475569" strokeWidth="2" />
        <circle cx="136" cy="90" r="14" fill={accent} />
        <circle cx="184" cy="90" r="14" fill={accent} />
        <rect x="132" y="96" width="8" height="24" rx="4" fill="#E2E8F0" />
        <rect x="180" y="96" width="8" height="24" rx="4" fill="#E2E8F0" />
        <circle cx="160" cy="144" r="3" fill="#FB923C" />
      </svg>
    );
  }

  if (variant === 'headphones-wired' || variant === 'headphones-overear') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="198" rx="68" ry="8" fill="currentColor" opacity="0.08" />
        <path d="M94 128 C94 74 226 74 226 128" fill="none" stroke="#334155" strokeWidth="10" strokeLinecap="round" />
        <rect x="82" y="114" width="26" height="54" rx="12" fill={accent} stroke="#1E293B" strokeWidth="2" />
        <rect x="212" y="114" width="26" height="54" rx="12" fill={accent} stroke="#1E293B" strokeWidth="2" />
      </svg>
    );
  }

  if (variant === 'watch-square' || variant === 'watch-band' || variant === 'watch-titanium') {
    const isBand = variant === 'watch-band';
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="204" rx="44" ry="7" fill="currentColor" opacity="0.08" />
        <rect x={isBand ? 142 : 134} y="24" width={isBand ? 36 : 52} height="190" rx="12" fill="#334155" />
        <rect x={isBand ? 136 : 114} y={isBand ? 66 : 64} width={isBand ? 48 : 92} height={isBand ? 106 : 112} rx={isBand ? 18 : 22} fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
        <rect x={isBand ? 142 : 122} y={isBand ? 74 : 72} width={isBand ? 36 : 76} height={isBand ? 90 : 96} rx={isBand ? 12 : 14} fill={accent} opacity="0.24" />
        <text x="160" y="118" textAnchor="middle" fill="#F8FAFC" fontSize={isBand ? '13' : '20'} fontWeight="700" fontFamily="JetBrains Mono, monospace">
          10:09
        </text>
        <circle cx="160" cy="142" r={isBand ? 7 : 10} fill="none" stroke="#FB923C" strokeWidth="3" />
      </svg>
    );
  }

  if (variant === 'tablet-pro') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="202" rx="92" ry="8" fill="currentColor" opacity="0.08" />
        <rect x="68" y="42" width="184" height="148" rx="14" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
        <rect x="78" y="52" width="164" height="128" rx="8" fill={accent} opacity="0.9" />
        <polygon points="78,180 242,52 242,180" fill="#FFFFFF" opacity="0.1" />
        <circle cx="160" cy="47" r="2.5" fill="#94A3B8" />
      </svg>
    );
  }

  if (variant === 'speaker-cylinder') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="202" rx="52" ry="8" fill="currentColor" opacity="0.08" />
        <rect x="116" y="42" width="88" height="154" rx="22" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <ellipse cx="160" cy="54" rx="34" ry="8" fill="#334155" />
        <circle cx="160" cy="118" r="24" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
        <circle cx="160" cy="118" r="10" fill={accent} />
      </svg>
    );
  }

  if (variant.startsWith('powerbank-')) {
    const isNano = variant === 'powerbank-nano';
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="200" rx="56" ry="8" fill="currentColor" opacity="0.08" />
        <rect
          x={isNano ? 112 : 102}
          y={isNano ? 56 : 38}
          width={isNano ? 96 : 116}
          height={isNano ? 132 : 154}
          rx="16"
          fill={accent}
          stroke="#64748B"
          strokeWidth="2"
        />
        <circle cx="160" cy="116" r={isNano ? 24 : 18} fill="none" stroke="#FB923C" strokeWidth="3" opacity="0.85" />
        <text x="160" y="168" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {isNano ? '10000mAh' : '20000mAh'}
        </text>
      </svg>
    );
  }

  if (variant === 'charger-gan') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <ellipse cx="160" cy="196" rx="56" ry="8" fill="currentColor" opacity="0.08" />
        <rect x="112" y="64" width="96" height="114" rx="16" fill="#1E293B" stroke="#475569" strokeWidth="2" />
        <rect x="132" y="178" width="10" height="18" rx="2" fill="#94A3B8" />
        <rect x="178" y="178" width="10" height="18" rx="2" fill="#94A3B8" />
        <rect x="134" y="92" width="22" height="8" rx="4" fill="#FB923C" />
        <rect x="164" y="92" width="22" height="8" rx="4" fill="#FB923C" />
        <text x="160" y="154" textAnchor="middle" fill="#E2E8F0" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          65W GaN
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
      <ellipse cx="160" cy="196" rx="88" ry="8" fill="currentColor" opacity="0.08" />
      <rect x="74" y="96" width="172" height="50" rx="10" fill="#334155" stroke="#94A3B8" strokeWidth="2" />
      <rect x="92" y="114" width="24" height="12" rx="2" fill="#0F172A" />
      <rect x="126" y="114" width="24" height="12" rx="2" fill="#0F172A" />
      <rect x="160" y="114" width="18" height="12" rx="3" fill="#FB923C" />
      <rect x="190" y="112" width="32" height="16" rx="2" fill="#0F172A" />
      <path d="M74 121 H42" stroke="#64748B" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function ProductVisual({ product, className = '' }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800/80 ${className}`}>
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/80 text-slate-800 dark:from-slate-800/90 dark:via-slate-900 dark:to-slate-800/60 dark:text-slate-100 ${className}`}
    >
      <div className="h-full w-full p-4 transition-transform duration-300 group-hover:scale-[1.03]">
        <SvgHardwareArt product={product} />
      </div>
      <span className="font-mono absolute right-3 bottom-2.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
        {product.id}
      </span>
    </div>
  );
}
