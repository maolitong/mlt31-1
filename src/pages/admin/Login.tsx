
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '@/utils/api';
import { useAuth } from '@/store/auth';
import { Lock, Sparkles } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login, token, hydrate } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => { if (token) navigate('/admin/dashboard', { replace: true }); }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api<{ token: string; username: string }>('/api/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      login(res.token, res.username);
      navigate('/admin/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center px-6 py-12">
      <div className="absolute inset-0 bg-diagonal-stripes opacity-50 pointer-events-none" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-warm mb-4">
            <Sparkles size={28} />
          </div>
          <h1 className="font-display text-3xl font-bold text-forest-700 mb-2">创作者后台</h1>
          <p className="text-warmgray-500">登录以管理你的赞助</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-forest-600 mb-2">用户名</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="input-field"
              placeholder="admin"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-forest-600 mb-2">密码</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="input-field"
              placeholder="••••••"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl2 bg-red-50 text-red-600 text-sm">{error}</div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <Lock size={16} />
            {loading ? '登录中...' : '登录'}
          </button>

          <div className="text-center pt-2 text-xs text-warmgray-500">
            <p>默认账号：admin / admin123</p>
          </div>
        </form>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-warmgray-500 hover:text-forest-600 transition-colors">
            ← 返回赞助页
          </Link>
        </div>
      </div>
    </div>
  );
}
