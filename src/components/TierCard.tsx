
import type { Tier } from '@shared/types';
import { formatCurrency, cycleLabel } from '@/utils/format';
import { Check, Sparkles } from 'lucide-react';

interface Props {
  tier: Tier;
  onSelect?: (tier: Tier) => void;
}

export default function TierCard({ tier, onSelect }: Props) {
  return (
    <div
      className={`card p-7 relative flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        tier.isRecommended ? 'ring-2 ring-brand-400 ring-offset-4 ring-offset-cream-50' : ''
      }`}
    >
      {tier.isRecommended && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 badge bg-gradient-to-r from-brand-400 to-brand-600 text-white shadow-warm">
          <Sparkles size={12} /> 推荐
        </div>
      )}

      <div className="mb-4">
        <h3 className="font-display text-xl font-semibold text-forest-600">{tier.name}</h3>
        {tier.description && (
          <p className="text-sm text-warmgray-500 mt-1 leading-relaxed">{tier.description}</p>
        )}
      </div>

      <div className="mb-5">
        <span className="font-display text-4xl font-bold text-forest-700">
          {formatCurrency(tier.price, tier.currency)}
        </span>
        <span className="text-warmgray-500 ml-1">{cycleLabel(tier.cycle)}</span>
      </div>

      {tier.benefits.length > 0 && (
        <ul className="space-y-2.5 mb-7 flex-1">
          {tier.benefits.map((b, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm text-forest-600">
              <span className="mt-0.5 p-0.5 rounded-full bg-forest-100 text-forest-500 shrink-0">
                <Check size={12} strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>
      )}

      <button
        onClick={() => onSelect?.(tier)}
        className={tier.isRecommended ? 'btn-primary w-full' : 'btn-secondary w-full'}
      >
        选择此档位
      </button>
    </div>
  );
}
