// src/features/play/BossBattle.jsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import FeedbackOverlay from '../../components/FeedbackOverlay.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds, narrate } from '../../utils/audio.js';
import { bossBattleNarration, bossWinNarration } from '../../utils/narration.js';

export default function BossBattle({ questions, world, worldAccent, onComplete, onQuestionResult, muted = false }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [lives, setLives] = useState(3);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [popups, setPopups] = useState([]);

  const boss = world?.boss ?? { name: 'Number Boss', emoji: '👑', reward: 'Boss Badge 👑' };
  const question = questions[index];
  const isLast = index >= questions.length - 1;

  const handleConfirm = () => {
    if (selected === null || confirmed) return;
    const isCorrect = selected === question.correctAnswer;
    setConfirmed(true);
    setShowFeedback(true);

    if (isCorrect) {
      sounds.correct();
      const gained = XP_REWARDS.CORRECT;
      setXp((x) => x + gained);
      setCorrect((c) => c + 1);
      setPopups((p) => [...p, { id: Date.now(), amount: gained, x: '50%', y: '38%' }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1200);
      onQuestionResult?.({ isCorrect: true, xpDelta: gained });
    } else {
      sounds.wrong();
      setLives((l) => Math.max(0, l - 1));
      onQuestionResult?.({ isCorrect: false, xpDelta: 0 });
    }
  };

  const handleDismiss = () => {
    setShowFeedback(false);
    // lives was already decremented in handleConfirm!
    if (lives <= 0) {
      setLost(true);
      return;
    }
    if (isLast) {
      sounds.badge();
      setWon(true);
      if (!muted) narrate(bossWinNarration(), true);
      return;
    }
    setIndex((i) => i + 1);
    setSelected(null);
    setConfirmed(false);
  };

  if (!started) {
    return (
      <div className="w-full max-w-lg mx-auto bg-[#200b3b]/95 border-2 border-rose-500/60 rounded-3xl p-6 text-center shadow-2xl my-auto">
        <motion.div
          className="text-6xl mb-2"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
        >
          {boss.emoji}
        </motion.div>
        <div className="inline-block bg-rose-950/80 border border-rose-400/50 text-rose-300 text-xs font-bold px-3 py-0.5 rounded-full mb-2 uppercase">
          🚨 Measurement Boss Battle
        </div>
        <h2 className="font-display font-black text-2xl sm:text-3xl text-amber-300 mb-2">{boss.name}</h2>
        <p className="text-slate-200 text-sm mb-4 font-semibold">
          Answer {questions.length} questions with 3 lives ❤️❤️❤️ to win <span className="text-amber-300 font-bold">{boss.reward}</span>!
        </p>
        <div className="conversion-fact-box mb-5">
          🔑 Remember: <span className="mass-value">Value × Factor = Result</span>
        </div>
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            if (!muted) narrate(bossBattleNarration(), true);
            setStarted(true);
          }}
        >
          Begin Boss Battle! 👑
        </Button>
      </div>
    );
  }

  if (won) {
    return (
      <motion.div
        className="w-full max-w-lg mx-auto bg-[#1a0d38]/95 border-2 border-amber-400/70 rounded-3xl p-6 text-center shadow-2xl my-auto"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="text-6xl mb-2">🏆</div>
        <h2 className="font-display font-black text-2xl sm:text-3xl text-amber-300 mb-2">Boss Defeated!</h2>
        <p className="text-slate-200 text-sm font-bold mb-2">
          Score: {correct} / {questions.length} · Earned: {boss.reward}
        </p>
        <p className="text-emerald-300 font-display font-black text-base mb-5">
          +{XP_REWARDS.BOSS_WIN} Boss Bonus XP! 🎉
        </p>
        <Button
          variant="primary"
          onClick={() => onComplete?.({ xp: xp + XP_REWARDS.BOSS_WIN, correct, total: questions.length, boss: true })}
        >
          Claim Victory Trophy 🏆
        </Button>
      </motion.div>
    );
  }

  if (lost) {
    return (
      <div className="w-full max-w-lg mx-auto bg-[#2a0c24]/95 border-2 border-rose-400/60 rounded-3xl p-6 text-center shadow-2xl my-auto">
        <div className="text-5xl mb-2">💔</div>
        <h3 className="font-display font-black text-2xl text-rose-300 mb-2">Out of lives!</h3>
        <p className="text-slate-200 text-sm font-semibold mb-4">
          You answered {correct} / {questions.length} correctly. Ready to try again?
        </p>
        <Button
          variant="primary"
          onClick={() => onComplete?.({ xp, correct, total: questions.length, boss: true, lost: true })}
        >
          Back to World Summary
        </Button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-2.5 pb-4">
      <div className="flex items-center justify-center gap-3 flex-wrap text-sm sm:text-base font-display font-bold">
        <div className="bg-[#14082c]/90 border border-rose-400/35 rounded-full px-4 py-1.5">
          {'❤️'.repeat(lives)}{'🖤'.repeat(3 - lives)}
        </div>
        <div className="bg-[#14082c]/90 border border-amber-400/35 rounded-full px-4 py-1.5 text-amber-300">⭐ {xp} XP</div>
        <div className="bg-[#14082c]/90 border border-white/15 rounded-full px-4 py-1.5">📝 {index + 1} / {questions.length}</div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs sm:text-sm font-display font-bold mb-1 text-rose-200">
          <span>{boss.emoji} {boss.name}</span>
          <span>HP: {Math.max(0, questions.length - correct)} / {questions.length}</span>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{
              width: `${((questions.length - correct) / questions.length) * 100}%`,
              background: 'linear-gradient(90deg, #f43f5e, #fb7185)',
            }}
          />
        </div>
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
            Attack! ⚔️
          </Button>
        </div>
      )}

      <FeedbackOverlay
        visible={showFeedback}
        correct={selected === question?.correctAnswer}
        message={selected === question?.correctAnswer ? "Direct hit! Well done! 🎉" : 'Not quite! Remember: Value × Factor = Result'}
        explanation={confirmed ? question?.explanation : null}
        onDismiss={handleDismiss}
        autoAdvanceMs={selected === question?.correctAnswer ? 1600 : undefined}
        dismissLabel={lives <= 0 ? 'See Results →' : 'Continue Battle →'}
      />

      <XPPopup popups={popups} />
    </div>
  );
}
