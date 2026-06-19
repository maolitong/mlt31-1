
import { OrderRepository } from '../repositories/OrderRepository.js';
import { SponsorRepository } from '../repositories/SponsorRepository.js';
import { GoalRepository } from '../repositories/GoalRepository.js';
import type { DashboardStats } from '../../shared/types.js';

export const StatsService = {
  getDashboardStats(): DashboardStats {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthlyRevenue = OrderRepository.sumPaidAmount({ from: monthStart.toISOString() });
    const totalRevenue = OrderRepository.sumPaidAmount();
    const sponsorCount = OrderRepository.countDistinctSponsors();
    const goal = GoalRepository.getActive();

    const monthlyGoalProgress = goal.targetAmount > 0
      ? Math.min(100, Math.round((monthlyRevenue / goal.targetAmount) * 100))
      : 0;

    const recentSponsors = SponsorRepository.listRecent(10);
    const revenueTrend = OrderRepository.getRevenueTrend(30);

    return {
      monthlyRevenue,
      totalRevenue,
      sponsorCount,
      monthlyGoalProgress,
      recentSponsors,
      revenueTrend,
    };
  },
};
