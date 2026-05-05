import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import sessionApi from '../services/sessionApi';
import SessionProgress from '../components/SessionProgress';
import { ThoughtRecordWorksheet } from '../components/TechniqueWorksheet';
import { useSelector } from 'react-redux';

const CRISIS_MESSAGE = `I hear you, and I'm really glad you reached out...`; // same as before

export default function TherapySession() {
  const { user } = useSelector(s => s.user);
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [showWorksheet, setShowWorksheet] = useState(false);
  const [worksheetData, setWorksheetData] = useState(null);
  
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Initialize session on mount
  useEffect(() => {
    initSession();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const initSession = async () => {
    try {
      const res = await sessionApi.getActiveSession();
      if (res.success) {
        setSession(res.session);
        setMessages(res.session.messages || []);
        
        // If in main phase with technique, show worksheet
        if (res.session.phase === 'main' && res.session.mainSession?.techniqueUsed) {
          setShowWorksheet(true);
        }
      }
    } catch (error) {
      toast.error("Failed to start session");
    }
  };

  const sendMessage = async (text) => {
    const msgText = text || input.trim();
    if (!msgText || loading || !session) return;

    setInput('');
    setMessages(prev => [...prev, { 
      role: 'user', 
      content: msgText, 
      timestamp: new Date() 
    }]);
    setLoading(true);
    setTyping(true);

    try {
      const res = await sessionApi.sendMessage(msgText, session._id);

      if (res.success) {
        setTyping(false);
        setSession(res.session);
        
        // Crisis override
        const reply = res.isCrisis ? CRISIS_MESSAGE : res.reply;

        setMessages(prev => [...prev, {
          role: 'assistant',
          content: reply,
          timestamp: new Date(),
          isCrisis: res.isCrisis,
          phase: res.phase
        }]);

        // If phase changed to main, show worksheet
        if (res.phase === 'main' && res.session.mainSession?.techniqueUsed) {
          setShowWorksheet(true);
        }
      }
    } catch (error) {
      setTyping(false);
      toast.error("Something went wrong");
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm sorry, I had trouble responding. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleWorksheetComplete = (data) => {
    setWorksheetData(data);
    setShowWorksheet(false);
    // Send worksheet completion as message
    sendMessage(`I've completed the worksheet. Here's what I wrote: ${JSON.stringify(data)}`);
  };

  const closeCurrentSession = async () => {
    if (!session) return;
    try {
      await sessionApi.closeSession(session._id);
      toast.success("Session completed! Great work today.");
      // Start fresh
      initSession();
    } catch (error) {
      toast.error("Failed to close session");
    }
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Phase-specific welcome messages
  const getWelcomeMessage = () => {
    if (!session) return '';
    switch (session.phase) {
      case 'intake':
        return `Welcome to your first session! I'm going to ask you some questions to understand you better. This helps me support you more effectively.`;
      case 'checkin':
        return `Welcome back! Let's check in on how you've been since our last session.`;
      case 'main':
        return `Today we'll work on: ${session.mainSession?.techniqueUsed?.replace(/_/g, ' ') || 'a helpful technique'}.`;
      case 'wrapup':
        return `Let's wrap up today's session and set you up for success until we meet again.`;
      default:
        return `I'm here and ready to listen.`;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0f172a" }}>
      
      {/* ── SIDEBAR ── */}
      <SessionSidebar 
        session={session} 
        onCloseSession={closeCurrentSession}
      />

      {/* ── MAIN CHAT AREA ── */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">

        {/* Header with Progress */}
        <div className="px-6 py-3 flex flex-col gap-3 border-b shrink-0"
          style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.07)" }}>
          
          {/* Top row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}>
                🧠
              </div>
              <div>
                <h2 className="text-white font-bold text-base">Sakoon</h2>
                <p className="text-emerald-400 text-xs">Session {session?.sessionNumber || 1} • {session?.phase || 'Loading...'}</p>
              </div>
            </div>
            
            <button 
              onClick={closeCurrentSession}
              className="px-4 py-2 rounded-xl text-xs font-bold text-teal-300 transition-all"
              style={{ background: "rgba(13,148,136,0.15)", border: "1px solid rgba(13,148,136,0.3)" }}>
              End Session
            </button>
          </div>

          {/* Progress Bar */}
          {session && <SessionProgress currentPhase={session.phase} />}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-4">

          {/* Welcome message if no messages */}
          {messages.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8">
              <h3 className="text-white text-lg font-bold mb-2">
                Assalam o Alaikum{user?.firstname ? `, ${user.firstname}` : ''}! 🌿
              </h3>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                {getWelcomeMessage()}
              </p>
            </motion.div>
          )}

          {messages.map((msg, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

              {msg.role === 'assistant' && (
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 mt-1"
                  style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}>
                  🧠
                </div>
              )}

              <div className={`max-w-xl flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {/* Phase badge */}
                {msg.phase && msg.role === 'assistant' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider"
                    style={{ 
                      background: msg.phase === 'intake' ? 'rgba(99,102,241,0.2)' :
                                  msg.phase === 'checkin' ? 'rgba(245,158,11,0.2)' :
                                  msg.phase === 'main' ? 'rgba(13,148,136,0.2)' :
                                  'rgba(139,92,246,0.2)',
                      color: msg.phase === 'intake' ? '#818cf8' :
                             msg.phase === 'checkin' ? '#fbbf24' :
                             msg.phase === 'main' ? '#5eead4' :
                             '#a78bfa'
                    }}>
                    {msg.phase}
                  </span>
                )}
                
                <div className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                  style={msg.role === 'user'
                    ? { background: "linear-gradient(135deg,#0d9488,#0f766e)", color: "white", borderBottomRightRadius: "6px" }
                    : msg.isCrisis
                      ? { background: "rgba(239,68,68,0.1)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.25)", borderBottomLeftRadius: "6px" }
                      : { background: "rgba(255,255,255,0.07)", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.08)", borderBottomLeftRadius: "6px" }
                  }
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                />
                <span className="text-xs text-slate-600 px-1">{formatTime(msg.timestamp)}</span>
              </div>

              {msg.role === 'user' && (
                <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 mt-1"
                  style={{ background: "rgba(255,255,255,0.1)" }}>
                  {user?.profilepic
                    ? <img src={user.profilepic} className="w-full h-full object-cover" alt="You" />
                    : <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm font-bold">
                        {user?.firstname?.[0] || 'U'}
                      </div>
                  }
                </div>
              )}
            </motion.div>
          ))}

          {/* Worksheet Overlay */}
          <AnimatePresence>
            {showWorksheet && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="my-4">
                <ThoughtRecordWorksheet 
                  onComplete={handleWorksheetComplete}
                  sessionData={session}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Typing indicator */}
          <AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex gap-3 items-center">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                  style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}>
                  🧠
                </div>
                <div className="px-4 py-3 rounded-2xl flex gap-1.5 items-center"
                  style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  {[0, 1, 2].map(i => (
                    <motion.div key={i}
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                      className="w-2 h-2 rounded-full bg-teal-400"
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div ref={bottomRef} />
        </div>

        {/* Input Area */}
        <div className="px-4 md:px-8 py-4 border-t shrink-0"
          style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.07)" }}>
          <div className="flex gap-3 items-end max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder={session?.phase === 'intake' ? "Answer honestly, this is a safe space..." :
                            session?.phase === 'main' ? "Share your thoughts for this exercise..." :
                            "Share what's on your mind..."}
                rows={1}
                className="w-full px-5 py-3.5 rounded-2xl text-sm text-white resize-none outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  maxHeight: '120px',
                  lineHeight: '1.5'
                }}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold transition-all shrink-0 disabled:opacity-40"
              style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}>
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </motion.button>
          </div>
          <p className="text-center text-slate-600 text-xs mt-3">
            Session {session?.sessionNumber || 1} • {session?.phase || 'Loading'} • Sakoon is an AI companion, not a replacement for professional care.
          </p>
        </div>
      </div>
    </div>
  );
}

// Sidebar Component
function SessionSidebar({ session, onCloseSession }) {
  const [showSidebar, setShowSidebar] = useState(true);

  return (
    <AnimatePresence>
      {showSidebar && (
        <motion.div
          initial={{ x: -280, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -280, opacity: 0 }}
          className="w-72 h-full flex flex-col border-r overflow-hidden shrink-0"
          style={{ background: "#0f1f2e", borderColor: "rgba(255,255,255,0.07)" }}>
          
          <div className="p-5 border-b" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
            <h3 className="text-white font-bold text-sm tracking-wide mb-4">Current Session</h3>
            
            {/* Session Info */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Session #</span>
                <span className="text-teal-400 font-bold">{session?.sessionNumber || 1}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Phase</span>
                <span className="text-teal-400 font-bold capitalize">{session?.phase || 'Loading'}</span>
              </div>
              {session?.intake?.phq9Score && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">PHQ-9</span>
                  <span className={`font-bold ${session.intake.phq9Score >= 15 ? 'text-red-400' : 'text-teal-400'}`}>
                    {session.intake.phq9Score}
                  </span>
                </div>
              )}
              {session?.checkin?.moodRating && (
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Mood</span>
                  <span className="text-teal-400 font-bold">{session.checkin.moodRating}/10</span>
                </div>
              )}
            </div>
          </div>

          {/* Technique Info */}
          <div className="p-5 border-b" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
            <h4 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">Technique</h4>
            {session?.mainSession?.techniqueUsed ? (
              <div className="p-3 rounded-xl" style={{ background: "rgba(13,148,136,0.1)" }}>
                <p className="text-teal-300 text-sm font-bold capitalize">
                  {session.mainSession.techniqueUsed.replace(/_/g, ' ')}
                </p>
                <p className="text-slate-500 text-xs mt-1">
                  {getTechniqueDescription(session.mainSession.techniqueUsed)}
                </p>
              </div>
            ) : (
              <p className="text-slate-600 text-xs">No active technique</p>
            )}
          </div>

          {/* Quick Actions */}
          <div className="p-5 mt-auto">
            <button 
              onClick={onCloseSession}
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white transition-all"
              style={{ background: "linear-gradient(135deg,#dc2626,#991b1b)" }}>
              End Session Early
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function getTechniqueDescription(technique) {
  const descriptions = {
    cognitive_restructuring: 'Challenge negative thoughts with evidence',
    behavioral_activation: 'Schedule pleasant activities to improve mood',
    worry_time: 'Contain worry to specific time slots',
    grounding_5_4_3_2_1: 'Use senses to stay present during anxiety',
    breathing_4_7_8: 'Calm nervous system with controlled breathing'
  };
  return descriptions[technique] || 'Evidence-based therapeutic technique';
}