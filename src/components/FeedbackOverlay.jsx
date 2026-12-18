// src/components/FeedbackOverlay.jsx
import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button.jsx';

export default function FeedbackOverlay({
  visible,
  correct,
  message,
  explanation,
  onDismiss,
  autoAdvanceMs,
  dismissLabel = 'Continue →',
}) {
  useEffect(() => {
    if (visible && correct && autoAdvanceMs && onDismiss) {
      const t = setTimeout(onDismiss, autoAdvanceMs);
      return () => clearTimeout(t);
    }
  }, [visible, correct, autoAdvanceMs, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`w-full max-w-md rounded-3xl p-6 sm:p-7 text-center border-2 shadow-2xl ${
              correct
                ? 'bg-[#102924]/95 border-emerald-400 text-emerald-100'
                : 'bg-[#2b1022]/95 border-rose-400 text-rose-100'
            }`}
            initial={{ scale: 0.78, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          >
            <span className="text-5xl mb-2 block" role="img" aria-hidden="true">
              {correct ? '🎉' : '💡'}
            </span>
            <div className="font-display font-black text-xl sm:text-2xl text-white mb-2">
              {message}
            </div>
            {explanation && (
              <div className="bg-black/35 border border-white/10 rounded-2xl p-3 text-sm sm:text-base font-bold text-slate-200 mt-2">
                {explanation}
              </div>
            )}
            {onDismiss && (
              <div className="mt-4">
                <Button variant="primary" size="sm" onClick={onDismiss}>
                  {correct ? 'Next →' : dismissLabel}
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
