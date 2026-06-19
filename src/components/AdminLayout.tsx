
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  LayoutDashboard,
  Layers,
  Receipt,
  MessageSquare,
  Download,
  KeyRound,
  Webhook,
  LogOut,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

const nav = [
  { to: '/admin/dashboard', label: '仪表盘', icon: LayoutDashboard },
  { to: '/admin/tiers', label: '档位配置', icon: Layers },
  { to: '/admin/orders', label: '订单管理', icon: Receipt },
  { to: '/admin/messages', label: '留言审核', icon: MessageSquare },
  { to: '/admin/export', label: '数据导出', icon: Download },
  { to: '/admin/api-keys', label: 'API Keys', icon: KeyRound },
  { to: '/admin/webhooks', label: 'Webhook', icon: Webhook },
];

export default function AdminLayout() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-cream-50">
      <aside className="w-64 bg-white border-r border-cream-200 flex flex-col">
        <div className="p-6 border-b border-cream-200">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-warm">
              <Sparkles size={20} />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-forest-600">赞助管理</h1>
              <p className="text-xs text-warmgray-500">创作者后台</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-warmgray-600 hover:bg-cream-100 hover:text-forest-600'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-cream-200 space-y-1">
          <NavLink
            to="/"
            target="_blank"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl2 text-sm font-medium text-warmgray-600 hover:bg-cream-100 hover:text-forest-600"
          >
            <ExternalLink size={18} />
            查看赞助页
          </NavLink>
          <div className="flex items-center gap-3 px-4 py-3 mt-2 rounded-xl2 bg-cream-100">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-forest-400 to-forest-600 flex items-center justify-center text-white text-sm font-semibold">
              {username?.[0]?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-forest-700 truncate">{username}</p>
              <p className="text-xs text-warmgray-500">管理员</p>
            </div>
            <button onClick={handleLogout} className="p-1.5 rounded-lg text-warmgray-500 hover:bg-white hover:text-brand-500 transition-colors" title="退出">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
