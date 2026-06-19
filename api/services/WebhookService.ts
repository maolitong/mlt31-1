
import { WebhookLogRepository } from '../repositories/WebhookLogRepository.js';
import { OrderService } from './OrderService.js';
import { SponsorRepository } from '../repositories/SponsorRepository.js';

interface GitHubSponsorsPayload {
  action?: string;
  sponsorship?: {
    tier?: {
      name?: string;
      monthly_price_in_cents?: number;
    };
    sponsor?: {
      login?: string;
      name?: string;
    };
    created_at?: string;
  };
}

export const WebhookService = {
  handleGitHubSponsors(eventType: string | undefined, deliveryId: string | undefined, payload: GitHubSponsorsPayload): { success: boolean; message: string } {
    const action = payload.action;
    const sponsorship = payload.sponsorship;

    WebhookLogRepository.create(deliveryId, eventType, 200, JSON.stringify(payload));

    if (!action || !sponsorship) {
      return { success: true, message: 'No actionable data' };
    }

    try {
      if (action === 'created' || action === 'tier_changed') {
        const tierName = sponsorship.tier?.name || 'GitHub Sponsors';
        const amount = sponsorship.tier?.monthly_price_in_cents || 0;
        const sponsorName = sponsorship.sponsor?.name || sponsorship.sponsor?.login || 'GitHub Sponsor';

        const created = OrderService.create({
          customAmount: amount,
          cycle: 'monthly',
          displayName: sponsorName,
          isAnonymous: false,
          message: `via GitHub Sponsors (${tierName})`,
        });

        OrderService.markPaid(created.orderId);

        return { success: true, message: 'Sponsorship synced' };
      }

      if (action === 'cancelled') {
        return { success: true, message: 'Cancellation noted (placeholder)' };
      }

      return { success: true, message: `Unhandled action: ${action}` };
    } catch (err: any) {
      WebhookLogRepository.create(deliveryId, eventType, 500, JSON.stringify({ error: err?.message, payload }));
      return { success: false, message: err?.message || 'Internal error' };
    }
  },

  listRecentLogs(limit: number = 50): any[] {
    return WebhookLogRepository.listRecent(limit);
  },
};
