import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useSelector } from 'react-redux';
import { therapyService } from '../services/therapyService';
import SessionProgress from './SessionProgress';
import TypewriterMessage from './TypewriterMessage';

const CRISIS_MESSAGE = `I hear you, and I'm really glad you reached out. What you're feeling matters deeply. 💙

Please know you're not alone. Reach out to these resources right now:

🇵🇰 Pakistan — Umang Helpline: 0317-4288665
🌍 International — 988 Suicide & Crisis Lifeline: call or text 988

Please talk to someone you trust or a professional today. You deserve support and care.`;

const PHASE_LABELS = {
  intake:  { label: 'Intake',    color: '#818cf8', bg: 'rgba(99,102,241,0.15)' },
  checkin: { label: 'Check-in',  color: '#fbbf24', bg: 'rgba(245,158,11,0.15)' },
  main:    { label: 'Session',   color: '#5eead4', bg: 'rgba(13,148,136,0.15)' },
  wrapup:  { label: 'Wrap-up',   color: '#a78bfa', bg: 'rgba(139,92,246,0.15)' },
  closed:  { label: 'Complete',  color: '#34d399', bg: 'rgba(16,185,129,0.15)' },
};

const PHASE_WELCOMES = {
  intake:  "Welcome! I'm going to ask some questions to understand you better. This is a safe space. 🌿",
  checkin: "Welcome back! Let's check in on how you've been doing. 📊",
  main:    "Now we'll work on a technique together. I'm here to guide you. 🧘",
  wrapup:  "Let's wrap up and set you up for success until next time. 📝",
  closed:  "Session complete. Great work today! ✨",
};

const moodColors = {
  Happy: '#10b981', Sad: '#6366f1', Anxious: '#f59e0b',
  Angry: '#ef4444', Tired: '#8b5cf6', Lonely: '#64748b', Shame: '#ec4899',
};

export default function TherapyChat() {
  const { user } = useSelector(s => s.user);
  const [session, setSession]       = useState(null);
  const [messages, setMessages]     = useState([]);
  const [input, setInput]           = useState('');
  const [loading, setLoading]       = useState(false);
  const [initializing, setInit]     = useState(true);
  const [typing, setTyping]         = useState(false);
  const [latestIdx, setLatestIdx]   = useState(-1);

  const bottomRef   = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => { initSession(); }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // Auto-grow textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (el) { el.style.height = 'auto'; el.style.height = `${Math.min(el.scrollHeight, 120)}px`; }
  }, [input]);

  const initSession = async () => {
    try {
      setInit(true);
      const res = await therapyService.startSession();
      if (res.success) {
        setSession(res);
        const welcome = {
          role: 'assistant',
          content: `Assalam o Alaikum${user?.firstname ? `, ${user.firstname}` : ''}! ${PHASE_WELCOMES.intake}`,
          phase: 'intake',
          timestamp: new Date(),
          id: 'welcome',
        };
        setMessages([welcome]);
        setLatestIdx(0);
      }
    } catch (error) {
      toast.error(error?.message || 'Failed to start therapy session');
    } finally {
      setInit(false);
    }
  };

  const pushAiMsg = useCallback((content, phase, extra = {}) => {
    setMessages(prev => {
      const idx = prev.length;
      setLatestIdx(idx);
      return [...prev, { role: 'assistant', content, phase, timestamp: new Date(), id: Date.now() + Math.random(), ...extra }];
    });
  }, []);

  const sendMessage = async (text) => {
    const msgText = (text || input).trim();
    if (!msgText || loading || !session) return;

    setInput('');
    setLoading(true);
    setTyping(true);

    setMessages(prev => [...prev, {
      role: 'user', content: msgText,
      phase: session.phase || 'intake',
      timestamp: new Date(), id: Date.now(),
    }]);

    try {
      const res = await therapyService.sendMessage(msgText, session.sessionId);
      setTyping(false);

      if (res.success) {
        setSession(prev => ({ ...prev, phase: res.phase, detectedMood: res.detectedMood }));

        pushAiMsg(res.isCrisis ? CRISIS_MESSAGE : res.reply, res.phase, { isCrisis: res.isCrisis });

        // Phase transition system note
        if (res.phase !== (session.phase || 'intake') && !res.isCrisis) {
          const welcome = PHASE_WELCOMES[res.phase];
          if (welcome && res.phase !== 'closed') {
            setTimeout(() => {
              setMessages(prev => [...prev, {
                role: 'assistant', content: welcome, phase: res.phase,
                timestamp: new Date(), isSystem: true, id: Date.now(),
              }]);
              setLatestIdx(-1);
            }, 700);
          }
        }

        if (res.phase === 'closed') toast.success('Session completed! Great work today. 🌿');
      }
    } catch {
      setTyping(false);
      toast.error('Something went wrong. Please try again.');
      pushAiMsg("I'm sorry, I had trouble responding. Please try again.", session.phase || 'intake');
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleCloseSession = async () => {
    if (!session?.sessionId || session.phase === 'closed') return;
    if (!window.confirm('End this session? A summary will be generated.')) return;
    try {
      setLoading(true);
      const res = await therapyService.closeSession(session.sessionId);
      if (res.success) {
        toast.success('Session closed!');
        setSession(prev => ({ ...prev, phase: 'closed' }));
        pushAiMsg(`📝 **Session Summary**\n\n${res.summary}\n\nTake care of yourself. See you next time. 🌿`, 'closed');
      }
    } catch {
      toast.error('Failed to close session');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = d => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // ── Loading ─────────────────────────────────────────────
  if (initializing) return (
    <div className="flex items-center justify-center h-full" style={{ background: '#0f172a' }}>
      <div className="text-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
          className="w-10 h-10 border-2 border-teal-500/20 border-t-teal-400 rounded-full mx-auto mb-4" />
        <p className="text-slate-500 text-sm">Starting your session...</p>
      </div>
    </div>
  );

  const phase = session?.phase || 'intake';
  const phaseInfo = PHASE_LABELS[phase] || PHASE_LABELS.intake;

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Header ────────────────────────────────────── */}
      <div className="px-5 py-3.5 flex items-center justify-between border-b shrink-0"
        style={{ background: 'rgba(255,255,255,0.025)', borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
            style={{ background: 'linear-gradient(135deg,#0d9488,#0f766e)', boxShadow: '0 0 20px rgba(13,148,136,0.3)' }}>
            🧠
          </div>
          <div>
            <h2 className="text-white font-bold text-sm">Sakoon</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-xs">Session {session?.sessionNumber || 1}</span>
              <span className="text-slate-600 text-xs">·</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold capitalize"
                style={{ background: phaseInfo.bg, color: phaseInfo.color }}>
                {phaseInfo.label}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {session?.detectedMood && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
              className="px-3 py-1 rounded-full text-xs font-bold"
              style={{
                background: `${moodColors[session.detectedMood]}18`,
                color: moodColors[session.detectedMood],
                border: `1px solid ${moodColors[session.detectedMood]}35`,
              }}>
              {session.detectedMood}
            </motion.div>
          )}
          {phase !== 'closed' && (
            <button onClick={handleCloseSession} disabled={loading}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-red-300 transition-all disabled:opacity-40"
              style={{ background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.25)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.22)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.12)'}>
              End Session
            </button>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="shrink-0 px-5 py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <SessionProgress currentPhase={phase} />
      </div>

      {/* ── Messages ──────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-4 md:px-10 py-6 space-y-5">
        {messages.map((msg, i) => (
          <motion.div key={msg.id || i}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

            {msg.role === 'assistant' && !msg.isSystem && (
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 mt-1"
                style={{ background: 'linear-gradient(135deg,#0d9488,#0f766e)' }}>🧠</div>
            )}

            {msg.isSystem ? (
              <div className="w-full flex justify-center">
                <div className="px-4 py-1.5 rounded-full text-xs text-slate-500 italic"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.08)' }}>
                  {msg.content}
                </div>
              </div>
            ) : (
              <div className={`max-w-lg flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                {msg.role === 'assistant' && msg.phase && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider"
                    style={{ background: PHASE_LABELS[msg.phase]?.bg, color: PHASE_LABELS[msg.phase]?.color }}>
                    {msg.phase}
                  </span>
                )}

                <div className="px-4 py-3 rounded-2xl text-sm"
                  style={msg.role === 'user'
                    ? { background: 'linear-gradient(135deg,#0d9488,#0f766e)', color: 'white', borderBottomRightRadius: '5px', boxShadow: '0 4px 16px rgba(13,148,136,0.25)' }
                    : msg.isCrisis
                      ? { background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.25)', borderBottomLeftRadius: '5px' }
                      : { background: 'rgba(255,255,255,0.065)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.08)', borderBottomLeftRadius: '5px' }
                  }>
                  {msg.role === 'assistant'
                    ? <TypewriterMessage content={msg.content} isLatest={i === latestIdx} isCrisis={msg.isCrisis} />
                    : <span className="whitespace-pre-wrap leading-relaxed">{msg.content}</span>
                  }
                </div>
                <span className="text-xs text-slate-600 px-1">{formatTime(msg.timestamp)}</span>
              </div>
            )}

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl overflow-hidden shrink-0 mt-1"
                style={{ background: 'rgba(255,255,255,0.08)' }}>
                {user?.profilepic
                  ? <img src={user.profilepic} className="w-full h-full object-cover" alt="" />
                  : <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs font-bold">
                      {user?.firstname?.[0]?.toUpperCase() || 'U'}
                    </div>
                }
              </div>
            )}
          </motion.div>
        ))}

        <AnimatePresence>
          {typing && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex gap-3 items-center">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0"
                style={{ background: 'linear-gradient(135deg,#0d9488,#0f766e)' }}>🧠</div>
              <div className="px-4 py-3 rounded-2xl flex gap-1.5 items-center"
                style={{ background: 'rgba(255,255,255,0.065)', border: '1px solid rgba(255,255,255,0.08)' }}>
                {[0, 1, 2].map(j => (
                  <motion.div key={j}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.7, delay: j * 0.15, ease: 'easeInOut' }}
                    className="w-2 h-2 rounded-full bg-teal-400" />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* ── Input ─────────────────────────────────────── */}
      {phase !== 'closed' && (
        <div className="px-4 md:px-10 py-4 border-t shrink-0"
          style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.06)' }}>
          <div className="flex gap-3 items-end max-w-3xl mx-auto">
            <div className="flex-1">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                disabled={loading}
                placeholder={
                  phase === 'intake'  ? 'This is a safe space — share honestly...' :
                  phase === 'main'    ? 'Share your thoughts on this exercise...' :
                                        "What's on your mind..."
                }
                rows={1}
                className="w-full px-4 py-3 rounded-2xl text-sm text-white resize-none outline-none transition-all placeholder-slate-600 disabled:opacity-50"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', maxHeight: '120px', lineHeight: '1.6' }}
                onFocus={e => e.target.style.borderColor = 'rgba(13,148,136,0.55)'}
                onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.93 }}
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white transition-all shrink-0 disabled:opacity-35"
              style={{ background: 'linear-gradient(135deg,#0d9488,#0f766e)', boxShadow: '0 4px 16px rgba(13,148,136,0.35)' }}>
              {loading
                ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
                : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
              }
            </motion.button>
          </div>
          <p className="text-center text-slate-700 text-xs mt-2.5">
            Sakoon is an AI companion, not a replacement for professional mental health care.
          </p>
        </div>
      )}
    </div>
  );
}