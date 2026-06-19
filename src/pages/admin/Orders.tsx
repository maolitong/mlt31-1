
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { formatCurrency, formatDate, cycleLabel } from '@/utils/format';
import type { Order, Paginated, Tier, OrderStatus } from '@shared/types';
import { Search, Download, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState<Paginated<Order> | null>(null);
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [tierId, setTierId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const load = () => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (tierId) params.set('tierId', tierId);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    params.set('page', String(page));
    params.set('pageSize', String(pageSize));
    api<Paginated<Order>>(`/api/admin/orders?${params.toString()}`).then(setOrders).catch(() => {});
  };

  useEffect(() => {
    api<Tier[]>('/api/admin/tiers').then(setTiers).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [page, status, tierId, from, to]);

  const handleExport = (type: 'orders' | 'sponsors') => {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (tierId) params.set('tierId', tierId);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    params.set('type', type);
    const token = localStorage.getItem('admin_token');
    const a = document.createElement('a');
    a.href = `/api/admin/orders/export?${params.toString()}`;
    if (token) a.dataset.token = token;
    fetch(a.href, { headers: { Authorization: `Bearer ${token || ''}` } })
      .then(res => res.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${type}-${Date.now()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
      });
  };

  const statusBadge = (s: OrderStatus) => {
    const map: Record<OrderStatus, string> = {
      pending: 'bg-amber-100 text-amber-700',
      paid: 'bg-emerald-100 text-emerald-700',
      failed: 'bg-red-100 text-red-700',
      refunded: 'bg-warmgray-200 text-warmgray-600',
    };
    const label: Record<OrderStatus, string> = {
      pending: '待支付', paid: '已支付', failed: '失败', refunded: '已退款',
    };
    return <span className={`badge ${map[s]}`}>{label[s]}</span>;
  };

  const totalPages = orders ? Math.ceil(orders.total / pageSize) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">订单管理</h1>
          <p className="text-warmgray-500">查看和导出所有赞助订单</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport('orders')} className="btn-secondary">
            <Download size={16} /> 导出订单 CSV
          </button>
          <button onClick={() => handleExport('sponsors')} className="btn-secondary">
            <Download size={16} /> 导出赞助者 CSV
          </button>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center gap-3 flex-wrap">
          <Filter size={18} className="text-warmgray-500" />
          <select value={status} onChange={e => { setStatus(e.target.value as any); setPage(1); }} className="input-field !py-2 !w-40">
            <option value="">全部状态</option>
            <option value="pending">待支付</option>
            <option value="paid">已支付</option>
            <option value="failed">失败</option>
            <option value="refunded">已退款</option>
          </select>
          <select value={tierId} onChange={e => { setTierId(e.target.value); setPage(1); }} className="input-field !py-2 !w-40">
            <option value="">全部档位</option>
            {tiers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <input type="date" value={from} onChange={e => { setFrom(e.target.value); setPage(1); }} className="input-field !py-2 !w-40" />
          <span className="text-warmgray-400">至</span>
          <input type="date" value={to} onChange={e => { setTo(e.target.value); setPage(1); }} className="input-field !py-2 !w-40" />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-cream-50 border-b border-cream-200">
              <tr>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">订单号</th>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">赞助者</th>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">档位</th>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">金额</th>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">状态</th>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">支付时间</th>
                <th className="text-left px-5 py-3 font-medium text-warmgray-600">创建时间</th>
              </tr>
            </thead>
            <tbody>
              {orders?.items.map(o => (
                <tr key={o.id} className="border-b border-cream-100 hover:bg-cream-50/50">
                  <td className="px-5 py-3 font-mono text-xs text-forest-600">{o.orderNo}</td>
                  <td className="px-5 py-3">
                    {o.isAnonymous ? (
                      <span className="text-warmgray-500">匿名</span>
                    ) : (
                      <span className="text-forest-700 font-medium">{o.displayName}</span>
                    )}
                    {o.email && <div className="text-xs text-warmgray-400">{o.email}</div>}
                  </td>
                  <td className="px-5 py-3 text-warmgray-600">
                    {tiers.find(t => t.id === o.tierId)?.name || '自定义金额'}
                    <span className="text-xs text-warmgray-400 ml-1">{cycleLabel(o.cycle)}</span>
                  </td>
                  <td className="px-5 py-3 font-semibold text-brand-600">{formatCurrency(o.amount)}</td>
                  <td className="px-5 py-3">{statusBadge(o.status)}</td>
                  <td className="px-5 py-3 text-warmgray-500 text-xs">{formatDate(o.paidAt)}</td>
                  <td className="px-5 py-3 text-warmgray-500 text-xs">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
              {(!orders || orders.items.length === 0) && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-warmgray-500">暂无订单数据</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {orders && orders.total > pageSize && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-cream-200">
            <p className="text-sm text-warmgray-500">
              共 {orders.total} 条，第 {page} / {totalPages} 页
            </p>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-2 rounded-lg text-warmgray-500 hover:bg-cream-100 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="px-3 py-1.5 text-sm font-medium text-forest-700">{page}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="p-2 rounded-lg text-warmgray-500 hover:bg-cream-100 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
