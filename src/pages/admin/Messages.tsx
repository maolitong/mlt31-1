
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { formatCurrency, formatRelative } from '@/utils/format';
import type { Sponsor, Paginated } from '@shared/types';
import Avatar from '@/components/Avatar';
import { Check, X, CheckCheck, RefreshCw } from 'lucide-react';

export default function Messages() {
  const [tab, setTab] = useState<'pending' | 'done'>('pending');
  const [pending, setPending] = useState<Paginated<Sponsor> | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (tab === 'pending') {
      api<Paginated<Sponsor>>('/api/admin/messages/pending?pageSize=50').then(setPending).catch(() => {});
    }
  };

  useEffect(() => { load(); }, [tab]);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const toggleSelectAll = () => {
    if (!pending) return;
    const all = pending.items.every(i => selected.has(i.id));
    if (all) setSelected(new Set());
    else setSelected(new Set(pending.items.map(i => i.id)));
  };

  const handleApprove = async (id: string) => {
    await api(`/api/admin/messages/${id}/approve`, { method: 'POST' });
    setSelected(s => { const n = new Set(s); n.delete(id); return n; });
    load();
  };

  const handleReject = async (id: string) => {
    if (!confirm('确定驳回这条留言吗？')) return;
    await api(`/api/admin/messages/${id}/reject`, { method: 'POST' });
    setSelected(s => { const n = new Set(s); n.delete(id); return n; });
    load();
  };

  const handleBatchApprove = async () => {
    if (selected.size === 0) return;
    setLoading(true);
    try {
      await api('/api/admin/messages/batch-approve', {
        method: 'POST',
        body: JSON.stringify({ ids: Array.from(selected) }),
      });
      setSelected(new Set());
      load();
    } finally {
      setLoading(false);
    }
  };

  const items = pending?.items || [];
  const allSelected = items.length > 0 && items.every(i => selected.has(i.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">留言审核</h1>
        <p className="text-warmgray-500">审核赞助者留言内容</p>
      </div>

      <div className="flex items-center gap-2 border-b border-cream-200">
        {(['pending', 'done'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              tab === t
                ? 'border-brand-500 text-brand-600'
                : 'border-transparent text-warmgray-500 hover:text-forest-600'
            }`}
          >
            {t === 'pending' ? '待审核' : '已处理'}
            {t === 'pending' && pending && pending.total > 0 && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-brand-100 text-brand-600 text-xs">
                {pending.total}
              </span>
            )}
          </button>
        ))}
        <div className="flex-1" />
        {tab === 'pending' && (
          <button onClick={load} className="p-2 rounded-lg text-warmgray-500 hover:bg-cream-100" title="刷新">
            <RefreshCw size={18} />
          </button>
        )}
      </div>

      {tab === 'pending' && (
        <>
          {selected.size > 0 && (
            <div className="card p-4 flex items-center justify-between">
              <p className="text-sm text-forest-600">
                已选择 <span className="font-semibold text-brand-600">{selected.size}</span> 条
              </p>
              <button onClick={handleBatchApprove} disabled={loading} className="btn-primary !py-2 !px-4">
                <CheckCheck size={16} /> 批量通过
              </button>
            </div>
          )}

          {items.length > 0 && (
            <label className="flex items-center gap-2 px-1 text-sm text-warmgray-600 select-none cursor-pointer">
              <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} className="rounded border-cream-300 text-brand-500" />
              全选当前页
            </label>
          )}

          <div className="space-y-3">
            {items.map(s => (
              <div key={s.id} className={`card p-5 transition-colors ${selected.has(s.id) ? 'ring-2 ring-brand-400' : ''}`}>
                <div className="flex items-start gap-4">
                  <label className="mt-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selected.has(s.id)}
                      onChange={() => toggleSelect(s.id)}
                      className="rounded border-cream-300 text-brand-500"
                    />
                  </label>
                  <Avatar name={s.displayName} isAnonymous={s.isAnonymous} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-medium text-forest-700">
                        {s.isAnonymous ? '匿名赞助者' : s.displayName}
                      </span>
                      <span className="text-sm font-semibold text-brand-500">{formatCurrency(s.amount)}</span>
                      <span className="text-xs text-warmgray-400">{formatRelative(s.createdAt)}</span>
                    </div>
                    <div className="p-4 rounded-xl2 bg-cream-50 border border-cream-200">
                      <p className="text-forest-700 whitespace-pre-wrap break-words">{s.message}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(s.id)}
                      className="btn-ghost !py-2 !px-3 text-emerald-600 hover:!bg-emerald-50 hover:!text-emerald-700"
                      title="通过"
                    >
                      <Check size={16} /> 通过
                    </button>
                    <button
                      onClick={() => handleReject(s.id)}
                      className="btn-ghost !py-2 !px-3 text-red-500 hover:!bg-red-50 hover:!text-red-600"
                      title="驳回"
                    >
                      <X size={16} /> 驳回
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {items.length === 0 && (
              <div className="card p-16 text-center">
                <CheckCheck size={48} className="mx-auto text-emerald-400 mb-4" />
                <p className="text-lg font-medium text-forest-600 mb-1">暂无待审核留言</p>
                <p className="text-warmgray-500 text-sm">所有留言已处理完毕</p>
              </div>
            )}
          </div>
        </>
      )}

      {tab === 'done' && (
        <div className="card p-16 text-center">
          <CheckCheck size={48} className="mx-auto text-emerald-400 mb-4" />
          <p className="text-lg font-medium text-forest-600 mb-1">已处理留言</p>
          <p className="text-warmgray-500 text-sm">已通过和已驳回的留言记录（功能占位）</p>
        </div>
      )}
    </div>
  );
}
