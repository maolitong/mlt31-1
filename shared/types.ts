
export type TierCycle = 'one_time' | 'monthly';
export type Currency = 'CNY' | 'USD';
export type OrderStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type MessageStatus = 'none' | 'pending' | 'approved' | 'rejected';
export type SubscriptionStatus = 'active' | 'canceled' | 'past_due';

export interface Tier {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: Currency;
  cycle: TierCycle;
  benefits: string[];
  isRecommended: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Sponsor {
  id: string;
  orderId: string;
  displayName: string | null;
  isAnonymous: boolean;
  amount: number;
  tierId: string | null;
  message: string | null;
  messageStatus: MessageStatus;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNo: string;
  tierId: string | null;
  amount: number;
  currency: Currency;
  cycle: TierCycle;
  displayName: string | null;
  isAnonymous: boolean;
  email: string | null;
  message: string | null;
  messageStatus: MessageStatus;
  status: OrderStatus;
  subscriptionId: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface Subscription {
  id: string;
  orderId: string;
  tierId: string;
  lockedPrice: number;
  status: SubscriptionStatus;
  nextBillingAt: string;
  canceledAt: string | null;
  createdAt: string;
}

export interface Progress {
  currentAmount: number;
  targetAmount: number;
  currency: Currency;
  sponsorCount: number;
  periodStart: string;
  periodEnd: string;
}

export interface CreateOrderRequest {
  tierId?: string;
  customAmount?: number;
  cycle: TierCycle;
  displayName?: string;
  isAnonymous: boolean;
  email?: string;
  message?: string;
}

export interface CreateOrderResponse {
  orderId: string;
  orderNo: string;
  paymentUrl: string;
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  keyHash: string;
  keyPrefix: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface DashboardStats {
  monthlyRevenue: number;
  totalRevenue: number;
  sponsorCount: number;
  monthlyGoalProgress: number;
  recentSponsors: Sponsor[];
  revenueTrend: { date: string; amount: number; count: number }[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
