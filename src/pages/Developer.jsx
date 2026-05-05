import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

const team = [
  { name: "Muhammad Tayyab Tahir", role: "Full Stack Developer", emoji: "💻" },
  { name: "Muhammad Umar", role: "AI Engineer", emoji: "🤖" },
  { name: "Muqaddas Arshad", role: "AI Engineer", emoji: "🧠" },
  { name: "Huma Hafeez", role: "AI Engineer", emoji: "✨" },
];

export default function Developer() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Message sent successfully! We'll get back to you soon 💙");
      setFormData({ name: '', email: '', message: '' });
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen p-6 md:p-10 bg-gradient-to-br from-slate-50 to-indigo-50">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-center">
        <p className="text-xs font-bold tracking-widest text-indigo-400 uppercase mb-2">Get In Touch</p>
        <h1 className="text-4xl font-black text-gray-900 mb-3">Contact Us 📬</h1>
        <p className="text-gray-500 max-w-md mx-auto">Have a question, suggestion, or just want to say hi? We'd love to hear from you.</p>
      </motion.div>

      {/* Contact Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl p-8 mb-16 border border-gray-100"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Your Name</label>
            <input
              type="text" name="name" value={formData.name} onChange={handleChange} required
              placeholder="Enter your name"
              className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 outline-none text-gray-800 font-medium transition-all focus:border-indigo-400 bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Email Address</label>
            <input
              type="email" name="email" value={formData.email} onChange={handleChange} required
              placeholder="your@email.com"
              className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 outline-none text-gray-800 font-medium transition-all focus:border-indigo-400 bg-gray-50"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Message</label>
            <textarea
              name="message" value={formData.message} onChange={handleChange} required
              placeholder="Write your message here..."
              rows={5}
              className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-100 outline-none text-gray-800 font-medium transition-all focus:border-indigo-400 bg-gray-50 resize-none"
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            type="submit" disabled={loading}
            className="w-full py-4 rounded-2xl font-black text-white text-base disabled:opacity-60 transition-all"
            style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed)", boxShadow: "0 8px 24px rgba(79,70,229,0.3)" }}
          >
            {loading ? "Sending..." : "Send Message 💌"}
          </motion.button>
        </form>
      </motion.div>

      {/* Team Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center mb-8">
        <p className="text-xs font-bold tracking-widest text-indigo-400 uppercase mb-2">Behind Sakoon</p>
        <h2 className="text-3xl font-black text-gray-900">Meet the Team 👥</h2>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
        {team.map((member, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.08 }}
            whileHover={{ y: -6, boxShadow: "0 20px 40px rgba(79,70,229,0.15)" }}
            className="bg-white rounded-2xl p-5 text-center shadow-md border border-gray-100 transition-all"
          >
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3"
              style={{ background: "linear-gradient(135deg,#eef2ff,#e0e7ff)" }}>
              {member.emoji}
            </div>
            <h3 className="font-black text-gray-800 text-sm leading-tight mb-1">{member.name}</h3>
            <p className="text-xs font-semibold text-indigo-500">{member.role}</p>
          </motion.div>
        ))}
      </div>

      {/* Footer note */}
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
        className="text-center text-gray-400 text-sm mt-12">
        Built with 💙 for mental health awareness — Sakoon Sphere © 2026
      </motion.p>
    </div>
  );
}