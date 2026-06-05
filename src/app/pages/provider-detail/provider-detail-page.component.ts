import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { ToastService } from '../../services/toast.service';
import { Provider } from '../../models/marketplace.models';

@Component({
  selector: 'app-provider-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './provider-detail-page.component.html',
  styleUrl: './provider-detail-page.component.css'
})
export class ProviderDetailPageComponent implements OnInit {
  readonly id       = Number(this.route.snapshot.paramMap.get('id') ?? 0);
  readonly loading  = signal(true);
  readonly provider = signal<Provider | undefined>(undefined);
  readonly saved    = signal(false);
  readonly booking  = signal({ service: 'Plumbing', location: 'Dar es Salaam', schedule: 'Today' });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly api: MarketplaceApiService,
    private readonly toast: ToastService,
    private readonly title: Title
  ) {}

  ngOnInit(): void {
    this.api.getProvider(this.id).subscribe({
      next: (p) => {
        this.provider.set(p);
        this.loading.set(false);
        this.booking.update((b) => ({
          ...b,
          service:  p.specialties?.[0] ?? p.trade,
          schedule: p.availability
        }));
        this.title.setTitle(`${p.name} – Mchakataji`);
      },
      error: () => this.loading.set(false)
    });
  }

  update(field: 'service' | 'location' | 'schedule', value: string): void {
    this.booking.update((b) => ({ ...b, [field]: value }));
    this.saved.set(false);
  }

  submit(): void {
    if (!this.auth.isAuthenticated()) { this.router.navigate(['/login']); return; }
    const p = this.provider();
    if (!p?.id) return;

    this.api.bookProvider(p.id, this.booking()).subscribe({
      next: () => {
        this.saved.set(true);
        this.toast.show(`Booking confirmed with ${p.name} — view it in your dashboard.`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Failed to confirm booking.';
        this.toast.show(msg, 'error');
      }
    });
  }
}
