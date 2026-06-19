
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { formatCurrency, cycleLabel } from '@/utils/format';
import type { Tier, TierCycle, Currency } from '@shared/types';
import { Plus, Edit2, Trash2, Sparkles, Power } from 'lucide-react';

interface FormData {
  name: string;
  description: string;
  price: number;
  currency: Currency;
  cycle: TierCycle;
  benefits: string[];
  isRecommended: boolean;
  isActive: boolean;
  sortOrder: number;
}

const emptyForm: FormData = {
  name: '', description: '', price: 0, currency: 'CNY', cycle: 'one_time',
  benefits: [], isRecommended: false, isActive: true, sortOrder: 0,
};

export default function Tiers() {
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Tier | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [benefitInput, setBenefitInput] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const load = () => api<Tier[]>('/api/admin/tiers').then(setTiers).catch(() => {});
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setBenefitInput(''); setNotice(null); setModalOpen(true); };
  const openEdit = (t: Tier) => {
    setEditing(t);
    setForm({
      name: t.name, description: t.description, price: t.price / 100,
      currency: t.currency, cycle: t.cycle, benefits: [...t.benefits],
      isRecommended: t.isRecommended, isActive: t.isActive, sortOrder: t.sortOrder,
    });
    setBenefitInput('');
    setNotice(null);
    setModalOpen(true);
  };

  const addBenefit = () => {
    const b = benefitInput.trim();
    if (!b) return;
    setForm({ ...form, benefits: [...form.benefits, b] });
    setBenefitInput('');
  };

  const removeBenefit = (i: number) => {
    setForm({ ...form, benefits: form.benefits.filter((_, j) => j !== i) });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, price: Math.round(form.price * 100), benefits: form.benefits };
    try {
      if (editing) {
        const res = await api<any>(`/api/admin/tiers/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        if (res.notice) setNotice(res.notice);
      } else {
        await api('/api/admin/tiers', { method: 'POST', body: JSON.stringify(payload) });
      }
      load();
      if (!editing) setModalOpen(false);
    } catch (err: any) {
      setNotice(err.message || '保存失败');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此档位吗？')) return;
    await api(`/api/admin/tiers/${id}`, { method: 'DELETE' });
    load();
  };

  const toggleActive = async (t: Tier) => {
    await api(`/api/admin/tiers/${t.id}`, { method: 'PUT', body: JSON.stringify({ isActive: !t.isActive }) });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">档位配置</h1>
          <p className="text-warmgray-500">管理赞助档位与权益</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> 新增档位
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {tiers.map(t => (
          <div key={t.id} className={`card p-6 ${!t.isActive ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display text-lg font-semibold text-forest-700">{t.name}</h3>
                {t.isRecommended && (
                  <span className="badge bg-brand-100 text-brand-600"><Sparkles size={12} /> 推荐</span>
                )}
                {!t.isActive && <span className="badge bg-warmgray-400/20 text-warmgray-600">已停用</span>}
              </div>
            </div>
            <p className="text-sm text-warmgray-500 mb-4 min-h-[40px]">{t.description || '—'}</p>
            <div className="mb-4">
              <span className="font-display text-3xl font-bold text-forest-700">{formatCurrency(t.price)}</span>
              <span className="text-warmgray-500 ml-1">{cycleLabel(t.cycle)}</span>
            </div>
            {t.benefits.length > 0 && (
              <ul className="mb-5 space-y-1.5">
                {t.benefits.slice(0, 4).map((b, i) => (
                  <li key={i} className="text-sm text-forest-600">• {b}</li>
                ))}
                {t.benefits.length > 4 && <li className="text-sm text-warmgray-500">+{t.benefits.length - 4} 更多权益</li>}
              </ul>
            )}
            <div className="flex items-center gap-2 pt-4 border-t border-cream-200">
              <button onClick={() => openEdit(t)} className="btn-ghost flex-1">
                <Edit2 size={14} /> 编辑
              </button>
              <button onClick={() => toggleActive(t)} className="btn-ghost" title={t.isActive ? '停用' : '启用'}>
                <Power size={14} />
              </button>
              <button onClick={() => handleDelete(t.id)} className="btn-ghost text-red-500 hover:!text-red-600 hover:!bg-red-50">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        {tiers.length === 0 && (
          <div className="card p-12 text-center col-span-full text-warmgray-500">暂无档位，点击上方按钮创建</div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="card p-7 w-full max-w-lg max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
            <h2 className="font-display text-xl font-bold text-forest-700 mb-5">{editing ? '编辑档位' : '新增档位'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest-600 mb-1.5">档位名称</label>
                <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-600 mb-1.5">描述</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field resize-none h-20" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-forest-600 mb-1.5">价格（元）</label>
                  <input type="number" min={0} step={0.01} required value={form.price} onChange={e => setForm({ ...form, price: parseFloat(e.target.value || '0') })} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-forest-600 mb-1.5">周期</label>
                  <select value={form.cycle} onChange={e => setForm({ ...form, cycle: e.target.value as TierCycle })} className="input-field">
                    <option value="one_time">一次性</option>
                    <option value="monthly">月度</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-forest-600 mb-1.5">权益列表</label>
                <div className="flex gap-2 mb-2">
                  <input type="text" value={benefitInput} onChange={e => setBenefitInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addBenefit(); } }} className="input-field flex-1" placeholder="输入权益后回车添加" />
                  <button type="button" onClick={addBenefit} className="btn-secondary">添加</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.benefits.map((b, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-100 text-forest-600 text-sm">
                      {b}
                      <button type="button" onClick={() => removeBenefit(i)} className="text-warmgray-500 hover:text-red-500">×</button>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-sm text-forest-600">
                  <input type="checkbox" checked={form.isRecommended} onChange={e => setForm({ ...form, isRecommended: e.target.checked })} className="rounded border-cream-300 text-brand-500" />
                  标记为推荐
                </label>
                <label className="flex items-center gap-2 text-sm text-forest-600">
                  <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="rounded border-cream-300 text-brand-500" />
                  启用
                </label>
              </div>
              {notice && (
                <div className="p-3 rounded-xl2 bg-amber-50 text-amber-700 text-sm">{notice}</div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">取消</button>
              <button type="submit" className="btn-primary flex-1">保存</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
