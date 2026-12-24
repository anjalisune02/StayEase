import React, { useState } from 'react';
import { Award, Info, Sparkles } from 'lucide-react';

interface StayEaseScoreBadgeProps {
  score: number;
  summary?: string;
  size?: 'sm' | 'md' | 'lg';
  showSummary?: boolean;
}

export const StayEaseScoreBadge: React.FC<StayEaseScoreBadgeProps> = ({
  score,
  summary,
  size = 'md',
  showSummary = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Determine color theme based on score
  let badgeColors = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let iconColor = 'text-emerald-600';
  if (score >= 90) {
    badgeColors = 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white border-transparent shadow-sm';
    iconColor = 'text-amber-300';
  } else if (score >= 80) {
    badgeColors = 'bg-blue-50 text-blue-800 border-blue-200';
    iconColor = 'text-blue-600';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-semibold gap-1',
    md: 'text-sm px-2.5 py-1 font-bold gap-1.5',
    lg: 'text-base px-3.5 py-1.5 font-extrabold gap-2',
  };

  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`inline-flex items-center rounded-lg border cursor-pointer transition-transform hover:scale-105 ${badgeColors} ${sizeClasses[size]}`}
      >
        <Sparkles className={`w-3.5 h-3.5 ${iconColor}`} />
        <span>StayEase {score}</span>
        <span className="text-[10px] opacity-80">/100</span>
      </div>

      {showSummary && summary && (
        <p className="text-xs text-slate-600 mt-1 italic leading-tight">
          "{summary}"
        </p>
      )}

      {/* Tooltip on hover */}
      {isHovered && summary && (
        <div className="absolute left-0 top-full mt-2 z-30 w-72 p-3 bg-slate-900 text-white rounded-xl shadow-2xl text-xs space-y-1.5 pointer-events-none border border-slate-700">
          <div className="flex items-center gap-1.5 font-bold text-emerald-400">
            <Award className="w-4 h-4" />
            <span>StayEase Intelligent Ranking</span>
          </div>
          <p className="text-slate-300 leading-relaxed font-normal">
            {summary}
          </p>
          <div className="pt-1 text-[10px] text-slate-400 border-t border-slate-800 flex items-center gap-1">
            <Info className="w-3 h-3 text-emerald-400" />
            <span>Analyzed from ratings, price value, verified stays & location.</span>
          </div>
        </div>
      )}
    </div>
  );
};
