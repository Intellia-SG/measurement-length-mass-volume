// src/features/play/TimedChallenge.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QuestionCard from './QuestionCard.jsx';
import Button from '../../components/Button.jsx';
import { XPPopup } from '../../components/CoinCounter.jsx';
import { XP_REWARDS } from '../../config/worlds.config.js';
import { sounds } from '../../utils/audio.js';

const TIME_LIMIT = 60;

export default function TimedChallenge({ questions, worldAccent, onComplete, onQuestionResult }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);
  const [xp, setXp] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [finished, setFinished] = useState(false);
  const [popups, setPopups] = useState([]);

  const timerRef = useRef(null);
  const advanceRef = useRef(null);
  const completedRef = useRef(false);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      clearInterval(timerRef.current);
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, []);

  useEffect(() => {
    if ((finished || index >= questions.length) && !completedRef.current) {
      completedRef.current = true;
      clearInterval(timerRef.current);
      onComplete?.({ xp, correct, total: questions.length, timed: true });
    }
  }, [finished, index, questions.length, xp, correct, onComplete]);

  const question = questions[index];
  if (!question) return null;

  const timerColor = timeLeft <= 10 ? '#f43f5e' : timeLeft <= 20 ? '#facc15' : '#4ade80';
  const timerPct = (timeLeft / TIME_LIMIT) * 100;

  const handleConfirm = () => {
    if (selected === null || confirmed || finished) return;
    const isCorrect = selected === question.correctAnswer;
    setConfirmed(true);
    if (isCorrect) {
      sounds.correct();
      const gained = XP_REWARDS.CORRECT + 5;
      setXp((x) => x + gained);
      setCorrect((c) => c + 1);
      setPopups((p) => [...p, { id: Date.now(), amount: gained, x: '50%', y: '38%' }]);
      setTimeout(() => setPopups((p) => p.slice(1)), 1100);
      onQuestionResult?.({ isCorrect: true, xpDelta: gained });
    } else {
      sounds.wrong();
      onQuestionResult?.({ isCorrect: false, xpDelta: 0 });
    }

    advanceRef.current = setTimeout(() => {
      setIndex((i) => i + 1);
      setSelected(null);
      setConfirmed(false);
    }, 1000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto flex flex-col gap-2.5 pb-4">
      <div className="flex items-center justify-center gap-3 flex-wrap text-sm sm:text-base font-display font-bold">
        <div className="bg-[#14082c]/90 border border-white/15 rounded-full px-4 py-1.5 font-black" style={{ color: timerColor }}>
          ⏱️ {timeLeft}s
        </div>
        <div className="bg-[#14082c]/90 border border-amber-400/35 rounded-full px-4 py-1.5 text-amber-300">⭐ {xp} XP</div>
        <div className="bg-[#14082c]/90 border border-white/15 rounded-full px-4 py-1.5">📝 {index + 1} / {questions.length}</div>
      </div>

      <div className="progress-bar-track">
        <div
          className="progress-bar-fill"
          style={{
            width: `${timerPct}%`,
            background: timerColor,
            transition: 'width 1s linear',
          }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.18 }}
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
          <Button variant="primary" onClick={handleConfirm} disabled={selected === null || finished}>
            Answer! ⚡
          </Button>
        </div>
      )}

      <XPPopup popups={popups} />
    </div>
  );
}
