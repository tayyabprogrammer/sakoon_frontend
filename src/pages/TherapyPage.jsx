import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TherapyChat from '../components/TherapyChat';
import SessionHistory from '../components/SessionHistory';

export default function TherapyPage() {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0f172a' }}>

      {/* History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-80 h-full flex flex-col border-r shrink-0 z-20"
            style={{ background: '#0b1929', borderColor: 'rgba(255,255,255,0.07)' }}>
            <SessionHistory onClose={() => setShowHistory(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat area */}
      <div className="flex-1 flex flex-col relative overflow-hidden">

        {/* History toggle button */}
        <button
          onClick={() => setShowHistory(v => !v)}
          className="absolute top-3.5 left-4 z-10 w-9 h-9 rounded-xl flex items-center justify-center transition-all"
          style={{
            background: showHistory ? 'rgba(13,148,136,0.2)' : 'rgba(255,255,255,0.05)',
            color: showHistory ? '#5eead4' : '#64748b',
            border: showHistory ? '1px solid rgba(13,148,136,0.3)' : '1px solid rgba(255,255,255,0.07)',
          }}
          title="Session History">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <TherapyChat />
      </div>
    </div>
  );
}