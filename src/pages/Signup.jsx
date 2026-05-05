import React, { useState } from "react";
import { motion } from "framer-motion";
import vid from "../assets/brainmodel.mp4";
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios'

export default function Signup() {
  const [formData, setformData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
  });

  // 1. Loading state define ki
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setformData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    
    // 2. Request shuru hote hi loading true
    setLoading(true);

    const payload = {
      firstname: formData.firstname,
      lastname: formData.lastname,
      email: formData.email,
      password: formData.password
    };

    try {
      const res = await axios.post('http://localhost:8000/api/v1/user/register', payload);

      if (res.data.success) {
        navigate('/verify');
        toast.success(res.data.message);
      }
    } catch (error) {
      console.log("Error Response Data:", error.response?.data);
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      // 3. Success ho ya error, loading band kar do
      setLoading(false);
    }
  };
  return (
    <div className="relative h-screen w-full overflow-hidden">
      <video className="absolute top-0 left-0 w-full h-full object-cover" src={vid} autoPlay loop muted />
      <div className="absolute top-0 left-0 w-full h-full bg-black/60" />

      <div className="relative flex items-center justify-center h-full p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-lg border border-white/20 shadow-2xl rounded-3xl p-8 w-full max-w-md text-white"
        >
          <h1 className="text-3xl font-extrabold text-center mb-2 tracking-tight">Create Account</h1>
          <p className="text-center text-white/60 mb-8 text-sm">Join Mind Care App today</p>

          <form className="space-y-5" onSubmit={submitHandler}>
  <div className="grid grid-cols-2 gap-4">
    <div>
      <label className="block text-sm font-semibold mb-2">First Name</label>
      <input type="text" className="w-full p-3.5 rounded-xl bg-white/20 border border-white/30 text-lg outline-none focus:ring-2 focus:ring-blue-400" placeholder="Enter First Name" 
      name='firstname'
      value={formData.firstname}
      onChange={handleChange}
      required/>
    </div>
    <div>
      <label className="block text-sm font-semibold mb-2">Last Name</label>
      <input type="text" className="w-full p-3.5 rounded-xl bg-white/20 border border-white/30 text-lg outline-none focus:ring-2 focus:ring-blue-400" placeholder="Enter Last Name"
      name='lastname'
      value={formData.lastname}
      onChange={handleChange} 
      required/>
    </div>
  </div>

  <div>
    <label className="block text-base font-semibold mb-2">Email Address</label>
    <input type="email" className="w-full p-3.5 rounded-xl bg-white/20 border border-white/30 text-lg outline-none focus:ring-2 focus:ring-blue-400" placeholder="example@mail.com"
    name='email'
    value={formData.email}
    onChange={handleChange}
    required />
  </div>

  <div>
    <label className="block text-base font-semibold mb-2">Password</label>
    <input type="password" className="w-full p-3.5 rounded-xl bg-white/20 border border-white/30 text-lg outline-none focus:ring-2 focus:ring-blue-400" placeholder="••••••••"
    name='password'
    value={formData.password}
    onChange={handleChange}
    required />
  </div>

  <button type="submit" className="w-full py-4 mt-4 bg-blue-500 hover:bg-blue-600 rounded-xl text-xl font-bold shadow-xl transition-all">
    Create Account
  </button>
</form>

          <p className="mt-8 text-center text-sm text-white/70">
            Already have an account? <a href="/login" className="text-blue-400 font-semibold hover:underline">Log in</a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}