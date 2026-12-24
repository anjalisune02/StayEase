import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-200 rounded ${className}`} />
);

export const HotelCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm p-4 space-y-4">
    <Skeleton className="h-56 w-full rounded-xl" />
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <Skeleton className="h-6 w-3/5" />
        <Skeleton className="h-6 w-1/5" />
      </div>
      <Skeleton className="h-4 w-2/5" />
    </div>
    <div className="flex gap-2">
      <Skeleton className="h-6 w-16 rounded-full" />
      <Skeleton className="h-6 w-20 rounded-full" />
      <Skeleton className="h-6 w-16 rounded-full" />
    </div>
    <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
      <Skeleton className="h-7 w-24" />
      <Skeleton className="h-9 w-28 rounded-lg" />
    </div>
  </div>
);
