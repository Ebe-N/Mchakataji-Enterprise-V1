import { CommonModule } from '@angular/common';
import { Component, computed, EventEmitter, Input, Output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ServiceCategory } from '../../models/marketplace.models';

@Component({
  selector: 'app-services-marketplace',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './services-marketplace.component.html',
  styleUrl: './services-marketplace.component.css'
})
export class ServicesMarketplaceComponent {
  private readonly _categories = signal<ServiceCategory[]>([]);

  @Input({ required: true }) set categories(value: ServiceCategory[]) {
    this._categories.set(value);
    this.currentPage.set(0);
  }
  @Input({ required: true }) serviceOptions: string[] = [];
  @Input({ required: true }) selectedCategory = 'All';
  @Output() categorySelected = new EventEmitter<string>();
  @Output() quoteRequested = new EventEmitter<string>();

  readonly pageSize = 3;
  readonly currentPage = signal(0);
  readonly transitioning = signal(false);

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this._categories().length / this.pageSize))
  );

  readonly visibleCategories = computed(() => {
    const start = this.currentPage() * this.pageSize;
    return this._categories().slice(start, start + this.pageSize);
  });

  readonly pagesArray = computed(() =>
    Array.from({ length: this.totalPages() }, (_, i) => i)
  );

  goToPage(page: number): void {
    if (page === this.currentPage()) return;
    this.flip(() => this.currentPage.set(page));
  }

  next(): void {
    if (this.currentPage() < this.totalPages() - 1) {
      this.flip(() => this.currentPage.update(p => p + 1));
    }
  }

  prev(): void {
    if (this.currentPage() > 0) {
      this.flip(() => this.currentPage.update(p => p - 1));
    }
  }

  serviceUrl(category: ServiceCategory): string {
    return `/services/${category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
  }

  private flip(change: () => void): void {
    this.transitioning.set(true);
    setTimeout(() => { change(); this.transitioning.set(false); }, 140);
  }
}
