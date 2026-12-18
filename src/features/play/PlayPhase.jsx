// src/features/play/PlayPhase.jsx
import React, { useState, useCallback } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import GuidedPractice from './GuidedPractice.jsx';
import IndependentPractice from './IndependentPractice.jsx';
import TimedChallenge from './TimedChallenge.jsx';
import BossBattle from './BossBattle.jsx';
import Button from '../../components/Button.jsx';
import { WORLDS, PLAY_MODES, BADGES, XP_REWARDS } from '../../config/worlds.config.js';
import { generateModeQuestions } from '../../core/questions/questionFactory.js';
import { calcStars } from '../../core/questions/questionBank.js';
import { playClickSound } from '../../utils/audio.js';

function StarRow({ stars, size = 'sm' }) {
  return (
    <div className={`star-rating ${size === 'sm' ? 'text-xs' : 'text-xl'}`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < stars ? 'star-filled' : 'star-empty'}>⭐</span>
      ))}
    </div>
  );
}

function BadgesModal({ isOpen, onClose, unlockedBadges = [] }) {
  if (!isOpen) return null;
  const unlockedSet = new Set(unlockedBadges);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md fade-in-up">
      <div className="w-full max-w-2xl bg-[#160b38]/95 border-2 border-purple-400/50 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/15 pb-3 mb-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎖️</span>
            <div className="text-left">
              <h2 className="font-display font-extrabold text-lg sm:text-xl text-white">Measurement Badges</h2>
              <p className="text-xs text-slate-300 font-bold">
                {unlockedSet.size} of {BADGES.length} Badges Unlocked
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold flex items-center justify-center transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto flex-1 p-1">
          {BADGES.map((b) => {
            const isUnlocked = unlockedSet.has(b.id);
            return (
              <div
                key={b.id}
                className={`p-3 rounded-2xl border-2 flex items-center gap-3 transition-all ${
                  isUnlocked
                    ? 'border-amber-400/60 bg-[#25154c]/90 text-white shadow-md'
                    : 'border-white/10 bg-[#100726]/50 text-slate-400 opacity-60'
                }`}
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                  isUnlocked ? 'bg-amber-400/20 border border-amber-400/40' : 'bg-white/5 border border-white/10'
                }`}>
                  {isUnlocked ? b.icon : '🔒'}
                </div>
                <div className="text-left flex-1 min-w-0">
                  <h4 className="font-display font-extrabold text-xs sm:text-sm leading-tight truncate">{b.name}</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PlayPhase({
  muted = false,
  xp = 0,
  badges = [],
  worldResults = Array(10).fill(null),
  onUpdateScore,
  onGoReflect,
}) {
  const [selectedMode, setSelectedMode] = useState(PLAY_MODES[0]);
  const [activeWorld, setActiveWorld] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [showBadgesModal, setShowBadgesModal] = useState(false);

  const totalStars = worldResults.reduce((a, b) => a + (b || 0), 0);

  const startWorldSession = (world, mode = selectedMode) => {
    playClickSound();
    setSelectedMode(mode);
    setActiveWorld(world);
    setLastResult(null);
    setQuestions(
      generateModeQuestions(world.id, mode.questionCount, { excludeHard: mode.id === 'guided' })
    );
  };

  const handleQuestionResult = useCallback(
    ({ isCorrect, xpDelta }) => {
      onUpdateScore?.({ xpDelta, isCorrect });
    },
    [onUpdateScore]
  );

  const handleGameComplete = useCallback(
    (result) => {
      const starsEarned = calcStars(result.correct, result.total);
      setLastResult({ ...result, stars: starsEarned });
      onUpdateScore?.({
        xpDelta: result.boss && !result.lost ? XP_REWARDS.BOSS_WIN : 0,
        worldIdx: activeWorld?.id,
        stars: starsEarned,
        bossWon: Boolean(result.boss && !result.lost),
      });
    },
    [activeWorld, onUpdateScore]
  );

  const renderGame = () => {
    const props = {
      questions,
      worldAccent: activeWorld?.accent,
      onComplete: handleGameComplete,
      onQuestionResult: handleQuestionResult,
      muted,
    };
    switch (selectedMode?.id) {
      case 'guided':      return <GuidedPractice {...props} />;
      case 'independent': return <IndependentPractice {...props} />;
      case 'timed':       return <TimedChallenge {...props} />;
      case 'boss':        return <BossBattle {...props} world={activeWorld} />;
      default: return null;
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-6xl h-full max-h-[calc(100dvh-var(--header-h,56px)-16px)] glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 overflow-hidden bg-[#160b38]/95 border-2 border-purple-400/40 rounded-3xl shadow-2xl backdrop-blur-md">
        <div className="phase-band phase-band--play shrink-0" />

        {/* VIEW 1: 10 WORLDS MAP + MODE TABS */}
        {!activeWorld && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            {/* Header & Stats */}
            <div className="w-full flex items-center justify-between mb-2.5 shrink-0 gap-2 flex-wrap">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl sm:text-3xl">🎮</span>
                <div className="text-left">
                  <h2 className="font-display font-black text-emerald-200 text-xl sm:text-2xl md:text-3xl leading-tight">
                    Measurement Game Worlds
                  </h2>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-300">
                    10 Real-World Challenges · Pick a mode &amp; any world!
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => { playClickSound(); setShowBadgesModal(true); }}
                  className="bg-[#14082c]/90 border border-purple-400/40 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-md cursor-pointer hover:border-amber-400 transition"
                >
                  <span className="text-base">🎖️</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm md:text-base">
                    {badges.length} Badges
                  </span>
                </button>

                <div className="bg-[#14082c]/90 border border-emerald-400/40 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-md">
                  <span className="text-amber-400 text-base">⭐</span>
                  <span className="font-display font-black text-white text-xs sm:text-sm md:text-base">
                    {totalStars} / 30
                  </span>
                </div>

                <div className="bg-[#14082c]/90 border border-amber-400/40 rounded-full px-3.5 py-1.5 flex items-center gap-1.5 shadow-md">
                  <span className="text-base">✨</span>
                  <span className="font-display font-black text-amber-300 text-xs sm:text-sm md:text-base">
                    {xp} XP
                  </span>
                </div>

                <button
                  onClick={() => { playClickSound(); onGoReflect?.(); }}
                  className="btn-gold text-xs sm:text-sm font-black px-4 py-1.5 shadow-lg cursor-pointer"
                >
                  Reflect 📓 →
                </button>
              </div>
            </div>

            {/* Mode Selector Tabs */}
            <div className="w-full max-w-4xl bg-[#120726]/80 border border-white/10 rounded-2xl p-1.5 mb-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5 shrink-0">
              {PLAY_MODES.map((m) => {
                const isActive = selectedMode.id === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => { playClickSound(); setSelectedMode(m); }}
                    className={`py-2 px-3 rounded-xl font-display font-bold text-xs sm:text-sm md:text-base flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      isActive
                        ? 'bg-emerald-400 text-slate-950 shadow-md font-black scale-[1.02]'
                        : 'text-slate-200 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span>{m.icon}</span>
                    <span className="truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 10 Worlds Grid */}
            <div className="w-full flex-1 min-h-0 overflow-y-auto p-1">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 w-full">
                {WORLDS.map((w, idx) => {
                  const stars = worldResults[idx] || 0;
                  const hasPlayed = worldResults[idx] != null;
                  return (
                    <button
                      key={w.id}
                      onClick={() => startWorldSession(w, selectedMode)}
                      style={{ borderColor: `${w.accent}80` }}
                      className="p-2.5 sm:p-3 rounded-2xl border-2 bg-[#14082c]/95 hover:scale-[1.03] cursor-pointer shadow-xl flex flex-col items-center justify-between text-center transition-all duration-200 min-h-[122px]"
                    >
                      <div className="w-full flex items-center justify-between text-xs sm:text-sm font-bold text-slate-300">
                        <span className="bg-white/10 px-2 py-0.5 rounded-md font-mono">W{idx + 1}</span>
                        <span style={{ color: w.accent }} className="font-extrabold">
                          {hasPlayed ? `${stars}★` : 'OPEN'}
                        </span>
                      </div>

                      <span className="text-3xl sm:text-4xl my-1">{w.emoji}</span>

                      <div className="w-full">
                        <span className="font-display font-extrabold text-white text-sm sm:text-base leading-tight line-clamp-1 block">
                          {w.name}
                        </span>
                        <span className="text-xs text-slate-300 block line-clamp-1 mt-0.5">
                          {w.boss.name}
                        </span>
                      </div>

                      <div className="mt-1">
                        {hasPlayed ? (
                          <StarRow stars={stars} size="sm" />
                        ) : (
                          <span className="text-emerald-400 text-xs sm:text-sm font-bold">Play →</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: ACTIVE QUESTION SESSION OR WORLD COMPLETE */}
        {activeWorld && !lastResult && (
          <div className="w-full flex flex-col items-center flex-1 min-h-0 overflow-hidden">
            <div className="w-full max-w-3xl flex items-center justify-between border-b border-white/10 pb-2.5 mb-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => { playClickSound(); setActiveWorld(null); }}
                  className="bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full transition cursor-pointer"
                >
                  ← Worlds
                </button>
                <span className="font-display font-black text-base sm:text-lg text-white">
                  {activeWorld.emoji} {activeWorld.name}
                </span>
                <span className="text-xs sm:text-sm font-bold text-slate-300 hidden sm:inline">
                  ({selectedMode.icon} {selectedMode.name})
                </span>
              </div>
              <span className="text-sm sm:text-base font-mono font-black text-amber-300">✨ {xp} XP</span>
            </div>

            <div className="w-full flex-1 min-h-0 overflow-y-auto px-1">
              {renderGame()}
            </div>
          </div>
        )}

        {/* VIEW 3: WORLD COMPLETE CARD */}
        {activeWorld && lastResult && (
          <div className="w-full max-w-md my-auto bg-[#1c0d3d]/95 border-2 border-amber-400/50 rounded-3xl p-6 text-center shadow-2xl fade-in-up">
            <div className="text-5xl mb-2">{activeWorld.emoji}</div>
            <h2 className="font-display font-black text-2xl text-amber-300 mb-2">
              {activeWorld.name} Complete!
            </h2>
            <StarRow stars={lastResult.stars} size="lg" />
            <p className="text-slate-200 text-base font-bold my-3">
              {lastResult.correct} / {lastResult.total} correct · {lastResult.xp} XP earned
            </p>
            {lastResult.boss && !lastResult.lost && (
              <p className="text-emerald-300 font-display font-black text-sm mb-3">
                👑 Boss Defeated! +{XP_REWARDS.BOSS_WIN} Bonus XP!
              </p>
            )}
            <div className="flex items-center justify-center gap-2.5 flex-wrap mt-4">
              <Button variant="outline" size="sm" onClick={() => startWorldSession(activeWorld, selectedMode)}>
                🔄 Play Again
              </Button>
              <Button variant="outline" size="sm" onClick={() => { playClickSound(); setActiveWorld(null); setLastResult(null); }}>
                🌍 All Worlds
              </Button>
              <Button variant="primary" size="sm" onClick={() => { playClickSound(); onGoReflect?.(); }}>
                📓 Reflect
              </Button>
            </div>
          </div>
        )}

        <BadgesModal
          isOpen={showBadgesModal}
          onClose={() => setShowBadgesModal(false)}
          unlockedBadges={badges}
        />
      </div>
    </div>
  );
}

export default PlayPhase;
