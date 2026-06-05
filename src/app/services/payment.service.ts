import { Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiService } from './api.service';

export type FlutterwaveConfig = {
  txRef: string;
  amount: number;
  currency: string;
  email: string;
  phone: string;
  name: string;
  tier: string;
  publicKey: string;
};

export type PaymentResult = {
  success: boolean;
  transactionId: string;
  txRef: string;
  status: string;
};

/** Flutterwave Inline v3 is loaded via a <script> tag in index.html */
declare function FlutterwaveCheckout(config: object): void;

@Injectable({ providedIn: 'root' })
export class PaymentService {
  readonly processing = signal(false);

  constructor(private readonly api: ApiService) {}

  /**
   * Open the Flutterwave payment popup.
   * Returns a Promise that resolves when the user completes or closes the modal.
   */
  openPaymentModal(config: FlutterwaveConfig): Promise<PaymentResult | null> {
    return new Promise((resolve) => {
      this.processing.set(true);

      FlutterwaveCheckout({
        public_key: config.publicKey || environment.flutterwavePublicKey,
        tx_ref: config.txRef,
        amount: config.amount,
        currency: config.currency || 'TZS',
        payment_options: 'card,mobilemoneytanzania,banktransfer,ussd',
        customer: {
          email: config.email,
          phone_number: config.phone,
          name: config.name
        },
        customizations: {
          title: 'Mchakataji Enterprise',
          description: `${this.tierLabel(config.tier)} — ${config.amount.toLocaleString()} Tsh/month`,
          logo: '/assets/mchakataji-logo.jpg'
        },
        callback: (data: { status: string; transaction_id: string; tx_ref: string }) => {
          this.processing.set(false);
          resolve({
            success: data.status === 'successful',
            transactionId: String(data.transaction_id),
            txRef: data.tx_ref,
            status: data.status
          });
        },
        onclose: () => {
          this.processing.set(false);
          resolve(null);
        }
      });
    });
  }

  /** Verify a completed payment with the backend. */
  verifyPayment(transactionId: string, txRef: string, tier: string): Observable<{
    success: boolean; message: string; tier: string; expiresAt: string;
  }> {
    return this.api.post('/payments/verify', { transactionId, txRef, tier });
  }

  /** Initiate a payment and get the tx_ref + Flutterwave config from backend. */
  initiatePayment(tier: string, email: string, fullName: string, phone: string): Observable<{
    txRef: string; tier: string; amount: number; currency: string;
    email: string; fullName: string; phone: string; flutterwavePublicKey: string;
  }> {
    return this.api.post('/subscriptions/initiate', { tier, email, fullName, phone });
  }

  private tierLabel(tier: string): string {
    const labels: Record<string, string> = { basic: 'Basic Plan', standard: 'Standard Plan', premium: 'Premium Plan' };
    return labels[tier] ?? 'Subscription';
  }
}
