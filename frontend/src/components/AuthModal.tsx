import React, { useState } from 'react';
import { X, Lock, Phone, User, ArrowRight, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';
import { useStore } from '../context/StoreContext';
import { AuthIllustration } from './AuthIllustration';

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
  const { login, register } = store;
  const [mode, setMode] = useState<'login' | 'register'>(defaultMode);

  React.useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode, isOpen]);

  // Login form state
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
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
        confirmButtonColor: '#d8611b'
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
        confirmButtonColor: '#d8611b'
      });
      return;
    }

    setIsLoading(true);
    const success = await register({
      name: regName.trim() || regPhone.trim(),
      phone: regPhone,
      password: regPassword || '123456'
    });
    setIsLoading(false);

    if (success) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  const handleForgotPassword = () => {
    Swal.fire({
      icon: 'info',
      title: 'Reset Password',
      text: 'Please enter your registered phone number or contact Sani Support (+250 789 270 167 - SANDRINE NIKUZE) for instant PIN reset.',
      confirmButtonColor: '#d8611b'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-stone-900/60 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-amber-100 max-h-[94vh] md:max-h-[90vh] my-auto">
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-30 p-2 rounded-full bg-stone-100/90 hover:bg-stone-200 text-stone-700 transition-colors shadow-xs"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT SECTION: ILLUSTRATION (Hidden on mobile phones for optimal responsive layout, visible on md+) */}
        <div className="hidden md:flex md:w-1/2 bg-[#fdf8f4]/60 items-center justify-center relative p-6 lg:p-8 min-h-[380px] border-r border-stone-100">
          <AuthIllustration className="w-full h-full max-w-md mx-auto" />
        </div>

        {/* RIGHT SECTION: FORM CARD (RESPONSIVE FOR PHONES) */}
        <div className="w-full md:w-1/2 p-5 sm:p-8 lg:p-10 flex flex-col justify-center overflow-y-auto bg-white my-auto">
          <div className="max-w-sm mx-auto w-full space-y-4 sm:space-y-5">
            {/* AVATAR BADGE AT TOP */}
            <div className="flex flex-col items-center justify-center pt-2 md:pt-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#fdf8f4] border-4 border-white shadow-md flex items-center justify-center overflow-hidden transition-transform hover:scale-105">
                <svg viewBox="0 0 100 100" className="w-12 h-12 sm:w-16 sm:h-16">
                  {/* Peach Skin Head */}
                  <circle cx="50" cy="42" r="22" fill="#fed7aa" />
                  {/* Dark Hair */}
                  <path d="M 32,40 C 30,22 44,14 54,16 C 66,18 72,28 68,40 C 64,28 58,22 50,24 C 42,26 38,32 32,40 Z" fill="#271c19" />
                  {/* Sani Burnt Orange Shirt Collar */}
                  <path d="M 22,85 C 22,66 36,58 50,58 C 64,58 78,66 78,85 Z" fill="#d8611b" />
                </svg>
              </div>

              {/* WELCOME HEADING */}
              <h2 className="text-xl sm:text-2xl font-black text-[#1f2937] tracking-wider uppercase text-center font-sans mt-2">
                WELCOME TO SANI FASHION
              </h2>
              <p className="text-[11px] font-bold text-[#d8611b] tracking-widest uppercase mt-0.5">
                Dress in &amp; Smile
              </p>

              {/* MODE TOGGLE (LOGIN / REGISTER) */}
              <div className="flex items-center gap-6 mt-3 border-b border-stone-100 pb-1 text-xs font-bold uppercase tracking-widest">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`pb-1 transition-colors relative cursor-pointer ${
                    mode === 'login' ? 'text-[#d8611b] font-black' : 'text-stone-400 hover:text-stone-700'
                  }`}
                >
                  Login
                  {mode === 'login' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#d8611b] rounded-full" />
                  )}
                </button>
                <span className="text-stone-300">|</span>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`pb-1 transition-colors relative cursor-pointer ${
                    mode === 'register' ? 'text-[#d8611b] font-black' : 'text-stone-400 hover:text-stone-700'
                  }`}
                >
                  Register
                  {mode === 'register' && (
                    <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#d8611b] rounded-full" />
                  )}
                </button>
              </div>
            </div>

            {/* FORM BODY */}
            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4 pt-2">
                {/* PHONE / USERNAME INPUT */}
                <div className="space-y-1 group">
                  <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider block">
                    Phone Number
                  </label>
                  <div className="flex items-center gap-3 border-b-2 border-stone-200 focus-within:border-[#d8611b] transition-colors py-2">
                    <User className="w-5 h-5 text-[#d8611b] flex-shrink-0" />
                    <input
                      type="tel"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="+250 788 000 000"
                      required
                      className="w-full bg-transparent text-stone-900 text-sm font-medium focus:outline-none placeholder:text-stone-300"
                    />
                  </div>
                </div>

                {/* PASSWORD INPUT */}
                <div className="space-y-1 group pt-1">
                  <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider block">
                    Password
                  </label>
                  <div className="flex items-center gap-3 border-b-2 border-stone-200 focus-within:border-[#d8611b] transition-colors py-2">
                    <Lock className="w-5 h-5 text-stone-400 group-focus-within:text-[#d8611b] transition-colors flex-shrink-0" />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      className="w-full bg-transparent text-stone-900 text-sm font-medium focus:outline-none placeholder:text-stone-300"
                    />
                  </div>
                </div>

                {/* FORGOT PASSWORD LINK */}
                <div className="pt-1 text-right">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-medium text-[#6b7280] hover:text-[#d8611b] transition-colors"
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#d8611b] hover:bg-[#b84c0f] text-white font-extrabold text-sm uppercase tracking-widest rounded-full shadow-lg shadow-orange-500/20 transition-all duration-200 mt-6 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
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
              <form onSubmit={handleRegisterSubmit} className="space-y-4 pt-2">
                {/* REGISTER NAME / PHONE INPUT */}
                <div className="space-y-1 group">
                  <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider block">
                    Full Name / Phone Number (Optional)
                  </label>
                  <div className="flex items-center gap-3 border-b-2 border-stone-200 focus-within:border-[#d8611b] transition-colors py-2">
                    <User className="w-5 h-5 text-stone-400 group-focus-within:text-[#d8611b] transition-colors flex-shrink-0" />
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Enter full name or phone number"
                      className="w-full bg-transparent text-stone-900 text-sm font-medium focus:outline-none placeholder:text-stone-300"
                    />
                  </div>
                </div>

                {/* REGISTER PHONE INPUT */}
                <div className="space-y-1 group">
                  <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider block">
                    Phone Number (MoMo) *
                  </label>
                  <div className="flex items-center gap-3 border-b-2 border-stone-200 focus-within:border-[#d8611b] transition-colors py-2">
                    <Phone className="w-5 h-5 text-[#d8611b] flex-shrink-0" />
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+250 788 000 000"
                      required
                      className="w-full bg-transparent text-stone-900 text-sm font-medium focus:outline-none placeholder:text-stone-300"
                    />
                  </div>
                </div>

                {/* REGISTER PASSWORD INPUT */}
                <div className="space-y-1 group pt-1">
                  <label className="text-xs font-semibold text-[#6b7280] uppercase tracking-wider block">
                    Password *
                  </label>
                  <div className="flex items-center gap-3 border-b-2 border-stone-200 focus-within:border-[#d8611b] transition-colors py-2">
                    <Lock className="w-5 h-5 text-stone-400 group-focus-within:text-[#d8611b] transition-colors flex-shrink-0" />
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Create a secure password"
                      required
                      className="w-full bg-transparent text-stone-900 text-sm font-medium focus:outline-none placeholder:text-stone-300"
                    />
                  </div>
                </div>

                {/* SUBMIT BUTTON */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3.5 bg-[#d8611b] hover:bg-[#b84c0f] text-white font-extrabold text-sm uppercase tracking-widest rounded-full shadow-lg shadow-orange-500/20 transition-all duration-200 mt-6 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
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
    </div>
  );
};
