import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const moods = [
  { label: "Happy", emoji: "🙂", color: "#10b981", bg: "#d1fae5" },
  { label: "Excited", emoji: "😍", color: "#f59e0b", bg: "#fef3c7" },
  { label: "Tired", emoji: "😴", color: "#6366f1", bg: "#ede9fe" },
  { label: "Bored", emoji: "🥱", color: "#64748b", bg: "#f1f5f9" },
  { label: "Sad", emoji: "😔", color: "#ef4444", bg: "#fee2e2" },
];

const COLORS = ['#10b981', '#ef4444', '#94a3b8'];

// API URLs (update according to your servers)
const SENTIMENT_API_URL = 'http://localhost:9000/api/sentiment';
const SCRAPER_API_URL = 'http://localhost:5000/api/queue';

const SocialMediaInsights = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  const [greeting, setGreeting] = useState("");
  const [queueStatus, setQueueStatus] = useState(null);
  const [isCheckingQueue, setIsCheckingQueue] = useState(false);

  const storedUsername = localStorage.getItem('tiktokUsername');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else if (hour < 21) setGreeting("Good Evening");
    else setGreeting("Good Night");

    if (storedUsername) {
      setUsername(storedUsername);
      fetchInsights(storedUsername);
      checkQueueStatus(storedUsername);
    } else {
      setLoading(false);
    }
  }, []);

  // Add user to scraper queue
  const addToScraperQueue = async (user) => {
    try {
      const response = await fetch(`${SCRAPER_API_URL}/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user })
      });
      
      const result = await response.json();
      
      if (result.success) {
        console.log('✅ Added to queue:', result.message);
        toast.success(`@${user} added to processing queue`);
        return true;
      } else {
        console.error('Queue add failed:', result.error);
        return false;
      }
    } catch (error) {
      console.error('Queue API error:', error);
      return false;
    }
  };

  // Check user's queue status
  const checkQueueStatus = async (user) => {
    setIsCheckingQueue(true);
    try {
      const response = await fetch(`${SCRAPER_API_URL}/status/${user}`);
      const result = await response.json();
      
      if (result.success && result.inQueue) {
        setQueueStatus({
          status: result.status,
          nextScrapeAt: result.nextScrapeAt,
          totalVideosScraped: result.totalVideosScraped
        });
        
        // Show message if pending or processing
        if (result.status === 'pending') {
          toast.info(`@${user} is in queue. Videos will be processed within 15 minutes.`);
        } else if (result.status === 'processing') {
          toast.info(`@${user} videos are being processed. Please wait...`);
        }
      }
    } catch (error) {
      console.error('Queue status check error:', error);
    } finally {
      setIsCheckingQueue(false);
    }
  };

  const fetchInsights = async (user) => {
    setLoading(true);
    try {
      const response = await fetch(`${SENTIMENT_API_URL}/user/${user}`);
      const result = await response.json();

      if (result.success) {
        setData(result);
        setConnected(true);
        localStorage.setItem('tiktokUsername', user);
        setError('');
        toast.success(`Connected to @${user}`);
      } else {
        setError('No data found for this username');
        setConnected(false);
        toast.error('No data found for this username');
      }
    } catch (err) {
      setError('Failed to connect. Please try again.');
      setConnected(false);
      toast.error('Failed to connect. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!username.trim()) {
      setError('Please enter TikTok username');
      toast.error('Please enter TikTok username');
      return;
    }

    setConnecting(true);
    setError('');

    // Add to scraper queue first
    await addToScraperQueue(username);
    
    // Check queue status
    await checkQueueStatus(username);

    // Then fetch insights (existing data may show immediately)
    setTimeout(async () => {
      await fetchInsights(username);
      setConnecting(false);
    }, 1500);
  };

  const handleDisconnect = () => {
    localStorage.removeItem('tiktokUsername');
    setConnected(false);
    setData(null);
    setUsername('');
    setError('');
    setQueueStatus(null);
    toast.info('Disconnected from TikTok');
  };

  // Prepare mood track data (by date)
  const getMoodTrackData = () => {
    if (!data) return [];

    const moodByDate = data.recentVideos?.reduce((acc, video) => {
      const date = new Date(video.analyzedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!acc[date]) {
        acc[date] = { positive: 0, negative: 0, neutral: 0, total: 0 };
      }
      if (video.sentimentLabel === 'POSITIVE') acc[date].positive++;
      else if (video.sentimentLabel === 'NEGATIVE') acc[date].negative++;
      else acc[date].neutral++;
      acc[date].total++;
      return acc;
    }, {});

    return Object.entries(moodByDate || {}).map(([date, stats]) => ({
      date,
      positivePercentage: parseFloat(((stats.positive / stats.total) * 100).toFixed(1)),
      negativePercentage: parseFloat(((stats.negative / stats.total) * 100).toFixed(1)),
      neutralPercentage: parseFloat(((stats.neutral / stats.total) * 100).toFixed(1)),
    })).slice(-7);
  };

  const getPieData = () => {
    if (!data?.stats) return [];
    return [
      { name: 'Happy', value: data.stats.positive || 0, color: '#10b981' },
      { name: 'Sad', value: data.stats.negative || 0, color: '#ef4444' },
      { name: 'Neutral', value: data.stats.neutral || 0, color: '#94a3b8' },
    ].filter(item => item.value > 0);
  };

  const getRecentVideos = () => {
    if (!data?.recentVideos) return [];
    return data.recentVideos.slice(0, 5).map(video => ({
      ...video,
      sentimentColor: video.sentimentLabel === 'POSITIVE' ? '#10b981' : 
                      video.sentimentLabel === 'NEGATIVE' ? '#ef4444' : '#94a3b8',
      sentimentBg: video.sentimentLabel === 'POSITIVE' ? '#d1fae5' : 
                   video.sentimentLabel === 'NEGATIVE' ? '#fee2e2' : '#f1f5f9',
    }));
  };

  // Format next scrape time
  const getNextScrapeMessage = () => {
    if (!queueStatus?.nextScrapeAt) return null;
    const nextDate = new Date(queueStatus.nextScrapeAt);
    const now = new Date();
    const diffMinutes = Math.round((nextDate - now) / 1000 / 60);
    
    if (diffMinutes <= 0) return "Next scrape: Soon";
    if (diffMinutes < 60) return `Next scrape: ${diffMinutes} minutes`;
    return `Next scrape: ${Math.floor(diffMinutes / 60)} hours`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" 
           style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8faff 50%, #fdf4ff 100%)" }}>
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-teal-300 border-t-teal-500 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-10" 
         style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8faff 50%, #fdf4ff 100%)" }}>

      {/* === HEADER GREETING === */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4"
      >
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg border-4 border-white"
                 style={{ background: "linear-gradient(135deg, #d1fae5, #a7f3d0)", boxShadow: "0 8px 32px rgba(16,185,129,0.18)" }}>
              📱
            </div>
            <span className="absolute -bottom-2 -right-2 text-2xl">✨</span>
          </div>
          <div>
            <p className="text-sm font-semibold tracking-widest text-teal-500 uppercase mb-1">{greeting}</p>
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
              Social Media Insights
            </h1>
            <p className="text-gray-500 mt-1 text-base">Analyze your digital emotional footprint</p>
          </div>
        </div>

        {connected && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-end gap-2"
          >
            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl shadow-md border border-teal-100"
                 style={{ background: "linear-gradient(135deg, #d1fae5, #a7f3d0)" }}>
              <span className="text-2xl">🔗</span>
              <div>
                <p className="text-xs text-teal-600 font-semibold uppercase tracking-wide">Connected</p>
                <p className="text-teal-800 font-bold text-lg">@{data?.username}</p>
              </div>
              <button
                onClick={handleDisconnect}
                className="ml-3 px-3 py-1.5 bg-red-100 text-red-500 rounded-xl text-xs font-bold hover:bg-red-200 transition-all"
              >
                Disconnect
              </button>
            </div>
            
            {/* Queue Status Badge */}
            {queueStatus && queueStatus.status !== 'failed' && (
              <div className="text-xs text-gray-500 px-2">
                <span className="inline-flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${
                    queueStatus.status === 'pending' ? 'bg-yellow-500 animate-pulse' :
                    queueStatus.status === 'processing' ? 'bg-blue-500 animate-pulse' :
                    'bg-green-500'
                  }`}></span>
                  {queueStatus.status === 'pending' && 'Queued for scraping'}
                  {queueStatus.status === 'processing' && 'Scraping in progress...'}
                  {queueStatus.status === 'active' && getNextScrapeMessage()}
                </span>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* === CONNECT SECTION === */}
      {!connected ? (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-lg mx-auto mt-10"
        >
          <div className="bg-white rounded-3xl p-8 md:p-10 shadow-xl border border-gray-100 text-center"
               style={{ boxShadow: "0 20px 60px rgba(16,185,129,0.1)" }}>

            <motion.div 
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
            >
              <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.3-.67.3-1.06.02-4.05-.01-8.09.01-12.14.01-.5.06-1.01.09-1.52 1.56.1 3.15.48 4.44 1.31.28.18.55.39.82.61.01.02.01.04.02.06z"/>
              </svg>
            </motion.div>

            <h2 className="text-2xl font-black text-gray-800 mb-2">Connect TikTok Account</h2>
            <p className="text-gray-400 mb-6 text-sm">Enter your username to analyze content sentiment and track your digital mood</p>
            
            <div className="bg-blue-50 rounded-xl p-3 mb-6">
              <p className="text-xs text-blue-600">
                ⏱️ Videos will be processed within 15 minutes after connecting
              </p>
            </div>

            <input
              type="text"
              placeholder="TikTok username (e.g., ayesha_05123)"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace('@', ''))}
              className="w-full px-5 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-teal-300 focus:bg-white transition-all mb-4 text-sm font-medium"
            />

            <AnimatePresence>
              {error && (
                <motion.p 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-red-400 text-sm mb-4 font-medium"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleConnect}
              disabled={connecting}
              className="w-full py-4 rounded-2xl font-bold text-white text-sm transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #10b981, #059669)", boxShadow: "0 8px 24px rgba(16,185,129,0.3)" }}
            >
              {connecting ? (
                <div className="flex items-center justify-center gap-2">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  Connecting...
                </div>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  🔗 Connect TikTok Account
                </span>
              )}
            </motion.button>

            {isCheckingQueue && (
              <p className="text-xs text-gray-400 mt-4">
                Checking queue status...
              </p>
            )}
          </div>
        </motion.div>
      ) : (
        /* === DASHBOARD === */
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-6 shadow-md border border-gray-100"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.06)" }}
            >
              <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-2">Total Videos</p>
              <p className="text-4xl font-black text-gray-800">{data?.stats.total || 0}</p>
              <div className="mt-2 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gray-400 rounded-full" style={{ width: '100%' }} />
              </div>
            </motion.div>

            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="rounded-3xl p-6 border shadow-md"
              style={{ background: "linear-gradient(135deg, #d1fae5, #a7f3d0)", borderColor: "#10b98130", boxShadow: "0 8px 32px rgba(16,185,129,0.12)" }}
            >
              <p className="text-xs font-bold tracking-widest text-teal-600 uppercase mb-2">Happy 😊</p>
              <p className="text-4xl font-black text-teal-700">{data?.stats.positive || 0}</p>
              <p className="text-sm text-teal-600 font-semibold mt-1">{data?.stats.positivePercentage || 0}%</p>
            </motion.div>

            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="rounded-3xl p-6 border shadow-md"
              style={{ background: "linear-gradient(135deg, #fee2e2, #fecaca)", borderColor: "#ef444430", boxShadow: "0 8px 32px rgba(239,68,68,0.12)" }}
            >
              <p className="text-xs font-bold tracking-widest text-red-500 uppercase mb-2">Sad 😔</p>
              <p className="text-4xl font-black text-red-600">{data?.stats.negative || 0}</p>
              <p className="text-sm text-red-500 font-semibold mt-1">{data?.stats.negativePercentage || 0}%</p>
            </motion.div>

            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="rounded-3xl p-6 border shadow-md"
              style={{ background: "linear-gradient(135deg, #f1f5f9, #e2e8f0)", borderColor: "#94a3b830", boxShadow: "0 8px 32px rgba(148,163,184,0.12)" }}
            >
              <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-2">Neutral 😐</p>
              <p className="text-4xl font-black text-gray-600">{data?.stats.neutral || 0}</p>
            </motion.div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

            {/* Sentiment Bar Chart */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-3xl p-7 shadow-md border border-gray-100"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.06)" }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">Analytics</p>
                  <h3 className="text-xl font-black text-gray-800">Sentiment Distribution</h3>
                </div>
                <span className="text-2xl">📊</span>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={[
                  { name: 'Positive', value: data?.stats.positive || 0, fill: '#10b981' },
                  { name: 'Negative', value: data?.stats.negative || 0, fill: '#ef4444' },
                  { name: 'Neutral', value: data?.stats.neutral || 0, fill: '#94a3b8' }
                ]} barSize={50}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} fontWeight={600} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '16px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                    }} 
                  />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                    {[
                      { name: 'Positive', fill: '#10b981' },
                      { name: 'Negative', fill: '#ef4444' },
                      { name: 'Neutral', fill: '#94a3b8' }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Mood Track Line Chart */}
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-3xl p-7 shadow-md border border-gray-100"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.06)" }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">Trend</p>
                  <h3 className="text-xl font-black text-gray-800">Mood Track</h3>
                </div>
                <span className="text-2xl">📈</span>
              </div>
              {getMoodTrackData().length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={getMoodTrackData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} fontWeight={600} />
                    <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        border: '1px solid #e2e8f0', 
                        borderRadius: '16px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                      }}
                    />
                    <Line type="monotone" dataKey="positivePercentage" stroke="#10b981" name="Happy %" strokeWidth={3} dot={{ fill: '#10b981', r: 5 }} activeDot={{ r: 7 }} />
                    <Line type="monotone" dataKey="negativePercentage" stroke="#ef4444" name="Sad %" strokeWidth={3} dot={{ fill: '#ef4444', r: 5 }} activeDot={{ r: 7 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[280px] flex flex-col items-center justify-center text-gray-400">
                  <span className="text-4xl mb-3">📉</span>
                  <p className="text-sm font-medium">Not enough data for mood tracking</p>
                  <p className="text-xs mt-1">Videos will appear within 15 minutes</p>
                </div>
              )}
            </motion.div>
          </div>

          {/* Bottom Row: Pie Chart + Recent Videos */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Pie Chart */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-3xl p-7 shadow-md border border-gray-100 lg:col-span-1"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.06)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">Overview</p>
                  <h3 className="text-xl font-black text-gray-800">Emotional Balance</h3>
                </div>
                <span className="text-2xl">🥧</span>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={getPieData()}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {getPieData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#fff', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '16px',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                {getPieData().map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                    <span className="text-xs font-semibold text-gray-600">{item.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Recent Videos */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-3xl p-7 shadow-md border border-gray-100 lg:col-span-2"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.06)" }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-bold tracking-widest text-gray-400 uppercase mb-1">History</p>
                  <h3 className="text-xl font-black text-gray-800">Recent Content Analysis</h3>
                </div>
                <span className="text-2xl">🎬</span>
              </div>

              <div className="space-y-3">
                {getRecentVideos().length > 0 ? (
                  getRecentVideos().map((video, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="flex items-center justify-between p-4 rounded-2xl border transition-all hover:shadow-md"
                      style={{ 
                        background: video.sentimentBg,
                        borderColor: video.sentimentColor + '30'
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                             style={{ background: video.sentimentColor + '20', color: video.sentimentColor }}>
                          🎥
                        </div>
                        <div>
                          <p className="font-bold text-sm text-gray-800 truncate max-w-[200px] md:max-w-xs">
                            {video.caption || 'Untitled Video'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(video.analyzedAt).toLocaleDateString('en-US', { 
                              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 rounded-xl text-xs font-bold"
                              style={{ background: video.sentimentColor + '20', color: video.sentimentColor }}>
                          {video.sentimentLabel}
                        </span>
                        <span className="text-lg">
                          {video.sentimentLabel === 'POSITIVE' ? '😊' : 
                           video.sentimentLabel === 'NEGATIVE' ? '😔' : '😐'}
                        </span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-10 text-gray-400">
                    <span className="text-4xl mb-3 block">🎬</span>
                    <p className="text-sm font-medium">No videos analyzed yet</p>
                    <p className="text-xs mt-1">Videos will appear within 15 minutes</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Wellness Tip Banner */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 rounded-3xl p-7 border"
            style={{
              background: "linear-gradient(135deg, #fffbeb, #fef3c7)",
              borderColor: "#fcd34d50",
              boxShadow: "0 8px 32px rgba(251,191,36,0.12)"
            }}
          >
            <div className="flex items-start md:items-center gap-4 flex-col md:flex-row">
              <span className="text-4xl">💡</span>
              <div>
                <p className="text-xs font-bold tracking-widest text-amber-500 uppercase mb-1">Digital Wellness Tip</p>
                <h3 className="text-lg font-black text-amber-900 mb-1">Mindful Scrolling</h3>
                <p className="text-amber-800 text-sm leading-relaxed">
                  Your social media content reflects your emotional state. Consider taking breaks when you notice negative sentiment trends. 
                  Balance your digital presence with offline activities that bring you joy.
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
};

export default SocialMediaInsights;