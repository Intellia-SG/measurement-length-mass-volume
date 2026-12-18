// src/features/reflect/ReflectPhase.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { WORLDS } from '../../config/worlds.config.js';
import { narrate, stopNarration, playClickSound, sounds } from '../../utils/audio.js';

const RECAP_QUESTIONS = [
  {
    id: 'length',
    prompt: "Section A (Length): Zara's garden ribbon is 2 m long. How many centimetres is that?",
    options: [
      { text: '20 cm (2 × 10)', correct: false },
      { text: '200 cm (2 × 100)', correct: true },
      { text: '2,000 cm (2 × 1,000)', correct: false },
      { text: '102 cm (2 + 100)', correct: false },
    ],
    explanation: '1 metre = 100 centimetres, so 2 m × 100 = 200 cm!',
  },
  {
    id: 'mass',
    prompt: 'Section B (Mass): Kabir compares a 3 kg rice bag with two 500 g sugar packs. Which is heavier?',
    options: [
      { text: 'The 3 kg rice bag (3,000 g > 1,000 g)', correct: true },
      { text: 'Two 500 g sugar packs (500 g > 3 g)', correct: false },
      { text: 'They weigh the exact same', correct: false },
      { text: 'You cannot compare kg and g', correct: false },
    ],
    explanation: '1 kg = 1,000 g, so 3 kg = 3,000 g, which is much heavier than 500 g + 500 g = 1,000 g!',
  },
  {
    id: 'volume',
    prompt: 'Section C (Volume): How many 250 ml orange juice boxes fill one 1 Litre (1,000 ml) pitcher?',
    options: [
      { text: '2 boxes (500 ml)', correct: false },
      { text: '3 boxes (750 ml)', correct: false },
      { text: '4 boxes (1,000 ml = 1 L)', correct: true },
      { text: '10 boxes (2,500 ml)', correct: false },
    ],
    explanation: '1 Litre = 1,000 ml, and 4 × 250 ml = 1,000 ml = 1 L!',
  },
];

export function ReflectPhase({
  xp = 0,
  stars = 0,
  bestStreak = 0,
  worldResults = Array(10).fill(null),
  muted = false,
  onComplete,
}) {
  const [recapIdx, setRecapIdx] = useState(0);
  const [recapAnswers, setRecapAnswers] = useState({});
  const [recapCompleted, setRecapCompleted] = useState(false);
  const [reflectionText, setReflectionText] = useState('');
  const [recapFeedback, setRecapFeedback] = useState(null);

  const minLength = 8;
  const currentRecapQ = RECAP_QUESTIONS[recapIdx];

  useEffect(() => {
    if (!muted) {
      narrate('Reflect Phase! Review Length, Mass, and Volume with Chirpy.', true);
    }
    return () => stopNarration();
  }, [muted]);

  const handleRecapSelect = (opt) => {
    if (recapFeedback) return;
    playClickSound();
    setRecapAnswers((prev) => ({ ...prev, [currentRecapQ.id]: opt.text }));
    if (opt.correct) {
      sounds.correct();
      setRecapFeedback({ status: 'correct', text: currentRecapQ.explanation });
    } else {
      sounds.wrong();
      setRecapFeedback({ status: 'wrong', text: `Good try! ${currentRecapQ.explanation}` });
    }
  };

  const handleNextRecap = () => {
    playClickSound();
    setRecapFeedback(null);
    if (recapIdx < RECAP_QUESTIONS.length - 1) {
      setRecapIdx((i) => i + 1);
    } else {
      setRecapCompleted(true);
    }
  };

  const handleSubmit = () => {
    sounds.badge();
    if (!muted) {
      narrate('Amazing work! You are a Grade 4 Measurement Master!', true);
    }
    onComplete?.();
  };

  const charCount = reflectionText.trim().length;

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-4xl max-h-[calc(100dvh-var(--header-h,56px)-16px)] reflect-card bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col items-center fade-in-up z-20 my-auto overflow-y-auto">
        <div className="phase-band phase-band--reflect shrink-0" />

        <h2 className="font-display font-black text-xl sm:text-3xl text-white mb-3 flex items-center gap-2.5 shrink-0">
          <span className="text-2xl sm:text-3xl">📓</span>
          <span>Measurement Recap &amp; Scorecard</span>
        </h2>

        {!recapCompleted && currentRecapQ && (
          <div className="w-full bg-[#1e1044]/95 border-2 border-purple-400/40 rounded-2xl p-4 sm:p-5 flex flex-col items-center gap-3 mb-2 shrink-0 fade-in-up">
            <div className="w-full flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs sm:text-sm font-bold text-amber-300 uppercase tracking-wider">
                📝 Recap Quiz (Question {recapIdx + 1} of {RECAP_QUESTIONS.length})
              </span>
              <span className="text-xs text-slate-300 font-bold">
                Length · Mass · Volume
              </span>
            </div>

            <p className="font-display font-black text-base sm:text-xl text-white text-center leading-snug">
              {currentRecapQ.prompt}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
              {currentRecapQ.options.map((opt, oi) => {
                const isSelected = recapAnswers[currentRecapQ.id] === opt.text;
                const showResult = Boolean(recapFeedback);
                return (
                  <button
                    key={oi}
                    disabled={showResult}
                    onClick={() => handleRecapSelect(opt)}
                    className={`p-3 rounded-xl border-2 font-display text-xs sm:text-base text-left transition cursor-pointer flex items-center justify-between ${
                      showResult
                        ? opt.correct
                          ? 'border-emerald-400 bg-emerald-950/80 text-white'
                          : isSelected
                          ? 'border-rose-400 bg-rose-950/80 text-white'
                          : 'border-white/10 bg-white/5 text-slate-400 opacity-60'
                        : 'border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <span className="flex-1 font-bold">{opt.text}</span>
                    <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono ml-2 shrink-0">
                      {String.fromCharCode(65 + oi)}
                    </span>
                  </button>
                );
              })}
            </div>

            {recapFeedback && (
              <div className="w-full flex items-center justify-between mt-1 gap-2 flex-wrap">
                <span
                  className={`text-xs sm:text-sm font-extrabold ${
                    recapFeedback.status === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {recapFeedback.text}
                </span>
                <button
                  onClick={handleNextRecap}
                  className="btn-gold text-xs sm:text-sm font-black py-2 px-5 rounded-full shrink-0 cursor-pointer shadow-lg hover:scale-105 transition ml-auto"
                >
                  {recapIdx < RECAP_QUESTIONS.length - 1 ? 'Next Question →' : 'View Final Scorecard ✓'}
                </button>
              </div>
            )}
          </div>
        )}

        {recapCompleted && (
          <div className="w-full flex flex-col items-center fade-in-up gap-3">
            {/* Top 3 Score Cards */}
            <div className="grid grid-cols-3 gap-2.5 w-full shrink-0">
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">✨</span>
                <span className="font-display font-black text-xl sm:text-3xl text-amber-400">{xp}</span>
                <span className="text-xs font-black text-slate-200">Total XP</span>
              </div>
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">⭐</span>
                <span className="font-display font-black text-xl sm:text-3xl text-amber-400">{stars} / 30</span>
                <span className="text-xs font-black text-slate-200">World Stars</span>
              </div>
              <div className="bg-[#1a0e42]/95 border-2 border-purple-400/35 rounded-2xl p-3 flex flex-col items-center text-center shadow-lg">
                <span className="text-xl mb-0.5">🔥</span>
                <span className="font-display font-black text-xl sm:text-3xl text-amber-400">{bestStreak}</span>
                <span className="text-xs font-black text-slate-200">Best Streak</span>
              </div>
            </div>

            {/* Key Conversion Summary */}
            <div className="w-full bg-[#120728] border border-cyan-400/35 rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs font-bold">
              <div className="bg-white/5 rounded-xl p-2">
                <span className="text-amber-300 block font-display font-black">📏 Length</span>
                <span className="text-slate-200 font-mono">1 m = 100 cm · 1 cm = 10 mm</span>
              </div>
              <div className="bg-white/5 rounded-xl p-2">
                <span className="text-amber-300 block font-display font-black">⚖️ Mass</span>
                <span className="text-slate-200 font-mono">1 kg = 1,000 g</span>
              </div>
              <div className="bg-white/5 rounded-xl p-2">
                <span className="text-amber-300 block font-display font-black">🧴 Volume</span>
                <span className="text-slate-200 font-mono">1 L = 1,000 ml</span>
              </div>
            </div>

            {/* 10 Worlds Results Strip */}
            <div className="w-full flex flex-col items-center shrink-0">
              <span className="text-[11px] font-black text-amber-400 tracking-wider uppercase mb-1.5">
                10 WORLD RESULTS
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 w-full">
                {WORLDS.map((w, idx) => {
                  const res = worldResults[idx];
                  return (
                    <div
                      key={w.id}
                      className="bg-[#1a0e42]/80 border border-purple-400/30 rounded-xl p-1.5 flex flex-col items-center justify-between text-center min-h-[46px]"
                    >
                      <span className="text-[10px] font-black text-slate-300">W{idx + 1}</span>
                      <span className="text-xs font-black text-amber-400">
                        {res != null && res > 0 ? `${res}★` : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reflection Box */}
            <div className="w-full flex items-start gap-3 shrink-0">
              <div className="w-12 h-12 rounded-full bg-[#1e0e4a] border-2 border-amber-400 flex items-center justify-center text-2xl shadow-lg shrink-0 mt-1">
                🐣
              </div>
              <div className="flex-1 flex flex-col text-left">
                <h3 className="font-display font-black text-sm sm:text-base text-white mb-1 leading-tight">
                  Tell Chirpy: Which unit rule helped you most today?
                </h3>
                <div className="w-full bg-[#0e0626] border-2 border-purple-400/40 rounded-2xl p-2.5 flex flex-col shadow-inner">
                  <textarea
                    rows="2"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="I learned that 1 m = 100 cm and 1 kg = 1,000 g..."
                    className="w-full bg-transparent text-sm sm:text-base font-bold text-white placeholder-slate-400 outline-none resize-none font-sans"
                  />
                  <div className="text-[11px] font-bold text-slate-300 text-right mt-0.5">
                    {charCount} / {minLength} min characters
                  </div>
                </div>
              </div>
            </div>

            <button
              disabled={charCount < minLength}
              onClick={handleSubmit}
              className="btn-gold font-display font-black text-sm sm:text-base px-8 py-2.5 rounded-full shadow-[0_0_25px_rgba(250,204,21,0.65)] hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              Complete Measurement Quest! 🏆
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const CONFETTI_ITEMS = ['🎉', '⭐', '✨', '📏', '⚖️', '🧴', '🏆', '🎀'];

export function CelebrationScreen({ xp = 0, stars = 0, bestStreak = 0, onRestart }) {
  return (
    <div className="w-screen h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden select-none z-20 bg-[#0c0424]">
      <FloatingSymbols />

      {/* Pure Framer Motion Celebration Sparkles */}
      {Array.from({ length: 14 }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ y: -40, x: `${(i * 7 + 5) % 95}vw`, opacity: 0 }}
          animate={{ y: '105vh', opacity: [0, 1, 1, 0], rotate: 360 }}
          transition={{ duration: 3.5 + (i % 3), repeat: Infinity, delay: i * 0.25, ease: 'linear' }}
          className="fixed top-0 left-0 text-2xl pointer-events-none z-10"
        >
          {CONFETTI_ITEMS[i % CONFETTI_ITEMS.length]}
        </motion.span>
      ))}

      <div className="w-full max-w-md glass-card flex flex-col items-center text-center fade-in-up z-30 my-auto py-6 px-6 border-2 border-amber-400/50 rounded-3xl bg-[#160a36]/95 shadow-2xl">
        <span className="text-6xl mb-2 animate-bounce">🏆🐣</span>

        <div className="bg-[#1c0d38] border border-amber-400/40 text-amber-300 text-xs font-bold px-4 py-1 rounded-full mb-2">
          Grade 4 Math: Measurement Mastered!
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
          Measurement Champion!
        </h1>

        <p className="text-slate-200 text-xs sm:text-sm mb-4 leading-relaxed font-bold">
          Awesome job! You mastered Length (mm, cm, m, km), Mass (g, kg), and Volume (ml, L) with Zara, Kabir, and Chirpy!
        </p>

        <div className="grid grid-cols-3 gap-2.5 w-full mb-5">
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">XP</span>
            <span className="font-display font-black text-xl text-amber-300">{xp}</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">STARS</span>
            <span className="font-display font-black text-xl text-amber-300">{stars} / 30</span>
          </div>
          <div className="bg-[#1e1342] border border-purple-400/30 rounded-2xl p-2.5 text-center">
            <span className="text-[10px] text-slate-400 font-bold block">STREAK</span>
            <span className="font-display font-black text-xl text-amber-300">{bestStreak}</span>
          </div>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onRestart?.();
          }}
          className="btn-gold font-display font-black text-base py-3 px-8 rounded-full shadow-xl hover:scale-105 transition cursor-pointer"
        >
          Play Again 🚀
        </button>
      </div>
    </div>
  );
}

export default ReflectPhase;
