import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DeliveryUpdate,
  PaymentOption,
  Provider,
  RequestForm,
  ServiceCategory,
  Tender
} from '../../models/marketplace.models';

type FlowStage = 'discover' | 'request' | 'match' | 'book' | 'deliver' | 'complete';

type ServiceJob = {
  id: string;
  service: string;
  location: string;
  providerName: string;
  payment: string;
  status: 'Booked' | 'In progress' | 'Completed';
  rating?: number;
  review?: string;
  createdAt: string;
};

@Component({
  selector: 'app-service-flow',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './service-flow.component.html',
  styleUrl: './service-flow.component.css'
})
export class ServiceFlowComponent implements OnInit {
  @Input({ required: true }) categories: ServiceCategory[] = [];
  @Input({ required: true }) providers: Provider[] = [];
  @Input({ required: true }) tenders: Tender[] = [];
  @Input({ required: true }) form!: RequestForm;
  @Input({ required: true }) submitted = false;

  @Output() serviceSelected = new EventEmitter<string>();
  @Output() requestSubmitted = new EventEmitter<void>();

  readonly stage = signal<FlowStage>('discover');
  readonly selectedProviderName = signal('');
  readonly selectedPayment = signal('M-Pesa');
  readonly rating = signal(5);
  readonly review = signal('Fast response and clear communication.');
  readonly activeJobId = signal('');
  readonly jobs = signal<ServiceJob[]>([]);

  readonly paymentOptions: PaymentOption[] = [
    { name: 'M-Pesa', detail: 'Pay securely by mobile money after accepting a quote.' },
    { name: 'Card', detail: 'Use a debit or credit card for business or personal bookings.' },
    { name: 'Invoice', detail: 'Request an invoice for company procurement approval.' }
  ];

  readonly deliveryUpdates: DeliveryUpdate[] = [
    { status: 'Provider confirmed', detail: 'The selected provider has accepted the booking window.' },
    { status: 'On the way', detail: 'Arrival and service progress can be tracked from this panel.' },
    { status: 'Service in progress', detail: 'The user can confirm milestones before completion.' }
  ];

  readonly activeService = computed(() => {
    return this.categories.find((category) => category.name === this.form.service) ?? this.categories[0];
  });

  readonly matchedProviders = computed(() => {
    const service = this.form.service.toLowerCase();
    const directMatches = this.providers.filter((provider) =>
      (provider.specialties ?? []).some((specialty) => specialty.toLowerCase().includes(service) || service.includes(specialty.toLowerCase()))
    );

    return directMatches.length > 0 ? directMatches : this.providers;
  });

  readonly selectedProvider = computed(() => {
    const providerName = this.selectedProviderName();
    return this.providers.find((provider) => provider.name === providerName) ?? this.matchedProviders()[0];
  });

  readonly relatedTender = computed(() => {
    const service = this.form.service.toLowerCase();
    return this.tenders.find((tender) => tender.category.toLowerCase() === service);
  });

  readonly activeJob = computed(() => {
    return this.jobs().find((job) => job.id === this.activeJobId()) ?? this.jobs()[0];
  });

  ngOnInit(): void {
    const saved = localStorage.getItem('mchakataji.serviceJobs');
    this.jobs.set(saved ? (JSON.parse(saved) as ServiceJob[]) : []);
  }

  selectService(service: string): void {
    this.serviceSelected.emit(service);
    this.stage.set('request');
  }

  moveTo(stage: FlowStage): void {
    this.stage.set(stage);
  }

  submitAndMatch(): void {
    this.requestSubmitted.emit();
    this.stage.set('match');
  }

  selectProvider(providerName: string): void {
    this.selectedProviderName.set(providerName);
    this.stage.set('book');
  }

  confirmBooking(): void {
    const provider = this.selectedProvider();
    const job: ServiceJob = {
      id: `JOB-${Date.now()}`,
      service: this.form.service,
      location: this.form.location,
      providerName: provider.name,
      payment: this.selectedPayment(),
      status: 'Booked',
      createdAt: new Date().toLocaleString()
    };

    this.activeJobId.set(job.id);
    this.saveJobs([job, ...this.jobs()]);
    this.stage.set('deliver');
  }

  startDelivery(): void {
    this.updateActiveJob('In progress');
  }

  completeJob(): void {
    const job = this.activeJob();
    if (!job) {
      return;
    }

    const jobs = this.jobs().map((item) =>
      item.id === job.id
        ? { ...item, status: 'Completed' as const, rating: this.rating(), review: this.review() }
        : item
    );
    this.saveJobs(jobs);
    this.stage.set('complete');
  }

  private updateActiveJob(status: ServiceJob['status']): void {
    const job = this.activeJob();
    if (!job) {
      return;
    }

    this.saveJobs(this.jobs().map((item) => (item.id === job.id ? { ...item, status } : item)));
  }

  private saveJobs(jobs: ServiceJob[]): void {
    this.jobs.set(jobs);
    localStorage.setItem('mchakataji.serviceJobs', JSON.stringify(jobs));
  }
}
