import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Provider } from '../../models/marketplace.models';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { ToastService } from '../../services/toast.service';

type BookingForm = { service: string; location: string; schedule: string };

@Component({
  selector: 'app-provider-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './provider-list.component.html',
  styleUrl: './provider-list.component.css'
})
export class ProviderListComponent implements OnChanges {
  @Input({ required: true }) providers: Provider[] = [];
  @Output() providerBooked = new EventEmitter<number>();

  readonly pageSize = 4;
  readonly showAll  = signal(false);

  readonly _providers = signal<Provider[]>([]);

  readonly visibleProviders = computed(() =>
    this.showAll() ? this._providers() : this._providers().slice(0, this.pageSize)
  );

  readonly hasMore = computed(() => this._providers().length > this.pageSize);

  readonly selectedProvider = signal<Provider | null>(null);
  readonly submitting        = signal(false);
  readonly booking           = signal<BookingForm>({ service: '', location: 'Dar es Salaam', schedule: 'Today' });

  constructor(
    private readonly toast: ToastService,
    private readonly api: MarketplaceApiService,
    private readonly auth: AuthService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['providers']) {
      this._providers.set(this.providers);
    }
  }

  viewProvider(provider: Provider): void {
    this.selectedProvider.set(provider);
    this.booking.set({
      service:  (provider.specialties?.[0]) ?? provider.trade,
      location: 'Dar es Salaam',
      schedule: provider.availability
    });
  }

  updateBooking(field: keyof BookingForm, value: string): void {
    this.booking.update((b) => ({ ...b, [field]: value }));
  }

  bookProvider(): void {
    const provider = this.selectedProvider();
    if (!provider) return;

    if (!this.auth.isAuthenticated()) {
      this.toast.show('Please log in to book a provider.', 'error');
      return;
    }

    if (!provider.id) {
      this.toast.show('Provider data is not available yet.', 'error');
      return;
    }

    this.submitting.set(true);
    this.api.bookProvider(provider.id, this.booking()).subscribe({
      next: () => {
        this._providers.update((list) => list.filter((p) => p.id !== provider.id));
        this.providerBooked.emit(provider.id!);
        this.submitting.set(false);
        this.closeProfile();
        this.toast.show(`Booking confirmed with ${provider.name} — view it in your dashboard.`);
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = err?.error?.message ?? 'Failed to submit booking. Please try again.';
        this.toast.show(msg, 'error');
      }
    });
  }

  closeProfile(): void {
    this.selectedProvider.set(null);
  }
}
