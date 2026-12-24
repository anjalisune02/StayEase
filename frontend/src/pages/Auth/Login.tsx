import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, Lock, Mail, ArrowRight, UserCheck, KeyRound } from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../utils/toast';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');

  const { login } = useAuth();
  const { success, error } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.data.accessToken, data.data.user);
      success(`Welcome back, ${data.data.user.name}!`);

      if (redirectTarget === 'checkout') {
        const savedIntent = sessionStorage.getItem('bookingIntent');
        if (savedIntent) {
          const intent = JSON.parse(savedIntent);
          sessionStorage.removeItem('bookingIntent');
          navigate(
            `/checkout?hotelId=${intent.hotelId}&roomId=${intent.roomId}&checkIn=${intent.checkIn}&checkOut=${intent.checkOut}&rooms=${intent.roomsCount}&adults=${intent.adultsCount}`
          );
          return;
        }
      }

      if (data.data.user.role === 'ADMIN') {
        navigate('/admin');
      } else if (data.data.user.role === 'OWNER') {
        navigate('/owner');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
  };

  return (
    <div className="page-enter flex min-h-[80vh] items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200 bg-[#fffdf8] shadow-[0_30px_80px_-50px_rgba(21,89,80,0.45)] lg:grid-cols-[1.05fr_0.95fr]">
        <div className="relative hidden min-h-[680px] overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=85"
            alt="Elegant resort interior"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-amber-200">A considered stay</p>
            <p className="mt-2 max-w-sm font-display text-3xl leading-tight">Arrive well. Travel beautifully.</p>
          </div>
        </div>
        <div className="w-full space-y-6 p-6 sm:p-8 lg:p-10">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-900 font-black text-xl">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <span>StayEase</span>
          </Link>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Sign In to Your Account</h2>
          <p className="text-xs text-slate-500 font-medium">
            Access reservations, wishlist, or host dashboard
          </p>
        </div>

        {/* Demo Accounts Quick-Login Bar */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block text-center">
            Demo database account (one click)
          </span>
          <p className="text-[11px] text-slate-600 text-center">
            Seeded only in the dedicated demo database. Password: <span className="font-bold">Password123!</span>
          </p>
          <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => fillDemoAccount('demo.traveler@stayease.demo')}
              className="p-1.5 bg-white hover:bg-emerald-50 hover:text-emerald-700 rounded-lg border border-slate-200 transition-colors shadow-2xs text-center truncate"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount('demo.host@stayease.demo')}
              className="p-1.5 bg-white hover:bg-emerald-50 hover:text-emerald-700 rounded-lg border border-slate-200 transition-colors shadow-2xs text-center truncate"
            >
              Owner
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-500 font-medium">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-emerald-600 hover:underline">
            Create an Account
          </Link>
        </p>
          </div>
        </div>
      </div>
    </div>
  );
};
