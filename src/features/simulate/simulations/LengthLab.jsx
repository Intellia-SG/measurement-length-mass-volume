// src/features/simulate/simulations/LengthLab.jsx
// Station A: Zara's Garden & Craft Length Lab (Aligns with Story Section A)
// Real-world Grade 4 hands-on length explorer & unit conversion missions (m <-> cm, cm <-> mm)
import React, { useState } from 'react';
import { SimItemThumb } from './SimItemVisuals.jsx';
import { playClickSound, playCorrectChime, sounds, narrate } from '../../../utils/audio.js';

const GARDEN_ITEMS = [
  {
    id: 'ribbon',
    name: 'Garden Border Ribbon',
    image: '/assets/images/sim_ribbon.jpg',
    value: 2,
    bigUnit: 'm',
    smallUnit: 'cm',
    factor: 100,
    converted: 200,
    color: '#ec4899',
    realNote: 'Used to mark the 2-metre flower bed border!',
  },
  {
    id: 'plank',
    name: 'Wooden Garden Plank',
    image: '/assets/images/sim_plank.jpg',
    value: 3,
    bigUnit: 'm',
    smallUnit: 'cm',
    factor: 100,
    converted: 300,
    color: '#f59e0b',
    realNote: 'Used along the 3-metre raised garden wall!',
  },
  {
    id: 'pencil',
    name: 'Pencil & Leaf Marker',
    image: '/assets/images/sim_pencil.jpg',
    value: 15,
    bigUnit: 'cm',
    smallUnit: 'mm',
    factor: 10,
    converted: 150,
    color: '#22c55e',
    realNote: 'Used to write tiny seed names on plant tags!',
  },
];

const MISSIONS = [
  {
    id: 0,
    targetItemId: 'ribbon',
    prompt: 'Select the Garden Border Ribbon (2 m), lay down 2 metre strips, and convert 2 m into cm:',
    question: '2 m = ___ cm',
    options: [20, 200, 102, 2000],
    correct: 200,
    hint: '1 m = 100 cm, so 2 × 100 = 200 cm!',
    requireBuildUnits: 2,
  },
  {
    id: 1,
    targetItemId: 'plank',
    prompt: 'Select the Wooden Garden Plank (3 m), lay down 3 metre strips, and check how many cm that is:',
    question: '3 m = ___ cm',
    options: [30, 103, 300, 3000],
    correct: 300,
    hint: 'Each 1 m plank section has 100 cm, so 3 × 100 = 300 cm!',
    requireBuildUnits: 3,
  },
  {
    id: 2,
    targetItemId: 'pencil',
    prompt: 'Select the Pencil & Leaf Marker (15 cm) to inspect the mm ruler and convert 15 cm into mm:',
    question: '15 cm = ___ mm',
    options: [150, 1500, 25, 105],
    correct: 150,
    hint: 'Every 1 cm = 10 mm, so 15 × 10 = 150 mm!',
    requireBuildUnits: 0,
  },
];

export function LengthLab({ onComplete, audioEnabled = true }) {
  const [missionIdx, setMissionIdx] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [builtMetres, setBuiltMetres] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);
  const [missionSolved, setMissionSolved] = useState([false, false, false]);
  const [feedback, setFeedback] = useState(null);

  const mission = MISSIONS[missionIdx];
  const selectedItem = GARDEN_ITEMS.find((it) => it.id === selectedItemId) || null;
  const isRightItem = selectedItemId === mission.targetItemId;
  const isBuiltEnough = mission.requireBuildUnits === 0 || builtMetres === mission.requireBuildUnits;
  const allSolved = missionSolved.every(Boolean);

  const handleSelectItem = (item) => {
    playClickSound();
    setSelectedItemId(item.id);
    setBuiltMetres(item.bigUnit === 'm' ? 1 : 0);
    setPickedOption(null);
    if (item.id === mission.targetItemId) {
      setFeedback({ tone: 'cyan', text: `Great pick! ${item.name} is ${item.value} ${item.bigUnit}. ${mission.requireBuildUnits > 0 ? `Now tap +1 m until you build ${mission.requireBuildUnits} m!` : 'Inspect the mm ticks and pick the answer!'}` });
    } else {
      setFeedback({ tone: 'amber', text: `You picked ${item.name} (${item.value} ${item.bigUnit}). For this task, select the ${GARDEN_ITEMS.find((x) => x.id === mission.targetItemId)?.name}!` });
    }
  };

  const handleBuildStep = (delta) => {
    playClickSound();
    setBuiltMetres((m) => Math.max(0, Math.min(4, m + delta)));
  };

  const handlePickOption = (opt) => {
    if (!isRightItem || !isBuiltEnough) return;
    playClickSound();
    setPickedOption(opt);
    if (opt === mission.correct) {
      playCorrectChime();
      const updated = [...missionSolved];
      updated[missionIdx] = true;
      setMissionSolved(updated);
      setFeedback({ tone: 'emerald', text: `Spot on! ${mission.hint}` });
      if (audioEnabled && updated.every(Boolean)) {
        narrate("Station A complete! You mastered metres, centimetres, and millimetres in Zara's garden!", true);
      }
    } else {
      sounds.wrong();
      setFeedback({ tone: 'rose', text: `Not quite! Remember: ${mission.hint}` });
    }
  };

  const goMission = (nextIdx) => {
    playClickSound();
    setMissionIdx(nextIdx);
    setSelectedItemId(null);
    setBuiltMetres(0);
    setPickedOption(null);
    setFeedback(null);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white select-none overflow-y-auto pr-0.5">
      {/* 1. Mission Progress & Prompt */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 shadow-md shrink-0">
        <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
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
            1 m = 100 cm · 1 cm = 10 mm
          </span>
        </div>

        <p className="text-sm sm:text-base font-bold text-slate-100 leading-snug">
          📏 <span className="text-amber-300 font-black">Step 1:</span> {mission.prompt}
        </p>
      </div>

      {/* 2. Illustrated Garden Item Picker */}
      <div className="grid grid-cols-3 gap-2 shrink-0">
        {GARDEN_ITEMS.map((item) => {
          const isSelected = selectedItemId === item.id;
          const isTarget = item.id === mission.targetItemId;
          return (
            <button
              key={item.id}
              onClick={() => handleSelectItem(item)}
              className={`p-2 rounded-2xl border-2 flex flex-col items-center text-center gap-1 transition cursor-pointer ${
                isSelected
                  ? isTarget
                    ? 'bg-cyan-950/80 border-cyan-400 shadow-[0_0_14px_rgba(56,189,248,0.45)] scale-[1.01]'
                    : 'bg-amber-950/70 border-amber-400'
                  : 'bg-[#120728]/90 border-white/15 hover:border-cyan-400/50'
              }`}
            >
              <SimItemThumb item={item} className="w-12 h-12 sm:w-14 sm:h-14" />
              <span className="font-display font-black text-xs sm:text-sm md:text-base text-white leading-tight">
                {item.name}
              </span>
              <span className="text-xs sm:text-sm font-mono font-black px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300">
                {item.value} {item.bigUnit}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Live Interactive Ruler / Metre Tape Workbench */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold flex-wrap gap-1">
          <span className="text-cyan-300 font-display font-black">
            {selectedItem ? `🔍 Measuring: ${selectedItem.name} (${selectedItem.realNote})` : '👆 Tap an item card above to place it on the ruler!'}
          </span>
          {selectedItem && (
            <span className="font-mono font-black text-amber-300">
              Factor: × {selectedItem.factor}
            </span>
          )}
        </div>

        {/* Metre Strip Builder (for m -> cm missions) OR mm Zoom Ruler (for cm -> mm mission) */}
        {mission.requireBuildUnits > 0 ? (
          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-sm sm:text-base font-bold text-slate-200">
                Garden Tape Measure: <strong className="text-amber-300 font-mono">{builtMetres} m = {builtMetres * 100} cm</strong>
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleBuildStep(-1)}
                  disabled={!isRightItem || builtMetres <= 0}
                  className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-black disabled:opacity-30 cursor-pointer"
                >
                  − 1 m
                </button>
                <button
                  onClick={() => handleBuildStep(1)}
                  disabled={!isRightItem || builtMetres >= 4}
                  className="px-3 py-1 rounded-lg bg-cyan-500/30 hover:bg-cyan-500/50 border border-cyan-400/60 text-cyan-200 text-xs sm:text-sm font-black disabled:opacity-30 cursor-pointer"
                >
                  + 1 m (100 cm)
                </button>
              </div>
            </div>

            {/* Calibrated 0..4m ruler bar */}
            <div className="grid grid-cols-4 gap-1.5">
              {[0, 1, 2, 3].map((segIdx) => {
                const filled = segIdx < builtMetres;
                return (
                  <div
                    key={segIdx}
                    className={`h-9 rounded-lg border-2 flex items-center justify-center font-mono font-black text-xs sm:text-sm transition-all ${
                      filled
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 border-amber-200 shadow'
                        : 'bg-white/5 border-dashed border-white/20 text-slate-400'
                    }`}
                  >
                    {filled ? '1 m (100 cm)' : `${segIdx + 1} m`}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-[#0b041c] border border-white/15 rounded-xl p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
              <span className="text-emerald-300">🔬 Millimetre Zoom Ruler (0 to 15 cm)</span>
              <span className="font-mono text-amber-300">Each 1 cm block = 10 mm</span>
            </div>
            <div className="w-full h-9 bg-amber-100 rounded-lg border-2 border-amber-400 relative flex items-end overflow-hidden px-1">
              {Array.from({ length: 16 }).map((_, cm) => (
                <div key={cm} className="flex-1 flex flex-col items-center justify-end h-full border-l border-amber-800/40 first:border-l-0">
                  <span className="text-[9px] font-mono font-black text-slate-900 leading-none mb-0.5">{cm}</span>
                  <div className="w-full h-2 flex justify-between px-0.5">
                    <span className="w-px h-full bg-amber-900/40" />
                    <span className="w-px h-1.5 bg-amber-900/30" />
                    <span className="w-px h-full bg-amber-900/40" />
                  </div>
                </div>
              ))}
              {isRightItem && (
                <div
                  style={{ width: '93.75%' }}
                  className="absolute top-0 left-0 h-2.5 bg-emerald-500/80 rounded-r-full transition-all duration-300"
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* 4. Conversion Answer & Completion */}
      <div className="bg-[#120728]/95 border border-purple-400/30 rounded-2xl p-2.5 flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="font-display font-black text-sm sm:text-base md:text-lg text-amber-300">
            Step 2: Solve — <span className="text-white font-mono">{mission.question}</span>
          </span>
          {!isRightItem ? (
            <span className="text-xs sm:text-sm text-slate-300 font-bold">Select the matching item first</span>
          ) : !isBuiltEnough ? (
            <span className="text-xs sm:text-sm text-cyan-300 font-bold">Build {mission.requireBuildUnits} m on the tape first!</span>
          ) : null}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {mission.options.map((opt) => {
            const isPicked = pickedOption === opt;
            const isCorrect = opt === mission.correct;
            const ready = isRightItem && isBuiltEnough;
            return (
              <button
                key={opt}
                disabled={!ready}
                onClick={() => handlePickOption(opt)}
                className={`py-2.5 rounded-xl border-2 font-mono font-black text-sm sm:text-base md:text-lg transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  isPicked
                    ? isCorrect
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300 shadow'
                      : 'bg-rose-950/90 border-rose-400 text-rose-300'
                    : 'bg-white/5 hover:bg-white/15 border-white/15 text-white'
                }`}
              >
                {opt} {selectedItem?.smallUnit || (missionIdx === 2 ? 'mm' : 'cm')}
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
              Next Length Task →
            </button>
          )}
          {allSolved && (
            <button
              onClick={onComplete}
              className="btn-gold text-sm sm:text-base font-black py-2 px-6 rounded-full ml-auto shadow-[0_0_16px_rgba(250,204,21,0.6)] cursor-pointer"
            >
              Complete Station A ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default LengthLab;
