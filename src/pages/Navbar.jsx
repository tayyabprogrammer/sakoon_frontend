import React, { useState } from 'react';
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { setUser } from '@/Redux/userSlice';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  FaHome, FaRobot, FaUserFriends, FaInfoCircle, 
  FaHeartbeat, FaUserCircle, FaSignOutAlt, FaSignInAlt,
  FaBars, FaTimes
} from "react-icons/fa";
import { RxDashboard } from "react-icons/rx";

const Navbar = ({ collapsed, setCollapsed }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await axios.post('http://localhost:8000/api/v1/user/logout', {}, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      if (res.data.success) {
        localStorage.removeItem('accessToken');
        dispatch(setUser(null));
        toast.success(res.data.message || "Logged out successfully");
      }
    } catch (error) {
      localStorage.removeItem('accessToken');
      dispatch(setUser(null));
      toast.error("Logged out from session");
    }
  };

  return (
    <>
      {/* Sidebar */}
      <div
        className="hidden md:flex h-screen bg-gray-900 text-white fixed left-0 top-0 flex-col shadow-xl transition-all duration-300 z-50"
        style={{ width: collapsed ? '72px' : '256px' }}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-6 bg-teal-500 hover:bg-teal-600 text-white rounded-full w-7 h-7 flex items-center justify-center shadow-lg transition-all z-50"
        >
          {collapsed ? <FaBars size={12} /> : <FaTimes size={12} />}
        </button>

        {/* Profile Section */}
        <div className={`border-b border-gray-700 flex flex-col items-center transition-all duration-300 ${collapsed ? 'p-4' : 'p-8'}`}>
          {user ? (
            <div className={`text-center w-full ${collapsed ? '' : ''}`}>
  <Link to={`/profile/${user._id}`}>
  {user.profilepic ? (
    <img
      src={user.profilepic}
      alt="Profile"
      className={`mx-auto mb-3 rounded-xl object-cover hover:scale-105 transition-transform border-2 border-teal-500 ${collapsed ? 'w-8 h-8' : 'w-20 h-20'}`}
    />
  ) : (
    <FaUserCircle className={`text-blue-500 mx-auto mb-3 hover:scale-105 transition-transform ${collapsed ? 'w-8 h-8' : 'w-20 h-20'}`} />
  )}
</Link>
              {!collapsed && (
                <>
                  <h2 className="text-lg font-bold truncate">Hi, {user.firstname}</h2>
                  <button
                    onClick={handleLogout}
                    className="mt-4 flex items-center justify-center gap-2 text-sm bg-red-500/10 text-red-400 py-2 px-4 rounded-lg hover:bg-red-500 hover:text-white transition w-full"
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </>
              )}
              {collapsed && (
                <button onClick={handleLogout} className="text-red-400 hover:text-red-500 mt-2 transition">
                  <FaSignOutAlt size={16} />
                </button>
              )}
            </div>
          ) : (
            <div className="text-center w-full">
              <FaUserCircle className={`text-gray-600 mx-auto mb-3 ${collapsed ? 'w-8 h-8' : 'w-20 h-20'}`} />
              {!collapsed && (
                <Link
                  to="/login"
                  className="flex items-center justify-center gap-2 bg-blue-600 py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition w-full"
                >
                  <FaSignInAlt /> Login / Signup
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-2">
          {[
            { to: "/", icon: <FaHome />, label: "Home" },
            { to: "/selfcare", icon: <FaHeartbeat />, label: "SelfCare" },
            { to: "/aichatbot", icon: <FaRobot />, label: "AI Therapist" },
            { to: "/socialmedia", icon: <FaUserFriends />, label: "Social Media" },
            { to: "/developersinfo", icon: <FaInfoCircle />, label: "Info" },
            { to: "/mood-dashboard", icon: <RxDashboard />, label: "Mood Dashboard" },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 p-3 rounded-xl hover:bg-gray-800 transition-all ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? item.label : ''}
            >
              <span className="text-lg">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        {!collapsed && (
          <div className="p-4 text-center text-xs text-gray-500 border-t border-gray-800">
            © 2026 MindCare App
          </div>
        )}
      </div>
    </>
  );
};

export default Navbar;