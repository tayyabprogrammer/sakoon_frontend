import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi';

const VerifyEmail = () => {
  const { token } = useParams(); 
  const [status, setStatus] = useState('verifying'); 
  const navigate = useNavigate();

  const verifyUserEmail = async () => {
    try {
      const res = await axios.post('http://localhost:8000/api/v1/user/verify', {},{
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
      if (res.data.success) {
        setStatus('success');
        toast.success("Email verified successfully!");
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (error) {
      setStatus('error');
      console.log(error);
      toast.error(error.response?.data?.message || "Verification failed");
    }
  };
  useEffect(() => {
      verifyUserEmail();
  }, [token]);

  return (
    <div className="flex items-center justify-center min-h-[80vh] px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-lg text-center border border-gray-100">
        
        {/* Loader condition check */}
        {status === 'verifying' && (
          <div className="space-y-4">
            <FiLoader className="text-blue-500 text-6xl animate-spin mx-auto" />
            <h2 className="text-xl font-semibold text-gray-800">Verifying your email...</h2>
            <p className="text-gray-500">Please wait while we confirm your account.</p>
          </div>
        )}

        {status === 'success' && (
          <div className="space-y-4">
            <FiCheckCircle className="text-green-500 text-6xl mx-auto" />
            <h2 className="text-2xl font-bold text-gray-800">Email Verified!</h2>
            <p className="text-gray-600">Your account is now active. Redirecting you to login...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4">
            <FiXCircle className="text-red-500 text-6xl mx-auto" />
            <h2 className="text-2xl font-bold text-gray-800">Verification Failed</h2>
            <p className="text-gray-600">The link might be expired or invalid.</p>
            <button 
              onClick={() => navigate('/signup')}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Go to Signup
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;