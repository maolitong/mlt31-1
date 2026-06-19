
import { TierRepository } from '../repositories/TierRepository.js';
import { SubscriptionRepository } from '../repositories/SubscriptionRepository.js';
import type { Tier, TierCycle, Currency } from '../../shared/types.js';

export const TierService = {
  listActive(): Tier[] {
    return TierRepository.findAllActive();
  },

  listAll(): Tier[] {
    return TierRepository.findAll();
  },

  getById(id: string): Tier | null {
    return TierRepository.findById(id);
  },

  create(data: {
    name: string;
    description?: string;
    price: number;
    currency?: Currency;
    cycle: TierCycle;
    benefits?: string[];
    isRecommended?: boolean;
    isActive?: boolean;
    sortOrder?: number;
  }): Tier {
    return TierRepository.create({
      name: data.name,
      description: data.description || '',
      price: data.price,
      currency: data.currency || 'CNY',
      cycle: data.cycle,
      benefits: data.benefits || [],
      isRecommended: data.isRecommended ?? false,
      isActive: data.isActive ?? true,
      sortOrder: data.sortOrder ?? 0,
    });
  },

  update(id: string, data: Partial<Omit<Tier, 'id' | 'createdAt' | 'updatedAt'>>): { tier: Tier | null; affectedSubscriptions: number } {
    const tier = TierRepository.update(id, data);
    let affected = 0;
    if (tier && (data.price !== undefined || data.cycle !== undefined)) {
      affected = SubscriptionRepository.findByTierId(id).length;
    }
    return { tier, affectedSubscriptions: affected };
  },

  delete(id: string): boolean {
    return TierRepository.delete(id);
  },
};
