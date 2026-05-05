import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { toast } from 'sonner';

const SocialMediaInsights = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(false);
  
  const storedUsername = localStorage.getItem('tiktokUsername');

  useEffect(() => {
    if (storedUsername) {
      setUsername(storedUsername);
      fetchInsights(storedUsername);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchInsights = async (user) => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:9000/api/sentiment/user/${user}`);
      const result = await response.json();
      
      if (result.success) {
        setData(result);
        setConnected(true);
        localStorage.setItem('tiktokUsername', user);
        toast.success(`Connected as @${user}`);
        setError('');
      } else {
        setError('No data found for this username');
        toast.error('No data found for this username');
        setConnected(false);
      }
    } catch (err) {
      setError('Failed to connect. Please try again.');
      toast.error('Failed to connect');
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async () => {
    if (!username.trim()) {
      toast.error('Please enter TikTok username');
      return;
    }

    setConnecting(true);
    await fetchInsights(username);
    setConnecting(false);
  };

  const handleDisconnect = () => {
    localStorage.removeItem('tiktokUsername');
    setConnected(false);
    setData(null);
    setUsername('');
    toast.info('Disconnected successfully');
  };

  const getMoodTrackData = () => {
    if (!data || !data.recentVideos) return [];
    
    const moodByDate = {};
    data.recentVideos.forEach(video => {
      if (video.sentimentLabel === 'ERROR') return;
      const date = new Date(video.analyzedAt).toLocaleDateString();
      if (!moodByDate[date]) {
        moodByDate[date] = { positive: 0, negative: 0, total: 0 };
      }
      if (video.sentimentLabel === 'POSITIVE') moodByDate[date].positive++;
      else if (video.sentimentLabel === 'NEGATIVE') moodByDate[date].negative++;
      moodByDate[date].total++;
    });
    
    return Object.entries(moodByDate).map(([date, stats]) => ({
      date,
      positivePercentage: stats.total > 0 ? ((stats.positive / stats.total) * 100).toFixed(1) : 0,
      negativePercentage: stats.total > 0 ? ((stats.negative / stats.total) * 100).toFixed(1) : 0
    })).slice(-7);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8faff 50%, #fdf4ff 100%)" }}>
        <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-10" style={{ background: "linear-gradient(135deg, #f0fdf4 0%, #f8faff 50%, #fdf4ff 100%)" }}>
      
      {/* Header with username */}
      <div className="flex justify-between items-center mb-8">
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gray-800"
        >
          Social Media Insights
        </motion.h1>
        {connected && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm"
          >
            <span className="text-gray-600 text-sm">👤 @{data?.username}</span>
            <button
              onClick={handleDisconnect}
              className="text-red-500 text-sm hover:text-red-600 transition"
            >
              Disconnect
            </button>
          </motion.div>
        )}
      </div>

      {/* Connect Section */}
      {!connected ? (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md mx-auto mt-20"
        >
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 text-center">
            <div className="w-24 h-24 bg-gradient-to-r from-teal-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.3-.67.3-1.06.02-4.05-.01-8.09.01-12.14.01-.5.06-1.01.09-1.52 1.56.1 3.15.48 4.44 1.31.28.18.55.39.82.61.01.02.01.04.02.06z"/>
              </svg>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Connect TikTok Account</h2>
            <p className="text-gray-500 mb-8">Enter your username to analyze your content sentiment</p>
            
            <input
              type="text"
              placeholder="TikTok username (e.g., ayesha_05123)"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace('@', ''))}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 placeholder-gray-400 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-100 mb-4"
            />
            
            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
            
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl font-semibold hover:from-teal-600 hover:to-emerald-600 transition disabled:opacity-50 shadow-md"
            >
              {connecting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Connecting...
                </div>
              ) : (
                'Connect TikTok Account'
              )}
            </button>
          </div>
        </motion.div>
      ) : (
        /* Dashboard */
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
              <p className="text-gray-500 text-sm font-medium mb-1">Total Videos</p>
              <p className="text-4xl font-bold text-gray-800">{data?.stats.total || 0}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
              <p className="text-green-600 text-sm font-medium mb-1">Happy 😊</p>
              <p className="text-4xl font-bold text-green-600">{data?.stats.positive || 0}</p>
              <p className="text-sm text-gray-500">{data?.stats.positivePercentage || 0}%</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
              <p className="text-red-500 text-sm font-medium mb-1">Sad 😔</p>
              <p className="text-4xl font-bold text-red-500">{data?.stats.negative || 0}</p>
              <p className="text-sm text-gray-500">{data?.stats.negativePercentage || 0}%</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
              <p className="text-gray-500 text-sm font-medium mb-1">Neutral 😐</p>
              <p className="text-4xl font-bold text-gray-600">{data?.stats.neutral || 0}</p>
            </motion.div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Sentiment Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { name: 'Positive', value: data?.stats.positive || 0 },
                  { name: 'Negative', value: data?.stats.negative || 0 },
                  { name: 'Neutral', value: data?.stats.neutral || 0 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px' }} />
                  <Bar dataKey="value" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Mood Track Line Chart */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-2xl p-6 shadow-md border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Mood Track (Last 7 Days)</h3>
              {getMoodTrackData().length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getMoodTrackData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px' }} />
                    <Line type="monotone" dataKey="positivePercentage" stroke="#10b981" name="Happy %" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} />
                    <Line type="monotone" dataKey="negativePercentage" stroke="#ef4444" name="Sad %" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-400">
                  Not enough data for mood tracking
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialMediaInsights;