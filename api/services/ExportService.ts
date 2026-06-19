
import { createObjectCsvStringifier } from 'csv-writer';
import { OrderRepository } from '../repositories/OrderRepository.js';
import { SponsorRepository } from '../repositories/SponsorRepository.js';
import type { OrderStatus } from '../../shared/types.js';

export const ExportService = {
  exportOrders(params: {
    status?: OrderStatus;
    tierId?: string;
    from?: string;
    to?: string;
  }): string {
    const { items } = OrderRepository.list({ ...params, page: 1, pageSize: 10000 });
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'orderNo', title: '订单号' },
        { id: 'tierId', title: '档位ID' },
        { id: 'amount', title: '金额(分)' },
        { id: 'currency', title: '币种' },
        { id: 'cycle', title: '周期' },
        { id: 'displayName', title: '展示名' },
        { id: 'isAnonymous', title: '匿名' },
        { id: 'email', title: '邮箱' },
        { id: 'message', title: '留言' },
        { id: 'messageStatus', title: '留言状态' },
        { id: 'status', title: '订单状态' },
        { id: 'paidAt', title: '支付时间' },
        { id: 'createdAt', title: '创建时间' },
      ],
    });
    const records = items.map(o => ({
      ...o,
      isAnonymous: o.isAnonymous ? '是' : '否',
    }));
    return csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);
  },

  exportSponsors(): string {
    const { items } = SponsorRepository.listApproved({ page: 1, pageSize: 10000 });
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'displayName', title: '展示名' },
        { id: 'isAnonymous', title: '匿名' },
        { id: 'amount', title: '金额(分)' },
        { id: 'tierId', title: '档位ID' },
        { id: 'message', title: '留言' },
        { id: 'messageStatus', title: '留言状态' },
        { id: 'createdAt', title: '赞助时间' },
      ],
    });
    const records = items.map(s => ({
      ...s,
      displayName: s.isAnonymous ? '匿名赞助者' : (s.displayName || '匿名赞助者'),
      isAnonymous: s.isAnonymous ? '是' : '否',
    }));
    return csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(records);
  },
};
