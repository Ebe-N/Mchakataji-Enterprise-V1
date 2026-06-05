import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { PaymentService } from '../../services/payment.service';
import { SubscriptionService } from '../../services/subscription.service';
import { ToastService } from '../../services/toast.service';
import { SubscriptionTier } from '../../models/subscription.models';

type Plan = {
  tier: SubscriptionTier;
  name: string;
  price: number;
  badge: string;
  features: string[];
  highlighted: boolean;
};

@Component({
  selector: 'app-subscription-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './subscription-page.component.html',
  styleUrl: './subscription-page.component.css'
})
export class SubscriptionPageComponent implements OnInit {
  readonly plans: Plan[] = [
    {
      tier: 'basic', name: 'Basic', price: 5000, badge: '', highlighted: false,
      features: [
        'Browse the services marketplace',
        'Up to 5 tender applications / month',
        'View trusted professional profiles',
        'Email updates and new-tender alerts',
        'Standard support'
      ]
    },
    {
      tier: 'standard', name: 'Standard', price: 10000, badge: 'Most popular', highlighted: true,
      features: [
        'Everything in Basic',
        'Unlimited tender applications',
        'Book trusted professionals',
        'Priority email notifications',
        'Early access to new tenders',
        'Priority support'
      ]
    },
    {
      tier: 'premium', name: 'Premium', price: 15000, badge: 'Full access', highlighted: false,
      features: [
        'Everything in Standard',
        'Dedicated account manager',
        'Tender application assistance',
        'Advanced activity dashboard',
        'Phone & WhatsApp support',
        'White-glove onboarding'
      ]
    }
  ];

  readonly selectedTier = signal<SubscriptionTier | null>(null);
  readonly email = signal('');
  readonly fullName = signal('');
  readonly phone = signal('');
  readonly returnUrl = signal('');

  constructor(
    private readonly auth: AuthService,
    private readonly subscriptionSvc: SubscriptionService,
    private readonly paymentSvc: PaymentService,
    private readonly toast: ToastService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const user = this.auth.user();
    if (user) {
      this.email.set(user.email);
      this.fullName.set(user.name);
      if (user.phone) this.phone.set(user.phone);
    }
    this.returnUrl.set(this.route.snapshot.queryParams['returnUrl'] ?? '');
  }

  selectPlan(tier: SubscriptionTier): void {
    this.selectedTier.set(tier);
    setTimeout(() => {
      document.querySelector('.payment-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  selectedPlan(): Plan | null {
    const tier = this.selectedTier();
    return tier ? (this.plans.find(p => p.tier === tier) ?? null) : null;
  }

  async activate(): Promise<void> {
    const tier = this.selectedTier();
    if (!tier || !this.email() || !this.fullName()) return;

    // 1. Ask backend for a txRef + Flutterwave config
    this.paymentSvc.initiatePayment(tier, this.email(), this.fullName(), this.phone())
      .subscribe({
        next: async (config) => {
          // 2. Open the Flutterwave popup
          const result = await this.paymentSvc.openPaymentModal({
            txRef: config.txRef,
            amount: config.amount,
            currency: config.currency,
            email: config.email,
            phone: config.phone ?? this.phone(),
            name: config.fullName,
            tier,
            publicKey: config.flutterwavePublicKey
          });

          if (!result || !result.success) {
            if (result) this.toast.show('Payment was not completed. Please try again.', 'error');
            return;
          }

          // 3. Verify with backend and activate subscription
          this.paymentSvc.verifyPayment(result.transactionId, result.txRef, tier)
            .subscribe({
              next: res => {
                if (res.success) {
                  this.subscriptionSvc.activateFromBackend(
                    tier, res.expiresAt,
                    this.email(), this.fullName(), this.phone()
                  );
                  this.toast.show('Subscription activated! Welcome to Mchakataji.');
                  this.router.navigateByUrl(this.returnUrl() || '/dashboard');
                } else {
                  this.toast.show('Payment verification failed. Contact support.', 'error');
                }
              },
              error: () => this.toast.show('Verification failed. Please contact support.', 'error')
            });
        },
        error: () => {
          // Fallback: activate locally if backend is unavailable (dev/demo mode)
          this.subscriptionSvc.subscribe(tier, this.email(), this.fullName(), this.phone());
          this.toast.show('Subscription activated (demo mode).');
          this.router.navigateByUrl(this.returnUrl() || '/dashboard');
        }
      });
  }

  readonly processing = this.paymentSvc.processing;
}
