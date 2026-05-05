import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { therapyService } from '../services/therapyService';
import { toast } from 'sonner';

const moodColors = {
  Happy: '#10b981', Sad: '#6366f1', Anxious: '#f59e0b',
  Angry: '#ef4444', Tired: '#8b5cf6', Lonely: '#64748b'
};

export default function SessionHistory({ onClose }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await therapyService.getHistory();
      if (res.success) {
        setSessions(res.sessions || []);
      }
    } catch (error) {
      toast.error("Failed to load history");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold text-sm tracking-wide">Session History</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">✕</button>
        </div>
      </div>

      {/* Sessions List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {loading ? (
          <div className="flex justify-center py-8">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="w-6 h-6 border-2 border-teal-500/30 border-t-teal-400 rounded-full"
            />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-slate-500 text-xs text-center mt-8">No previous sessions</p>
        ) : (
          sessions.map((session, i) => (
            <motion.button
              key={session._id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="w-full text-left px-4 py-3 rounded-xl transition-all hover:bg-white/5"
              style={{ background: 'rgba(255,255,255,0.04)' }}>
              
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-slate-400">
                  Session {session.sessionNumber}
                </span>
                <span className="text-xs text-slate-500">
                  {new Date(session.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-1">
                {session.detectedMood && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                    style={{ 
                      background: `${moodColors[session.detectedMood]}25`, 
                      color: moodColors[session.detectedMood] 
                    }}>
                    {session.detectedMood}
                  </span>
                )}
                {session.crisisDetected && (
                  <span className="text-[10px] text-red-400">⚠️ Crisis</span>
                )}
              </div>

              <p className="text-slate-300 text-xs truncate">
                {session.wrapup?.sessionSummary || 'No summary available'}
              </p>
              
              {session.mainSession?.techniqueUsed && (
                <p className="text-teal-400 text-[10px] mt-1 capitalize">
                  {session.mainSession.techniqueUsed.replace(/_/g, ' ')}
                </p>
              )}
            </motion.button>
          ))
        )}
      </div>
    </div>
  );
}