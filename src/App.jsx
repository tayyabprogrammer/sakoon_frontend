import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './styles/App.css'
import { useState } from 'react'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Home from './pages/Home'
import Selfcare from './pages/SelfCare'
import AIchatbot from './pages/AIchatbot'
import TherapyPage from './pages/TherapyPage'  // NEW
import Socialmediainsights from './pages/Socialmediainsights'
import Developer from './pages/Developer'
import Navbar from './pages/Navbar'
import Verify from './pages/Verify'
import VerifyEmail from './pages/VerifyEmail'
import ProfilePage from './pages/ProfilePage'
import ForgotPassword from './pages/ForgotPassword'
import VerifyOTP from './pages/VerifyOtp'
import ChangePassword from './pages/ChangePassword'
import MoodDashboard from './pages/MoodDashboard'

function App() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp/:email" element={<VerifyOTP />} />
        <Route path="/verify" element={<Verify />} />
        <Route path="/verify/:token" element={<VerifyEmail/>}/>
        <Route path="/signup" element={<Signup />} />
        <Route path="/change-password/:email" element={<ChangePassword />} />

        <Route path="/*" element={
          <div className="flex">
            <Navbar collapsed={collapsed} setCollapsed={setCollapsed} />
            <div
              className="w-full min-h-screen transition-all duration-300"
              style={{ marginLeft: collapsed ? '72px' : '256px' }}
            >
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/selfcare" element={<Selfcare />} />
                <Route path="/aichatbot" element={<TherapyPage />} />  {/* NEW */}
                <Route path="/socialmedia" element={<Socialmediainsights />} />
                <Route path="/developersinfo" element={<Developer />} />
                <Route path="/mood-dashboard" element={<MoodDashboard />} />
                <Route path='/profile/:userId' element={<ProfilePage/>}/>
              </Routes>
            </div>
          </div>
        } />
      </Routes>
    </Router>
  )
}

export default App