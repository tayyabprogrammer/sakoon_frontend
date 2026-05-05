import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SocialMediaInsights = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const handleConnect = async () => {
    if (!username.trim()) {
      setError('Please enter TikTok username');
      return;
    }

    setLoading(true);
    setError('');
    
    // 2 seconds loader for professional feel
    setTimeout(async () => {
      try {
        const response = await fetch(`http://localhost:8000/api/sentiment/user/${username}`);
        const result = await response.json();
        
        if (result.success) {
          setData(result);
          setConnected(true);
          setError('');
        } else {
          setError('No data found for this username');
          setConnected(false);
        }
      } catch (err) {
        setError('Failed to connect. Please try again.');
        setConnected(false);
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  const handleDisconnect = () => {
    setConnected(false);
    setData(null);
    setUsername('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="container mx-auto px-4 py-12">
        
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
              Social Media Insights
            </h1>
            <p className="text-gray-300 text-lg">
              Connect your TikTok account to analyze your content sentiment
            </p>
          </motion.div>
        </div>

        {/* Connection Card */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-w-md mx-auto"
        >
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-8 border border-white/20 shadow-2xl">
            
            {!connected ? (
              <>
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.3-.67.3-1.06.02-4.05-.01-8.09.01-12.14.01-.5.06-1.01.09-1.52 1.56.1 3.15.48 4.44 1.31.28.18.55.39.82.61.01.02.01.04.02.06z"/>
                    </svg>
                  </div>
                </div>

                <h2 className="text-2xl font-semibold text-white text-center mb-2">
                  Connect TikTok Account
                </h2>
                <p className="text-gray-400 text-center mb-6">
                  Enter your TikTok username to analyze your video sentiment
                </p>

                <input
                  type="text"
                  placeholder="@username or username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace('@', ''))}
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition mb-4"
                />

                {error && (
                  <p className="text-red-400 text-sm text-center mb-4">{error}</p>
                )}

                <button
                  onClick={handleConnect}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition disabled:opacity-50"
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Connecting...
                    </div>
                  ) : (
                    'Connect TikTok Account'
                  )}
                </button>
              </>
            ) : (
              /* Connected State - Disconnect Button */
              <div className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  Connected as @{data?.username}
                </h3>
                <button
                  onClick={handleDisconnect}
                  className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition"
                >
                  Disconnect
                </button>
              </div>
            )}
          </div>
        </motion.div>

        {/* Insights Dashboard - Shows after connection */}
        <AnimatePresence>
          {connected && data && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-12"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
                >
                  <p className="text-gray-300 text-sm">Total Videos</p>
                  <p className="text-4xl font-bold text-white">{data.stats.total}</p>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-green-500/10 backdrop-blur-lg rounded-xl p-6 border border-green-500/30"
                >
                  <p className="text-green-300 text-sm">Positive 😊</p>
                  <p className="text-4xl font-bold text-green-400">{data.stats.positive}</p>
                  <p className="text-sm text-green-300">{data.stats.positivePercentage}%</p>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-red-500/10 backdrop-blur-lg rounded-xl p-6 border border-red-500/30"
                >
                  <p className="text-red-300 text-sm">Negative 😔</p>
                  <p className="text-4xl font-bold text-red-400">{data.stats.negative}</p>
                  <p className="text-sm text-red-300">{data.stats.negativePercentage}%</p>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="bg-gray-500/10 backdrop-blur-lg rounded-xl p-6 border border-gray-500/30"
                >
                  <p className="text-gray-300 text-sm">Neutral 😐</p>
                  <p className="text-4xl font-bold text-gray-400">{data.stats.neutral}</p>
                </motion.div>
              </div>

              {/* Sentiment Bar Chart */}
              <motion.div 
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20 mb-8"
              >
                <h3 className="text-xl font-semibold text-white mb-4">Sentiment Distribution</h3>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-green-400">Positive</span>
                      <span className="text-white">{data.stats.positivePercentage}%</span>
                    </div>
                    <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${data.stats.positivePercentage}%` }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-red-400">Negative</span>
                      <span className="text-white">{data.stats.negativePercentage}%</span>
                    </div>
                    <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${data.stats.negativePercentage}%` }}
                        transition={{ duration: 0.8, delay: 0.5 }}
                        className="h-full bg-gradient-to-r from-red-500 to-red-400 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Recent Videos */}
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
                <h3 className="text-xl font-semibold text-white mb-4">Recent Videos</h3>
                <div className="space-y-3">
                  {data.recentVideos.map((video, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800/70 transition"
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-2xl">
                          {video.sentimentLabel === 'POSITIVE' ? '😊' : 
                           video.sentimentLabel === 'NEGATIVE' ? '😔' : '😐'}
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-300 text-sm line-clamp-2">
                            {video.transcription || 'No transcription available'}
                          </p>
                          <a 
                            href={video.videoUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-purple-400 text-sm hover:underline mt-2 inline-block"
                          >
                            Watch on TikTok →
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SocialMediaInsights;