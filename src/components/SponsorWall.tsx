
import type { Sponsor } from '@shared/types';
import Avatar from './Avatar';
import { formatCurrency, formatRelative } from '@/utils/format';
import { Heart } from 'lucide-react';

interface Props {
  sponsors: Sponsor[];
  loading?: boolean;
}

export default function SponsorWall({ sponsors, loading }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card p-5 animate-pulse">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-cream-200" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 bg-cream-200 rounded" />
                <div className="h-3 w-16 bg-cream-100 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sponsors.length === 0) {
    return (
      <div className="card p-12 text-center">
        <Heart size={40} className="mx-auto text-brand-300 mb-3" />
        <p className="text-warmgray-500">暂无赞助记录，成为第一位赞助者吧！</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {sponsors.map((s, i) => (
        <div
          key={s.id}
          className="card p-5 animate-fade-in-up"
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <div className="flex gap-4">
            <Avatar name={s.displayName} isAnonymous={s.isAnonymous} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-forest-700 truncate">
                  {s.isAnonymous ? '匿名赞助者' : s.displayName}
                </p>
                <span className="badge bg-brand-50 text-brand-600">
                  {formatCurrency(s.amount)}
                </span>
              </div>
              <p className="text-xs text-warmgray-500 mt-1">{formatRelative(s.createdAt)}</p>
              {s.message && s.messageStatus !== 'pending' && (
                <p className="mt-3 text-sm text-forest-600 leading-relaxed italic border-l-2 border-brand-200 pl-3">
                  "{s.message}"
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
