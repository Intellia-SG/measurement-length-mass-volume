// src/components/BeakerVisual.jsx
// Graduated cylinder/jug with liquid fill level and clear non-clipping '?' badge.
export default function BeakerVisual({ value = 500, max = 1000, step = 50, animated = false }) {
  const W = 230;
  const H = 188;
  const topY = 26;
  const botY = 166;
  const leftX = 64;
  const rightX = 146;
  const usableH = botY - topY;
  const yForVal = (v) => botY - (v / max) * usableH;
  const fillY = yForVal(value);

  const ticks = [];
  for (let v = 0; v <= max; v += step) {
    const y = yForVal(v);
    const isMajor = v % (step * 2) === 0;
    ticks.push(
      <line
        key={v}
        x1={rightX - (isMajor ? 10 : 5)}
        y1={y}
        x2={rightX + (isMajor ? 10 : 4)}
        y2={y}
        stroke={isMajor ? '#e2e8f0' : '#94a3b8'}
        strokeWidth={isMajor ? 1.8 : 1}
      />
    );
    if (isMajor && v % (step * 4) === 0) {
      ticks.push(
        <text key={`t${v}`} x={rightX + 14} y={y + 3} className="diagram-label" style={{ fontSize: '9px', fill: '#fde047' }}>
          {v}
        </text>
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`instrument-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label="Graduated container showing a volume reading"
    >
      {/* Liquid fill */}
      <rect
        x={leftX + 2}
        y={fillY}
        width={rightX - leftX - 4}
        height={Math.max(0, botY - fillY)}
        fill="#38bdf8"
        opacity="0.82"
      />
      <line x1={leftX + 2} y1={fillY} x2={rightX - 2} y2={fillY} stroke="#bae6fd" strokeWidth="2.5" />

      {/* Container outline */}
      <path
        d={`M ${leftX} ${topY} L ${leftX} ${botY} L ${rightX} ${botY} L ${rightX} ${topY}`}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {ticks}

      <text x={rightX + 14} y={topY - 8} className="diagram-label" style={{ fontSize: '9px', fill: '#94a3b8' }}>
        ml
      </text>

      {/* '?' badge safely inside or above meniscus without clipping */}
      <rect x={(leftX + rightX) / 2 - 16} y={Math.max(4, fillY - 24)} width="32" height="19" rx="6" fill="#0f172a" stroke="#fde047" strokeWidth="1.5" />
      <text x={(leftX + rightX) / 2} y={Math.max(17, fillY - 11)} textAnchor="middle" className="diagram-num" style={{ fontSize: '0.9rem', fill: '#fde047' }}>
        ?
      </text>
    </svg>
  );
}
