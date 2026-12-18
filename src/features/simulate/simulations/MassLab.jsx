// src/features/simulate/simulations/MassLab.jsx
// Station B: Kabir's Pantry & Market Scale Lab (Aligns with Story Section B)
// Interactive dial scale where students place real-world grocery items (1 kg rice, 500 g apples, 250 g flour)
// and solve real Grade 4 kg <-> g conversion & comparison challenges.
import React, { useState } from 'react';
import { SimItemThumb } from './SimItemVisuals.jsx';
import { playClickSound, playCorrectChime, sounds, narrate } from '../../../utils/audio.js';

const PANTRY_ITEMS = [
  { id: 'rice',   name: 'Rice Bag',     label: '1 kg',  grams: 1000, svgType: 'rice' },
  { id: 'apples', name: 'Apple Basket', label: '500 g', grams: 500,  image: '/assets/images/sim_apples.jpg' },
  { id: 'flour',  name: 'Flour Pouch',  label: '250 g', grams: 250,  image: '/assets/images/sim_flour.jpg' },
];

const MISSIONS = [
  {
    id: 0,
    title: 'Balance 1 Kilogram (1,000 g)',
    prompt: 'Load Apple Baskets (500 g) and/or Flour Pouches (250 g) onto the scale to make exactly 1,000 g (1 kg) without using the 1 kg rice bag!',
    targetGrams: 1000,
    forbidRice: true,
    question: '1 kg = ___ g',
    options: [100, 1000, 500, 10000],
    correct: 1000,
  },
  {
    id: 1,
    title: "Weigh Kabir's 3 kg Rice Order",
    prompt: 'Place 3 Rice Bags (1 kg each) onto the kitchen scale to match the 3 kg rice bag in the story, then convert 3 kg to grams!',
    targetGrams: 3000,
    forbidRice: false,
    question: '3 kg = ___ g',
    options: [300, 3000, 30, 30000],
    correct: 3000,
  },
  {
    id: 2,
    title: 'Pack a 1 kg 500 g Baking Bundle',
    prompt: 'Load items to reach 1,500 g (1 kg 500 g) for class bread baking, then convert 1 kg 500 g into total grams!',
    targetGrams: 1500,
    forbidRice: false,
    question: '1 kg 500 g = ___ g',
    options: [150, 1050, 1500, 5001],
    correct: 1500,
  },
];

function LiveDialScale({ grams, targetGrams, maxGrams = 3500 }) {
  const clamped = Math.min(grams, maxGrams);
  const angle = -135 + (clamped / maxGrams) * 270; // -135deg left to +135deg right
  const targetAngle = -135 + (Math.min(targetGrams, maxGrams) / maxGrams) * 270;
  const cx = 75;
  const cy = 66;
  const r = 48;

  const toXY = (deg, rad) => {
    const radAngle = ((deg - 90) * Math.PI) / 180;
    return {
      x: cx + Math.cos(radAngle) * rad,
      y: cy + Math.sin(radAngle) * rad,
    };
  };

  const needleTip = toXY(angle, r - 8);
  const targetDot = toXY(targetAngle, r - 3);
  const isTargetHit = grams === targetGrams;

  return (
    <svg viewBox="0 0 150 122" className="w-32 h-28 shrink-0" role="img" aria-label={`Scale reading ${grams} grams`}>
      {/* Pan */}
      <path d="M35 14 L115 14 L106 23 L44 23 Z" fill="#94a3b8" stroke="#e2e8f0" strokeWidth="1.5" />
      <rect x="71" y="23" width="8" height="8" fill="#cbd5e1" />
      {/* Scale housing */}
      <circle cx={cx} cy={cy + 6} r="50" fill="#1e293b" stroke={isTargetHit ? '#4ade80' : '#38bdf8'} strokeWidth="3" />
      <circle cx={cx} cy={cy + 6} r="42" fill="#f8fafc" />
      {/* Target indicator */}
      <circle cx={targetDot.x} cy={targetDot.y + 6} r="4.5" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
      {/* Labels: 0, 1kg, 2kg, 3kg */}
      {[
        { g: 0, txt: '0' },
        { g: 1000, txt: '1kg' },
        { g: 2000, txt: '2kg' },
        { g: 3000, txt: '3kg' },
      ].map((tk) => {
        const a = -135 + (tk.g / maxGrams) * 270;
        const pt = toXY(a, r - 17);
        return (
          <text key={tk.g} x={pt.x} y={pt.y + 9} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#0f172a">
            {tk.txt}
          </text>
        );
      })}
      {/* Needle */}
      <line
        x1={cx}
        y1={cy + 6}
        x2={needleTip.x}
        y2={needleTip.y + 6}
        stroke={isTargetHit ? '#16a34a' : '#ef4444'}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy + 6} r="4.5" fill="#0f172a" />
      {/* Digital readout */}
      <rect x="33" y="96" width="84" height="20" rx="6" fill="#0f172a" stroke={isTargetHit ? '#4ade80' : '#facc15'} strokeWidth="1.5" />
      <text x={cx} y="109" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={isTargetHit ? '#4ade80' : '#fde047'} fontFamily="monospace">
        {grams} g
      </text>
    </svg>
  );
}

export function MassLab({ onComplete, audioEnabled = true }) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [tray, setTray] = useState([]); // array of item objects
  const [pickedOption, setPickedOption] = useState(null);
  const [missionSolved, setMissionSolved] = useState([false, false, false]);
  const [feedback, setFeedback] = useState(null);

  const mission = MISSIONS[missionIdx];
  const totalGrams = tray.reduce((sum, it) => sum + it.grams, 0);
  const wholeKg = Math.floor(totalGrams / 1000);
  const remGrams = totalGrams % 1000;
  const isTargetReached = totalGrams === mission.targetGrams;
  const allSolved = missionSolved.every(Boolean);

  const addItem = (item) => {
    if (mission.forbidRice && item.id === 'rice') {
      sounds.wrong();
      setFeedback({ tone: 'amber', text: 'For Mission 1, use the 500 g Apple Baskets and 250 g Flour Pouches to build 1 kg!' });
      return;
    }
    if (totalGrams + item.grams > 3500) {
      sounds.wrong();
      setFeedback({ tone: 'amber', text: 'The kitchen scale holds up to 3,500 g! Remove an item first.' });
      return;
    }
    playClickSound();
    const next = [...tray, item];
    setTray(next);
    const nextGrams = totalGrams + item.grams;
    if (nextGrams === mission.targetGrams) {
      playCorrectChime();
      setFeedback({ tone: 'cyan', text: `Scale balanced at ${nextGrams} g! Now solve the conversion question below.` });
    } else if (nextGrams > mission.targetGrams) {
      setFeedback({ tone: 'amber', text: `Oops, ${nextGrams} g is heavier than ${mission.targetGrams} g! Tap an item in the tray to remove it.` });
    } else {
      setFeedback(null);
    }
  };

  const removeItemAt = (idx) => {
    playClickSound();
    setTray((t) => t.filter((_, i) => i !== idx));
    setFeedback(null);
  };

  const clearScale = () => {
    playClickSound();
    setTray([]);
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
      setFeedback({ tone: 'emerald', text: `Awesome! ${mission.question.replace('___', mission.correct)} (${wholeKg} kg ${remGrams > 0 ? `${remGrams} g` : ''})!` });
      if (audioEnabled && updated.every(Boolean)) {
        narrate("Station B complete! You mastered kilograms and grams on Kabir's kitchen scale!", true);
      }
    } else {
      sounds.wrong();
      setFeedback({ tone: 'rose', text: 'Check the scale readout and remember: 1 kg = 1,000 g!' });
    }
  };

  const goMission = (nextIdx) => {
    playClickSound();
    setMissionIdx(nextIdx);
    setTray([]);
    setPickedOption(null);
    setFeedback(null);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto pr-0.5">
      {/* 1. Mission Switcher & Instruction */}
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
            Target: {mission.targetGrams} g · 1 kg = 1,000 g
          </span>
        </div>
        <p className="text-sm sm:text-base font-bold text-slate-100 leading-snug">
          ⚖️ <span className="text-amber-300 font-black">{mission.title}:</span> {mission.prompt}
        </p>
      </div>

      {/* 2. Pantry Shelf + Live Scale Workbench */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        {/* Left: Pantry Item Cards */}
        <div className="md:col-span-5 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-1.5">
          <span className="font-display font-black text-xs sm:text-sm text-amber-300 uppercase tracking-wide">
            Tap Items to Add to Scale:
          </span>
          <div className="flex flex-col gap-1.5">
            {PANTRY_ITEMS.map((item) => {
              const disabled = mission.forbidRice && item.id === 'rice';
              return (
                <button
                  key={item.id}
                  onClick={() => addItem(item)}
                  className={`p-2 rounded-xl border-2 flex items-center gap-2.5 text-left transition cursor-pointer ${
                    disabled
                      ? 'bg-black/30 border-white/10 opacity-45'
                      : 'bg-white/5 hover:bg-white/15 border-white/15 hover:border-cyan-400'
                  }`}
                >
                  <SimItemThumb item={item} className="w-12 h-12" />
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-black text-sm sm:text-base text-white truncate">{item.name}</p>
                    <p className="text-xs sm:text-sm font-mono font-bold text-amber-300">
                      {item.label} ({item.grams} g)
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-black bg-cyan-500/25 text-cyan-200 px-2.5 py-1 rounded-lg border border-cyan-400/40">
                    + Add
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Live Scale Pan & Dial */}
        <div className="md:col-span-7 bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <LiveDialScale grams={totalGrams} targetGrams={mission.targetGrams} />

            <div className="flex-1 flex flex-col gap-1.5 min-w-0">
              <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2.5 text-center">
                <span className="text-xs uppercase tracking-wider text-slate-300 font-bold block">
                  On the Scale Right Now
                </span>
                <span className={`font-mono font-black text-lg sm:text-xl block ${isTargetReached ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {totalGrams} g
                </span>
                <span className="text-xs sm:text-sm font-bold text-cyan-300">
                  {wholeKg > 0 ? `${wholeKg} kg${remGrams > 0 ? ` ${remGrams} g` : ''}` : `${remGrams} g (under 1 kg)`}
                </span>
              </div>

              <button
                onClick={clearScale}
                disabled={tray.length === 0}
                className="py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs sm:text-sm font-bold disabled:opacity-35 cursor-pointer"
              >
                🗑️ Clear Scale
              </button>
            </div>
          </div>

          {/* Items on tray (tap to remove) */}
          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2 min-h-[44px] flex items-center gap-1.5 flex-wrap">
            {tray.length === 0 ? (
              <span className="text-xs sm:text-sm text-slate-300 font-semibold mx-auto">
                Scale pan is empty — tap items on the left!
              </span>
            ) : (
              tray.map((it, idx) => (
                <button
                  key={`${it.id}-${idx}`}
                  onClick={() => removeItemAt(idx)}
                  title="Tap to remove"
                  className="px-2.5 py-1 rounded-lg bg-purple-900/70 hover:bg-rose-900/70 border border-purple-400/40 text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  <span>{it.name} ({it.label})</span>
                  <span className="text-rose-300">✕</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Conversion Verification */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-display font-black text-sm sm:text-base md:text-lg text-amber-300">
            Step 2: Confirm — <span className="text-white font-mono">{mission.question}</span>
          </span>
          {!isTargetReached && (
            <span className="text-xs sm:text-sm text-cyan-300 font-bold">
              Reach {mission.targetGrams} g on the scale first!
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
                {opt} g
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
              Next Mass Task →
            </button>
          )}
          {allSolved && (
            <button
              onClick={onComplete}
              className="btn-gold text-sm sm:text-base font-black py-2 px-6 rounded-full ml-auto shadow-[0_0_16px_rgba(250,204,21,0.6)] cursor-pointer"
            >
              Complete Station B ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default MassLab;
