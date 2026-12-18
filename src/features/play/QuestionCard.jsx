// src/features/play/QuestionCard.jsx
import React from 'react';
import HintBubble from '../../components/HintBubble.jsx';
import MeasureDiagram from '../../components/MeasureDiagram.jsx';
import ArrayGrid from '../../components/ArrayGrid.jsx';
import RulerVisual from '../../components/RulerVisual.jsx';
import ScaleVisual from '../../components/ScaleVisual.jsx';
import BeakerVisual from '../../components/BeakerVisual.jsx';
import { playClickSound } from '../../utils/audio.js';

export default function QuestionCard({
  question,
  selected,
  confirmed,
  onSelect,
  showHint,
  worldAccent,
}) {
  const {
    questionText, visual, options, correctAnswer, explanation,
    value, factor, result, missingSlot, unitBig, unitSmall, category,
    itemEmoji, max, unitLabel, type,
  } = question;

  const topicLabel = type.replace(/_/g, ' ');

  return (
    <div className="question-card text-left">
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="topic-badge mb-0" style={{ borderColor: `${worldAccent}88`, color: worldAccent }}>
          {topicLabel}
        </div>
        {itemEmoji && <span className="text-xl">{itemEmoji}</span>}
      </div>

      <p className="question-text">{questionText}</p>

      {visual === 'diagram' && (
        <div className="question-visual">
          <MeasureDiagram
            value={value}
            factor={factor}
            result={result}
            missing={missingSlot || 'none'}
            unitBig={unitBig}
            unitSmall={unitSmall}
            animated
          />
        </div>
      )}
      {visual === 'instrument' && (
        <div className="question-visual">
          {category === 'length' && <RulerVisual value={value} max={max} animated />}
          {category === 'mass' && <ScaleVisual value={value} max={max} unit={unitLabel} animated />}
          {category === 'volume' && <BeakerVisual value={value} max={max} step={50} animated />}
        </div>
      )}
      {visual === 'grid' && (
        <div className="question-visual">
          <ArrayGrid groups={1} size={Math.min(value, 10)} itemEmoji={itemEmoji || '📦'} />
        </div>
      )}

      {showHint && !confirmed && (
        <HintBubble>{question.hint1}</HintBubble>
      )}

      <div className="options-grid">
        {options.map((opt) => {
          let cls = 'option-btn';
          if (confirmed) {
            if (opt === correctAnswer) cls += ' correct';
            else if (opt === selected) cls += ' wrong';
            else cls += ' disabled';
          } else if (selected === opt) {
            cls += ' selected';
          }
          return (
            <button
              key={opt}
              className={cls}
              onClick={() => {
                if (!confirmed) {
                  playClickSound();
                  onSelect(opt);
                }
              }}
              disabled={confirmed}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {confirmed && explanation && (
        <div className="mt-3 p-3.5 rounded-xl bg-white/5 border border-white/10 text-sm sm:text-base text-slate-100 font-bold">
          💡 {explanation}
        </div>
      )}

      <div className="mascot-container mt-3">
        <span className="mascot" aria-hidden="true">🐣</span>
        <div className="speech-bubble">
          {confirmed
            ? selected === correctAnswer
              ? 'Brilliant! You got it! 🎉'
              : "Keep trying! You'll get it! 💪"
            : 'Think about the units and the conversion…'}
        </div>
      </div>
    </div>
  );
}
