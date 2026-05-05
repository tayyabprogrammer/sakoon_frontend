import React from 'react';
import { FiMail, FiExternalLink } from 'react-icons/fi';

const Verify = () => {
  return (
    <div className="flex items-center justify-center min-h-[75vh] py-12 px-4 bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-gray-100 text-center">
        
        {/* Animated Icon Container */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-blue-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative bg-blue-50 p-5 rounded-full">
              <FiMail className="text-blue-600 text-5xl" />
            </div>
          </div>
        </div>

        {/* Text Content */}
        <h2 className="text-2xl font-bold text-gray-800 mb-3">
          Check Your Email
        </h2>
        <p className="text-gray-600 text-sm leading-relaxed mb-8">
          We have sent a <span className="font-semibold text-gray-800">verification link</span> to your email address. 
          Please click the link in the email to verify your account and get started.
        </p>

        {/* Action Buttons */}
        <div className="space-y-4">
          <a 
            href="https://mail.google.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            Open Gmail <FiExternalLink />
          </a>

        </div>

        {/* Footer Note */}
        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            Keep this tab open while you verify. Once verified, you can proceed to login.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Verify;