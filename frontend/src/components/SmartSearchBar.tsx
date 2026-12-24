import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, MapPin, Calendar, Users } from 'lucide-react';

interface SmartSearchBarProps {
  initialQuery?: string;
  initialCity?: string;
  isCompact?: boolean;
}

export const SmartSearchBar: React.FC<SmartSearchBarProps> = ({
  initialQuery = '',
  initialCity = '',
  isCompact = false,
}) => {
  const navigate = useNavigate();
  const [smartQuery, setSmartQuery] = useState(initialQuery);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');
  const [activeTab, setActiveTab] = useState<'smart' | 'classic'>('smart');

  const popularCities = ['Pune', 'Mumbai', 'Goa', 'Bengaluru', 'Jaipur', 'Udaipur', 'Delhi', 'Nashik', 'Hyderabad', 'Ahmedabad'];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (activeTab === 'smart' && smartQuery.trim()) {
      params.append('smart', smartQuery.trim());
    } else {
      if (selectedCity) params.append('city', selectedCity);
      if (checkIn) params.append('checkIn', checkIn);
      if (checkOut) params.append('checkOut', checkOut);
      if (guests) params.append('guests', guests);
    }

    navigate(`/search?${params.toString()}`);
  };

  const setPresetQuery = (text: string) => {
    setSmartQuery(text);
    navigate(`/search?smart=${encodeURIComponent(text)}`);
  };

  if (isCompact) {
    return (
      <form onSubmit={handleSearch} className="flex items-center gap-2 max-w-xl w-full">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={smartQuery}
            onChange={(e) => setSmartQuery(e.target.value)}
            placeholder="Search destination, hotel name, or e.g. Goa luxury resort under 8k..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-sm font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Find</span>
        </button>
      </form>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-2xl p-4 sm:p-6 border border-slate-100 max-w-4xl mx-auto backdrop-blur-md">
      {/* Mode Switcher */}
      <div className="flex items-center gap-3 mb-4 border-b border-slate-100 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('smart')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'smart'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Smart AI Search</span>
          <span className="text-[10px] bg-emerald-800 text-emerald-200 px-1.5 py-0.2 rounded-full uppercase tracking-wider ml-1">
            Natural
          </span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('classic')}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'classic'
              ? 'bg-slate-900 text-white shadow-md'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Standard Dates & Filters</span>
        </button>
      </div>

      <form onSubmit={handleSearch}>
        {activeTab === 'smart' ? (
          <div className="space-y-3">
            <div className="relative">
              <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-600" />
              <input
                type="text"
                value={smartQuery}
                onChange={(e) => setSmartQuery(e.target.value)}
                placeholder="Type naturally, e.g. 'I need a luxury hotel in Pune under ₹8000 with pool and breakfast'"
                className="w-full pl-12 pr-28 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white text-sm sm:text-base transition-all font-medium"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md shadow-emerald-200 flex items-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>

            {/* Quick Inspiration Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pt-1">
              <span className="font-semibold text-slate-400">Popular prompts:</span>
              <button
                type="button"
                onClick={() => setPresetQuery('Hotel in Pune under ₹4000 with Wi-Fi and breakfast')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors border border-slate-200"
              >
                Pune under ₹4000
              </button>
              <button
                type="button"
                onClick={() => setPresetQuery('Luxury sea view resort in Goa with pool')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors border border-slate-200"
              >
                Goa beach resort
              </button>
              <button
                type="button"
                onClick={() => setPresetQuery('Heritage boutique hotel in Jaipur')}
                className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors border border-slate-200"
              >
                Jaipur heritage palace
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {/* City */}
            <div className="relative">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Destination
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Any City in India</option>
                  {popularCities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Check-In */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Check-In
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Check-Out */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Check-Out
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Guests & Submit */}
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Guests
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="w-full pl-9 pr-2 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests</option>
                    <option value="4">4+ Guests</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="py-2.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-md shadow-emerald-200 flex items-center justify-center transition-all"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
