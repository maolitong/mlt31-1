
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { formatDate } from '@/utils/format';
import type { ApiKeyRecord } from '@shared/types';
import { Plus, Trash2, KeyRound, Copy, Check, AlertTriangle } from 'lucide-react';

interface CreatedKey extends ApiKeyRecord {
  plainKey?: string;
}

export default function ApiKeys() {
  const [keys, setKeys] = useState<CreatedKey[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = () => api<ApiKeyRecord[]>('/api/admin/api-keys').then(setKeys).catch(() => {});
  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api<CreatedKey>('/api/admin/api-keys', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    setNewKey(res.plainKey || null);
    setName('');
    setModalOpen(false);
    load();
  };

  const handleDelete = async (id: string, keyName: string) => {
    if (!confirm(`确定删除 API Key "${keyName}" 吗？此操作不可撤销。`)) return;
    await api(`/api/admin/api-keys/${id}`, { method: 'DELETE' });
    load();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">API Keys</h1>
          <p className="text-warmgray-500">管理用于读取公开数据的 API 密钥</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus size={16} /> 新增 Key
        </button>
      </div>

      {newKey && (
        <div className="card p-5 border-brand-300 bg-brand-50/50">
          <div className="flex items-start gap-3">
            <AlertTriangle size={20} className="text-brand-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-forest-700 mb-2">请保存好你的 API Key</h3>
              <p className="text-sm text-warmgray-600 mb-3">出于安全原因，Key 明文只会显示这一次，之后无法再查看。</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-4 py-3 rounded-xl2 bg-white border border-cream-300 font-mono text-sm text-forest-700 break-all">
                  {newKey}
                </code>
                <button onClick={() => handleCopy(newKey)} className="btn-secondary !px-4 !py-3" title="复制">
                  {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                </button>
              </div>
              <button onClick={() => setNewKey(null)} className="mt-3 text-sm text-warmgray-500 hover:text-forest-600">
                我已保存，关闭提示
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-cream-50 border-b border-cream-200">
            <tr>
              <th className="text-left px-5 py-3 font-medium text-warmgray-600">名称</th>
              <th className="text-left px-5 py-3 font-medium text-warmgray-600">Key 前缀</th>
              <th className="text-left px-5 py-3 font-medium text-warmgray-600">最后使用</th>
              <th className="text-left px-5 py-3 font-medium text-warmgray-600">创建时间</th>
              <th className="text-right px-5 py-3 font-medium text-warmgray-600">操作</th>
            </tr>
          </thead>
          <tbody>
            {keys.map(k => (
              <tr key={k.id} className="border-b border-cream-100 hover:bg-cream-50/50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-forest-100 text-forest-600">
                      <KeyRound size={14} />
                    </div>
                    <span className="font-medium text-forest-700">{k.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <code className="px-2 py-1 rounded-lg bg-cream-100 font-mono text-xs text-warmgray-600">{k.keyPrefix}...</code>
                </td>
                <td className="px-5 py-3 text-warmgray-500 text-xs">
                  {k.lastUsedAt ? formatDate(k.lastUsedAt) : '从未使用'}
                </td>
                <td className="px-5 py-3 text-warmgray-500 text-xs">{formatDate(k.createdAt)}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    onClick={() => handleDelete(k.id, k.name)}
                    className="btn-ghost !py-1.5 !px-2 text-red-500 hover:!text-red-600 hover:!bg-red-50"
                    title="删除"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {keys.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-warmgray-500">
                  暂无 API Key，点击上方按钮创建
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card p-6">
        <h3 className="font-display text-lg font-semibold text-forest-700 mb-3">使用方式</h3>
        <div className="space-y-3 text-sm">
          <p className="text-warmgray-600">在 HTTP 请求头中携带 <code className="px-1.5 py-0.5 rounded bg-cream-100 font-mono text-forest-700">X-API-Key</code>：</p>
          <pre className="p-4 rounded-xl2 bg-forest-900 text-cream-100 overflow-x-auto text-xs">
{`curl -H "X-API-Key: spsk_your_key_here" \\
  https://your-domain.com/api/public/stats`}
          </pre>
          <p className="text-warmgray-500 text-xs">
            可用端点：<code className="px-1 rounded bg-cream-100">/api/public/stats</code>、
            <code className="px-1 rounded bg-cream-100">/api/public/tiers</code>、
            <code className="px-1 rounded bg-cream-100">/api/public/sponsors</code>
          </p>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <form onSubmit={handleCreate} className="card p-7 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h2 className="font-display text-xl font-bold text-forest-700 mb-5">新增 API Key</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-forest-600 mb-1.5">Key 名称</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-field"
                  placeholder="例如：前端展示、数据分析..."
                  autoFocus
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">取消</button>
              <button type="submit" className="btn-primary flex-1">创建</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
