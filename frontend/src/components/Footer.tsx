import React from 'react';
import { Compass, ShieldCheck, Heart, Award, CreditCard, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-slate-900 bg-slate-950 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5 text-white">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tight">StayEase</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              India's premier verified hotel reservation platform powered by the proprietary StayEase Score algorithm.
            </p>
            <div className="flex items-center gap-3 text-xs text-emerald-400 font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>AI Smart Search Enabled</span>
            </div>
          </div>

          {/* Destinations */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-4">
              Top Destinations
            </h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/search?city=Pune" className="hover:text-emerald-400 transition-colors">Pune Hotels</Link></li>
              <li><Link to="/search?city=Mumbai" className="hover:text-emerald-400 transition-colors">Mumbai Luxury Stays</Link></li>
              <li><Link to="/search?city=Goa" className="hover:text-emerald-400 transition-colors">Goa Beach Resorts</Link></li>
              <li><Link to="/search?city=Bengaluru" className="hover:text-emerald-400 transition-colors">Bengaluru Business Suites</Link></li>
              <li><Link to="/search?city=Jaipur" className="hover:text-emerald-400 transition-colors">Jaipur Heritage Palaces</Link></li>
              <li><Link to="/search?city=Udaipur" className="hover:text-emerald-400 transition-colors">Udaipur Lake Mansions</Link></li>
            </ul>
          </div>

          {/* Platform Pillars */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-4">
              Why StayEase
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-emerald-400" />
                <span>StayEase Score Algorithm</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Verified Guest Reviews</span>
              </li>
              <li className="flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                <span>Secure Payments & Instant Refunds</span>
              </li>
              <li className="flex items-center gap-2">
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span>Zero Hidden Fees</span>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-4">
              Partner Portals
            </h4>
            <div className="space-y-3 text-xs">
              <p className="text-slate-400">
                Are you a luxury hotel or heritage resort owner in India?
              </p>
              <Link
                to="/register"
                className="inline-block px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-sm"
              >
                List Your Hotel
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 StayEase Hospitality Technologies Ltd. All rights reserved.</p>
          <div className="flex gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Guarantee</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
