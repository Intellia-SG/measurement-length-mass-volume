// src/components/FloatingSymbols.jsx
import React from 'react';

const SYMBOLS = [
  { text: '📏', top: '12%', left: '6%', size: '26px' },
  { text: '1 m = 100 cm', top: '16%', left: '80%', size: '16px' },
  { text: '1 kg = 1000 g', top: '76%', left: '6%', size: '16px' },
  { text: '⚖️', top: '82%', left: '86%', size: '26px' },
  { text: '🧴', top: '44%', left: '92%', size: '24px' },
  { text: '1 L = 1000 ml', top: '26%', left: '46%', size: '16px' },
  { text: '× 100', top: '68%', left: '50%', size: '18px' },
  { text: '× 1000', top: '88%', left: '34%', size: '18px' },
  { text: '🐣', top: '36%', left: '4%', size: '24px' },
];

export function FloatingSymbols() {
  return (
    <div className="floating-bg-container pointer-events-none select-none z-0" aria-hidden="true">
      {SYMBOLS.map((s, idx) => (
        <span
          key={idx}
          className="floating-bg-item opacity-15 font-mono select-none"
          style={{
            top: s.top,
            left: s.left,
            fontSize: s.size,
            animationDelay: `${idx * 2}s`,
          }}
        >
          {s.text}
        </span>
      ))}
    </div>
  );
}

export default FloatingSymbols;
