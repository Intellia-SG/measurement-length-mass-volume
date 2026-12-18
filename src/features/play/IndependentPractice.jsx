// src/features/play/IndependentPractice.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';

export default function IndependentPractice({ questions, worldAccent, onComplete, onQuestionResult }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [showFeedback, setShowFeedback] = useState(false);
  const [popups, setPopups] = useState([]);

  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (selected === null || confirmed) return;
    const isCorrect = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);

    if (isCorrect) {
      sounds.correct();
      const newStreak = streak + 1;
      setStreak(newStreak);
      const gained = newStreak >= 5 ? XP_REWARDS.STREAK_BONUS : XP_REWARDS.CORRECT;
      setXp((x) => x + gained);
      setCorrect((c) => c + 1);
      setPopups((p) => [...p, { id: Date.now(), amount: gained, x: '50%', y: '38%' }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1200);
      onQuestionResult?.({ isCorrect: true, xpDelta: gained });
    } else {
      sounds.wrong();
      setStreak(0);
      setLives((l) => Math.max(0, l - 1));
      onQuestionResult?.({ isCorrect: false, xpDelta: 0 });
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    if (isLast || lives <= 0) {
      onComplete?.({ xp, correct, total: questions.length, streak });
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setConfirmed(false);
    }
  };

  if (!question) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-2.5 pb-4">
      <div className="flex items-center justify-center gap-3 flex-wrap text-sm sm:text-base font-display font-bold">
        <div className="bg-[#14082c]/90 border border-rose-400/35 rounded-full px-4 py-1.5">
          {'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}
        </div>
        <div className="bg-[#14082c]/90 border border-amber-400/35 rounded-full px-4 py-1.5 text-amber-300">⭐ {xp} XP</div>
        {streak >= 2 && <div className="bg-[#14082c]/90 border border-orange-400/40 rounded-full px-4 py-1.5 text-orange-300">🔥 {streak} Streak</div>}
        <div className="bg-[#14082c]/90 border border-white/15 rounded-full px-4 py-1.5">📝 {index + 1} / {questions.length}</div>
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
            showHint={false}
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
        message={selected === question?.correctAnswer ? 'Brilliant! Keep going! 🎉' : 'Almost! Check the units carefully.'}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 1600 : undefined}
        dismissLabel={lives <= 0 ? 'See Results →' : 'Got It, Next →'}
      />

      <XPPopup popups={popups} />
    </div>
  );
}
