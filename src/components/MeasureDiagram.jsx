// src/components/MeasureDiagram.jsx
export default function MeasureDiagram({
  value,
  factor,
  result,
  missing = 'none',
  unitBig = '',
  unitSmall = '',
  animated = false,
}) {
  const isMissing = (slot) => missing === slot;
  const display = (val, slot) => (isMissing(slot) ? '?' : val);
  const fillFor = (slot) => (isMissing(slot) ? '#FFF9C4' : slot === 'result' ? '#60a5fa' : '#fb923c');
  const strokeFor = (slot) => (isMissing(slot) ? '#facc15' : slot === 'result' ? '#1d4ed8' : '#c2410c');
  const dashFor = (slot) => (isMissing(slot) ? '6 4' : 'none');

  const resultStr = String(display(result, 'result'));
  const resultFontSize = resultStr.length >= 5 ? '0.95rem' : resultStr.length >= 4 ? '1.1rem' : '1.3rem';

  return (
    <svg
      viewBox="0 0 280 232"
      className={`measure-diagram${animated ? ' animated' : ''}`}
      role="img"
      aria-label={`Conversion diagram: ${value} ${unitBig} times ${factor} equals ${result} ${unitSmall}`}
    >
      <line x1="140" y1="84" x2="75" y2="150" stroke="#a78bfa" strokeWidth="3.5" />
      <line x1="140" y1="84" x2="205" y2="150" stroke="#a78bfa" strokeWidth="3.5" />

      {/* Result — top circle */}
      <circle
        cx="140"
        cy="56"
        r="40"
        fill={fillFor('result')}
        stroke={strokeFor('result')}
        strokeWidth="3"
        strokeDasharray={dashFor('result')}
      />
      <text x="140" y="63" textAnchor="middle" className="diagram-num" style={{ fontSize: resultFontSize }}>
        {resultStr}
      </text>
      <text x="140" y="12" textAnchor="middle" className="diagram-label">
        Result{unitSmall ? ` (${unitSmall})` : ''}
      </text>

      {/* Value — bottom-left */}
      <circle
        cx="75"
        cy="176"
        r="34"
        fill={fillFor('value')}
        stroke={strokeFor('value')}
        strokeWidth="3"
        strokeDasharray={dashFor('value')}
      />
      <text x="75" y="183" textAnchor="middle" className="diagram-num">
        {display(value, 'value')}
      </text>
      <text x="75" y="224" textAnchor="middle" className="diagram-label">
        Value{unitBig ? ` (${unitBig})` : ''}
      </text>

      {/* Factor — bottom-right */}
      <circle
        cx="205"
        cy="176"
        r="34"
        fill={fillFor('factor')}
        stroke={strokeFor('factor')}
        strokeWidth="3"
        strokeDasharray={dashFor('factor')}
      />
      <text x="205" y="183" textAnchor="middle" className="diagram-num">
        {display(factor, 'factor')}
      </text>
      <text x="205" y="224" textAnchor="middle" className="diagram-label">
        × Factor
      </text>
    </svg>
  );
}
