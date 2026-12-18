// src/components/RulerVisual.jsx
export default function RulerVisual({ value = 10, max = 20, animated = false }) {
  const W = 290;
  const H = 148;
  const padL = 22;
  const padR = 26;
  const rulerY = 74;
  const usableW = W - padL - padR;
  const xForVal = (v) => padL + (v / max) * usableW;

  const ticks = [];
  for (let i = 0; i <= max; i++) {
    const isMajor = i % 5 === 0;
    ticks.push(
      <line
        key={i}
        x1={xForVal(i)}
        y1={rulerY}
        x2={xForVal(i)}
        y2={rulerY + (isMajor ? 18 : 10)}
        stroke="#1e293b"
        strokeWidth={isMajor ? 2.2 : 1.1}
      />
    );
    if (isMajor) {
      ticks.push(
        <text
          key={`l${i}`}
          x={xForVal(i)}
          y={rulerY + 32}
          textAnchor="middle"
          className="diagram-label"
          style={{ fontSize: '10px', fill: '#fde047' }}
        >
          {i}
        </text>
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`instrument-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`Ruler showing ${value} centimetres`}
    >
      <rect x={padL - 4} y={rulerY - 8} width={usableW + 8} height="34" rx="5" fill="#fef08a" stroke="#eab308" strokeWidth="2.5" />
      {ticks}
      <text x={W - 8} y={rulerY + 32} textAnchor="end" className="diagram-label" style={{ fontSize: '10px', fill: '#94a3b8' }}>
        cm
      </text>
      {/* Pointer */}
      <line x1={xForVal(value)} y1={rulerY - 36} x2={xForVal(value)} y2={rulerY - 8} stroke="#fb7185" strokeWidth="3.5" />
      <polygon
        points={`${xForVal(value) - 7},${rulerY - 36} ${xForVal(value) + 7},${rulerY - 36} ${xForVal(value)},${rulerY - 22}`}
        fill="#fb7185"
      />
      <rect x={xForVal(value) - 13} y={rulerY - 58} width="26" height="20" rx="6" fill="#1e1b4b" stroke="#fde047" strokeWidth="1.5" />
      <text x={xForVal(value)} y={rulerY - 43} textAnchor="middle" className="diagram-num" style={{ fontSize: '0.95rem', fill: '#fde047' }}>
        ?
      </text>
    </svg>
  );
}
