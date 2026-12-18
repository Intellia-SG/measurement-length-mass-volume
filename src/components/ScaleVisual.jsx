// src/components/ScaleVisual.jsx
// Semi-circular dial scale (0–max kg) with clear major labels and non-overlapping '?' badge.
export default function ScaleVisual({ value = 5, max = 10, unit = 'kg', animated = false }) {
  const W = 280;
  const H = 172;
  const cx = W / 2;
  const cy = 132;
  const r = 82;
  const angleForVal = (v) => Math.PI - (v / max) * Math.PI;

  const ticks = [];
  for (let i = 0; i <= max; i++) {
    const isMajor = i % (max >= 10 ? 2 : 1) === 0;
    const a = angleForVal(i);
    const x1 = cx + Math.cos(a) * (r - 2);
    const y1 = cy - Math.sin(a) * (r - 2);
    const x2 = cx + Math.cos(a) * (r - (isMajor ? 14 : 8));
    const y2 = cy - Math.sin(a) * (r - (isMajor ? 14 : 8));
    ticks.push(
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isMajor ? '#fde047' : '#94a3b8'}
        strokeWidth={isMajor ? 2.2 : 1.2}
      />
    );
    if (isMajor) {
      const lx = cx + Math.cos(a) * (r + 14);
      const ly = cy - Math.sin(a) * (r + 14) + 3;
      ticks.push(
        <text key={`lbl-${i}`} x={lx} y={ly} textAnchor="middle" className="diagram-label" style={{ fontSize: '9.5px', fill: '#e2e8f0' }}>
          {i}
        </text>
      );
    }
  }

  const needleAngle = angleForVal(value);
  const needleX = cx + Math.cos(needleAngle) * (r - 20);
  const needleY = cy - Math.sin(needleAngle) * (r - 20);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`instrument-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`Scale showing a mass reading in ${unit}`}
    >
      {/* Dial arc */}
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="rgba(255,255,255,0.05)" stroke="#facc15" strokeWidth="3" />
      {ticks}

      {/* Needle */}
      <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="7" fill="#fb7185" />

      {/* Base readout box with '?' — never overlaps the needle! */}
      <rect x={cx - 46} y={cy + 8} width="92" height="24" rx="7" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
      <text x={cx} y={cy + 25} textAnchor="middle" className="diagram-num" style={{ fontSize: '0.95rem', fill: '#fde047' }}>
        ? {unit}
      </text>
    </svg>
  );
}
