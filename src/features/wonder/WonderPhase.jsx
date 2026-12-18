// src/features/wonder/WonderPhase.jsx
import React, { useEffect, useMemo, useState } from 'react';
import { FloatingSymbols } from '../../components/FloatingSymbols.jsx';
import { WONDER_QUESTIONS } from './wonder.constants.js';
import { wonderHookNarration } from '../../utils/narration.js';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';

export function WonderPhase({ muted = false, onNext }) {
  const wonder = useMemo(
    () => WONDER_QUESTIONS[0],
    []
  );
  const [unitView, setUnitView] = useState('metres'); // 'metres' | 'centimetres'
  const [reaction, setReaction] = useState(null);

  useEffect(() => {
    if (!muted) {
      const segs = wonderHookNarration(wonder);
      if (segs.length) narrate(segs, true);
    }
    return () => stopNarration();
  }, [muted, wonder]);

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-4 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-14px)] overflow-y-auto overflow-x-hidden justify-between gap-2">
        <div className="phase-band phase-band--wonder shrink-0" />

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xl sm:text-2xl">🤔</span>
          <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder &amp; Curiosity
          </span>
        </div>

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-purple-100 max-w-2xl shrink-0 leading-tight">
          {wonder.question}
        </h2>

        {/* Interactive Curiosity Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-3 sm:p-4 flex flex-col items-center gap-2.5 shadow-xl shrink-0">
          {/* Toggle between 3 m ribbon and 300 cm blocks */}
          <div className="flex items-center gap-2 bg-[#120728] p-1 rounded-full border border-white/15">
            <button
              onClick={() => { playClickSound(); setUnitView('metres'); }}
              className={`px-4 py-1 rounded-full text-xs sm:text-sm font-display font-black transition cursor-pointer ${
                unitView === 'metres' ? 'bg-amber-400 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              🎀 Big Unit (3 Metres)
            </button>
            <button
              onClick={() => { playClickSound(); setUnitView('centimetres'); }}
              className={`px-4 py-1 rounded-full text-xs sm:text-sm font-display font-black transition cursor-pointer ${
                unitView === 'centimetres' ? 'bg-cyan-400 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              📏 Small Units (300 cm)
            </button>
          </div>

          {/* Visual Ribbon Comparison Bar */}
          <div className="w-full max-w-lg bg-[#120728] border border-white/15 rounded-2xl p-3">
            {unitView === 'metres' ? (
              <div className="flex flex-col gap-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-9 rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 border-2 border-pink-200 flex items-center justify-center font-display font-black text-xs sm:text-sm text-white shadow">
                    1 metre
                  </div>
                  <div className="h-9 rounded-xl bg-gradient-to-r from-rose-400 to-pink-500 border-2 border-pink-200 flex items-center justify-center font-display font-black text-xs sm:text-sm text-white shadow">
                    1 metre
                  </div>
                  <div className="h-9 rounded-xl bg-gradient-to-r from-pink-500 to-rose-400 border-2 border-pink-200 flex items-center justify-center font-display font-black text-xs sm:text-sm text-white shadow">
                    1 metre
                  </div>
                </div>
                <p className="text-amber-300 font-mono font-black text-xs sm:text-sm">
                  Total Ribbon = 3 metres (m)
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="h-9 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 border-2 border-cyan-200 flex items-center justify-center font-display font-black text-xs sm:text-sm text-slate-950 shadow">
                    100 cm
                  </div>
                  <div className="h-9 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-500 border-2 border-cyan-200 flex items-center justify-center font-display font-black text-xs sm:text-sm text-slate-950 shadow">
                    100 cm
                  </div>
                  <div className="h-9 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 border-2 border-cyan-200 flex items-center justify-center font-display font-black text-xs sm:text-sm text-slate-950 shadow">
                    100 cm
                  </div>
                </div>
                <p className="text-cyan-300 font-mono font-black text-xs sm:text-sm">
                  Same Ribbon = 100 cm + 100 cm + 100 cm = 300 centimetres (cm)!
                </p>
              </div>
            )}
          </div>

          <p className="text-slate-200 text-xs sm:text-sm max-w-xl leading-relaxed font-semibold">
            Zara&apos;s ribbon never grew longer or shorter! When we switch from a <span className="text-amber-300 font-bold">bigger unit (m)</span> to a <span className="text-cyan-300 font-bold">smaller unit (cm)</span>, we need more small pieces to cover the exact same length.
          </p>

          {/* Student Reaction Pills */}
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {[
              { id: 0, emoji: '🤔', label: 'I Wonder!' },
              { id: 1, emoji: '💡', label: 'Aha! More smaller pieces!' },
              { id: 2, emoji: '😮', label: 'Works for kg & L too?' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => { playClickSound(); setReaction(r.id); }}
                className={`px-3 py-1 rounded-full text-xs font-display font-bold border transition cursor-pointer ${
                  reaction === r.id
                    ? 'bg-amber-400/20 border-amber-400 text-amber-200 scale-105'
                    : 'bg-white/5 border-white/15 text-slate-300 hover:border-white/35'
                }`}
              >
                {r.emoji} {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-3.5 py-2 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-base shrink-0">
            🐣
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            &ldquo;Let&apos;s explore how Length, Mass, and Volume all follow the same clever conversion secret!&rdquo;
          </p>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onNext();
          }}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Explore Story (Sections A, B &amp; C)</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default WonderPhase;
