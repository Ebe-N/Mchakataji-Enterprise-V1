import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { ToastService } from '../../services/toast.service';
import { Tender } from '../../models/marketplace.models';

@Component({
  selector: 'app-tender-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './tender-detail-page.component.html',
  styleUrl: './tender-detail-page.component.css'
})
export class TenderDetailPageComponent implements OnInit {
  readonly id          = Number(this.route.snapshot.paramMap.get('id') ?? 0);
  readonly loading     = signal(true);
  readonly tender      = signal<Tender | undefined>(undefined);
  readonly submitting  = signal(false);
  readonly application = signal({ companyName: '', contact: '', bidAmount: '', notes: '' });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly auth: AuthService,
    private readonly api: MarketplaceApiService,
    private readonly toast: ToastService,
    private readonly title: Title
  ) {}

  ngOnInit(): void {
    this.api.getTender(this.id).subscribe({
      next: (t) => {
        this.tender.set(t);
        this.loading.set(false);
        this.application.update((a) => ({ ...a, bidAmount: t.budget }));
        this.title.setTitle(`${t.title} – Mchakataji`);
      },
      error: () => this.loading.set(false)
    });
  }

  update(field: 'companyName' | 'contact' | 'bidAmount' | 'notes', value: string): void {
    this.application.update((a) => ({ ...a, [field]: value }));
  }

  submit(): void {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }
    const t = this.tender();
    if (!t?.id) return;

    this.submitting.set(true);
    this.api.applyForTender(t.id, this.application()).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.show('Application submitted — view it in your dashboard.');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = err?.error?.message ?? 'Failed to submit application.';
        this.toast.show(msg, 'error');
      }
    });
  }
}
