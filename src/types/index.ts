
import type Stripe from 'stripe';

export interface Tenant {
  _id: string;
  name: string;
  email: string;
  nif?: string;
  phone?: string;
  planId: string;
  subscriptionStatus: string;
  churnRisk: string;
  createdAt: string;
  clientsCount: number;
  workersCount: number;
}

export interface DashboardStats {
  summary: {
    mrr: number;
    totalTenants: number;
    activeTenants: number;
    totalAssignments: number;
    totalUsers: number;
    churnRate: string | number;
  };
  activityData: { _id: string; count: number }[];
  infrastructure: Record<string, string>;
  planDistribution: { _id: string; count: number }[];
}

export interface AppSubscription {
  id: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  amount: number;
  status: string;
  currentPeriodEnd: number;
  cancelAtPeriodEnd: boolean;
  customer?: string | Stripe.Customer | Stripe.DeletedCustomer | null;
  items?: Stripe.ApiList<Stripe.SubscriptionItem>;
}

export interface Invoice {
  id: string;
  number: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  amountDue: number;
  amountPaid: number;
  currency: string;
  status: string;
  created: number;
  dueDate: number;
  pdfUrl?: string;
  verifactuSent?: boolean;
}
