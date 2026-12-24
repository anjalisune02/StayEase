import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Compass,
  Bell,
  Heart,
  User as UserIcon,
  LogOut,
  Building2,
  ShieldCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../api/client';
import { AppNotification } from '../types';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      api
        .get('/notifications')
        .then((res) => setNotifications(res.data.data))
        .catch(() => {});
    }
  }, [user]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#fbfaf7]/95 shadow-[0_10px_34px_-28px_rgba(21,89,80,0.35)] backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-11 h-11 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-md shadow-slate-300 group-hover:rotate-3 group-hover:scale-105 transition-transform">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black tracking-tight text-slate-900 group-hover:text-emerald-600 transition-colors">
                Stay<span className="text-emerald-600">Ease</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                PRO
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium block -mt-0.5">
              Intelligent Hospitality
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          <Link to="/search" className="hover:text-emerald-600 transition-colors">
            Explore Hotels
          </Link>
          <Link to="/search?propertyType=RESORT" className="hover:text-emerald-600 transition-colors">
            Luxury Resorts
          </Link>
          <Link to="/search?propertyType=BOUTIQUE" className="hover:text-emerald-600 transition-colors">
            Heritage & Boutique
          </Link>
          <Link to="/#stayease-score" className="hover:text-emerald-600 transition-colors flex items-center gap-1 text-emerald-700">
            <span>StayEase Score</span>
          </Link>
        </nav>

        {/* Right Section: Actions & User */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Wishlist Link */}
              <Link
                to="/dashboard?tab=wishlist"
                className="p-2.5 rounded-full hover:bg-slate-100 text-slate-600 hover:text-rose-600 transition-colors relative hidden sm:flex items-center justify-center"
                title="Wishlist"
              >
                <Heart className="w-5 h-5" />
              </Link>

              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2.5 rounded-full hover:bg-slate-100 text-slate-600 hover:text-emerald-600 transition-colors relative flex items-center justify-center"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-emerald-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-600" />
                        <span className="font-bold text-sm text-slate-800">Notifications</span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-xs">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 text-xs transition-colors hover:bg-slate-50 ${
                              !n.isRead ? 'bg-emerald-50/50' : ''
                            }`}
                          >
                            <p className="font-bold text-slate-900 mb-0.5">{n.title}</p>
                            <p className="text-slate-600 leading-relaxed">{n.message}</p>
                            <span className="text-[10px] text-slate-400 mt-1 block">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Dropdown */}
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2.5 p-1.5 pl-2.5 rounded-full border border-slate-200 hover:border-emerald-500 bg-white hover:bg-slate-50 transition-all shadow-sm"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs uppercase overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                  <div className="text-left hidden sm:block pr-1">
                    <p className="text-xs font-bold text-slate-900 leading-none truncate max-w-[100px]">
                      {user.name.split(' ')[0]}
                    </p>
                    <span className="text-[10px] font-semibold text-emerald-600 block uppercase tracking-wider">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2">
                    <div className="px-4 py-2.5">
                      <p className="text-xs font-bold text-slate-900">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    </div>

                    <div className="py-1 text-xs font-semibold text-slate-700">
                      <Link
                        to="/dashboard"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 hover:text-emerald-600 transition-colors"
                      >
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span>My Bookings & Stays</span>
                      </Link>
                      <Link
                        to="/dashboard?tab=wishlist"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 hover:text-emerald-600 transition-colors"
                      >
                        <Heart className="w-4 h-4 text-slate-400" />
                        <span>Saved Hotels</span>
                      </Link>
                      <Link
                        to="/dashboard?tab=profile"
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-slate-50 hover:text-emerald-600 transition-colors"
                      >
                        <UserIcon className="w-4 h-4 text-slate-400" />
                        <span>Profile & Settings</span>
                      </Link>
                    </div>

                    {/* Owner Specific Option */}
                    {(user.role === 'OWNER' || user.role === 'ADMIN') && (
                      <div className="py-1 text-xs font-semibold text-slate-700">
                        <Link
                          to="/owner"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2 text-emerald-700 hover:bg-emerald-50 transition-colors"
                        >
                          <Building2 className="w-4 h-4 text-emerald-600" />
                          <span>Owner Analytics Portal</span>
                        </Link>
                      </div>
                    )}

                    {/* Admin Specific Option */}
                    {user.role === 'ADMIN' && (
                      <div className="py-1 text-xs font-semibold text-slate-700">
                        <Link
                          to="/admin"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2 text-indigo-700 hover:bg-indigo-50 transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-indigo-600" />
                          <span>Admin Control Console</span>
                        </Link>
                      </div>
                    )}

                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-emerald-600 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 bg-slate-900 hover:bg-emerald-600 text-white rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-all hover:scale-105"
              >
                Register
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white p-4 space-y-3 font-semibold text-sm">
          <Link
            to="/search"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 hover:text-emerald-600"
          >
            Explore Hotels
          </Link>
          <Link
            to="/search?propertyType=RESORT"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 hover:text-emerald-600"
          >
            Luxury Resorts
          </Link>
          <Link
            to="/search?propertyType=BOUTIQUE"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 hover:text-emerald-600"
          >
            Heritage & Boutique
          </Link>
        </div>
      )}
    </header>
  );
};
