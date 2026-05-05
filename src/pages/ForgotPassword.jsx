import React, { useState } from "react";
import { motion } from "framer-motion";
import vid from "../assets/brainmodel.mp4"; // Same background for consistency
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/api/v1/user/forgotpassword', { email }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true
      });

      if (res.data.success) {
        toast.success(res.data.message); // "OTP sent to your email Successfully"
        // OTP verify page par bhej rahe hain aur email state mein pass kar rahe hain
        navigate(`/verify-otp/${email}`); 
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <video className="absolute top-0 left-0 w-full h-full object-cover" src={vid} autoPlay loop muted />
      <div className="absolute top-0 left-0 w-full h-full bg-black/50" />

      <div className="relative flex items-center justify-center h-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-md shadow-2xl rounded-2xl p-8 w-96 text-white text-center"
        >
          <h2 className="text-2xl font-bold mb-2">Forgot Password?</h2>
          <p className="text-sm text-white/70 mb-6">Enter your email to receive a 6-digit OTP.</p>

          <form onSubmit={submitHandler} className="space-y-4 text-left">
            <div>
              <label className="block text-sm mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2 rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="example@mail.com"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 mt-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition disabled:bg-gray-500"
            >
              {loading ? "Sending OTP..." : "Send OTP"}
            </button>
          </form>

          <div className="mt-4">
            <Link color="primary" to="/login" className="text-sm text-blue-400 hover:underline">
              Back to Login
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}