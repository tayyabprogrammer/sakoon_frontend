import React, { useState } from "react";
import { motion } from "framer-motion";
import vid from "../assets/brainmodel.mp4"; 
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';

export default function VerifyOTP() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const { email } = useParams(); // URL se email uthane ke liye
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    if (otp.length < 6) {
      return toast.error("Please enter a valid 6-digit OTP");
    }

    setLoading(true);
    try {
      // Aapka route: router.post("/verify-otp/:email", verifyOtp);
      const res = await axios.post(`http://localhost:8000/api/v1/user/verify-otp/${email}`, { otp }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true
      });

      if (res.data.success) {
        toast.success(res.data.message); // "OTP verified successfully"
        // OTP verify hone ke baad password change karne wale page par bhej rahe hain
        navigate(`/change-password/${email}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Verification failed");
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
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-md shadow-2xl rounded-2xl p-8 w-96 text-white text-center"
        >
          <h2 className="text-2xl font-bold mb-2">Verify OTP</h2>
          <p className="text-sm text-white/70 mb-6">
            We've sent a 6-digit code to <br />
            <span className="font-semibold text-blue-300">{email}</span>
          </p>

          <form onSubmit={submitHandler} className="space-y-4 text-left">
            <div>
              <label className="block text-sm mb-1 text-center">Enter 6-Digit Code</label>
              <input
                type="text"
                maxLength="6"
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full p-3 text-center text-2xl tracking-widest rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400 font-bold"
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 mt-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition disabled:bg-gray-500"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>

          <div className="mt-4">
            <Link to="/forgot-password" title="Try again?" className="text-xs text-blue-400 hover:underline">
              Didn't get the code? Resend
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}