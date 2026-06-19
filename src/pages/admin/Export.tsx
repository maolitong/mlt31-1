
import { useState } from 'react';
import { Download, FileText, Users, Calendar, Info } from 'lucide-react';

export default function Export() {
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [tierId, setTierId] = useState('');

  const handleExport = (type: 'orders' | 'sponsors') => {
    const params = new URLSearchParams();
    if (status && type === 'orders') params.set('status', status);
    if (tierId) params.set('tierId', tierId);
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    params.set('type', type);
    const token = localStorage.getItem('admin_token');
    fetch(`/api/admin/orders/export?${params.toString()}`, {
      headers: { Authorization: `Bearer ${token || ''}` },
    })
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest-700 mb-1">数据导出</h1>
        <p className="text-warmgray-500">导出订单和赞助者数据为 CSV 格式</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2 mb-5">
          <Calendar size={18} className="text-warmgray-500" />
          <h2 className="font-display text-lg font-semibold text-forest-700">筛选条件</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-forest-600 mb-1.5">订单状态</label>
            <select value={status} onChange={e => setStatus(e.target.value)} className="input-field">
              <option value="">全部状态</option>
              <option value="pending">待支付</option>
              <option value="paid">已支付</option>
              <option value="failed">失败</option>
              <option value="refunded">已退款</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-forest-600 mb-1.5">档位 ID</label>
            <input type="text" value={tierId} onChange={e => setTierId(e.target.value)} className="input-field" placeholder="可选，留空为全部" />
          </div>
          <div>
            <label className="block text-sm font-medium text-forest-600 mb-1.5">开始日期</label>
            <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-forest-600 mb-1.5">结束日期</label>
            <input type="date" value={to} onChange={e => setTo(e.target.value)} className="input-field" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <FileText size={22} />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-forest-700">订单数据</h3>
              <p className="text-sm text-warmgray-500">导出所有订单记录</p>
            </div>
          </div>
          <ul className="text-sm text-warmgray-600 space-y-1.5 mb-5">
            <li>• 订单号、金额、货币、周期</li>
            <li>• 赞助者信息、邮箱</li>
            <li>• 档位 ID、订单状态</li>
            <li>• 支付时间、创建时间</li>
          </ul>
          <button onClick={() => handleExport('orders')} className="btn-primary w-full">
            <Download size={16} /> 导出订单 CSV
          </button>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-forest-400 to-forest-600 text-white">
              <Users size={22} />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-forest-700">赞助者数据</h3>
              <p className="text-sm text-warmgray-500">导出所有赞助者记录</p>
            </div>
          </div>
          <ul className="text-sm text-warmgray-600 space-y-1.5 mb-5">
            <li>• 展示名、匿名状态</li>
            <li>• 赞助金额、关联订单</li>
            <li>• 留言内容、审核状态</li>
            <li>• 赞助时间</li>
          </ul>
          <button onClick={() => handleExport('sponsors')} className="btn-primary w-full">
            <Download size={16} /> 导出赞助者 CSV
          </button>
        </div>
      </div>

      <div className="card p-6 bg-amber-50/50 border-amber-200">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-amber-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-amber-800 mb-1">CSV 导出说明</h4>
            <ul className="text-sm text-amber-700 space-y-1">
              <li>• 文件使用 UTF-8 BOM 编码，可直接用 Excel 打开</li>
              <li>• 金额单位为分，除以 100 为元</li>
              <li>• 匿名赞助者展示名为空，is_anonymous 字段为 1</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
