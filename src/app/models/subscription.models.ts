export type SubscriptionTier = 'basic' | 'standard' | 'premium';

export type Subscription = {
  tier: SubscriptionTier;
  price: number;
  email: string;
  fullName: string;
  phone: string;
  startDate: string;
  expiresAt: string;
};
