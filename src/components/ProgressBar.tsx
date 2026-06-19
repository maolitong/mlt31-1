
import { useEffect, useState } from 'react';
import type { Progress } from '@shared/types';
import { formatCurrency } from '@/utils/format';
import { Target, TrendingUp, Users } from 'lucide-react';

interface Props {
  progress: Progress;
}

export default function ProgressBar({ progress }: Props) {
  const [displayPct, setDisplayPct] = useState(0);
  const pct = progress.targetAmount > 0
    ? Math.min(100, Math.round((progress.currentAmount / progress.targetAmount) * 100))
    : 0;

  useEffect(() => {
    const t = setTimeout(() => setDisplayPct(pct), 200);
    return () => clearTimeout(t);
  }, [pct]);

  const daysLeft = Math.max(0, Math.ceil(
    (new Date(progress.periodEnd).getTime() - Date.now()) / (24 * 60 * 60 * 1000),
  ));

  return (
    <div className="card p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-diagonal-stripes opacity-60 pointer-events-none" />
      <div className="relative">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-brand-50 text-brand-500">
              <Target size={24} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-semibold text-forest-600">本月赞助目标</h2>
              <p className="text-sm text-warmgray-500 mt-1">距离目标结束还剩 {daysLeft} 天</p>
            </div>
          </div>
          <div className="text-right">
            <div className="badge bg-brand-100 text-brand-600 animate-pulse-slow">
              <TrendingUp size={14} />
              {displayPct}%
            </div>
          </div>
        </div>

        <div className="mb-5">
          <div className="h-4 w-full rounded-full bg-cream-200 overflow-hidden relative">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-400 via-brand-500 to-brand-600 transition-all duration-[1500ms] ease-out relative"
              style={{ width: `${displayPct}%` }}
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse-slow" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-warmgray-500 mb-1">已筹金额</p>
            <p className="font-display text-2xl font-semibold text-forest-600">
              {formatCurrency(progress.currentAmount, progress.currency)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-warmgray-500 mb-1">目标金额</p>
            <p className="font-display text-2xl font-semibold text-warmgray-600">
              {formatCurrency(progress.targetAmount, progress.currency)}
            </p>
          </div>
          <div className="flex items-end gap-2">
            <div className="p-2 rounded-xl bg-forest-50 text-forest-500">
              <Users size={18} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-warmgray-500 mb-1">赞助人数</p>
              <p className="font-display text-2xl font-semibold text-forest-600">{progress.sponsorCount}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
