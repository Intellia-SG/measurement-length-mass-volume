// src/App.jsx
import React, { useReducer, useState, useEffect } from 'react';
import { TopNav } from './components/TopNav.jsx';
import { IntroScreen } from './components/IntroScreen.jsx';
import { WonderPhase } from './features/wonder/WonderPhase.jsx';
import { StoryPhase } from './features/story/StoryPhase.jsx';
import { SimulatePhase } from './features/simulate/SimulatePhase.jsx';
import { PlayPhase } from './features/play/PlayPhase.jsx';
import { ReflectPhase, CelebrationScreen } from './features/reflect/ReflectPhase.jsx';
import { setMuted, playClickSound } from './utils/audio.js';
import { checkBadges } from './core/questions/questionBank.js';
import { resetSession } from './core/questions/questionFactory.js';

const INITIAL_STATE = {
  phase: 'intro', // 'intro' | 'wonder' | 'story' | 'simulate' | 'play' | 'reflect' | 'celebration'
  simCompleted: [false, false, false],
  worldResults: Array(10).fill(null),
  xp: 0,
  streak: 0,
  bestStreak: 0,
  badges: [],
  totalCorrect: 0,
  totalAnswered: 0,
  bossesDefeated: 0,
  audioEnabled: true,
  journeyComplete: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_PHASE':
      return { ...state, phase: action.payload };

    case 'COMPLETE_SIM_STATION': {
      const updated = [...state.simCompleted];
      updated[action.payload] = true;
      return { ...state, simCompleted: updated };
    }

    case 'UPDATE_SCORE': {
      const { xpDelta = 0, isCorrect, newBadges = [], worldIdx, stars, bossWon } = action.payload;

      let nextStreak = state.streak;
      let nextBest = state.bestStreak;
      let nextCorrect = state.totalCorrect;
      let nextAnswered = state.totalAnswered;
      let nextBosses = state.bossesDefeated;

      if (isCorrect !== undefined) {
        if (isCorrect) {
          nextStreak += 1;
          nextBest = Math.max(nextBest, nextStreak);
          nextCorrect += 1;
        } else {
          nextStreak = 0;
        }
        nextAnswered += 1;
      }

      if (bossWon) nextBosses += 1;

      const nextResults = [...state.worldResults];
      if (worldIdx !== undefined && stars !== undefined) {
        nextResults[worldIdx] = Math.max(nextResults[worldIdx] || 0, stars);
      }

      return {
        ...state,
        xp: state.xp + xpDelta,
        streak: nextStreak,
        bestStreak: nextBest,
        totalCorrect: nextCorrect,
        totalAnswered: nextAnswered,
        bossesDefeated: nextBosses,
        worldResults: nextResults,
        badges: Array.from(new Set([...state.badges, ...newBadges])),
      };
    }

    case 'TOGGLE_AUDIO': {
      const nextAudio = !state.audioEnabled;
      setMuted(!nextAudio);
      return { ...state, audioEnabled: nextAudio };
    }

    case 'COMPLETE_JOURNEY':
      return { ...state, journeyComplete: true, phase: 'celebration' };

    case 'RESET_SESSION':
      resetSession();
      return { ...INITIAL_STATE, audioEnabled: state.audioEnabled };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);
  const [slideInfo, setSlideInfo] = useState(null);

  useEffect(() => {
    const unlocked = checkBadges({
      totalScore: state.totalCorrect,
      totalQuestions: state.totalAnswered,
      maxStreak: state.bestStreak,
      simulateDone: state.simCompleted.every(Boolean),
      worldResults: state.worldResults.map((s) => (s != null ? { correct: s >= 3 ? 10 : s, total: 10 } : null)),
      bossWon: state.bossesDefeated > 0,
      reflectDone: state.journeyComplete,
    });
    const newIds = unlocked.map((b) => b.id).filter((id) => !state.badges.includes(id));
    if (newIds.length > 0) {
      dispatch({ type: 'UPDATE_SCORE', payload: { newBadges: newIds } });
    }
  }, [
    state.totalCorrect,
    state.totalAnswered,
    state.bestStreak,
    state.simCompleted,
    state.worldResults,
    state.bossesDefeated,
    state.journeyComplete,
    state.badges,
  ]);

  const totalStars = state.worldResults.reduce((a, b) => a + (b || 0), 0);
  const hasProgress = state.xp > 0 || totalStars > 0 || state.badges.length > 0 || state.simCompleted.some(Boolean);

  return (
    <div className="app-container h-full w-full flex flex-col relative overflow-hidden">
      {state.phase !== 'intro' && state.phase !== 'celebration' && (
        <TopNav
          phase={state.phase}
          muted={!state.audioEnabled}
          onToggleMute={() => dispatch({ type: 'TOGGLE_AUDIO' })}
          onHome={() => dispatch({ type: 'RESET_SESSION' })}
          onGoPhase={(p) => dispatch({ type: 'SET_PHASE', payload: p })}
          slideInfo={state.phase === 'story' ? slideInfo : null}
          hasProgress={hasProgress}
        />
      )}

      <main className="app-main flex-1 flex flex-col min-h-0 w-full overflow-hidden relative">
        {state.phase === 'intro' && (
          <IntroScreen
            onBegin={() => {
              playClickSound();
              dispatch({ type: 'SET_PHASE', payload: 'wonder' });
            }}
          />
        )}

        {state.phase === 'wonder' && (
          <WonderPhase
            muted={!state.audioEnabled}
            onNext={() => {
              playClickSound();
              dispatch({ type: 'SET_PHASE', payload: 'story' });
            }}
          />
        )}

        {state.phase === 'story' && (
          <StoryPhase
            muted={!state.audioEnabled}
            onDone={() => {
              playClickSound();
              dispatch({ type: 'SET_PHASE', payload: 'simulate' });
            }}
            onSlideChange={(current, total) => setSlideInfo({ current, total })}
          />
        )}

        {state.phase === 'simulate' && (
          <SimulatePhase
            muted={!state.audioEnabled}
            simCompleted={state.simCompleted}
            onCompleteStation={(idx) => dispatch({ type: 'COMPLETE_SIM_STATION', payload: idx })}
            onNext={() => {
              playClickSound();
              dispatch({ type: 'SET_PHASE', payload: 'play' });
            }}
          />
        )}

        {state.phase === 'play' && (
          <PlayPhase
            muted={!state.audioEnabled}
            xp={state.xp}
            badges={state.badges}
            worldResults={state.worldResults}
            onUpdateScore={(payload) => dispatch({ type: 'UPDATE_SCORE', payload })}
            onGoReflect={() => {
              playClickSound();
              dispatch({ type: 'SET_PHASE', payload: 'reflect' });
            }}
          />
        )}

        {state.phase === 'reflect' && (
          <ReflectPhase
            xp={state.xp}
            stars={totalStars}
            bestStreak={state.bestStreak}
            worldResults={state.worldResults}
            muted={!state.audioEnabled}
            onComplete={() => dispatch({ type: 'COMPLETE_JOURNEY' })}
          />
        )}

        {state.phase === 'celebration' && (
          <CelebrationScreen
            xp={state.xp}
            stars={totalStars}
            bestStreak={state.bestStreak}
            onRestart={() => dispatch({ type: 'RESET_SESSION' })}
          />
        )}
      </main>
    </div>
  );
}
