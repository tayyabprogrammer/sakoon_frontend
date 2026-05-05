import React from 'react';
import { motion } from 'framer-motion';

const PHASES = [
  { id: 'intake', label: 'Intake', icon: '📋', color: '#6366f1' },
  { id: 'checkin', label: 'Check-in', icon: '✅', color: '#f59e0b' },
  { id: 'main', label: 'Therapy', icon: '🧘', color: '#0d9488' },
  { id: 'wrapup', label: 'Wrap-up', icon: '📝', color: '#8b5cf6' },
  { id: 'closed', label: 'Complete', icon: '✨', color: '#10b981' }
];

export default function SessionProgress({ currentPhase }) {
  const currentIndex = PHASES.findIndex(p => p.id === currentPhase);

  return (
    <div className="flex items-center justify-center gap-1 py-3 px-4 rounded-2xl"
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
      {PHASES.map((phase, index) => (
        <React.Fragment key={phase.id}>
          <motion.div
            animate={{
              scale: index === currentIndex ? 1.1 : 1,
              opacity: index <= currentIndex ? 1 : 0.3
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
            style={{
              background: index === currentIndex ? `${phase.color}20` : 'transparent',
              color: index <= currentIndex ? phase.color : '#64748b',
              border: index === currentIndex ? `1px solid ${phase.color}40` : '1px solid transparent'
            }}>
            <span>{phase.icon}</span>
            <span className="hidden sm:inline">{phase.label}</span>
          </motion.div>
          {index < PHASES.length - 1 && (
            <div className="w-6 h-px" 
              style={{ 
                background: index < currentIndex ? `${PHASES[index].color}50` : 'rgba(255,255,255,0.1)' 
              }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}