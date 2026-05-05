import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch, FiUser, FiShoppingCart, FiLogOut } from 'react-icons/fi';
import { GiHamburgerMenu } from 'react-icons/gi';
import { AiOutlineClose } from 'react-icons/ai';
import { useSelector, useDispatch } from 'react-redux';
import { setUser } from '@/Redux/userSlice'; // Apne slice ka path check karlein
import axios from 'axios';
import { toast } from 'sonner';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const dispatch = useDispatch();
  // Redux se user nikal rahe hain
  const { user } = useSelector((state) => state.user);

  const handleLogout = async () => {
    try {
      // LocalStorage se token uthayein
      const token = localStorage.getItem('accessToken');
      
      const res = await axios.post('http://localhost:8000/api/v1/user/logout', {}, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        withCredentials: true 
      });

      if (res.data.success) {
        // 1. LocalStorage saaf karein
        localStorage.removeItem('accessToken');
        
        // 2. Redux state ko null karein (Isse UI foran update ho jayegi)
        dispatch(setUser(null)); 
        
        toast.success(res.data.message);
        // navigate('/login') hata diya, ab user usi page par rahega
      }
    } catch (error) {
      console.log("Logout Error:", error.response?.data);
      // Agar backend error bhi de, tab bhi user ko UI se logout kar dena behtar hai
      localStorage.removeItem('accessToken');
      dispatch(setUser(null));
    }
  };

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-5 flex justify-between items-center relative">
        
        {/* Left Side: Toggle Menu */}
        <div className="flex flex-1 justify-start">
          <button onClick={toggleMenu} className="text-gray-600 hover:text-gray-800 focus:outline-none">
            <GiHamburgerMenu className="h-7 w-7" />
          </button>
        </div>

        {/* Center: Logo */}
        <div className="flex flex-1 justify-center">
          <Link to="/" className="text-3xl font-bold text-gray-800 tracking-tight">
            WallSheet
          </Link>
        </div>

        {/* Right Side Icons */}
        <div className="flex flex-1 justify-end items-center space-x-5">
          <button className="text-gray-600 hover:text-gray-800 hidden sm:block">
            <FiSearch className="h-6 w-6" />
          </button>

          {/* PROFILE DROPDOWN */}
          <div 
            className="relative"
            onMouseEnter={() => setShowDropdown(true)}
            onMouseLeave={() => setShowDropdown(false)}
          >
            <button className="text-gray-600 hover:text-gray-800 focus:outline-none py-2">
              <FiUser className="h-6 w-6" />
            </button>

            {showDropdown && (
              <div className="absolute right-0 w-48 bg-white border border-gray-100 shadow-xl rounded-lg py-2 z-50">
                {/* Agar Redux mein user hai, to login options dikhao */}
                {user ? (
                  <>
                    <div className="px-4 py-2 text-xs text-gray-400 border-b border-gray-50">
                      Hi, {user.firstname}
                    </div>
                    <Link to={`/profile/${user._id}`} className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50">
                      <FiUser className="mr-3 text-blue-500" /> My Profile
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="w-full flex items-center px-4 py-3 text-sm text-red-600 hover:bg-red-50 border-t border-gray-50"
                    >
                      <FiLogOut className="mr-3" /> Logout
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 font-semibold">
                    Login / Sign Up
                  </Link>
                )}
              </div>
            )}
          </div>

          <Link to="/cart" className="text-gray-600 hover:text-gray-800 relative">
            <FiShoppingCart className="h-6 w-6" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">0</span>
          </Link>
        </div>
      </div>

      {/* Background Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-30 z-40" onClick={toggleMenu}></div>}

      {/* Menu Drawer */}
      <div className={`fixed top-0 left-0 h-full bg-white w-72 z-50 shadow-2xl transform ${isOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300`}>
        <div className="flex justify-between items-center p-6 border-b">
          <span className="font-bold text-xl">Menu</span>
          <button onClick={toggleMenu}><AiOutlineClose className="h-6 w-6" /></button>
        </div>
        <div className="flex flex-col p-6 space-y-5">
          <Link to="/" onClick={toggleMenu}>Home</Link>
          <Link to="/products" onClick={toggleMenu}>Products</Link>
          <Link to="/about" onClick={toggleMenu}>About</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;