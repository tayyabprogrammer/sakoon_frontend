import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import axios from 'axios';

const selfCareFields = [
  { title: "Relationships", emoji: "💞", color: "#ec4899", bg: "#fdf2f8", desc: "Improve communication and build healthy bonds.",
    tips: ["Communicate openly and honestly with your loved ones.", "Set healthy boundaries — they protect both you and others.", "Quality time matters more than quantity.", "Listen to understand, not just to reply.", "Express appreciation regularly — gratitude strengthens bonds.", "Seek couples or family therapy when needed; it's a strength."] },
  { title: "Depression", emoji: "🌧️", color: "#6366f1", bg: "#eef2ff", desc: "Find coping strategies and supportive resources.",
    tips: ["Start small — even getting out of bed is a win.", "Maintain a daily routine; structure anchors you.", "Reach out to one person today, even just a text.", "Sunlight and a short walk can shift your mood.", "Avoid isolating — depression lies and says no one cares.", "CBT therapy has strong evidence for depression relief."] },
  { title: "Study Stress", emoji: "📚", color: "#0ea5e9", bg: "#f0f9ff", desc: "Learn techniques to manage academic pressure.",
    tips: ["Break big tasks into small 25-minute focused sessions.", "Take a real break every 90 minutes.", "Don't skip sleep for studying; memory consolidates during sleep.", "Create a dedicated study space free from distractions.", "Talk to your professor early if you're struggling.", "Remember: grades don't define your worth."] },
  { title: "Sleep Issues", emoji: "🌙", color: "#8b5cf6", bg: "#f5f3ff", desc: "Better sleep routines for a healthier mind.",
    tips: ["Keep a consistent sleep and wake time every day.", "No screens 30 min before bed — blue light blocks melatonin.", "Keep your room cool, dark, and quiet.", "Avoid heavy meals and alcohol close to bedtime.", "If you can't sleep after 20 min, get up and do something calm.", "Worry journaling before bed offloads mental clutter."] },
  { title: "Anxiety", emoji: "🌀", color: "#f59e0b", bg: "#fffbeb", desc: "Practical tips to reduce daily anxiety.",
    tips: ["Ground yourself: name 5 things you see, 4 feel, 3 hear.", "Anxiety rehearses problems — bring attention back to now.", "Limit caffeine — it directly amplifies anxious feelings.", "Write your worries down to reduce their power.", "Slow your exhale longer than your inhale to calm your nervous system.", "Not every thought is a fact."] },
  { title: "Work Burnout", emoji: "🔥", color: "#ef4444", bg: "#fef2f2", desc: "Balance work and personal life effectively.",
    tips: ["Identify which tasks drain vs energize you.", "Set hard boundaries on work hours.", "Take your full lunch break every single day.", "Talk to your manager about workload before you hit a wall.", "Burnout is a systemic problem, not a personal failure.", "Rest is productive. Seriously."] },
  { title: "Self-Esteem", emoji: "✨", color: "#10b981", bg: "#ecfdf5", desc: "Boost your confidence and self-worth.",
    tips: ["Talk to yourself the way you'd talk to your best friend.", "List 3 things you did well today — every day.", "Stop comparing your chapter 3 to someone's chapter 20.", "Competence builds confidence — pick one skill and practice.", "Surround yourself with people who reflect your worth.", "Your value is not earned through productivity."] },
  { title: "Loneliness", emoji: "🤝", color: "#14b8a6", bg: "#f0fdfa", desc: "Ways to feel connected and valued.",
    tips: ["Loneliness is a signal, not a permanent state.", "Volunteer — it's one of the fastest ways to feel connected.", "Join a class, club, or online community around an interest.", "Reach out first — most people are waiting to be invited.", "Quality of connection matters more than quantity.", "A therapist can help you understand patterns in isolation."] },
  { title: "Mindfulness", emoji: "🧘", color: "#a855f7", bg: "#faf5ff", desc: "Practice being present and calm.",
    tips: ["Start with just 2 minutes of mindful breathing daily.", "Pay full attention to one thing at a time.", "When your mind wanders, gently return — that IS the practice.", "Try a body scan: notice sensations head to toe without judgment.", "Mindfulness is not about emptying your mind.", "Apps like Insight Timer have free guided sessions."] },
  { title: "Grief & Loss", emoji: "🕊️", color: "#64748b", bg: "#f8fafc", desc: "Gentle support during hard times.",
    tips: ["Grief is love with nowhere to go — it is not a problem.", "There is no correct timeline for grief.", "Allow yourself to feel it rather than numbing through.", "Create a ritual to honor what or who you lost.", "Grief comes in waves — some days will ambush you.", "Grief support groups can reduce the isolation of loss."] },
  { title: "Addiction", emoji: "🔗", color: "#dc2626", bg: "#fef2f2", desc: "Find strength to overcome harmful habits.",
    tips: ["Acknowledge the problem without shame — that takes courage.", "Identify your triggers: people, places, emotions, times.", "Replace the habit with a healthier ritual.", "Build a support network who know what you're going through.", "Relapse doesn't mean failure — it means recalibrate.", "Professional addiction counseling significantly improves outcomes."] },
  { title: "Anger Management", emoji: "⚡", color: "#f97316", bg: "#fff7ed", desc: "Healthy ways to control frustration.",
    tips: ["Anger is usually a secondary emotion — what's beneath it?", "Take 6 deep breaths before responding when angry.", "Exercise is one of the best ways to discharge anger.", "Write an unsent letter — get it all out on paper.", "Identify your anger triggers before they control you.", "Anger itself is healthy. Cruelty and violence are not."] },
  { title: "Time Management", emoji: "⏰", color: "#0ea5e9", bg: "#f0f9ff", desc: "Organize tasks for less stress.",
    tips: ["Time-block your calendar — protect your deep work hours.", "Use the 2-minute rule: if it takes less than 2 min, do it now.", "Identify your top 3 priorities each morning.", "Say no to good things so you can say yes to great ones.", "Batch similar tasks together to reduce mental switching.", "Track where your time actually goes for one week."] },
  { title: "Financial Stress", emoji: "💸", color: "#16a34a", bg: "#f0fdf4", desc: "Coping strategies for money worries.",
    tips: ["Write down exactly what you owe — avoidance amplifies anxiety.", "Focus on what you can control: spending, not markets.", "Talk to a non-profit credit counselor — it's often free.", "Build a tiny emergency fund first, even small savings change everything.", "Financial stress is a health issue — take it seriously.", "Avoid comparing your finances to others' highlights."] },
  { title: "Motivation", emoji: "🚀", color: "#f59e0b", bg: "#fffbeb", desc: "Stay inspired and productive daily.",
    tips: ["Motivation follows action — start before you feel ready.", "Connect tasks to your deeper 'why.'", "Use implementation intentions: 'When X happens, I will do Y.'", "Reduce friction — lay out your gym clothes the night before.", "Track small wins; momentum is built through evidence.", "Rest is part of the performance cycle, not outside it."] },
  { title: "Body Image", emoji: "🌺", color: "#f43f5e", bg: "#fff1f2", desc: "Learn to appreciate and accept yourself.",
    tips: ["Your body is your home, not your identity.", "Unfollow accounts that make you feel worse about yourself.", "Focus on what your body can do, not how it looks.", "Challenge the inner critic — would you say that to a friend?", "Seek therapy if body image thoughts are intrusive daily.", "Bodies change throughout life — that is not a problem."] },
  { title: "Parenting Stress", emoji: "👨‍👩‍👧", color: "#06b6d4", bg: "#ecfeff", desc: "Balance family and personal needs.",
    tips: ["You cannot pour from an empty cup — your wellbeing matters.", "Good enough parenting is real parenting.", "Ask for help — parenting was never meant to be done alone.", "Connect with other parents; shared struggle reduces shame.", "Model the emotional regulation you want to teach.", "Your child needs a present parent, not a perfect one."] },
  { title: "Bullying", emoji: "🛡️", color: "#7c3aed", bg: "#f5f3ff", desc: "Recover from and prevent emotional harm.",
    tips: ["Bullying says everything about the bully, nothing about you.", "Document incidents — write down dates, words, witnesses.", "Tell a trusted adult or HR professional immediately.", "Don't suffer silently; isolation makes it worse.", "Protect your digital spaces — block, mute, report.", "Therapy helps process the lasting emotional impact."] },
  { title: "PTSD", emoji: "🌱", color: "#059669", bg: "#ecfdf5", desc: "Heal from past trauma step by step.",
    tips: ["Trauma responses are your nervous system protecting you.", "EMDR and trauma-focused CBT have strong evidence.", "Grounding helps when triggered: feel your feet on the floor.", "Healing is not linear — setbacks are part of recovery.", "You don't have to share your story to heal from it.", "A trauma-informed therapist is different from a regular one."] },
  { title: "Chronic Illness", emoji: "💙", color: "#3b82f6", bg: "#eff6ff", desc: "Mental strength while managing health.",
    tips: ["Grief for your pre-illness life is valid and real.", "Pace yourself — boom and bust cycles worsen most conditions.", "Build a medical team you trust and feel heard by.", "Connect with others who have your condition.", "Mental health care is part of chronic illness management.", "Advocate for yourself loudly in medical settings."] },
  { title: "Social Anxiety", emoji: "🦋", color: "#8b5cf6", bg: "#f5f3ff", desc: "Gain confidence in social settings.",
    tips: ["Avoidance maintains anxiety — small exposures reduce it.", "People are far less focused on you than you think.", "Prepare conversation starters — reduce the cognitive load.", "Focus outward on the other person, not inward on yourself.", "Social anxiety is one of the most treatable conditions.", "CBT and exposure therapy work extremely well here."] },
  { title: "Overthinking", emoji: "🌊", color: "#0891b2", bg: "#ecfeff", desc: "Quiet your mind and find peace.",
    tips: ["Set a 'worry window' — 15 min/day to think, then stop.", "Ask: 'Is this thought helpful or just loud?'", "Physical movement interrupts the mental loop.", "Write the thought down — it loses power when externalized.", "Most 'what if' scenarios never materialize.", "Mindfulness teaches you to observe thoughts, not merge with them."] },
  { title: "Decision Making", emoji: "🧭", color: "#d97706", bg: "#fffbeb", desc: "Clarity when facing tough choices.",
    tips: ["Write out pros and cons — get it out of your head.", "Ask: 'What would I tell a friend in this situation?'", "Set a deadline for the decision — open loops drain energy.", "Good enough decisions beat perfect decisions delayed.", "Trust your gut as data, not as final authority.", "Accept that some decisions can be reversed — most can."] },
  { title: "Guilt & Regret", emoji: "🕯️", color: "#9333ea", bg: "#faf5ff", desc: "Learn forgiveness and self-kindness.",
    tips: ["Guilt can be healthy — it signals a values violation.", "Ask: 'Did I know better at the time?' Often, you didn't.", "Apologize where appropriate, then let yourself move forward.", "Self-punishment is not the same as accountability.", "You are not the worst thing you've ever done.", "Forgiveness is something you do for yourself, not others."] },
  { title: "Life Purpose", emoji: "🌟", color: "#f59e0b", bg: "#fffbeb", desc: "Discover meaning and direction in life.",
    tips: ["Purpose is found, not given — it requires exploration.", "What problems in the world genuinely move you?", "Small meaningful acts accumulate into a purposeful life.", "Purpose can shift throughout life — that's not failure.", "Connection to others is one of the deepest sources of meaning.", "Start where you are with what you have."] },
];

const breathingPatterns = [
  { name: '4-7-8 Calm', inhale: 4, hold: 7, exhale: 8, color: '#6366f1' },
  { name: 'Box Breathing', inhale: 4, hold: 4, exhale: 4, color: '#10b981' },
  { name: 'Deep Relax', inhale: 5, hold: 2, exhale: 7, color: '#8b5cf6' },
];

export default function Selfcare() {
  const [activeTab, setActiveTab] = useState('topics');
  const [selectedCard, setSelectedCard] = useState(null);
  const [stats, setStats] = useState(null);

  const [breathingActive, setBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState('inhale');
  const [breathCount, setBreathCount] = useState(0);
  const [breathPattern, setBreathPattern] = useState(breathingPatterns[0]);
  const [breathSeconds, setBreathSeconds] = useState(0);
  const breathRef = useRef(null);
  const breathStartRef = useRef(null);

  const [meditationActive, setMeditationActive] = useState(false);
  const [meditationTime, setMeditationTime] = useState(5);
  const [meditationLeft, setMeditationLeft] = useState(0);
  const meditationRef = useRef(null);
  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.get('http://localhost:8000/api/v1/selfcare/sessions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) setStats(res.data.stats);
    } catch (_) {}
  };
  useEffect(() => {
    
    fetchStats();
  }, []);

  const saveSession = async (type, durationMinutes) => {
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post('http://localhost:8000/api/v1/selfcare/save',
        { type, durationMinutes },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchStats();
    } catch (_) {}
  };

  useEffect(() => {
    if (!breathingActive) { clearInterval(breathRef.current); return; }
    breathStartRef.current = Date.now();
    const cycle = [
      { phase: 'inhale', duration: breathPattern.inhale },
      { phase: 'hold', duration: breathPattern.hold },
      { phase: 'exhale', duration: breathPattern.exhale },
    ];
    let cycleIdx = 0, phaseElapsed = 0, cycles = 0;
    setBreathPhase('inhale');
    breathRef.current = setInterval(() => {
      phaseElapsed++;
      setBreathSeconds(phaseElapsed);
      if (phaseElapsed >= cycle[cycleIdx].duration) {
        phaseElapsed = 0;
        cycleIdx = (cycleIdx + 1) % 3;
        if (cycleIdx === 0) { cycles++; setBreathCount(cycles); }
        setBreathPhase(cycle[cycleIdx].phase);
      }
    }, 1000);
    return () => clearInterval(breathRef.current);
  }, [breathingActive, breathPattern]);

  const stopBreathing = async () => {
    clearInterval(breathRef.current);
    setBreathingActive(false);
    const elapsed = Math.round((Date.now() - (breathStartRef.current || Date.now())) / 60000);
    if (elapsed >= 1) { await saveSession('breathing', elapsed); toast.success(`Breathing session saved: ${elapsed} min 🌬️`); }
    setBreathPhase('inhale'); setBreathCount(0); setBreathSeconds(0);
  };

  useEffect(() => {
    if (!meditationActive) { clearInterval(meditationRef.current); return; }
    setMeditationLeft(meditationTime * 60);
    meditationRef.current = setInterval(() => {
      setMeditationLeft(prev => {
        if (prev <= 1) {
          clearInterval(meditationRef.current);
          setMeditationActive(false);
          saveSession('meditation', meditationTime);
          toast.success(`Meditation complete! ${meditationTime} min saved 🧘`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(meditationRef.current);
  }, [meditationActive]);

  const stopMeditation = async () => {
    clearInterval(meditationRef.current);
    setMeditationActive(false);
    const elapsed = Math.round((meditationTime * 60 - meditationLeft) / 60);
    if (elapsed >= 1) { await saveSession('meditation', elapsed); toast.success(`Meditation saved: ${elapsed} min 🧘`); }
    setMeditationLeft(0);
  };

  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const breathLabel = breathPhase === 'inhale' ? 'Breathe In' : breathPhase === 'hold' ? 'Hold' : 'Breathe Out';
  const breathScale = breathPhase === 'inhale' ? 1.35 : breathPhase === 'hold' ? 1.35 : 1;

  return (
    <div className="min-h-screen p-6 md:p-10 bg-gradient-to-br from-purple-50 to-indigo-100">

      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Self Care Hub 🌸</h1>
        <p className="text-lg text-gray-600 max-w-2xl">
          Explore areas of self-care and mental health. Click any topic for tips, or use the breathing and meditation tools.
        </p>
      </motion.div>

      {stats && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Total Sessions", value: stats.totalSessions, icon: "🏆", color: "#6366f1" },
            { label: "Breathing", value: stats.breathingSessions, icon: "🌬️", color: "#10b981" },
            { label: "Meditation", value: stats.meditationSessions, icon: "🧘", color: "#8b5cf6" },
            { label: "Meditation Mins", value: stats.totalMeditationMins, icon: "⏱️", color: "#f59e0b" },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl px-4 py-3 shadow-sm flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className="text-xs text-gray-400 font-semibold">{s.label}</p>
                <p className="text-xl font-black" style={{ color: s.color }}>{s.value}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-8 bg-white rounded-2xl p-1.5 shadow-sm w-fit">
        {[
          { id: 'topics', label: '🧠 All Topics' },
          { id: 'breathing', label: '🌬️ Breathing' },
          { id: 'meditation', label: '🧘 Meditation' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className="px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
            style={activeTab === tab.id
              ? { background: "linear-gradient(135deg,#4f46e5,#7c3aed)", color: "white", boxShadow: "0 4px 16px rgba(79,70,229,0.3)" }
              : { color: "#6b7280" }}>
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

        {activeTab === 'topics' && (
          <motion.div key="topics" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {selfCareFields.map((field, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  whileHover={{ scale: 1.03, y: -4 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedCard(field)}
                  className="bg-white rounded-2xl p-6 shadow-md cursor-pointer border-2 border-transparent hover:shadow-xl transition-all"
                  style={{ '--hover-border': field.color }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = field.color + '60'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'transparent'}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shadow-sm"
                      style={{ background: field.bg }}>
                      {field.emoji}
                    </div>
                    <h2 className="text-lg font-bold" style={{ color: field.color }}>{field.title}</h2>
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed mb-3">{field.desc}</p>
                  <span className="text-xs font-bold px-3 py-1 rounded-full"
                    style={{ background: field.bg, color: field.color }}>
                    View 6 tips →
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'breathing' && (
          <motion.div key="breathing" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-lg mx-auto">
            <div className="flex gap-3 mb-8 flex-wrap">
              {breathingPatterns.map(p => (
                <button key={p.name} onClick={() => { if (!breathingActive) setBreathPattern(p); }}
                  className="px-4 py-2 rounded-xl font-bold text-sm border-2 bg-white transition-all"
                  style={{
                    borderColor: breathPattern.name === p.name ? p.color : '#e5e7eb',
                    color: breathPattern.name === p.name ? p.color : '#6b7280',
                    opacity: breathingActive && breathPattern.name !== p.name ? 0.4 : 1
                  }}>
                  {p.name}
                </button>
              ))}
            </div>

            <div className="flex flex-col items-center mb-8">
              <div className="relative flex items-center justify-center mb-6" style={{ width: 220, height: 220 }}>
                <motion.div
                  animate={{ scale: breathingActive ? breathScale : 1, opacity: breathingActive ? 0.25 : 0.12 }}
                  transition={{ duration: breathPhase === 'inhale' ? breathPattern.inhale : breathPhase === 'hold' ? 0.3 : breathPattern.exhale, ease: 'easeInOut' }}
                  className="absolute rounded-full"
                  style={{ width: 200, height: 200, background: breathPattern.color + '50' }}
                />
                <motion.div
                  animate={{ scale: breathingActive ? breathScale : 1 }}
                  transition={{ duration: breathPhase === 'inhale' ? breathPattern.inhale : breathPhase === 'hold' ? 0.3 : breathPattern.exhale, ease: 'easeInOut' }}
                  className="absolute rounded-full flex items-center justify-center"
                  style={{ width: 150, height: 150, background: `linear-gradient(135deg,${breathPattern.color},${breathPattern.color}cc)`, boxShadow: `0 0 40px ${breathPattern.color}60` }}>
                  <div className="text-center text-white">
                    <p className="font-black text-lg">{breathingActive ? breathLabel : 'Ready'}</p>
                    {breathingActive && <p className="text-white/70 text-sm">{breathSeconds}s</p>}
                  </div>
                </motion.div>
              </div>

              {breathingActive && (
                <p className="text-gray-500 text-sm mb-4 text-center">
                  Cycles: <span className="font-bold text-gray-800">{breathCount}</span>
                  <span className="ml-3 text-gray-400">{breathPattern.inhale}s · {breathPattern.hold}s · {breathPattern.exhale}s</span>
                </p>
              )}

              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => breathingActive ? stopBreathing() : setBreathingActive(true)}
                className="px-10 py-3.5 rounded-2xl font-black text-white text-base shadow-lg"
                style={{ background: breathingActive ? "linear-gradient(135deg,#ef4444,#dc2626)" : `linear-gradient(135deg,${breathPattern.color},${breathPattern.color}cc)` }}>
                {breathingActive ? 'Stop & Save' : 'Start Breathing'}
              </motion.button>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="font-bold text-gray-700 mb-2">How it works</p>
              <p className="text-gray-500 text-sm leading-relaxed">
                Follow the expanding circle as you inhale, hold at peak, then release as it shrinks. Slow breathing activates your parasympathetic nervous system and reduces stress within minutes.
              </p>
            </div>
          </motion.div>
        )}

        {activeTab === 'meditation' && (
          <motion.div key="meditation" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="max-w-lg mx-auto">
            {!meditationActive && (
              <div className="flex gap-3 mb-8 flex-wrap">
                {[3, 5, 10, 15, 20].map(min => (
                  <button key={min} onClick={() => setMeditationTime(min)}
                    className="px-5 py-2.5 rounded-xl font-bold text-sm border-2 bg-white transition-all"
                    style={{ borderColor: meditationTime === min ? '#8b5cf6' : '#e5e7eb', color: meditationTime === min ? '#8b5cf6' : '#6b7280' }}>
                    {min} min
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-col items-center mb-8">
              <div className="relative flex items-center justify-center mb-6" style={{ width: 220, height: 220 }}>
                <svg className="absolute" width="220" height="220" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="110" cy="110" r="95" fill="none" stroke="#ede9fe" strokeWidth="8" />
                  {meditationActive && (
                    <motion.circle cx="110" cy="110" r="95" fill="none" stroke="#8b5cf6" strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 95}
                      strokeDashoffset={2 * Math.PI * 95 * (1 - meditationLeft / (meditationTime * 60))}
                      transition={{ duration: 1, ease: 'linear' }}
                    />
                  )}
                </svg>
                <div className="rounded-full flex items-center justify-center"
                  style={{ width: 160, height: 160, background: "linear-gradient(135deg,#4c1d95,#7c3aed)", boxShadow: "0 0 40px #8b5cf660" }}>
                  <div className="text-center text-white">
                    <p className="font-black text-3xl">{meditationActive ? formatTime(meditationLeft) : `${meditationTime}:00`}</p>
                    <p className="text-purple-200 text-xs mt-1">{meditationActive ? 'remaining' : 'selected'}</p>
                  </div>
                </div>
              </div>

              {meditationActive && (
                <motion.p animate={{ opacity: [0.4, 1, 0.4] }} transition={{ repeat: Infinity, duration: 4 }}
                  className="text-purple-500 text-sm font-medium mb-4 text-center">
                  Focus on your breath... let thoughts pass like clouds ☁️
                </motion.p>
              )}

              <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                onClick={() => meditationActive ? stopMeditation() : setMeditationActive(true)}
                className="px-10 py-3.5 rounded-2xl font-black text-white text-base shadow-lg"
                style={{ background: meditationActive ? "linear-gradient(135deg,#ef4444,#dc2626)" : "linear-gradient(135deg,#7c3aed,#6d28d9)" }}>
                {meditationActive ? 'Stop & Save' : 'Begin Meditation'}
              </motion.button>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="font-bold text-gray-700 mb-2">Meditation tips</p>
              <ul className="text-gray-500 text-sm space-y-1.5">
                <li>• Sit comfortably with your spine straight</li>
                <li>• Close your eyes and breathe naturally</li>
                <li>• When thoughts arise, gently return to your breath</li>
                <li>• There's no "failing" at meditation — just noticing</li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Topic Modal */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedCard(null)}>
            <motion.div
              initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">

              <div className="p-6" style={{ background: `linear-gradient(135deg,${selectedCard.color}dd,${selectedCard.color}88)` }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{selectedCard.emoji}</span>
                    <div>
                      <h2 className="text-2xl font-black text-white">{selectedCard.title}</h2>
                      <p className="text-white/75 text-sm mt-0.5">{selectedCard.desc}</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedCard(null)}
                    className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition font-bold shrink-0">
                    ✕
                  </button>
                </div>
              </div>

              <div className="p-6 space-y-3 max-h-96 overflow-y-auto">
                {selectedCard.tips.map((tip, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex gap-3 p-3.5 rounded-xl"
                    style={{ background: selectedCard.bg, borderLeft: `3px solid ${selectedCard.color}` }}>
                    <span className="font-black text-sm mt-0.5 shrink-0" style={{ color: selectedCard.color }}>{i + 1}</span>
                    <p className="text-gray-700 text-sm leading-relaxed">{tip}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}