import React, { useState } from "react";
import { motion } from "framer-motion";
import vid from "../assets/brainmodel.mp4";
import { useNavigate, Link } from 'react-router-dom'; // Link add kiya
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';
import axios from 'axios';
import { setUser } from '../Redux/userslice';

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.post('http://localhost:8000/api/v1/user/login', formData, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true
      });

      if (res.data.success) {
        toast.success(res.data.message);
        dispatch(setUser(res.data.user));
        localStorage.setItem('accessToken', res.data.accessToken);
        navigate('/'); 
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Login failed";
      toast.error(errorMessage);

      // Agar user verified nahi hai (Controller 401 bhej raha hai)
      if (error.response?.status === 401) {
        // Aap user ko verify page par bhej sakte hain jahan wo 'reverify' trigger kar sake
        navigate('/verify-notice', { state: { email: formData.email } });
      }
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
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="bg-white/10 backdrop-blur-md shadow-2xl rounded-2xl p-8 w-96 text-white"
        >
          <h1 className="text-2xl font-bold text-center mb-4">Mind Care App</h1>
          <h2 className="text-xl font-semibold text-center mb-6">Login</h2>

          <form onSubmit={submitHandler} className="space-y-4">
            <div>
              <label className="block text-sm mb-1">Email</label>
              <input
                type="email"
                required 
                name="email"
                value={formData.email} 
                onChange={handleChange} 
                className="w-full p-2 rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Password</label>
              <input
                type="password"
                name="password" 
                required 
                value={formData.password} 
                onChange={handleChange}
                className="w-full p-2 rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="Enter your password"
              />
            </div>

            {/* Forgot Password Link - Linked to your route */}
            <div className="flex justify-end">
              <Link to="/forgot-password" title="Forgot Password?" className="text-xs text-blue-300 hover:text-blue-400">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 mt-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition disabled:bg-gray-500"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* Don't have an account option */}
          <div className="mt-6 text-center text-sm">
            <p>
              Don't have an account?{" "}
              <Link to="/signup" className="text-blue-400 font-bold hover:underline">
                Sign Up
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}