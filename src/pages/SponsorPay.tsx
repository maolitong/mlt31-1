
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { api } from '@/utils/api';
import type { Tier } from '@shared/types';
import { formatCurrency, cycleLabel } from '@/utils/format';
import { ArrowLeft, CreditCard, Eye, EyeOff, Shield, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SponsorPay() {
  const [search] = useSearchParams();
  const navigate = useNavigate();
  const tierId = search.get('tierId') || undefined;
  const [tier, setTier] = useState<Tier | null>(null);
  const [customAmount, setCustomAmount] = useState<number>(tierId ? 0 : 1000);
  const [displayName, setDisplayName] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tierId) {
      api<Tier[]>(`/api/tiers`).then(tiers => {
        const found = tiers.find(t => t.id === tierId);
        if (found) setTier(found);
      });
    }
  }, [tierId]);

  const amount = tier?.price || customAmount;
  const cycle = tier?.cycle || 'one_time';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setProcessing(true);

    try {
      const res = await api<{ orderId: string; orderNo: string; paymentUrl: string }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          tierId,
          customAmount: tier ? undefined : customAmount,
          cycle,
          displayName: isAnonymous ? undefined : displayName,
          isAnonymous,
          email,
          message,
        }),
      });

      const payRes = await api(`/api/orders/payments/sandbox/${res.orderId}`, {
        method: 'POST',
        body: JSON.stringify({ simulateFailure: false }),
      });

      if (payRes.success) {
        navigate(`/sponsor/success?orderId=${res.orderId}`);
      } else {
        setError(payRes.message || '支付失败');
      }
    } catch (err: any) {
      setError(err.message || '创建订单失败');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-warmgray-600 hover:text-forest-600 mb-8 transition-colors">
          <ArrowLeft size={16} /> 返回赞助页
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          <form onSubmit={handleSubmit} className="md:col-span-3 card p-8 space-y-6">
            <h1 className="font-display text-2xl font-bold text-forest-700">完成赞助</h1>

            {!tier && (
              <div>
                <label className="block text-sm font-medium text-forest-600 mb-2">赞助金额（元）</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-warmgray-500 text-lg">¥</span>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={customAmount / 100}
                    onChange={e => setCustomAmount(Math.round(parseFloat(e.target.value || '0') * 100))}
                    className="input-field pl-10 text-2xl font-semibold"
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-between p-4 rounded-xl2 bg-cream-100">
              <span className="text-warmgray-600">
                {tier ? `${tier.name} (${cycleLabel(tier.cycle)})` : '自定义金额'}
              </span>
              <span className="font-display text-2xl font-bold text-forest-700">
                {formatCurrency(amount)}
                {tier && <span className="text-base font-normal text-warmgray-500 ml-1">{cycleLabel(tier.cycle)}</span>}
              </span>
            </div>

            <div className="space-y-4">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={e => setIsAnonymous(e.target.checked)}
                  className="w-5 h-5 rounded border-cream-300 text-brand-500 focus:ring-brand-300"
                />
                <span className="text-sm text-forest-600">匿名赞助（不在赞助者墙展示名字）</span>
                {isAnonymous ? <EyeOff size={16} className="text-warmgray-500" /> : <Eye size={16} className="text-warmgray-500" />}
              </label>

              {!isAnonymous && (
                <div>
                  <label className="block text-sm font-medium text-forest-600 mb-2">展示名</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    className="input-field"
                    placeholder="将显示在赞助者墙"
                    maxLength={50}
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-forest-600 mb-2">邮箱（用于接收收据，可选）</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-600 mb-2">想对作者说的话（可选，审核通过后展示）</label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="input-field resize-none h-24"
                  placeholder="留言将在审核通过后展示在赞助者墙"
                  maxLength={500}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-4 rounded-xl2 bg-red-50 text-red-600 text-sm">
                <AlertCircle size={18} className="shrink-0 mt-0.5" />
                <div>{error}</div>
              </div>
            )}

            <button
              type="submit"
              disabled={processing || amount <= 0}
              className="btn-primary w-full text-base py-3.5"
            >
              <CreditCard size={18} />
              {processing ? '处理中...' : '沙箱环境支付'}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-warmgray-500">
              <Shield size={14} />
              沙箱环境：数据仅用于演示，不会真实扣款
            </div>
          </form>

          <div className="md:col-span-2 space-y-6">
            <div className="card p-6">
              <h3 className="font-display text-lg font-semibold text-forest-700 mb-4">订单摘要</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-warmgray-500">项目</span>
                  <span className="text-forest-600">{tier ? tier.name : '自定义赞助'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-warmgray-500">周期</span>
                  <span className="text-forest-600">{cycleLabel(cycle)}</span>
                </div>
                {tier?.benefits && tier.benefits.length > 0 && (
                  <div className="pt-3 border-t border-cream-200">
                    <p className="text-warmgray-500 mb-2">包含权益：</p>
                    <ul className="space-y-1.5">
                      {tier.benefits.map((b, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-forest-600">
                          <CheckCircle2 size={14} className="text-forest-400 shrink-0" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex justify-between pt-4 border-t border-cream-200 pt-4">
                  <span className="font-medium text-forest-700">合计</span>
                  <span className="font-display text-2xl font-bold text-brand-500">{formatCurrency(amount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
