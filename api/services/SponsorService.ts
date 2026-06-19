
import { SponsorRepository } from '../repositories/SponsorRepository.js';
import { OrderRepository } from '../repositories/OrderRepository.js';
import { GoalRepository } from '../repositories/GoalRepository.js';
import type { Sponsor, Progress, MessageStatus, Paginated } from '../../shared/types.js';

export const SponsorService = {
  listApproved(page: number = 1, pageSize: number = 20): Paginated<Sponsor> {
    return SponsorRepository.listApproved({ page, pageSize });
  },

  listPending(page: number = 1, pageSize: number = 50): Paginated<Sponsor> {
    return SponsorRepository.listByMessageStatus('pending', { page, pageSize });
  },

  listRecent(limit: number = 10): Sponsor[] {
    return SponsorRepository.listRecent(limit);
  },

  approveMessage(id: string): Sponsor | null {
    return SponsorRepository.updateMessageStatus(id, 'approved');
  },

  rejectMessage(id: string): Sponsor | null {
    return SponsorRepository.updateMessageStatus(id, 'rejected');
  },

  batchApprove(ids: string[]): number {
    let count = 0;
    for (const id of ids) {
      if (SponsorRepository.updateMessageStatus(id, 'approved')) count++;
    }
    return count;
  },

  getProgress(): Progress {
    const goal = GoalRepository.getActive();
    const now = new Date();
    let periodStart: Date;
    let periodEnd: Date;

    if (goal.period === 'monthly') {
      periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else {
      periodStart = new Date(now.getFullYear(), 0, 1);
      periodEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    }

    const currentAmount = OrderRepository.sumPaidAmount({
      from: periodStart.toISOString(),
      to: periodEnd.toISOString(),
    });

    const sponsorCount = OrderRepository.countDistinctSponsors({
      from: periodStart.toISOString(),
      to: periodEnd.toISOString(),
    });

    return {
      currentAmount,
      targetAmount: goal.targetAmount,
      currency: goal.currency as any,
      sponsorCount,
      periodStart: periodStart.toISOString(),
      periodEnd: periodEnd.toISOString(),
    };
  },

  getSponsorByMessageStatus(status: MessageStatus, page: number = 1, pageSize: number = 50): Paginated<Sponsor> {
    return SponsorRepository.listByMessageStatus(status, { page, pageSize });
  },
};
