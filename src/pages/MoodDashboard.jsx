import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, Area, AreaChart
} from 'recharts';

const moodConfig = {
  Happy:   { emoji: '🙂', color: '#10b981', value: 5 },
  Excited: { emoji: '😍', color: '#f59e0b', value: 4 },
  Tired:   { emoji: '😴', color: '#8b5cf6', value: 2 },
  Bored:   { emoji: '🥱', color: '#64748b', value: 2 },
  Sad:     { emoji: '😔', color: '#ef4444', value: 1 },
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function MoodDashboard() {
  const [weekData, setWeekData] = useState([]);
  const [stats, setStats] = useState(null);
  const [monthlyMoods, setMonthlyMoods] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [chartType, setChartType] = useState('bar');
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('accessToken');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    fetchMonthly();
  }, [currentMonth, currentYear]);

  const fetchAll = async () => {
    setLoading(true);
    await Promise.all([fetchWeekData(), fetchStats(), fetchMonthly()]);
    setLoading(false);
  };

  const fetchWeekData = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/v1/mood/get', { headers });
      if (res.data.success) {
        const last7 = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          d.setHours(0, 0, 0, 0);
          const next = new Date(d); next.setDate(d.getDate() + 1);

          const found = res.data.moods.find(m => {
            const md = new Date(m.createdAt);
            return md >= d && md < next;
          });

          last7.push({
            day: DAYS[d.getDay()],
            mood: found?.mood || null,
            emoji: found ? (moodConfig[found.mood]?.emoji || '😶') : null,
            value: found ? (moodConfig[found.mood]?.value || 3) : 0,
            color: found ? (moodConfig[found.mood]?.color || '#94a3b8') : '#e2e8f0',
          });
        }
        setWeekData(last7);
      }
    } catch (_) {}
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get('http://localhost:8000/api/v1/mood/stats', { headers });
      if (res.data.success) setStats(res.data);
    } catch (_) {}
  };

  const fetchMonthly = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/api/v1/mood/monthly?year=${currentYear}&month=${currentMonth}`, { headers });
      if (res.data.success) setMonthlyMoods(res.data.moods);
    } catch (_) {}
  };

  // Build calendar grid
  const buildCalendar = () => {
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const found = monthlyMoods.find(m => new Date(m.createdAt).getDate() === d);
      cells.push({ day: d, mood: found?.mood || null, emoji: found ? (moodConfig[found.mood]?.emoji || '😶') : null, color: found ? (moodConfig[found.mood]?.color || '#94a3b8') : null });
    }
    return cells;
  };

  const prevMonth = () => {
    if (currentMonth === 1) { setCurrentMonth(12); setCurrentYear(y => y - 1); }
    else setCurrentMonth(m => m - 1);
  };

  const nextMonth = () => {
    if (currentMonth === 12) { setCurrentMonth(1); setCurrentYear(y => y + 1); }
    else setCurrentMonth(m => m + 1);
  };

  const CustomBar = (props) => {
    const { x, y, width, height, payload } = props;
    if (!payload.mood) return <rect x={x} y={y + height - 4} width={width} height={4} rx={2} fill="#e2e8f0" />;
    return <rect x={x} y={y} width={width} height={height} rx={6} fill={payload.color} style={{ filter: `drop-shadow(0 4px 8px ${payload.color}60)` }} />;
  };

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0]?.payload;
    return (
      <div className="bg-white rounded-2xl shadow-xl px-4 py-3 border border-gray-100">
        <p className="font-bold text-gray-800">{d.day}</p>
        {d.mood ? <p className="text-sm text-gray-500">{d.emoji} {d.mood}</p> : <p className="text-sm text-gray-400">No log</p>}
      </div>
    );
  };

  const calendar = buildCalendar();

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg,#f0fdf4,#f8faff)" }}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className="w-10 h-10 border-4 border-teal-200 border-t-teal-500 rounded-full" />
    </div>
  );

  return (
    <div className="min-h-screen p-6 md:p-10" style={{ background: "linear-gradient(160deg,#f0fdf4 0%,#f8faff 60%,#fdf4ff 100%)" }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <p className="text-xs font-bold tracking-widest text-teal-500 uppercase mb-1">Your Emotional Journey</p>
        <h1 className="text-4xl font-black text-gray-900">Mood Dashboard 🌈</h1>
        <p className="text-gray-500 mt-1">Track, understand, and grow through your emotions.</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: "Day Streak 🔥",
            value: stats?.streak || 0,
            suffix: "days",
            color: "#f59e0b",
            bg: "#fffbeb",
            desc: stats?.streak > 0 ? "Keep it up!" : "Log today to start!"
          },
          {
            label: "Total Logs",
            value: stats?.totalLogs || 0,
            suffix: "entries",
            color: "#10b981",
            bg: "#ecfdf5",
            desc: "All time mood logs"
          },
          {
            label: "Top Mood ✨",
            value: stats?.mostFrequentMood ? (moodConfig[stats.mostFrequentMood.mood]?.emoji || '😶') : '—',
            suffix: stats?.mostFrequentMood?.mood || '',
            color: stats?.mostFrequentMood ? (moodConfig[stats.mostFrequentMood.mood]?.color || '#64748b') : '#64748b',
            bg: "#f8fafc",
            desc: stats?.mostFrequentMood ? `${stats.mostFrequentMood.count} times logged` : 'No data yet'
          },
          {
            label: "This Week",
            value: weekData.filter(d => d.mood).length,
            suffix: "/ 7 days",
            color: "#6366f1",
            bg: "#eef2ff",
            desc: "Days logged this week"
          },
        ].map((s, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="rounded-2xl p-5 shadow-sm border border-white"
            style={{ background: s.bg }}
          >
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{s.label}</p>
            <div className="flex items-end gap-1.5 mb-1">
              <span className="text-3xl font-black" style={{ color: s.color }}>{s.value}</span>
              <span className="text-sm text-gray-400 font-semibold mb-0.5">{s.suffix}</span>
            </div>
            <p className="text-xs text-gray-400">{s.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Weekly Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-3xl p-6 shadow-md border border-gray-100 mb-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Last 7 Days</p>
            <h3 className="text-xl font-black text-gray-800">Mood Trend 📊</h3>
          </div>
          <div className="flex gap-2">
            {['bar', 'line'].map(t => (
              <button key={t} onClick={() => setChartType(t)}
                className="px-4 py-1.5 rounded-xl text-xs font-bold transition-all capitalize"
                style={chartType === t
                  ? { background: "linear-gradient(135deg,#134e4a,#0f766e)", color: "white" }
                  : { background: "#f1f5f9", color: "#64748b" }}>
                {t === 'bar' ? '📊 Bar' : '📈 Line'}
              </button>
            ))}
          </div>
        </div>

        <ResponsiveContainer width="100%" height={220}>
          {chartType === 'bar' ? (
            <BarChart data={weekData} barSize={36}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 5]} hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" shape={<CustomBar />} />
            </BarChart>
          ) : (
            <AreaChart data={weekData}>
              <defs>
                <linearGradient id="moodGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 5]} hide />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} fill="url(#moodGrad)" dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: 'white' }} />
            </AreaChart>
          )}
        </ResponsiveContainer>

        {/* Emoji legend */}
        <div className="flex justify-around mt-4 pt-4 border-t border-gray-50">
          {weekData.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <span className="text-xl">{d.emoji || '—'}</span>
              <span className="text-xs text-gray-400 font-semibold">{d.day}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Monthly Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="bg-white rounded-3xl p-6 shadow-md border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">Monthly View</p>
            <h3 className="text-xl font-black text-gray-800">Mood Calendar 🗓️</h3>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={prevMonth}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 transition font-bold">
              ‹
            </button>
            <span className="text-sm font-bold text-gray-700 min-w-[120px] text-center">
              {MONTHS[currentMonth - 1]} {currentYear}
            </span>
            <button onClick={nextMonth}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 transition font-bold">
              ›
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {DAYS.map(d => (
            <div key={d} className="text-center text-xs font-bold text-gray-400 py-1">{d}</div>
          ))}
        </div>

        {/* Calendar cells */}
        <div className="grid grid-cols-7 gap-1.5">
          {calendar.map((cell, i) => (
            <div key={i}>
              {cell === null ? <div /> : (
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-bold transition-all cursor-default"
                  style={{
                    background: cell.color ? cell.color + '18' : '#f8fafc',
                    border: cell.color ? `1.5px solid ${cell.color}40` : '1.5px solid #f1f5f9',
                  }}
                  title={cell.mood || 'No log'}
                >
                  {cell.emoji ? (
                    <>
                      <span className="text-base leading-none">{cell.emoji}</span>
                      <span className="text-gray-400 mt-0.5" style={{ fontSize: '9px' }}>{cell.day}</span>
                    </>
                  ) : (
                    <span className="text-gray-300 font-semibold" style={{ fontSize: '11px' }}>{cell.day}</span>
                  )}
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Mood legend */}
        <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-gray-50">
          {Object.entries(moodConfig).map(([mood, config]) => (
            <div key={mood} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
              style={{ background: config.color + '15', color: config.color }}>
              <span>{config.emoji}</span>
              <span>{mood}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-400">
            <span>—</span><span>No log</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}