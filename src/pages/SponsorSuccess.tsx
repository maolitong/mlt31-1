
import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '@/utils/api';
import type { Order } from '@shared/types';
import { formatCurrency, formatDate } from '@/utils/format';
import { CheckCircle2, Mail, ArrowLeft, Heart } from 'lucide-react';

export default function SponsorSuccess() {
  const [search] = useSearchParams();
  const orderId = search.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (orderId) {
      api<Order>(`/api/orders/${orderId}`).then(setOrder).catch(() => {});
    }
  }, [orderId]);

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center px-6 py-12">
      <div className="max-w-lg w-full text-center">
        <div className="card p-10">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-forest-300 to-forest-500 flex items-center justify-center text-white mb-6 animate-fade-in-up">
            <CheckCircle2 size={40} strokeWidth={2.5} />
          </div>

          <h1 className="font-display text-3xl font-bold text-forest-700 mb-3 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            感谢你的支持！
          </h1>

          <p className="text-warmgray-600 mb-8 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            你的赞助是项目持续进步的动力。
          </p>

          {order && (
            <div className="bg-cream-50 rounded-2xl p-6 text-left space-y-3 mb-8 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <div className="flex justify-between text-sm">
                <span className="text-warmgray-500">订单号</span>
                <span className="font-mono text-forest-700">{order.orderNo}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-warmgray-500">金额</span>
                <span className="font-display text-xl font-bold text-brand-500">{formatCurrency(order.amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-warmgray-500">支付时间</span>
                <span className="text-forest-700">{formatDate(order.paidAt)}</span>
              </div>
              {order.email && (
                <div className="flex justify-between items-center text-sm pt-3 border-t border-cream-200">
                  <span className="text-warmgray-500 flex items-center gap-1.5">
                    <Mail size={14} />
                    收据已发送至
                  </span>
                  <span className="text-forest-600 truncate ml-2">{order.email}</span>
                </div>
              )}
              {order.message && (
                <div className="pt-3 border-t border-cream-200">
                  <p className="text-xs text-warmgray-500 mb-1">你的留言（待审核）</p>
                  <p className="text-sm text-forest-600 italic">"{order.message}"</p>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3">
            <Link to="/" className="btn-secondary flex-1">
              <ArrowLeft size={16} />
              返回赞助页
            </Link>
            <Link to="/" className="btn-primary flex-1">
              <Heart size={16} fill="currentColor" />
              分享给朋友
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
