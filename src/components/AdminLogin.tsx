import React, { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Store,
  KeyRound,
  AlertCircle
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';

interface AdminLoginProps {
  onSuccess?: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess }) => {
  const { login, setIsAdminMode, setActiveView } = useStore();
  const [email, setEmail] = useState('admin@sanifashion.rw');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Form Validation
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid administrator email address.');
      return;
    }
    if (!password || password.length < 4) {
      setErrorMessage('Please enter a valid administrative password.');
      return;
    }

    setIsLoading(true);

    try {
      const success = await login(email.trim(), password);
      if (success) {
        setIsAdminMode(true);
        if (onSuccess) {
          onSuccess();
        }
        Swal.fire({
          icon: 'success',
          title: 'Secure Access Granted',
          text: 'Welcome to the SANI FASHION Control Center.',
          timer: 2000,
          showConfirmButton: false,
          customClass: { popup: 'rounded-2xl bg-black text-white border border-stone-800 shadow-2xl' }
        });
      } else {
        setErrorMessage('Invalid administrator credentials. Try demo credentials below.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Authentication failed. Please verify your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoFill = () => {
    setEmail('admin@sanifashion.rw');
    setPassword('admin123');
    setErrorMessage(null);
  };

  const handleDriverDemoFill = () => {
    setEmail('jp.mugisha@sanifashion.rw');
    setPassword('driver123');
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden selection:bg-amber-400 selection:text-black">
      {/* AMBIENT RUNWAY GLOW BACKGROUND */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* BRAND LOGO & HEADER */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 text-[11px] font-bold tracking-[0.25em] uppercase mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>KIGALI BOUTIQUE SECURE PORTAL</span>
          </div>

          <h1 className="font-brand text-3xl sm:text-4xl font-bold tracking-[0.25em] text-white uppercase">
            SANI FASHION
          </h1>
          <p className="text-xs tracking-[0.35em] text-neutral-400 uppercase font-medium mt-1">
            Executive Admin Control Center
          </p>
        </div>

        {/* LUXURY LOGIN CARD */}
        <div className="bg-neutral-900/90 backdrop-blur-xl border border-neutral-800 rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-neutral-800">
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide">Administrator Sign In</h2>
              <p className="text-xs text-neutral-400 mt-0.5">Enter your credentials to manage inventory & orders</p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400">
              <KeyRound className="w-5 h-5" />
            </div>
          </div>

          {/* ERROR NOTIFICATION */}
          {errorMessage && (
            <div className="mb-6 p-3.5 bg-red-950/50 border border-red-800/80 rounded-2xl flex items-start gap-3 text-red-200 text-xs animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2">
                Administrator Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@sanifashion.rw"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-neutral-950/80 border border-neutral-800 rounded-xl text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-sans"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-300">
                  Secret Key / Password
                </label>
                <span className="text-[11px] text-amber-400/80 hover:text-amber-400 cursor-pointer font-medium">
                  Protected System
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-11 py-3 bg-neutral-950/80 border border-neutral-800 rounded-xl text-sm text-white placeholder-neutral-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-500 hover:text-neutral-300 focus:outline-none"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg hover:shadow-amber-400/20 disabled:opacity-50 flex items-center justify-center gap-2 mt-2 group"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>AUTHENTICATE & ENTER DASHBOARD</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* QUICK DEMO CREDENTIALS SHORTCUT */}
          <div className="mt-6 pt-6 border-t border-neutral-800 space-y-3">
            <button
              type="button"
              onClick={handleQuickDemoFill}
              className="w-full py-2.5 px-4 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-xl text-xs text-neutral-300 hover:text-white flex items-center justify-between transition-all group"
            >
              <div className="flex items-center gap-2 text-left">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-semibold text-neutral-200">Fill Demo Admin Credentials</span>
              </div>
              <span className="text-[10px] uppercase font-mono text-neutral-500 group-hover:text-amber-400">
                admin@sanifashion.rw
              </span>
            </button>
            <button
              type="button"
              onClick={handleDriverDemoFill}
              className="w-full py-2.5 px-4 bg-neutral-950 border border-neutral-800 hover:border-neutral-700 rounded-xl text-xs text-neutral-300 hover:text-white flex items-center justify-between transition-all group"
            >
              <div className="flex items-center gap-2 text-left">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-semibold text-neutral-200">Fill Demo Driver Portal Credentials</span>
              </div>
              <span className="text-[10px] uppercase font-mono text-neutral-500 group-hover:text-blue-400">
                jp.mugisha@sanifashion.rw
              </span>
            </button>
          </div>
        </div>

        {/* RETURN TO BOUTIQUE STOREFRONT */}
        <div className="text-center mt-6">
          <button
            onClick={() => {
              setIsAdminMode(false);
              setActiveView('home');
            }}
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
          >
            <Store className="w-4 h-4" />
            <span>Return to Boutique Storefront</span>
          </button>
        </div>
      </div>
    </div>
  );
};
