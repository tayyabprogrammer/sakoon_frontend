import React, { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const Callback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  
  useEffect(() => {
    if (code && state) {
      // Verify CSRF state
      const savedState = localStorage.getItem('csrfState');
      if (state !== savedState) {
        console.error('CSRF attack detected!');
        return;
      }
      
      // Send code to your backend
      fetch('http://localhost:8000/api/auth/tiktok/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          code, 
          codeVerifier: localStorage.getItem('codeVerifier') 
        })
      })
      .then(res => res.json())
      .then(data => {
        localStorage.setItem('tiktokUser', JSON.stringify(data.user));
        navigate('/insights');
      });
    }
  }, [code, state]);
  
  return <div className="text-center p-10">Logging in... ⏳</div>;
};

export default Callback;