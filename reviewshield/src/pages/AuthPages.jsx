import React, { useState } from 'react';
import { ShieldCheck, User, Building, ShieldAlert, Lock, Mail, Eye, EyeOff, Loader2 } from 'lucide-react';
import { ApiService } from '../services/api';

export default function AuthPages({ onLogin }) {
  const [view, setView] = useState('login'); // 'login' | 'register' | 'forgot'
  const [role, setRole] = useState('consumer'); // 'consumer' | 'business-admin' | 'system-admin'
  
  const [email, setEmail] = useState('consumer@example.com');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Quick fill demo user credentials
  const fillDemoUser = (selectedRole) => {
    setRole(selectedRole);
    if (selectedRole === 'consumer') {
      setEmail('consumer@example.com');
      setPassword('password123');
    } else if (selectedRole === 'business-admin') {
      setEmail('business@example.com');
      setPassword('password123');
    } else {
      setEmail('admin@example.com');
      setPassword('password123');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }
    
    setLoading(true);
    try {
      const res = await ApiService.login(email, password, role);
      onLogin(res.user);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await ApiService.register({
        full_name: name,
        email,
        password,
        role
      });
      onLogin(res.user);
    } catch (err) {
      setError(err.message || 'Registration failed. Try a different email.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    alert(`Reset instructions sent to ${email}`);
    setView('login');
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-xl shadow-primary/20 mb-4 animate-bounce">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">ReviewShield</h1>
          <p className="text-sm text-gray-400 mt-2">AI-powered fake review campaign mitigation</p>
        </div>

        {/* Auth Card */}
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          {/* Top accent glow */}
          <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-accent/50 to-transparent"></div>

          {view === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">Sign In</h2>
                <p className="text-xs text-gray-400">Access the ReviewShield analytics portal</p>
              </div>

              {error && (
                <div className="p-3 bg-danger/10 border border-danger/30 rounded-xl text-xs text-danger font-semibold flex items-center gap-2">
                  <ShieldAlert size={14} />
                  <span>{error}</span>
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Select Platform Role</span>
                  <span className="text-[10px] text-accent font-semibold">Click to quick-fill demo</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'consumer', label: 'Consumer', icon: User },
                    { id: 'business-admin', label: 'Business', icon: Building },
                    { id: 'system-admin', label: 'Admin', icon: ShieldCheck }
                  ].map((r) => {
                    const Icon = r.icon;
                    const isSel = role === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => fillDemoUser(r.id)}
                        className={`flex flex-col items-center gap-1.5 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          isSel 
                            ? "bg-primary/10 border-primary text-white" 
                            : "bg-gray-950/40 border-gray-800 text-gray-400 hover:border-gray-700"
                        }`}
                      >
                        <Icon size={16} className={isSel ? "text-accent" : ""} />
                        <span>{r.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-400">Email Address</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-gray-500"><Mail size={16} /></span>
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-gray-400">Password</label>
                    <button 
                      type="button"
                      onClick={() => setView('forgot')} 
                      className="text-xs text-primary-light hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-gray-500"><Lock size={16} /></span>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-10 pr-11 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-gray-500 hover:text-gray-300"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-primary/20 text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
              </button>

              <div className="text-center text-xs text-gray-400 mt-4">
                Don't have an account?{' '}
                <button 
                  type="button"
                  onClick={() => { setError(''); setView('register'); }} 
                  className="text-primary-light font-bold hover:underline"
                >
                  Register
                </button>
              </div>
            </form>
          )}

          {view === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">Register Account</h2>
                <p className="text-xs text-gray-400">Start scanning fake review operations</p>
              </div>

              {error && (
                <div className="p-3 bg-danger/10 border border-danger/30 rounded-xl text-xs text-danger font-semibold flex items-center gap-2">
                  <ShieldAlert size={14} />
                  <span>{error}</span>
                </div>
              )}

              {/* Form Fields */}
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-400">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-400">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-400">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Account Role Type</span>
                <div className="grid grid-cols-3 gap-2">
                  {['consumer', 'business-admin', 'system-admin'].map(r => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`py-2 rounded-lg border text-[10px] font-bold capitalize transition-all ${
                        role === r 
                          ? "bg-primary/10 border-primary text-white" 
                          : "bg-gray-950/40 border-gray-800 text-gray-500 hover:border-gray-700"
                      }`}
                    >
                      {r.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-bold rounded-xl shadow-lg text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
              </button>

              <div className="text-center text-xs text-gray-400 mt-4">
                Already have an account?{' '}
                <button 
                  type="button"
                  onClick={() => { setError(''); setView('login'); }} 
                  className="text-primary-light font-bold hover:underline"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {view === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-white">Reset Password</h2>
                <p className="text-xs text-gray-400">We'll send an email with recovery details</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-400">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-2.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-primary hover:bg-primary-light text-white font-bold rounded-xl text-sm transition-all shadow-lg"
              >
                Send Instructions
              </button>

              <div className="text-center text-xs text-gray-400 mt-4">
                Remember your password?{' '}
                <button 
                  type="button"
                  onClick={() => { setError(''); setView('login'); }} 
                  className="text-primary-light font-bold hover:underline"
                >
                  Go Back
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
