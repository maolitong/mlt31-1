
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@/utils/api';
import type { Tier, Sponsor, Progress } from '@shared/types';
import ProgressBar from '@/components/ProgressBar';
import TierCard from '@/components/TierCard';
import SponsorWall from '@/components/SponsorWall';
import { Heart, Sparkles, Github, Coffee } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [sponsorPage, setSponsorPage] = useState(1);
  const [sponsorTotal, setSponsorTotal] = useState(0);

  useEffect(() => {
    Promise.all([
      api<Tier[]>('/api/tiers'),
      api<Progress>('/api/progress'),
      api<{ items: Sponsor[]; total: number }>('/api/sponsors?page=1&pageSize=9'),
    ]).then(([t, p, s]) => {
      setTiers(t);
      setProgress(p);
      setSponsors(s.items);
      setSponsorTotal(s.total);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const loadMoreSponsors = async () => {
    const next = sponsorPage + 1;
    const res = await api<{ items: Sponsor[]; total: number }>(`/api/sponsors?page=${next}&pageSize=9`);
    setSponsors(prev => [...prev, ...res.items]);
    setSponsorPage(next);
    setSponsorTotal(res.total);
  };

  const handleSelectTier = (tier: Tier) => {
    navigate(`/sponsor/pay?tierId=${tier.id}`);
  };

  const handleCustomSponsor = () => {
    navigate('/sponsor/pay');
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <header className="sticky top-0 z-40 bg-cream-50/80 backdrop-blur-md border-b border-cream-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-white">
              <Heart size={18} fill="currentColor" />
            </div>
            <span className="font-display text-xl font-semibold text-forest-600">OpenSponsor</span>
          </div>
          <a
            href="/admin/login"
            className="text-sm text-warmgray-600 hover:text-forest-600 transition-colors"
          >
            创作者后台 →
          </a>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-diagonal-stripes" />
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-forest-200/30 rounded-full blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 text-brand-600 text-sm font-medium mb-6">
            <Sparkles size={14} />
            感谢社区的每一份支持
          </div>

          <h1 className="font-display text-5xl md:text-6xl font-bold text-forest-700 leading-tight mb-5">
            支持我的开源项目
            <span className="block mt-2 bg-gradient-to-r from-brand-500 via-brand-400 to-brand-600 bg-clip-text text-transparent">
              让好的想法持续发光
            </span>
          </h1>

          <p className="text-lg text-warmgray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            你的赞助是项目持续维护的动力。每一份贡献，都在让开源生态变得更好。
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button onClick={handleCustomSponsor} className="btn-primary">
              <Coffee size={18} />
              立即赞助
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <Github size={18} />
              查看 GitHub
            </a>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20 -mt-6">
        {progress && <ProgressBar progress={progress} />}
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-forest-700 mb-2">选择赞助档位</h2>
            <p className="text-warmgray-500">每一档都有专属权益，感谢你的支持</p>
          </div>
          <button onClick={handleCustomSponsor} className="btn-ghost">
            自定义金额 →
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card p-7 h-80 animate-pulse">
                <div className="h-7 w-32 bg-cream-200 rounded mb-4" />
                <div className="h-10 w-40 bg-cream-200 rounded mb-6" />
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div key={j} className="h-4 bg-cream-100 rounded" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tiers.map(tier => (
              <TierCard key={tier.id} tier={tier} onSelect={handleSelectTier} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-forest-700 mb-2">赞助者墙</h2>
            <p className="text-warmgray-500">感谢以下 {sponsorTotal} 位赞助者的支持</p>
          </div>
        </div>

        <SponsorWall sponsors={sponsors} loading={loading} />

        {!loading && sponsors.length < sponsorTotal && (
          <div className="text-center mt-8">
            <button onClick={loadMoreSponsors} className="btn-secondary">
              加载更多赞助者
            </button>
          </div>
        )}
      </section>

      <footer className="border-t border-cream-200 py-10">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-warmgray-500">
          <p>用 <Heart size={14} className="inline text-brand-500 mx-1" /> 构建 · OpenSponsor 赞助管理</p>
        </div>
      </footer>
    </div>
  );
}
