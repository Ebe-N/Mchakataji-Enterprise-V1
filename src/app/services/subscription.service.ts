import { Injectable, computed, signal } from '@angular/core';
import { Subscription, SubscriptionTier } from '../models/subscription.models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly storageKey = 'mchakataji.subscription';
  private readonly current = signal<Subscription | null>(this.read());

  readonly subscription = this.current.asReadonly();
  readonly hasActiveSubscription = computed(() => {
    const sub = this.current();
    if (!sub) return false;
    return new Date(sub.expiresAt) > new Date();
  });

  constructor(private readonly api: ApiService) {}

  /** Called after Flutterwave payment succeeds and backend verifies it. */
  activateFromBackend(tier: SubscriptionTier, expiresAt: string, email: string, fullName: string, phone: string): void {
    const prices: Record<SubscriptionTier, number> = { basic: 5000, standard: 10000, premium: 15000 };
    const sub: Subscription = {
      tier,
      price: prices[tier],
      email,
      fullName,
      phone,
      startDate: new Date().toISOString(),
      expiresAt
    };
    this.current.set(sub);
    localStorage.setItem(this.storageKey, JSON.stringify(sub));
  }

  /** Legacy: local-only activation used during development without backend. */
  subscribe(tier: SubscriptionTier, email: string, fullName: string, phone: string): void {
    const prices: Record<SubscriptionTier, number> = { basic: 5000, standard: 10000, premium: 15000 };
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const sub: Subscription = {
      tier, price: prices[tier], email, fullName, phone,
      startDate: new Date().toISOString(), expiresAt
    };
    this.current.set(sub);
    localStorage.setItem(this.storageKey, JSON.stringify(sub));
  }

  clear(): void {
    this.current.set(null);
    localStorage.removeItem(this.storageKey);
  }

  /** Sync subscription status from backend into local cache. */
  syncFromBackend(): void {
    this.api.get<{ active: boolean; tier: string; expiresAt: string }>('/subscriptions/status')
      .subscribe({
        next: status => {
          if (status.active && status.expiresAt) {
            const saved = this.read();
            if (!saved || saved.tier !== status.tier) {
              const updated: Subscription = {
                tier: status.tier as SubscriptionTier,
                price: 0,
                email: '',
                fullName: '',
                phone: '',
                startDate: new Date().toISOString(),
                expiresAt: status.expiresAt
              };
              this.current.set(updated);
              localStorage.setItem(this.storageKey, JSON.stringify(updated));
            }
          } else {
            this.clear();
          }
        },
        error: () => { /* use cached value if offline */ }
      });
  }

  private read(): Subscription | null {
    const saved = localStorage.getItem(this.storageKey);
    return saved ? (JSON.parse(saved) as Subscription) : null;
  }
}
