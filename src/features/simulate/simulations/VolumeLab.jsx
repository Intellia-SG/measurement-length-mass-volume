// src/features/simulate/simulations/VolumeLab.jsx
// Station C: Juice Bar & Garden Watering Volume Lab (Aligns with Story Section C)
// Real-world Grade 4 liquid pouring workbench with graduated tank (L <-> ml).
import React, { useState } from 'react';
import { SimItemThumb } from './SimItemVisuals.jsx';
import { playClickSound, playCorrectChime, sounds, narrate } from '../../../utils/audio.js';

const CONTAINERS = [
  { id: 'juice',    name: 'Orange Juice Box', label: '250 ml', ml: 250,  svgType: 'juice',    color: '#fb923c' },
  { id: 'lemonade', name: 'Lemonade Pitcher', label: '500 ml', ml: 500,  svgType: 'lemonade', color: '#facc15' },
  { id: 'can',      name: 'Watering Can',     label: '1 L',    ml: 1000, svgType: 'can',      color: '#38bdf8' },
];

const MISSIONS = [
  {
    id: 0,
    title: 'Fill a 1 Litre Juice Jug',
    prompt: 'Pour 250 ml Juice Boxes or 500 ml Lemonade Pitchers (without using the 1 L can) to reach 1,000 ml (1 L)!',
    targetMl: 1000,
    forbidCan: true,
    question: '1 L = ___ ml',
    options: [100, 1000, 250, 10000],
    correct: 1000,
  },
  {
    id: 1,
    title: "Water Zara's Garden Bed (2 L)",
    prompt: 'Pour 2 Litres (2,000 ml) into the graduated tank to fill the garden watering order, then convert 2 L into ml!',
    targetMl: 2000,
    forbidCan: false,
    question: '2 L = ___ ml',
    options: [200, 2000, 20, 1200],
    correct: 2000,
  },
  {
    id: 2,
    title: 'Mix a 2 L 500 ml Party Punch',
    prompt: 'Combine containers to pour exactly 2,500 ml (2 L 500 ml) into the tank, then verify the total in millilitres!',
    targetMl: 2500,
    forbidCan: false,
    question: '2 L 500 ml = ___ ml',
    options: [250, 2050, 2500, 5200],
    correct: 2500,
  },
];

function GraduatedTank({ ml, targetMl, maxMl = 3000 }) {
  const pct = Math.min(100, (ml / maxMl) * 100);
  const targetPct = Math.min(100, (targetMl / maxMl) * 100);
  const isHit = ml === targetMl;

  return (
    <div className="flex items-center gap-3 justify-center">
      {/* Tank SVG */}
      <div className="relative w-24 h-36 bg-[#090318] border-2 border-cyan-400/70 rounded-b-2xl rounded-t-md overflow-hidden shadow-inner shrink-0">
        {/* Target dashed line */}
        <div
          style={{ bottom: `${targetPct}%` }}
          className="absolute left-0 right-0 border-t-2 border-dashed border-emerald-400 z-20"
        >
          <span className="absolute right-1 -top-4 text-[9px] font-mono font-black text-emerald-300 bg-black/70 px-1 rounded">
            Goal
          </span>
        </div>

        {/* Liquid level */}
        <div
          style={{ height: `${pct}%` }}
          className={`absolute bottom-0 left-0 right-0 transition-all duration-300 ${
            isHit
              ? 'bg-gradient-to-t from-emerald-500/85 to-cyan-400/85'
              : 'bg-gradient-to-t from-sky-600/85 to-cyan-400/85'
          }`}
        >
          <div className="w-full h-1.5 bg-white/40" />
        </div>

        {/* Graduated scale lines */}
        {[500, 1000, 1500, 2000, 2500, 3000].map((mark) => {
          const bPct = (mark / maxMl) * 100;
          const isLitre = mark % 1000 === 0;
          return (
            <div
              key={mark}
              style={{ bottom: `${bPct}%` }}
              className="absolute left-0 flex items-center z-10 pointer-events-none"
            >
              <div className={`h-[1.5px] ${isLitre ? 'w-4 bg-amber-300' : 'w-2.5 bg-white/50'}`} />
              <span className={`ml-1 text-[8px] font-mono font-black ${isLitre ? 'text-amber-300' : 'text-slate-300'}`}>
                {isLitre ? `${mark / 1000}L` : mark}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VolumeLab({ onComplete, audioEnabled = true }) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [pours, setPours] = useState([]);
  const [pickedOption, setPickedOption] = useState(null);
  const [missionSolved, setMissionSolved] = useState([false, false, false]);
  const [feedback, setFeedback] = useState(null);

  const mission = MISSIONS[missionIdx];
  const totalMl = pours.reduce((sum, p) => sum + p.ml, 0);
  const litres = Math.floor(totalMl / 1000);
  const remMl = totalMl % 1000;
  const isTargetReached = totalMl === mission.targetMl;
  const allSolved = missionSolved.every(Boolean);

  const handlePour = (c) => {
    if (mission.forbidCan && c.id === 'can') {
      sounds.wrong();
      setFeedback({ tone: 'amber', text: 'For Task 1, pour the smaller 250 ml or 500 ml containers to discover how they make 1 L!' });
      return;
    }
    if (totalMl + c.ml > 3000) {
      sounds.wrong();
      setFeedback({ tone: 'amber', text: 'Tank max is 3,000 ml (3 L)! Undo a pour or empty the tank.' });
      return;
    }
    playClickSound();
    const next = [...pours, c];
    setPours(next);
    const nextMl = totalMl + c.ml;
    if (nextMl === mission.targetMl) {
      playCorrectChime();
      setFeedback({ tone: 'cyan', text: `Tank reached ${nextMl} ml! Now solve the conversion below.` });
    } else if (nextMl > mission.targetMl) {
      setFeedback({ tone: 'amber', text: `${nextMl} ml is over the ${mission.targetMl} ml goal! Click Undo Pour.` });
    } else {
      setFeedback(null);
    }
  };

  const handleUndo = () => {
    playClickSound();
    setPours((p) => p.slice(0, -1));
    setFeedback(null);
  };

  const handleEmpty = () => {
    playClickSound();
    setPours([]);
    setPickedOption(null);
    setFeedback(null);
  };

  const handleAnswer = (opt) => {
    if (!isTargetReached) return;
    playClickSound();
    setPickedOption(opt);
    if (opt === mission.correct) {
      playCorrectChime();
      const updated = [...missionSolved];
      updated[missionIdx] = true;
      setMissionSolved(updated);
      setFeedback({ tone: 'emerald', text: `Perfect! ${mission.question.replace('___', mission.correct)} — 1 Litre always equals 1,000 ml!` });
      if (audioEnabled && updated.every(Boolean)) {
        narrate("Station C complete! You mastered litres and millilitres across all 3 simulation labs!", true);
      }
    } else {
      sounds.wrong();
      setFeedback({ tone: 'rose', text: 'Look at the graduated tank reading and remember: 1 L = 1,000 ml!' });
    }
  };

  const goMission = (nextIdx) => {
    playClickSound();
    setMissionIdx(nextIdx);
    setPours([]);
    setPickedOption(null);
    setFeedback(null);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto pr-0.5">
      {/* 1. Header & Prompt */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md shrink-0">
        <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
          <div className="flex items-center gap-1.5">
            {MISSIONS.map((m, i) => (
              <button
                key={m.id}
                onClick={() => goMission(i)}
                className={`px-3 py-1 rounded-full text-xs sm:text-sm font-display font-black border transition cursor-pointer ${
                  i === missionIdx
                    ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                    : missionSolved[i]
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/50'
                    : 'bg-white/10 text-slate-300 border-white/15'
                }`}
              >
                Task {i + 1} {missionSolved[i] ? '✓' : ''}
              </button>
            ))}
          </div>
          <span className="text-xs sm:text-sm font-mono font-black text-amber-300 bg-amber-400/15 px-3 py-0.5 rounded-full border border-amber-400/40">
            Goal: {mission.targetMl} ml · 1 L = 1,000 ml
          </span>
        </div>
        <p className="text-sm sm:text-base font-bold text-slate-100 leading-snug">
          🧴 <span className="text-amber-300 font-black">{mission.title}:</span> {mission.prompt}
        </p>
      </div>

      {/* 2. Pouring Bench (Left: Containers, Right: Graduated Tank) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        {/* Left: Pourable Containers */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-1.5">
          <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide">
            Tap a Container to Pour:
          </span>
          <div className="flex flex-col gap-1.5">
            {CONTAINERS.map((c) => {
              const disabled = mission.forbidCan && c.id === 'can';
              return (
                <button
                  key={c.id}
                  onClick={() => handlePour(c)}
                  className={`p-2 rounded-xl border-2 flex items-center gap-2.5 text-left transition cursor-pointer ${
                    disabled
                      ? 'bg-black/30 border-white/10 opacity-45'
                      : 'bg-white/5 hover:bg-white/15 border-white/15 hover:border-cyan-400'
                  }`}
                >
                  <SimItemThumb item={c} className="w-12 h-12" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-black text-sm sm:text-base text-white truncate">{c.name}</p>
                    <p className="text-xs sm:text-sm font-mono font-bold text-cyan-300">
                      +{c.label} ({c.ml} ml)
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-black bg-cyan-500/25 text-cyan-200 px-2.5 py-1 rounded-lg border border-cyan-400/40">
                    💧 Pour
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Graduated Measuring Tank */}
        <div className="md:col-span-6 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex items-center justify-between gap-3">
          <GraduatedTank ml={totalMl} targetMl={mission.targetMl} />

          <div className="flex-1 flex flex-col gap-2 min-w-0">
            <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2.5 text-center">
              <span className="text-xs uppercase tracking-wider text-slate-300 font-bold block">
                Tank Level
              </span>
              <span className={`font-mono font-black text-lg sm:text-xl block ${isTargetReached ? 'text-emerald-300' : 'text-amber-300'}`}>
                {totalMl} ml
              </span>
              <span className="text-xs sm:text-sm font-bold text-cyan-300">
                {litres > 0 ? `${litres} L${remMl > 0 ? ` ${remMl} ml` : ''}` : `${remMl} ml (under 1 L)`}
              </span>
            </div>

            <div className="text-xs sm:text-sm text-slate-200 font-semibold text-center">
              Pours: <span className="font-mono text-white font-bold">{pours.length}</span>
            </div>

            <div className="flex gap-1.5">
              <button
                onClick={handleUndo}
                disabled={pours.length === 0}
                className="flex-1 py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold disabled:opacity-35 cursor-pointer"
              >
                ↩ Undo
              </button>
              <button
                onClick={handleEmpty}
                disabled={pours.length === 0}
                className="flex-1 py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold disabled:opacity-35 cursor-pointer"
              >
                🗑️ Empty
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Conversion Check */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-display font-black text-sm sm:text-base md:text-lg text-amber-300">
            Step 2: Verify — <span className="text-white font-mono">{mission.question}</span>
          </span>
          {!isTargetReached && (
            <span className="text-xs sm:text-sm text-cyan-300 font-bold">
              Pour {mission.targetMl} ml into the tank first!
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {mission.options.map((opt) => {
            const isPicked = pickedOption === opt;
            const isCorrect = opt === mission.correct;
            return (
              <button
                key={opt}
                disabled={!isTargetReached}
                onClick={() => handleAnswer(opt)}
                className={`py-2.5 rounded-xl border-2 font-mono font-black text-sm sm:text-base md:text-lg transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isPicked
                    ? isCorrect
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300 shadow'
                      : 'bg-rose-950/90 border-rose-400 text-rose-300'
                    : 'bg-white/5 hover:bg-white/15 border-white/15 text-white'
                }`}
              >
                {opt} ml
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`px-3 py-2 rounded-xl border text-xs sm:text-sm font-bold text-center ${
              feedback.tone === 'emerald'
                ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                : feedback.tone === 'rose'
                ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
                : feedback.tone === 'amber'
                ? 'bg-amber-950/80 border-amber-400/60 text-amber-200'
                : 'bg-cyan-950/80 border-cyan-400/60 text-cyan-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          {missionSolved[missionIdx] && missionIdx < MISSIONS.length - 1 && (
            <button
              onClick={() => goMission(missionIdx + 1)}
              className="btn-gold text-xs sm:text-sm font-black py-2 px-5 rounded-full ml-auto cursor-pointer"
            >
              Next Volume Task →
            </button>
          )}
          {allSolved && (
            <button
              onClick={onComplete}
              className="btn-gold text-sm sm:text-base font-black py-2 px-6 rounded-full ml-auto shadow-[0_0_16px_rgba(250,204,21,0.6)] cursor-pointer"
            >
              Complete Station C ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default VolumeLab;
