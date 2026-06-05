import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HeroSearchComponent } from '../../components/hero-search/hero-search.component';
import { JourneyStepsComponent } from '../../components/journey-steps/journey-steps.component';
import { ProviderListComponent } from '../../components/provider-list/provider-list.component';
import { QuickStatsComponent } from '../../components/quick-stats/quick-stats.component';
import { ServicesMarketplaceComponent } from '../../components/services-marketplace/services-marketplace.component';
import { TenderPortalComponent } from '../../components/tender-portal/tender-portal.component';
import { Provider, Tender } from '../../models/marketplace.models';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { MarketplaceDataService } from '../../services/marketplace-data.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    HeroSearchComponent,
    JourneyStepsComponent,
    ProviderListComponent,
    QuickStatsComponent,
    ServicesMarketplaceComponent,
    TenderPortalComponent
  ],
  templateUrl: './home-page.component.html'
})
export class HomePageComponent implements OnInit {
  readonly query            = signal('');
  readonly selectedCategory = signal('All');
  readonly categories       = this.data.categories;
  readonly journey          = this.data.journey;
  readonly stats            = this.data.stats;
  readonly serviceOptions   = ['All', ...this.categories.map((c) => c.name), 'Tenders'];

  readonly providers        = signal<Provider[]>(this.data.providers);
  readonly tenders          = signal<Tender[]>(this.data.tenders);

  private readonly appliedTenderIds = signal<Set<number>>(new Set());

  readonly filteredCategories = computed(() => {
    const query    = this.query().trim().toLowerCase();
    const category = this.selectedCategory();
    return this.categories.filter((item) => {
      const matchesCategory = category === 'All' || category === item.name;
      const matchesQuery    = !query || item.name.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query) ||
        item.tags.some((tag) => tag.includes(query));
      return matchesCategory && matchesQuery;
    });
  });

  readonly filteredTenders = computed(() => {
    const query    = this.query().trim().toLowerCase();
    const category = this.selectedCategory();
    const applied  = this.appliedTenderIds();
    return this.tenders().filter((tender) => {
      if (tender.id !== undefined && applied.has(tender.id)) return false;
      const matchesCategory = category === 'All' || category === 'Tenders' || category === tender.category;
      const haystack = `${tender.title} ${tender.organization} ${tender.category} ${tender.location}`.toLowerCase();
      return matchesCategory && (!query || haystack.includes(query));
    });
  });

  constructor(
    readonly data: MarketplaceDataService,
    private readonly marketApi: MarketplaceApiService,
    private readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    this.marketApi.getProviders().subscribe({
      next:  (list) => this.providers.set(list),
      error: () => {}
    });
    this.marketApi.getTenders().subscribe({
      next:  (list) => this.tenders.set(list),
      error: () => {}
    });
    if (this.auth.isAuthenticated()) {
      this.marketApi.getMyApplications().subscribe({
        next:  (apps) => this.appliedTenderIds.set(new Set(apps.map((a) => a.tenderId))),
        error: () => {}
      });
    }
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  onTenderApplied(tenderId: number): void {
    this.appliedTenderIds.update((s) => new Set([...s, tenderId]));
  }

  onProviderBooked(providerId: number): void {
    this.providers.update((list) => list.filter((p) => p.id !== providerId));
  }
}
