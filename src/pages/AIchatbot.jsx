import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import axios from 'axios';
import { useSelector } from 'react-redux';

const SUGGESTED_REPLIES = [
  "I've been feeling really anxious lately",
  "I'm struggling with stress at work",
  "I feel lonely and disconnected",
  "I can't stop overthinking everything",
  "I've been feeling hopeless recently",
  "I need help with my sleep",
];

const CRISIS_MESSAGE = `I hear you, and I'm really glad you reached out. What you're feeling matters deeply. 💙

Please know you're not alone. Reach out to these resources right now:

🇵🇰 Pakistan — Umang Helpline: 0317-4288665
🌍 International — 988 Suicide & Crisis Lifeline: call or text 988

Please talk to someone you trust or a professional today. You deserve support and care.`;

export default function AIchatbot() {
  const { user } = useSelector(s => s.user);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [detectedMood, setDetectedMood] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [chatHistory, setChatHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    // Welcome message
    setMessages([{
      role: 'assistant',
      content: `Assalam o Alaikum${user?.firstname ? `, ${user.firstname}` : ''}! 🌿\n\nI'm **Sakoon**, your personal mental health companion. I'm here to listen without judgment, support you through difficult emotions, and help you find peace of mind.\n\nThis is a safe space. Whatever you're feeling — big or small — I'm here for you. How are you doing today?`,
      timestamp: new Date()
    }]);
    fetchHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.get('http://localhost:8000/api/v1/chat/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) setChatHistory(res.data.chats);
    } catch (_) {}
  };

  const sendMessage = async (text) => {
    const msgText = text || input.trim();
    if (!msgText || loading) return;

    setInput('');
    setShowSuggestions(false);
    setMessages(prev => [...prev, { role: 'user', content: msgText, timestamp: new Date() }]);
    setLoading(true);
    setTyping(true);

    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.post('http://localhost:8000/api/v1/chat/send',
        { message: msgText, chatId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        setTyping(false);
        if (!chatId) setChatId(res.data.chatId);
        if (res.data.detectedMood) setDetectedMood(res.data.detectedMood);

        // Crisis override
        const reply = res.data.isCrisis ? CRISIS_MESSAGE : res.data.reply;

        setMessages(prev => [...prev, {
          role: 'assistant',
          content: reply,
          timestamp: new Date(),
          isCrisis: res.data.isCrisis
        }]);

        fetchHistory();
      }
    } catch (error) {
      setTyping(false);
      toast.error("Something went wrong. Please try again.");
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "I'm sorry, I had trouble responding. Please try again.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const startNewChat = () => {
    setChatId(null);
    setDetectedMood(null);
    setShowSuggestions(true);
    setMessages([{
      role: 'assistant',
      content: `I'm here and ready to listen. 🌿 What's on your mind today?`,
      timestamp: new Date()
    }]);
  };

  const loadChat = async (id) => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.get(`http://localhost:8000/api/v1/chat/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setChatId(id);
        setMessages(res.data.chat.messages);
        setDetectedMood(res.data.chat.detectedMood);
        setShowSuggestions(false);
        setShowHistory(false);
      }
    } catch (_) { toast.error("Could not load chat"); }
  };

  const formatMessage = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const moodColors = {
    Happy: '#10b981', Sad: '#6366f1', Anxious: '#f59e0b',
    Angry: '#ef4444', Tired: '#8b5cf6', Lonely: '#64748b'
  };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#0f172a" }}>

      {/* ── SIDEBAR ── */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-72 h-full flex flex-col border-r overflow-hidden shrink-0"
            style={{ background: "#0f1f2e", borderColor: "rgba(255,255,255,0.07)" }}
          >
            <div className="p-5 border-b" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold text-sm tracking-wide">Chat History</h3>
                <button onClick={() => setShowHistory(false)} className="text-slate-400 hover:text-white transition text-lg">✕</button>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={startNewChat}
                className="w-full py-2.5 rounded-xl font-bold text-sm text-white transition-all"
                style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}
              >
                + New Session
              </motion.button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {chatHistory.length === 0 ? (
                <p className="text-slate-500 text-xs text-center mt-8">No previous sessions</p>
              ) : chatHistory.map((c, i) => (
                <motion.button
                  key={c._id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => loadChat(c._id)}
                  className="w-full text-left px-4 py-3 rounded-xl transition-all"
                  style={{
                    background: chatId === c._id ? "rgba(13,148,136,0.2)" : "rgba(255,255,255,0.04)",
                    border: chatId === c._id ? "1px solid rgba(13,148,136,0.4)" : "1px solid transparent"
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.07)"}
                  onMouseLeave={e => e.currentTarget.style.background = chatId === c._id ? "rgba(13,148,136,0.2)" : "rgba(255,255,255,0.04)"}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-slate-400">
                      {new Date(c.updatedAt).toLocaleDateString()}
                    </span>
                    {c.detectedMood && (
                      <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                        style={{ background: (moodColors[c.detectedMood] || '#64748b') + '25', color: moodColors[c.detectedMood] || '#64748b' }}>
                        {c.detectedMood}
                      </span>
                    )}
                  </div>
                  <p className="text-slate-300 text-xs truncate">
                    {c.messages?.[c.messages.length - 1]?.content?.slice(0, 50) || 'Session'}...
                  </p>
                  {c.crisisDetected && <span className="text-xs text-red-400 mt-1 block">⚠️ Crisis flagged</span>}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MAIN CHAT ── */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">

        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b shrink-0"
          style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.07)", backdropFilter: "blur(10px)" }}>
          <div className="flex items-center gap-4">
            <button onClick={() => setShowHistory(!showHistory)}
              className="text-slate-400 hover:text-teal-400 transition text-xl">
              ☰
            </button>
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}>
                  🧠
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2"
                  style={{ borderColor: "#0f172a" }} />
              </div>
              <div>
                <h2 className="text-white font-bold text-base">Sakoon</h2>
                <p className="text-emerald-400 text-xs font-medium">AI Mental Health Companion • Online</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {detectedMood && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                className="px-3 py-1.5 rounded-full text-xs font-bold"
                style={{ background: (moodColors[detectedMood] || '#64748b') + '20', color: moodColors[detectedMood] || '#64748b', border: `1px solid ${(moodColors[detectedMood] || '#64748b')}40` }}>
                Mood: {detectedMood}
              </motion.div>
            )}
            <button onClick={startNewChat}
              className="px-4 py-2 rounded-xl text-xs font-bold text-teal-300 transition-all"
              style={{ background: "rgba(13,148,136,0.15)", border: "1px solid rgba(13,148,136,0.3)" }}>
              + New Chat
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-4">

          {/* Suggested replies - only at start */}
          {showSuggestions && messages.length <= 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-2 justify-center mt-2 mb-4">
              {SUGGESTED_REPLIES.map((s, i) => (
                <motion.button key={i}
                  initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.08 }}
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  onClick={() => sendMessage(s)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                  style={{ background: "rgba(13,148,136,0.12)", color: "#5eead4", border: "1px solid rgba(13,148,136,0.25)" }}>
                  {s}
                </motion.button>
              ))}
            </motion.div>
          )}

          {messages.map((msg, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>

              {msg.role === 'assistant' && (
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 mt-1"
                  style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)" }}>
                  🧠
                </div>
              )}

              <div className={`max-w-xl ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div
                  className="px-4 py-3 rounded-2xl text-sm leading-relaxed"
                  style={msg.role === 'user'
                    ? { background: "linear-gradient(135deg,#0d9488,#0f766e)", color: "white", borderBottomRightRadius: "6px", boxShadow: "0 4px 16px rgba(13,148,136,0.3)" }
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

          {/* Typing indicator */}
          <AnimatePresence>
            {typing && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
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
                placeholder="Share what's on your mind..."
                rows={1}
                className="w-full px-5 py-3.5 rounded-2xl text-sm text-white resize-none outline-none transition-all"
                style={{
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  maxHeight: '120px',
                  lineHeight: '1.5'
                }}
                onFocus={e => e.target.style.borderColor = "rgba(13,148,136,0.6)"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold transition-all shrink-0 disabled:opacity-40"
              style={{ background: "linear-gradient(135deg,#0d9488,#0f766e)", boxShadow: "0 4px 16px rgba(13,148,136,0.4)" }}
            >
              {loading ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </motion.button>
          </div>
          <p className="text-center text-slate-600 text-xs mt-3">
            Sakoon is an AI companion, not a replacement for professional mental health care.
          </p>
        </div>
      </div>
    </div>
  );
}