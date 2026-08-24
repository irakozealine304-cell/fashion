import React, { useState } from 'react';
import { X, Lock, Mail, User, Phone, MapPin, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  defaultMode?: 'login' | 'register';
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = (props) => {
  const store = useStore();
  const isOpen = props.isOpen !== undefined ? props.isOpen : store.isAuthModalOpen;
  const onClose = props.onClose || store.closeAuthModal;
  const defaultMode = props.defaultMode || store.authModalMode || 'login';
  const onSuccess = props.onSuccess || (store.onAuthSuccessCallback ? store.onAuthSuccessCallback : undefined);
  const { login, register, users } = store;
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);

  React.useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode, isOpen]);

  // Login form state
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regPhone, setRegPhone] = useState('+250 78');
  const [regPassword, setRegPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginPhone.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Phone Number Required',
        text: 'Please enter your phone number.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    setIsLoading(true);
    const success = await login(loginPhone, loginPassword);
    setIsLoading(false);

    if (success) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regPhone.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Phone Number Required',
        text: 'Please provide your phone number.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    setIsLoading(true);
    const success = await register({
      phone: regPhone,
      password: regPassword || '123456'
    });
    setIsLoading(false);

    if (success) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-none sm:rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden">
        {/* TOP ACCENT BAR */}
        <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif-luxury text-base font-semibold tracking-wider uppercase">
              SANI BOUTIQUE CLIENT ACCESS
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* TAB TOGGLE */}
        <div className="flex border-b border-neutral-200 bg-neutral-50 text-xs font-bold uppercase tracking-widest">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-3.5 text-center transition-all ${
              mode === 'login'
                ? 'bg-white text-black border-b-2 border-black font-extrabold'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-3.5 text-center transition-all ${
              mode === 'register'
                ? 'bg-white text-black border-b-2 border-black font-extrabold'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Register
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="tel"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    placeholder="+250 788 000 000"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-all rounded-lg shadow-md flex items-center justify-center gap-2 mt-6"
              >
                {isLoading ? (
                  <span>LOGGING IN...</span>
                ) : (
                  <>
                    <span>LOGIN</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Phone Number (MoMo) *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+250 788 000 000"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a secure password"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-all rounded-lg shadow-md flex items-center justify-center gap-2 mt-6"
              >
                {isLoading ? (
                  <span>REGISTERING...</span>
                ) : (
                  <>
                    <span>REGISTER</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
