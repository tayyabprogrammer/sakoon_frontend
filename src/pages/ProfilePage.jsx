import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import axios from 'axios';
import { setUser } from '@/Redux/userSlice';
import { FaCamera, FaUser, FaPhone, FaEnvelope, FaCheckCircle, FaEdit } from 'react-icons/fa';

export default function ProfilePage() {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const { userId } = useParams();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    PhoneNo: '',
  });
  const [previewPic, setPreviewPic] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        firstname: user.firstname || '',
        lastname: user.lastname || '',
        PhoneNo: user.PhoneNo || '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewPic(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      const data = new FormData();
      data.append('firstname', formData.firstname);
      data.append('lastname', formData.lastname);
      data.append('PhoneNo', formData.PhoneNo);
      if (selectedFile) data.append('file', selectedFile);

      const res = await axios.put(
        `http://localhost:8000/api/v1/user/update/${userId}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (res.data.success) {
        dispatch(setUser(res.data.user));
        toast.success("Profile updated successfully!");
        setSaved(true);
        setEditMode(false);
        setSelectedFile(null);
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const currentPic = previewPic || user?.profilepic || null;

  return (
    <div
      className="min-h-screen p-6 md:p-12"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)" }}
    >
      {/* Decorative blobs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-72 h-72 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #14b8a6, transparent)" }} />
        <div className="absolute bottom-20 left-10 w-96 h-96 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle, #6366f1, transparent)" }} />
      </div>

      <div className="relative max-w-2xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <p className="text-xs font-bold tracking-widest text-teal-400 uppercase mb-1">Account</p>
          <h1 className="text-4xl font-black text-white">Your Profile</h1>
          <p className="text-slate-400 mt-1">Manage your personal information</p>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 32px 80px rgba(0,0,0,0.4)"
          }}
        >
          {/* Top Banner */}
          <div
            className="h-28 w-full relative"
            style={{ background: "linear-gradient(135deg, #134e4a, #1e1b4b)" }}
          >
            <div className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.05) 10px, rgba(255,255,255,0.05) 11px)"
              }}
            />
          </div>

          {/* Avatar Section */}
          <div className="px-8 pb-8">
            <div className="flex items-end justify-between -mt-14 mb-8">
              {/* Profile Pic */}
              <div className="relative">
                <motion.div
                  whileHover={{ scale: 1.04 }}
                  className="w-28 h-28 rounded-2xl border-4 overflow-hidden cursor-pointer shadow-2xl"
                  style={{ borderColor: "#0f172a", boxShadow: "0 8px 32px rgba(20,184,166,0.3)" }}
                  onClick={() => editMode && fileInputRef.current.click()}
                >
                  {currentPic ? (
                    <img src={currentPic} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, #134e4a, #1e1b4b)" }}>
                      <FaUser className="text-teal-400 text-4xl" />
                    </div>
                  )}

                  {/* Camera overlay */}
                  <AnimatePresence>
                    {editMode && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 flex items-center justify-center"
                        style={{ background: "rgba(0,0,0,0.55)" }}
                      >
                        <FaCamera className="text-white text-2xl" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {/* New pic indicator */}
                {previewPic && (
                  <div className="absolute -top-2 -right-2 w-5 h-5 bg-teal-400 rounded-full border-2 border-slate-900" />
                )}
              </div>

              {/* Edit / Save Toggle */}
              <div className="flex gap-3">
                {!editMode ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setEditMode(true)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
                    style={{ background: "rgba(20,184,166,0.15)", color: "#2dd4bf", border: "1px solid rgba(20,184,166,0.3)" }}
                  >
                    <FaEdit /> Edit Profile
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => { setEditMode(false); setPreviewPic(null); setSelectedFile(null); }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm"
                    style={{ background: "rgba(239,68,68,0.12)", color: "#f87171", border: "1px solid rgba(239,68,68,0.25)" }}
                  >
                    Cancel
                  </motion.button>
                )}
              </div>
            </div>

            {/* User Info Display */}
            <div className="mb-8">
              <h2 className="text-2xl font-black text-white mb-1">
                {user?.firstname} {user?.lastname}
              </h2>
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <FaEnvelope className="text-teal-500" />
                <span>{user?.email}</span>
                {user?.isVerified && (
                  <span className="flex items-center gap-1 text-xs text-teal-400 font-semibold ml-1">
                    <FaCheckCircle /> Verified
                  </span>
                )}
              </div>
            </div>

            {/* Form */}
            <AnimatePresence>
              {editMode && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleSubmit}
                  className="space-y-4 overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-4">
                    {/* First Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        name="firstname"
                        value={formData.firstname}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl text-white font-medium outline-none transition-all"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                        onFocus={e => e.target.style.borderColor = "#14b8a6"}
                        onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                      />
                    </div>

                    {/* Last Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="lastname"
                        value={formData.lastname}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl text-white font-medium outline-none transition-all"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                        onFocus={e => e.target.style.borderColor = "#14b8a6"}
                        onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <FaPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-500 text-sm" />
                      <input
                        type="tel"
                        name="PhoneNo"
                        value={formData.PhoneNo}
                        onChange={handleChange}
                        placeholder="+92 300 0000000"
                        className="w-full pl-11 pr-4 py-3 rounded-xl text-white font-medium outline-none transition-all"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.1)",
                        }}
                        onFocus={e => e.target.style.borderColor = "#14b8a6"}
                        onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                      />
                    </div>
                  </div>

                  {/* Profile pic hint */}
                  <div
                    className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer"
                    style={{ background: "rgba(20,184,166,0.08)", border: "1px dashed rgba(20,184,166,0.3)" }}
                    onClick={() => fileInputRef.current.click()}
                  >
                    <FaCamera className="text-teal-400" />
                    <span className="text-teal-300 text-sm font-medium">
                      {previewPic ? "New photo selected ✓ — click to change" : "Click here or on avatar to change photo"}
                    </span>
                  </div>

                  {/* Submit */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 rounded-2xl font-black text-white text-base mt-2 disabled:opacity-50 transition-all"
                    style={{
                      background: "linear-gradient(135deg, #0d9488, #0f766e)",
                      boxShadow: "0 8px 32px rgba(13,148,136,0.35)"
                    }}
                  >
                    {loading ? "Saving..." : "Save Changes ✨"}
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Read-only info when not editing */}
            {!editMode && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 gap-3"
              >
                {[
                  { icon: <FaUser className="text-teal-400" />, label: "Full Name", value: `${user?.firstname || ''} ${user?.lastname || ''}` },
                  { icon: <FaPhone className="text-teal-400" />, label: "Phone", value: user?.PhoneNo || "Not set" },
                  { icon: <FaEnvelope className="text-teal-400" />, label: "Email", value: user?.email },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 px-5 py-4 rounded-2xl"
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                  >
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: "rgba(20,184,166,0.12)" }}>
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">{item.label}</p>
                      <p className="text-white font-semibold mt-0.5">{item.value}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Saved toast inline */}
            <AnimatePresence>
              {saved && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="mt-5 flex items-center gap-2 px-5 py-3 rounded-2xl"
                  style={{ background: "rgba(20,184,166,0.15)", border: "1px solid rgba(20,184,166,0.3)" }}
                >
                  <FaCheckCircle className="text-teal-400" />
                  <span className="text-teal-300 font-semibold text-sm">Profile updated successfully!</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}