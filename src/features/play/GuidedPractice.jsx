// src/features/play/GuidedPractice.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';

export default function GuidedPractice({ questions, worldAccent, onComplete, onQuestionResult }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [popups, setPopups] = useState([]);

  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (selected === null || confirmed) return;
    const ok = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);
    if (ok) {
      sounds.correct();
      setXp((x) => x + XP_REWARDS.CORRECT);
      setCorrect((c) => c + 1);
      setPopups((p) => [...p, { id: Date.now(), amount: XP_REWARDS.CORRECT, x: '50%', y: '38%' }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1200);
      onQuestionResult?.({ isCorrect: true, xpDelta: XP_REWARDS.CORRECT });
    } else {
      sounds.wrong();
      onQuestionResult?.({ isCorrect: false, xpDelta: 0 });
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    if (isLast) {
      onComplete?.({ xp, correct, total: questions.length });
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setConfirmed(false);
  };

  if (!question) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-2.5 pb-4">
      <div className="flex items-center justify-center gap-3 flex-wrap text-sm sm:text-base font-display font-bold">
        <div className="bg-[#14082c]/90 border border-white/15 rounded-full px-4 py-1.5">📝 {index + 1} / {questions.length}</div>
        <div className="bg-[#14082c]/90 border border-amber-400/35 rounded-full px-4 py-1.5 text-amber-300">⭐ {xp} XP</div>
        <div className="bg-[#14082c]/90 border border-emerald-400/35 rounded-full px-4 py-1.5 text-emerald-300">✅ {correct}</div>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${(index / questions.length) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.22 }}
        >
          <QuestionCard
            question={question}
            selected={selected}
            confirmed={confirmed}
            onSelect={setSelected}
            showHint
            worldAccent={worldAccent}
          />
        </motion.div>
      </AnimatePresence>

      {!confirmed && (
        <div className="text-center pt-1">
          <Button variant="primary" onClick={handleConfirm} disabled={selected === null}>
            Check Answer ✓
          </Button>
        </div>
      )}

      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question?.correctAnswer}
        message={selected === question?.correctAnswer ? "Excellent! You've got it! 🎉" : 'Not quite — check the explanation!'}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 1600 : undefined}
        dismissLabel="Got It, Next →"
      />
      <XPPopup popups={popups} />
    </div>
  );
}
