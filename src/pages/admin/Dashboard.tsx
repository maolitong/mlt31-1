
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { formatCurrency } from '@/utils/format';
import type { DashboardStats } from '@shared/types';
import Avatar from '@/components/Avatar';
import { Wallet, TrendingUp, Users, Target } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api<DashboardStats>('/api/admin/stats').then(setStats).catch(() => {});
  }, []);

  const cards = stats ? [
    { label: '本月收入', value: formatCurrency(stats.monthlyRevenue), icon: Wallet, color: 'from-brand-400 to-brand-600' },
    { label: '累计收入', value: formatCurrency(stats.totalRevenue), icon: TrendingUp, color: 'from-forest-400 to-forest-600' },
    { label: '赞助人数', value: stats.sponsorCount.toString(), icon: Users, color: 'from-forest-400 to-forest-600' },
    { label: '目标进度', value: `${stats.monthlyGoalProgress}%`, icon: Target, color: 'from-brand-400 to-brand-600' },
  ] : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">仪表盘</h1>
        <p className="text-warmgray-500">查看赞助数据与最近动态</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-6">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${color} text-white`}>
                <Icon size={20} />
              </div>
            </div>
            <p className="text-sm text-warmgray-500 mb-1">{label}</p>
            <p className="font-display text-2xl font-bold text-forest-700">{value}</p>
          </div>
        ))}
        {!stats && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card p-6 animate-pulse">
            <div className="w-10 h-10 rounded-xl bg-cream-200 mb-4" />
            <div className="h-4 w-20 bg-cream-200 rounded mb-2" />
            <div className="h-7 w-28 bg-cream-200 rounded" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-forest-700 mb-5">近 30 天收入趋势</h2>
          {stats && stats.revenueTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE7D8" vertical={false} />
                <XAxis dataKey="date" stroke="#8B8680" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#8B8680" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `¥${(v/100).toFixed(0)}`} />
                <Tooltip
                  formatter={(v: number) => formatCurrency(v)}
                  labelFormatter={(l) => `日期: ${l}`}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2D4BA', background: '#fff' }}
                />
                <Bar dataKey="amount" fill="#FF6B35" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-warmgray-500">暂无数据</div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-semibold text-forest-700 mb-5">最近赞助</h2>
          <div className="space-y-4">
            {stats?.recentSponsors.slice(0, 6).map(s => (
              <div key={s.id} className="flex items-center gap-3">
                <Avatar name={s.displayName} isAnonymous={s.isAnonymous} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-forest-700 truncate">
                    {s.isAnonymous ? '匿名赞助者' : s.displayName}
                  </p>
                  <p className="text-xs text-warmgray-500">{new Date(s.createdAt).toLocaleDateString('zh-CN')}</p>
                </div>
                <span className="text-sm font-semibold text-brand-500">{formatCurrency(s.amount)}</span>
              </div>
            ))}
            {(!stats || stats.recentSponsors.length === 0) && (
              <p className="text-center text-warmgray-500 py-8 text-sm">暂无赞助记录</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
