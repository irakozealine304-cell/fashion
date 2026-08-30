import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Truck, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import Swal from 'sweetalert2';

export const DriverLogin: React.FC = () => {
  const { login, setActiveView } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Assuming driver login is via email and generic password for prototype
      // Or checking against drivers list
      const success = await login(email, password);
      
      if (success) {
        // Will automatically redirect due to App.tsx logic if role is driver
        // For prototype, if role isn't natively supported by auth mock, we might need a workaround,
        // but `login` from StoreContext should handle setting currentUser.
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Access Denied',
          text: 'Invalid driver credentials. Please contact dispatch if you forgot your password.',
          confirmButtonColor: '#000',
          customClass: { popup: 'rounded-2xl font-sans' }
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col items-center justify-center p-4 selection:bg-black selection:text-white relative overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-[#ea580c]/5 skew-y-6 transform origin-top-left"></div>
        <div className="absolute bottom-0 right-0 w-3/4 h-1/2 bg-stone-200/50 -skew-y-6 transform origin-bottom-right"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-xl mb-4 border border-stone-200">
            <Truck className="w-8 h-8 text-[#ea580c]" />
          </div>
          <h1 className="text-3xl font-black text-stone-900 tracking-tight">SANI Fleet</h1>
          <p className="text-sm font-semibold text-stone-500 tracking-widest uppercase mt-2">Driver Operations Portal</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-stone-200/50">
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Driver Email</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="driver@sanifashion.rw"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm font-bold text-stone-900 focus:outline-none focus:border-[#ea580c] focus:ring-1 focus:ring-[#ea580c] transition-all placeholder:font-normal placeholder:text-stone-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-700 uppercase tracking-widest flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Security Pin / Password</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm font-bold text-stone-900 focus:outline-none focus:border-[#ea580c] focus:ring-1 focus:ring-[#ea580c] transition-all placeholder:text-stone-400 tracking-widest"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-[#ea580c] hover:bg-[#c2410c] text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed group"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Access Portal</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
          
          <div className="bg-stone-50 border-t border-stone-100 p-4 flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-widest">End-to-End Encrypted Access</span>
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <button 
            onClick={() => setActiveView('home')}
            className="text-xs font-bold text-stone-400 hover:text-stone-700 transition-colors cursor-pointer"
          >
            ← Return to Main Site
          </button>
        </div>
      </div>
    </div>
  );
};
