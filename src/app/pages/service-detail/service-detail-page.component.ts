import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { RequestForm } from '../../models/marketplace.models';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { MarketplaceDataService } from '../../services/marketplace-data.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-service-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './service-detail-page.component.html',
  styleUrl: './service-detail-page.component.css'
})
export class ServiceDetailPageComponent {
  readonly slug    = this.route.snapshot.paramMap.get('slug') ?? '';
  readonly service = this.data.findService(this.slug);
  readonly form    = signal<RequestForm>({
    ...this.data.defaultRequest,
    service: this.service?.name ?? this.data.defaultRequest.service
  });
  readonly saved = signal(false);
  readonly matchedProviders = computed(() => {
    const serviceName = this.form().service.toLowerCase();
    return this.data.providers.filter(p =>
      (p.specialties ?? []).some(s => s.toLowerCase().includes(serviceName) || serviceName.includes(s.toLowerCase()))
    );
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly api: MarketplaceApiService,
    readonly data: MarketplaceDataService,
    private readonly toast: ToastService,
    title: Title
  ) {
    if (this.service) title.setTitle(`${this.service.name} – Mchakataji`);
  }

  update(field: keyof RequestForm, value: string): void {
    this.form.update(f => ({ ...f, [field]: value }));
    this.saved.set(false);
  }

  submit(): void {
    if (!this.auth.isAuthenticated()) { this.router.navigate(['/login']); return; }
    const request = { ...this.form(), id: `REQ-${Date.now()}`, status: 'Matching providers', createdAt: new Date().toLocaleString() };
    const saved = localStorage.getItem('mchakataji.requests');
    const list  = saved ? (JSON.parse(saved) as unknown[]) : [];
    localStorage.setItem('mchakataji.requests', JSON.stringify([request, ...list]));
    this.api.createRequest(this.form()).subscribe({ error: () => undefined });
    this.saved.set(true);
    this.toast.show('Request submitted — we\'re matching you with providers.');
  }
}
