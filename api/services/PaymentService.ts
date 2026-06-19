
import { OrderService } from './OrderService.js';
import type { Order } from '../../shared/types.js';

export const PaymentService = {
  sandboxPay(orderId: string, simulateFailure: boolean = false): { success: boolean; order: Order | null; message: string } {
    const order = OrderService.getById(orderId);
    if (!order) {
      return { success: false, order: null, message: 'Order not found' };
    }
    if (order.status === 'paid') {
      return { success: true, order, message: 'Already paid' };
    }
    if (simulateFailure) {
      OrderService.markFailed(orderId);
      return { success: false, order: OrderService.getById(orderId), message: 'Payment failed (simulated)' };
    }
    const updated = OrderService.markPaid(orderId);
    return { success: true, order: updated, message: 'Payment successful (sandbox)' };
  },
};
