import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/User.png';

const moods = [
  { label: "Happy", emoji: "🙂", color: "#10b981", bg: "#d1fae5" },
  { label: "Excited", emoji: "😍", color: "#f59e0b", bg: "#fef3c7" },
  { label: "Tired", emoji: "😴", color: "#6366f1", bg: "#ede9fe" },
  { label: "Bored", emoji: "🥱", color: "#64748b", bg: "#f1f5f9" },
  { label: "Sad", emoji: "😔", color: "#ef4444", bg: "#fee2e2" },
];

const tips = [
  "Take 5 minutes to breathe deeply and focus on the present moment.",
  "Drink a glass of water and stretch your body for 2 minutes.",
  "Write down 3 things you are grateful for today.",
  "Go for a short walk outside — fresh air helps your mind reset.",
  "Talk to someone you trust today. Connection heals.",
  "Put your phone down for 30 minutes and just rest.",
  "Smile at yourself in the mirror — it actually works! 😊",
];

const quotes = [
  "Your mental health is a priority. Your happiness is essential. Your self-care is a necessity.",
  "You don't have to be positive all the time. It's perfectly okay to feel sad, angry, or frustrated.",
  "Healing is not linear. Be patient with yourself.",
  "Small steps every day lead to big changes.",
  "Rest is not laziness — it's recovery.",
];

export default function Home() {
  const { user } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [greeting, setGreeting] = useState("");
  const [question, setQuestion] = useState("");
  const [showMoodPopup, setShowMoodPopup] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [todayMood, setTodayMood] = useState(null);
  const [savingMood, setSavingMood] = useState(false);
  const [dailyTip, setDailyTip] = useState("");
  const [quote, setQuote] = useState("");

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) { setGreeting("Good Morning"); setQuestion("How was your sleep?"); }
    else if (hour < 17) { setGreeting("Good Afternoon"); setQuestion("How is your day going?"); }
    else if (hour < 21) { setGreeting("Good Evening"); setQuestion("How are you feeling?"); }
    else { setGreeting("Good Night"); setQuestion("How was your day?"); }

    setDailyTip(tips[Math.floor(Math.random() * tips.length)]);
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
  }, []);

  useEffect(() => {
    const fetchTodayMood = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const res = await axios.get('http://localhost:8000/api/v1/mood/today', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success && res.data.mood) setTodayMood(res.data.mood);
      } catch (_) {}
    };
    fetchTodayMood();
  }, []);

  const handleSaveMood = async () => {
    if (!selectedMood) { toast.error("Pehle mood select karo!"); return; }
    setSavingMood(true);
    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.post(
        'http://localhost:8000/api/v1/mood/save',
        { mood: selectedMood.label, emoji: selectedMood.emoji },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        toast.success(`Mood saved: ${selectedMood.emoji} ${selectedMood.label}`);
        setTodayMood(res.data.mood);
        setShowMoodPopup(false);
        setSelectedMood(null);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Mood save nahi hua");
    } finally {
      setSavingMood(false);
    }
  };

  return (
    <div className="min-h-screen p-6 md:p-10" style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8faff 50%, #fdf4ff 100%)" }}>

      {/* === HERO GREETING === */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4"
      >
        <div className="flex items-center gap-5">
          <div className="relative">
            <img
              src={user?.profilepic || logo}
              alt="User"
              className="w-20 h-20 rounded-2xl object-cover shadow-lg border-4 border-white"
              style={{ boxShadow: "0 8px 32px rgba(16,185,129,0.18)" }}
            />
            <span className="absolute -bottom-2 -right-2 text-2xl">🌿</span>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-widest text-teal-500 uppercase mb-1">{greeting}</p>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
              {user ? `${user.firstname} ${user.lastname}` : "Welcome, Guest"}
            </h1>
            <p className="text-gray-500 mt-1 text-base">{question}</p>
          </div>
        </div>

        {/* Today's mood badge */}
        {todayMood && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl shadow-md border border-teal-100"
            style={{ background: "linear-gradient(135deg, #d1fae5, #a7f3d0)" }}
          >
            <span className="text-3xl">{todayMood.emoji}</span>
            <div>
              <p className="text-xs text-teal-600 font-semibold uppercase tracking-wide">Today's Mood</p>
              <p className="text-teal-800 font-bold text-lg">{todayMood.mood}</p>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* === MOOD QUICK SELECT === */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="flex gap-3 mb-10 flex-wrap"
      >
        {moods.map((m, i) => (
          <motion.button
            key={i}
            whileHover={{ scale: 1.12, y: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setSelectedMood(m); setShowMoodPopup(true); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl font-semibold text-sm shadow-sm border transition-all"
            style={{
              background: m.bg,
              borderColor: m.color + "40",
              color: m.color,
              boxShadow: `0 2px 12px ${m.color}20`
            }}
          >
            <span className="text-xl">{m.emoji}</span>
            {m.label}
          </motion.button>
        ))}
      </motion.div>

      {/* === MAIN GRID === */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">

        {/* Quote Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="relative rounded-3xl p-7 overflow-hidden"
          style={{
            background: "linear-gradient(135deg, #134e4a, #0f766e)",
            boxShadow: "0 20px 60px rgba(13,78,74,0.25)"
          }}
        >
          <div className="absolute top-4 right-6 text-6xl opacity-20">💡</div>
          <p className="text-xs font-bold tracking-widest text-teal-300 uppercase mb-3">Daily Motivation</p>
          <p className="text-white text-lg font-medium leading-relaxed italic">"{quote}"</p>
        </motion.div>

        {/* Chat CTA Card */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25 }}
          className="relative rounded-3xl p-7 overflow-hidden flex flex-col justify-between"
          style={{
            background: "linear-gradient(135deg, #312e81, #4c1d95)",
            boxShadow: "0 20px 60px rgba(49,46,129,0.25)"
          }}
        >
          <div className="absolute -top-4 -right-4 text-8xl opacity-10">🤖</div>
          <div>
            <p className="text-xs font-bold tracking-widest text-purple-300 uppercase mb-3">AI Therapist</p>
            <p className="text-white text-lg font-medium leading-relaxed mb-5">
              Your personal <span className="text-purple-300 font-bold">Mental Health Companion</span> — available anytime you need support.
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/ai-therapist')}
            className="self-start flex items-center gap-2 bg-white text-purple-800 font-bold px-6 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all text-sm"
          >
            💬 Chat Now
          </motion.button>
        </motion.div>
      </div>

      {/* === BOTTOM ROW === */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Save Mood Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-3xl p-7 shadow-md border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">Mood Logger</p>
              <h3 className="text-xl font-black text-gray-800">Save Your Mood 🌈</h3>
            </div>
            {todayMood && <span className="text-4xl">{todayMood.emoji}</span>}
          </div>
          <p className="text-gray-500 text-sm mb-5">
            {todayMood
              ? `You're feeling ${todayMood.mood} today. Want to update?`
              : "Log how you're feeling right now to track your emotional journey."}
          </p>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowMoodPopup(true)}
            className="w-full py-3 rounded-2xl font-bold text-white text-sm transition-all"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.3)" }}
          >
            {todayMood ? `Update Mood ${todayMood.emoji}` : "Set Today's Mood ✨"}
          </motion.button>
        </motion.div>

        {/* Daily Tip Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-3xl p-7 border"
          style={{
            background: "linear-gradient(135deg, #fffbeb, #fef3c7)",
            borderColor: "#fcd34d50",
            boxShadow: "0 8px 32px rgba(251,191,36,0.12)"
          }}
        >
          <p className="text-xs font-bold tracking-widest text-amber-500 uppercase mb-1">Wellness Tip</p>
          <h3 className="text-xl font-black text-amber-900 mb-4">Daily Tip 🌸</h3>
          <p className="text-amber-800 leading-relaxed">{dailyTip}</p>
        </motion.div>
      </div>

      {/* === MOOD POPUP === */}
      <AnimatePresence>
        {showMoodPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 30 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7"
            >
              <h3 className="text-2xl font-black text-gray-800 mb-1">How are you feeling?</h3>
              <p className="text-gray-400 text-sm mb-6">Select your current mood</p>

              <div className="grid grid-cols-3 gap-3 mb-6">
                {moods.map((m, i) => (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedMood(m)}
                    className="flex flex-col items-center py-4 rounded-2xl border-2 transition-all"
                    style={{
                      background: selectedMood?.label === m.label ? m.bg : "#f9fafb",
                      borderColor: selectedMood?.label === m.label ? m.color : "#e5e7eb",
                      boxShadow: selectedMood?.label === m.label ? `0 4px 16px ${m.color}30` : "none"
                    }}
                  >
                    <span className="text-3xl mb-1">{m.emoji}</span>
                    <span className="text-xs font-bold" style={{ color: selectedMood?.label === m.label ? m.color : "#6b7280" }}>
                      {m.label}
                    </span>
                  </motion.button>
                ))}
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleSaveMood}
                disabled={savingMood || !selectedMood}
                className="w-full py-3.5 rounded-2xl font-bold text-white text-base mb-3 disabled:opacity-50 transition-all"
                style={{ background: "linear-gradient(135deg, #10b981, #059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.3)" }}
              >
                {savingMood ? "Saving..." : "Save Mood ✅"}
              </motion.button>

              <button
                onClick={() => { setShowMoodPopup(false); setSelectedMood(null); }}
                className="w-full py-3 rounded-2xl font-semibold text-gray-500 hover:bg-gray-100 transition-all text-sm"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}