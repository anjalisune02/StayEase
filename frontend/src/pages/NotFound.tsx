import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, Search } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="page-enter min-h-[70vh] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-amber-200 bg-[#fbf7ed] font-display text-3xl text-amber-800 shadow-lg">
        404
      </div>
      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
        Destination Page Not Found
      </h1>
      <p className="text-xs sm:text-sm text-slate-500 max-w-sm">
        The retreat you're seeking may have been renamed or is temporarily unavailable.
      </p>
      <div className="flex gap-3 pt-2">
        <Link
          to="/"
          className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
        >
          <Home className="w-4 h-4" />
          <span>Return Home</span>
        </Link>
        <Link
          to="/search"
          className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
        >
          <Search className="w-4 h-4" />
          <span>Explore Hotels</span>
        </Link>
      </div>
    </div>
  );
};
