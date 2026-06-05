import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Tender } from '../../models/marketplace.models';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { ToastService } from '../../services/toast.service';

type ApplicationForm = { companyName: string; contact: string; bidAmount: string; notes: string };

@Component({
  selector: 'app-tender-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './tender-portal.component.html',
  styleUrl: './tender-portal.component.css'
})
export class TenderPortalComponent implements OnChanges {
  @Input({ required: true }) tenders: Tender[] = [];
  @Output() tenderApplied = new EventEmitter<number>();

  readonly pageSize = 3;
  readonly showAll  = signal(false);

  readonly _tenders = signal<Tender[]>([]);

  readonly visibleTenders = computed(() =>
    this.showAll() ? this._tenders() : this._tenders().slice(0, this.pageSize)
  );

  readonly hasMore = computed(() => this._tenders().length > this.pageSize);

  readonly selectedTender = signal<Tender | null>(null);
  readonly submitting     = signal(false);
  readonly application    = signal<ApplicationForm>({ companyName: '', contact: '', bidAmount: '', notes: '' });

  constructor(
    private readonly toast: ToastService,
    private readonly api: MarketplaceApiService,
    private readonly auth: AuthService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tenders']) {
      this._tenders.set(this.tenders);
    }
  }

  viewTender(tender: Tender): void {
    this.selectedTender.set(tender);
    this.application.update((f) => ({ ...f, bidAmount: tender.budget }));
  }

  updateApplication(field: keyof ApplicationForm, value: string): void {
    this.application.update((f) => ({ ...f, [field]: value }));
  }

  submitApplication(): void {
    const tender = this.selectedTender();
    if (!tender) return;

    if (!this.auth.isAuthenticated()) {
      this.toast.show('Please log in to submit an application.', 'error');
      return;
    }

    if (!tender.id) {
      this.toast.show('Tender data is not available yet.', 'error');
      return;
    }

    this.submitting.set(true);
    const form = this.application();

    this.api.applyForTender(tender.id, {
      companyName: form.companyName || 'Unnamed supplier',
      contact:     form.contact || 'No contact provided',
      bidAmount:   form.bidAmount || tender.budget,
      notes:       form.notes
    }).subscribe({
      next: () => {
        this._tenders.update((list) => list.filter((t) => t.id !== tender.id));
        this.tenderApplied.emit(tender.id!);
        this.submitting.set(false);
        this.application.set({ companyName: '', contact: '', bidAmount: '', notes: '' });
        this.closeTender();
        this.toast.show('Application submitted — view it in your dashboard.');
      },
      error: (err) => {
        this.submitting.set(false);
        const msg = err?.error?.message ?? 'Failed to submit application. Please try again.';
        this.toast.show(msg, 'error');
      }
    });
  }

  closeTender(): void {
    this.selectedTender.set(null);
  }
}
