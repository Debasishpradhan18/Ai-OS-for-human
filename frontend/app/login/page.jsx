"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const url = isLogin 
      ? 'http://localhost:5000/api/auth/login' 
      : 'http://localhost:5000/api/auth/register';

    const bodyData = isLogin ? { email, password } : { name, email, password };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData)
      });

      const data = await response.json();

      if (response.ok) {
        // Save the token so the rest of the app can use it!
        localStorage.setItem('token', data.token);
        
        // Redirect to the dashboard
        router.push('/dashboard');
      } else {
        setError(data.message || 'Something went wrong');
      }
    } catch (err) {
      setError('Failed to connect to the server');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="bg-[#0a0a0a] p-8 rounded-2xl shadow-2xl w-96 border border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none"></div>
        <div className="text-center mb-8 relative z-10">
          <h1 className="text-3xl font-black text-white tracking-widest mb-2">NEXUS OS</h1>
          <p className="text-zinc-400 text-sm font-medium">
            {isLogin ? 'Welcome back, Commander' : 'Initialize new Commander profile'}
          </p>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl mb-4 text-sm text-center font-medium relative z-10">{error}</div>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
          {!isLogin && (
            <input
              type="text"
              placeholder="Display Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white/5 border border-white/10 text-white p-3.5 rounded-xl focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 placeholder-zinc-500 transition"
              required
            />
          )}
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white/5 border border-white/10 text-white p-3.5 rounded-xl focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 placeholder-zinc-500 transition"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-white/5 border border-white/10 text-white p-3.5 rounded-xl focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 placeholder-zinc-500 transition"
            required
          />
          <button 
            type="submit" 
            className="bg-white hover:bg-zinc-200 text-black font-bold py-3.5 px-4 rounded-xl transition-all mt-4 shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.2)] tracking-wide"
          >
            {isLogin ? 'ACCESS SYSTEM' : 'INITIALIZE PROFILE'}
          </button>
        </form>

        <p className="text-zinc-500 text-sm text-center mt-8 relative z-10 font-medium">
          {isLogin ? "Don't have access? " : "Already initialized? "}
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-white hover:text-zinc-300 font-bold ml-1"
          >
            {isLogin ? 'Register' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
