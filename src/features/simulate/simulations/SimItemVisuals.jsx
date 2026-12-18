// src/features/simulate/simulations/SimItemVisuals.jsx
// Crisp storybook visuals for simulation items — uses generated JPGs where available
// and custom multi-layered SVG artwork for the rice bag, juice box, lemonade pitcher, and watering can.
import React from 'react';

export function RiceBagSvg({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="riceBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="riceBag" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fffbeb" />
          <stop offset="100%" stopColor="#e7d3b0" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="18" fill="url(#riceBg)" />
      {/* Tied top */}
      <path d="M38 14 L62 14 L56 26 L44 26 Z" fill="#d6b98c" stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="40" y="24" width="20" height="5" rx="2.5" fill="#7c3aed" />
      {/* Bag body */}
      <path d="M26 32 Q20 62 24 84 Q50 90 76 84 Q80 62 74 32 Q50 26 26 32 Z" fill="url(#riceBag)" stroke="#92400e" strokeWidth="2.5" />
      {/* Rice grains texture */}
      <ellipse cx="36" cy="40" rx="3" ry="1.6" fill="#fef9c3" transform="rotate(-20 36 40)" />
      <ellipse cx="64" cy="41" rx="3" ry="1.6" fill="#fef9c3" transform="rotate(20 64 41)" />
      <ellipse cx="33" cy="74" rx="3" ry="1.6" fill="#fef9c3" transform="rotate(15 33 74)" />
      {/* Label */}
      <rect x="30" y="45" width="40" height="26" rx="6" fill="#ffffff" stroke="#b45309" strokeWidth="2" />
      <text x="50" y="56" textAnchor="middle" fontSize="9" fontWeight="900" fill="#78350f" fontFamily="Fredoka, sans-serif">RICE</text>
      <text x="50" y="67" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed" fontFamily="Fredoka, sans-serif">1 kg</text>
    </svg>
  );
}

export function JuiceBoxSvg({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="jbBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id="jbBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="18" fill="url(#jbBg)" />
      {/* Straw */}
      <path d="M56 26 L56 14 L68 10" fill="none" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Box */}
      <rect x="28" y="26" width="44" height="60" rx="7" fill="url(#jbBody)" stroke="#9a3412" strokeWidth="2.5" />
      <path d="M28 34 L72 34" stroke="#fed7aa" strokeWidth="2" />
      {/* Orange emblem */}
      <circle cx="50" cy="48" r="10" fill="#fde047" stroke="#c2410c" strokeWidth="2" />
      <ellipse cx="54" cy="39" rx="4" ry="2.2" fill="#22c55e" transform="rotate(-25 54 39)" />
      {/* Label */}
      <rect x="31" y="62" width="38" height="17" rx="5" fill="#ffffff" />
      <text x="50" y="74" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#c2410c" fontFamily="Fredoka, sans-serif">250 ml</text>
    </svg>
  );
}

export function LemonadeJugSvg({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ljBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ecfeff" />
          <stop offset="100%" stopColor="#cffafe" />
        </linearGradient>
        <linearGradient id="ljJuice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="18" fill="url(#ljBg)" />
      {/* Handle */}
      <path d="M68 38 Q84 38 84 56 Q84 72 68 72" fill="none" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />
      {/* Pitcher body */}
      <path d="M24 24 L30 82 Q50 88 68 82 L72 24 Z" fill="#ffffff" fillOpacity="0.85" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Liquid */}
      <path d="M27 42 L31 80 Q50 85 67 80 L69 42 Q50 46 27 42 Z" fill="url(#ljJuice)" />
      {/* Lemon slice */}
      <circle cx="44" cy="57" r="7" fill="#fef08a" stroke="#eab308" strokeWidth="1.5" />
      {/* Label */}
      <rect x="30" y="64" width="38" height="16" rx="5" fill="#ffffff" stroke="#0284c7" strokeWidth="1.5" />
      <text x="49" y="75" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369a1" fontFamily="Fredoka, sans-serif">500 ml</text>
    </svg>
  );
}

export function WateringCanSvg({ className = 'w-14 h-14' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="wcBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0fdfa" />
          <stop offset="100%" stopColor="#ccfbf1" />
        </linearGradient>
        <linearGradient id="wcBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="96" height="96" rx="18" fill="url(#wcBg)" />
      {/* Handle */}
      <path d="M58 32 Q84 26 84 56 Q84 74 66 74" fill="none" stroke="#0f766e" strokeWidth="5.5" strokeLinecap="round" />
      {/* Spout */}
      <path d="M32 62 L14 36 L20 32 L36 52 Z" fill="#14b8a6" stroke="#0f766e" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="15" cy="33" rx="5" ry="3" fill="#facc15" stroke="#0f766e" strokeWidth="1.8" transform="rotate(-40 15 33)" />
      {/* Can body */}
      <rect x="30" y="38" width="40" height="44" rx="9" fill="url(#wcBody)" stroke="#0f766e" strokeWidth="2.5" />
      <ellipse cx="50" cy="38" rx="16" ry="5" fill="#99f6e4" stroke="#0f766e" strokeWidth="2" />
      {/* Label */}
      <rect x="35" y="51" width="30" height="19" rx="5" fill="#ffffff" />
      <text x="50" y="64" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0f766e" fontFamily="Fredoka, sans-serif">1 L</text>
    </svg>
  );
}

export function SimItemThumb({ item, className = 'w-14 h-14' }) {
  if (item.image) {
    return (
      <img
        src={item.image}
        alt={item.name}
        className={`${className} rounded-xl object-cover border border-white/25 shadow-sm shrink-0`}
      />
    );
  }
  switch (item.svgType) {
    case 'rice': return <RiceBagSvg className={`${className} shrink-0`} />;
    case 'juice': return <JuiceBoxSvg className={`${className} shrink-0`} />;
    case 'lemonade': return <LemonadeJugSvg className={`${className} shrink-0`} />;
    case 'can': return <WateringCanSvg className={`${className} shrink-0`} />;
    default: return <span className="text-3xl">{item.emoji || '📦'}</span>;
  }
}
