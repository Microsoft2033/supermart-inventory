import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../store';
import { Store, LogIn, AlertCircle, UserPlus, Loader2, Info } from 'lucide-react';

export default function Login() {
  const { signIn, signUp, isConfigured, loading: authLoading } = useAuth();
  const { login: localLogin, settings } = useStore();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  
  const handleDemoLogin = () => {
    if (email === '' && password === '') {
      setEmail('admin@supermart.com');
      setPassword('admin123');
      return;
    }
    const success = localLogin(email, password);
    if (!success) {
      setError('Invalid credentials. Try any demo account.');
    } else {
      setError('');
    }
  };

  
  const handleSupabaseLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn(email, password);
    
    if (error) {
      setError(error.message);
    }
    
    setLoading(false);
  };

  
  const handleSupabaseSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    const { error } = await signUp(email, password, name, 'cashier');
    
    if (error) {
      setError(error.message);
    } else {
      setSignupSuccess(true);
    }
    
    setLoading(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={40} className="text-emerald-400 animate-spin" />
          <p className="text-emerald-300 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-600 mb-4">
            <Store size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white">{settings.storeName}</h1>
          <p className="text-emerald-300 text-sm mt-1">Inventory Management System</p>
        </div>

        
        {!isConfigured && (
          <div className="bg-amber-900/30 border border-amber-700 rounded-xl p-4 mb-4">
            <div className="flex items-start gap-3">
              <Info size={18} className="text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-300">Demo Mode</p>
                <p className="text-xs text-amber-400 mt-1">
                  Supabase is not configured. Using local demo authentication.
                  Data will not persist after refresh.
                </p>
              </div>
            </div>
          </div>
        )}

        
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          {signupSuccess ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                <UserPlus size={28} className="text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 mb-2">Account Created!</h2>
              <p className="text-sm text-gray-500 mb-4">
                Please check your email to verify your account, then log in.
              </p>
              <button
                onClick={() => { setMode('login'); setSignupSuccess(false); }}
                className="text-emerald-600 font-medium text-sm hover:underline"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <>
              {isConfigured && (
                <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-6">
                  <button
                    onClick={() => setMode('login')}
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors
                      ${mode === 'login' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => setMode('signup')}
                    className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors
                      ${mode === 'signup' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500'}`}
                  >
                    Sign Up
                  </button>
                </div>
              )}

              <h2 className="text-xl font-bold text-gray-800 mb-1">
                {mode === 'login' ? 'Welcome back' : 'Create account'}
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                {mode === 'login' ? 'Sign in to your account' : 'Fill in your details to get started'}
              </p>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg mb-4 text-sm">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}

              <form onSubmit={isConfigured ? (mode === 'login' ? handleSupabaseLogin : handleSupabaseSignup) : (e) => { e.preventDefault(); handleDemoLogin(); }} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                      placeholder="John Doe"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                    placeholder="••••••••"
                  />
                  {mode === 'signup' && (
                    <p className="text-xs text-gray-400 mt-1">Minimum 6 characters</p>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : mode === 'login' ? (
                    <LogIn size={18} />
                  ) : (
                    <UserPlus size={18} />
                  )}
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>
            </>
          )}

        </div>

        <p className="text-center text-xs text-emerald-300/50 mt-6">
          Developed by Microft Tech • SuperMart IMS v1.0
        </p>
      </div>
    </div>
  );
}
