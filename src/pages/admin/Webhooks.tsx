
import { useEffect, useState } from 'react';
import { api } from '@/utils/api';
import { formatDate } from '@/utils/format';
import { Webhook, Copy, Check, ShieldCheck, Info, RefreshCw, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface WebhookLog {
  id: string;
  eventType: string;
  deliveryId: string | null;
  payload: string | null;
  status: number;
  error: string | null;
  createdAt: string;
}

interface WebhookInfo {
  url: string;
  secret: string;
  docs: {
    idempotency: string;
    signature: string;
  };
}

export default function Webhooks() {
  const [info, setInfo] = useState<WebhookInfo | null>(null);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [copied, setCopied] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const load = () => {
    api<WebhookInfo>('/api/admin/webhooks/info').then(setInfo).catch(() => {});
    api<WebhookLog[]>('/api/admin/webhooks/logs').then(setLogs).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const statusBadge = (status: number) => {
    if (status >= 200 && status < 300) {
      return <span className="badge bg-emerald-100 text-emerald-700"><CheckCircle2 size={12} /> {status}</span>;
    }
    return <span className="badge bg-red-100 text-red-700"><AlertCircle size={12} /> {status}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">Webhook 配置</h1>
          <p className="text-warmgray-500">GitHub Sponsors Webhook 同步配置与日志</p>
        </div>
        <button onClick={load} className="btn-secondary" title="刷新">
          <RefreshCw size={16} /> 刷新
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <Webhook size={22} />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-forest-700">接收地址</h3>
              <p className="text-sm text-warmgray-500">在 GitHub Sponsors 中配置此 URL</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-warmgray-500 mb-1.5 uppercase tracking-wide">Webhook URL</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-4 py-3 rounded-xl2 bg-cream-50 border border-cream-200 font-mono text-sm text-forest-700 break-all">
                  {info?.url || '加载中...'}
                </code>
                {info && (
                  <button onClick={() => handleCopy(info.url, 'url')} className="btn-secondary !px-4 !py-3" title="复制">
                    {copied === 'url' ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-warmgray-500 mb-1.5 uppercase tracking-wide">Webhook Secret</label>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-4 py-3 rounded-xl2 bg-cream-50 border border-cream-200 font-mono text-sm text-forest-700 break-all">
                  {info?.secret || '加载中...'}
                </code>
                {info && (
                  <button onClick={() => handleCopy(info.secret, 'secret')} className="btn-secondary !px-4 !py-3" title="复制">
                    {copied === 'secret' ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-warmgray-500 mb-1.5 uppercase tracking-wide">Content type</label>
              <code className="block px-4 py-2 rounded-xl2 bg-cream-50 border border-cream-200 font-mono text-sm text-forest-700">
                application/json
              </code>
            </div>
            <div>
              <label className="block text-xs font-medium text-warmgray-500 mb-1.5 uppercase tracking-wide">需要监听的事件</label>
              <div className="flex flex-wrap gap-2">
                {['sponsorship.created', 'sponsorship.tier_changed', 'sponsorship.cancelled'].map(e => (
                  <span key={e} className="badge bg-forest-100 text-forest-700">{e}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck size={18} className="text-forest-600" />
              <h3 className="font-display text-lg font-semibold text-forest-700">幂等机制</h3>
            </div>
            <p className="text-sm text-warmgray-600 leading-relaxed">
              {info?.docs.idempotency || '加载中...'}
            </p>
            <ul className="mt-3 text-sm text-warmgray-500 space-y-1">
              <li>• 使用请求头 <code className="px-1 rounded bg-cream-100 font-mono text-xs">X-GitHub-Delivery</code> 作为幂等键</li>
              <li>• 首次请求正常处理并记录，后续相同 Delivery ID 直接返回 200</li>
              <li>• 基于 SQLite <code className="px-1 rounded bg-cream-100 font-mono text-xs">INSERT OR IGNORE</code> 原子操作</li>
            </ul>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2 mb-4">
              <Info size={18} className="text-forest-600" />
              <h3 className="font-display text-lg font-semibold text-forest-700">签名校验</h3>
            </div>
            <p className="text-sm text-warmgray-600 leading-relaxed">
              {info?.docs.signature || '加载中...'}
            </p>
            <ul className="mt-3 text-sm text-warmgray-500 space-y-1">
              <li>• 使用请求头 <code className="px-1 rounded bg-cream-100 font-mono text-xs">X-Hub-Signature-256</code></li>
              <li>• 算法：<code className="px-1 rounded bg-cream-100 font-mono text-xs">HMAC-SHA256(secret, rawBody)</code></li>
              <li>• 签名不匹配返回 401 Unauthorized</li>
            </ul>
          </div>

          <div className="card p-6 bg-amber-50/50 border-amber-200">
            <div className="flex items-start gap-3">
              <Clock size={20} className="text-amber-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-amber-800 mb-1">关于档位变更（Grandfathering）</h4>
                <p className="text-sm text-amber-700">
                  当你修改档位价格时，已订阅用户的扣费不会受到影响。系统为每位订阅者保存了
                  <code className="px-1 mx-0.5 rounded bg-amber-100 font-mono">locked_price</code>
                  字段，即订阅时的价格快照。新价格只对新订阅者生效。
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-cream-200 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-forest-700">最近 Webhook 日志</h3>
          <span className="text-sm text-warmgray-500">最多显示最近 50 条</span>
        </div>
        {logs.length === 0 ? (
          <div className="p-12 text-center text-warmgray-500">
            <Clock size={40} className="mx-auto mb-3 text-warmgray-300" />
            <p className="text-sm">暂无 Webhook 调用记录</p>
          </div>
        ) : (
          <div className="divide-y divide-cream-100">
            {logs.map(log => (
              <div key={log.id}>
                <div
                  className="px-6 py-3 flex items-center gap-4 hover:bg-cream-50/50 cursor-pointer"
                  onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                >
                  {statusBadge(log.status)}
                  <span className="font-mono text-sm text-forest-700 flex-1">{log.eventType}</span>
                  {log.deliveryId && (
                    <span className="text-xs text-warmgray-400 font-mono truncate max-w-[200px]">
                      {log.deliveryId.slice(0, 16)}...
                    </span>
                  )}
                  <span className="text-xs text-warmgray-500">{formatDate(log.createdAt)}</span>
                </div>
                {expanded === log.id && (
                  <div className="px-6 pb-4">
                    {log.error && (
                      <div className="mb-3 p-3 rounded-xl2 bg-red-50 text-red-700 text-sm font-mono whitespace-pre-wrap">
                        {log.error}
                      </div>
                    )}
                    {log.payload && (
                      <pre className="p-4 rounded-xl2 bg-forest-900 text-cream-100 overflow-x-auto text-xs max-h-80">
                        {JSON.stringify(JSON.parse(log.payload), null, 2)}
                      </pre>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
