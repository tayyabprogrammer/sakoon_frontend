import React, { useState } from "react";
import { motion } from "framer-motion";
import vid from "../assets/brainmodel.mp4"; 
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';

export default function ChangePassword() {
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: ""
  });
  const [loading, setLoading] = useState(false);
  const { email } = useParams(); // URL se email lene ke liye
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    // Frontend Validation
    if (formData.newPassword !== formData.confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    if (formData.newPassword.length < 6) {
      return toast.error("Password must be at least 6 characters long");
    }

    setLoading(true);
    try {
      // Aapka route: router.post("/change-password/:email", changePassword);
      const res = await axios.post(`http://localhost:8000/api/v1/user/change-password/${email}`, {
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword
      }, {
        headers: { "Content-Type": "application/json" },
        withCredentials: true
      });

      if (res.data.success) {
        toast.success(res.data.message); // "Password changed successfully"
        navigate('/login'); // Password change hone ke baad login par wapis
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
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
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-md shadow-2xl rounded-2xl p-8 w-96 text-white text-center"
        >
          <h2 className="text-2xl font-bold mb-2">Reset Password</h2>
          <p className="text-sm text-white/70 mb-6">Create a new secure password for your account.</p>

          <form onSubmit={submitHandler} className="space-y-4 text-left">
            <div>
              <label className="block text-sm mb-1">New Password</label>
              <input
                type="password"
                name="newPassword"
                required
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full p-2 rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full p-2 rounded-lg bg-white/20 border border-white/30 focus:outline-none focus:ring-2 focus:ring-blue-400"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 mt-4 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition disabled:bg-gray-500"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}