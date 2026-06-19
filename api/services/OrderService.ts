
import { OrderRepository } from '../repositories/OrderRepository.js';
import { SponsorRepository } from '../repositories/SponsorRepository.js';
import { TierRepository } from '../repositories/TierRepository.js';
import { SubscriptionRepository } from '../repositories/SubscriptionRepository.js';
import type { Order, CreateOrderRequest, CreateOrderResponse, OrderStatus, Paginated } from '../../shared/types.js';
import { config } from '../config.js';

function generateOrderNo(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SP-${ts}-${rand}`;
}

export const OrderService = {
  create(req: CreateOrderRequest): CreateOrderResponse & { order: Order } {
    let amount = req.customAmount || 0;
    let tierId = req.tierId;
    let cycle = req.cycle;

    if (req.tierId) {
      const tier = TierRepository.findById(req.tierId);
      if (!tier || !tier.isActive) {
        throw new Error('Invalid or inactive tier');
      }
      amount = tier.price;
      cycle = tier.cycle;
      tierId = tier.id;
    }

    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }

    const messageStatus = req.message ? 'pending' : 'none';

    const orderId = crypto.randomUUID();
    const orderNo = generateOrderNo();

    const order = OrderRepository.create({
      id: orderId,
      orderNo,
      tierId,
      amount,
      currency: config.currency,
      cycle,
      displayName: req.isAnonymous ? null : (req.displayName || null),
      isAnonymous: req.isAnonymous,
      email: req.email || null,
      message: req.message || null,
      messageStatus,
      status: 'pending',
      subscriptionId: null,
      paidAt: null,
    });

    return {
      orderId,
      orderNo,
      paymentUrl: `/sponsor/pay/${orderId}`,
      order,
    };
  },

  getById(id: string): Order | null {
    return OrderRepository.findById(id);
  },

  list(params: {
    status?: OrderStatus;
    tierId?: string;
    from?: string;
    to?: string;
    page?: number;
    pageSize?: number;
  }): Paginated<Order> {
    return OrderRepository.list(params);
  },

  markPaid(orderId: string): Order | null {
    const order = OrderRepository.findById(orderId);
    if (!order) return null;
    if (order.status === 'paid') return order;

    const now = new Date().toISOString();
    const updated = OrderRepository.updateStatus(orderId, 'paid', now);
    if (!updated) return null;

    let subscriptionId: string | null = null;
    if (order.cycle === 'monthly') {
      const sub = SubscriptionRepository.create({
        id: crypto.randomUUID(),
        orderId: order.id,
        tierId: order.tierId!,
        lockedPrice: order.amount,
        status: 'active',
        nextBillingAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        canceledAt: null,
      });
      subscriptionId = sub.id;
      OrderRepository.setSubscriptionId(order.id, sub.id);
    }

    SponsorRepository.create({
      id: crypto.randomUUID(),
      orderId: order.id,
      displayName: order.displayName,
      isAnonymous: order.isAnonymous,
      amount: order.amount,
      tierId: order.tierId,
      message: order.message,
      messageStatus: order.messageStatus,
    });

    this.sendReceiptEmail(order);

    return OrderRepository.findById(orderId);
  },

  markFailed(orderId: string): Order | null {
    return OrderRepository.updateStatus(orderId, 'failed');
  },

  sendReceiptEmail(order: Order): void {
    console.log(`[Email Placeholder] Sending receipt to ${order.email || '(no email)'} for order ${order.orderNo}, amount ${order.amount}`);
  },
};
