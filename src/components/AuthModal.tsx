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
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+250 78');
  const [regPassword, setRegPassword] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regProvince, setRegProvince] = useState('Kigali City');
  const [regDistrict, setRegDistrict] = useState('Gasabo');
  const [regSector, setRegSector] = useState('Kimihurura');

  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Email Required',
        text: 'Please enter your account email address.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    setIsLoading(true);
    const success = await login(loginEmail, loginPassword);
    setIsLoading(false);

    if (success) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPhone.trim()) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please provide your full name, email, and reachable phone number.',
        confirmButtonColor: '#000000'
      });
      return;
    }

    setIsLoading(true);
    const success = await register({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword || '123456',
      address: regAddress,
      province: regProvince,
      district: regDistrict,
      sector: regSector
    });
    setIsLoading(false);

    if (success) {
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  const handleQuickLogin = (email: string) => {
    setLoginEmail(email);
    setLoginPassword('123456');
    login(email, '123456').then((ok) => {
      if (ok) {
        onClose();
        if (onSuccess) onSuccess();
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-none sm:rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden">
        {/* TOP ACCENT BAR */}
        <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h3 className="font-serif-luxury text-base font-semibold tracking-wider uppercase">
              SANI ATELIER CLIENT ACCESS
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
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-3.5 text-center transition-all ${
              mode === 'register'
                ? 'bg-white text-black border-b-2 border-black font-extrabold'
                : 'text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 sm:p-8 max-h-[80vh] overflow-y-auto">
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="e.g. aline@example.com"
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
                  <span>AUTHENTICATING...</span>
                ) : (
                  <>
                    <span>SIGN IN TO CONTINUE</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* 1-Click Demo Accounts */}
              <div className="pt-6 border-t border-neutral-200 mt-6">
                <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider mb-2.5 text-center">
                  Quick 1-Click Login:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('irakozealine304@gmail.com')}
                    className="p-2.5 bg-neutral-100 hover:bg-neutral-200 text-left rounded-lg transition-colors"
                  >
                    <p className="text-xs font-bold text-neutral-900">Aline Irakoze</p>
                    <p className="text-[10px] text-neutral-500">Customer Account</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('admin@sanifashion.rw')}
                    className="p-2.5 bg-amber-50 hover:bg-amber-100 text-left rounded-lg transition-colors border border-amber-200"
                  >
                    <p className="text-xs font-bold text-amber-900">Atelier Admin</p>
                    <p className="text-[10px] text-amber-700">Full Portal Access</p>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Marie Claire Uwase"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="marie@gmail.com"
                      required
                      className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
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
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">
                  Primary Delivery Address (Rwanda)
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  <input
                    type="text"
                    value={regProvince}
                    onChange={(e) => setRegProvince(e.target.value)}
                    placeholder="Province/City"
                    className="p-2 bg-neutral-50 border border-neutral-300 text-xs rounded-lg focus:outline-none focus:border-black"
                  />
                  <input
                    type="text"
                    value={regDistrict}
                    onChange={(e) => setRegDistrict(e.target.value)}
                    placeholder="District"
                    className="p-2 bg-neutral-50 border border-neutral-300 text-xs rounded-lg focus:outline-none focus:border-black"
                  />
                  <input
                    type="text"
                    value={regSector}
                    onChange={(e) => setRegSector(e.target.value)}
                    placeholder="Sector"
                    className="p-2 bg-neutral-50 border border-neutral-300 text-xs rounded-lg focus:outline-none focus:border-black"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder="Street, House No., Building (e.g. KG 563 St, Villa 8)"
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 border border-neutral-300 text-xs text-neutral-900 rounded-lg focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-black text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-neutral-800 transition-all rounded-lg shadow-md flex items-center justify-center gap-2 mt-4"
              >
                {isLoading ? (
                  <span>CREATING ACCOUNT...</span>
                ) : (
                  <>
                    <span>REGISTER & CONTINUE</span>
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
