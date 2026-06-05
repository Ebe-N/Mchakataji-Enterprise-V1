import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApplicationView, BookingView } from '../../models/marketplace.models';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { MarketplaceApiService } from '../../services/marketplace-api.service';
import { SubscriptionService } from '../../services/subscription.service';
import { ToastService } from '../../services/toast.service';

type SavedRequest = { id: string; service: string; location: string; budget: string; schedule: string; details: string; status: string; createdAt: string };
type ServiceJob   = { id: string; service: string; location: string; providerName: string; payment: string; status: string; createdAt: string; rating?: number; review?: string };
type AdminUser    = { id: number; name: string; email: string; phone: string; role: string; ssoProvider: string; active: boolean; createdAt: string };
type PlatformStats = { totalUsers: number; customers: number; providers: number; suppliers: number; admins: number; serviceRequests: number; tenderApplications: number; providerBookings: number; activeSubscriptions: number };

export type DashboardTab = 'overview' | 'requests' | 'applications' | 'bookings' | 'jobs' | 'admin';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css'
})
export class DashboardPageComponent implements OnInit {
  readonly user            = this.auth.user;
  readonly subscription    = this.subscriptionSvc.subscription;
  readonly hasSubscription = this.subscriptionSvc.hasActiveSubscription;
  readonly activeTab       = signal<DashboardTab>('overview');

  readonly requests     = signal<SavedRequest[]>([]);
  readonly applications = signal<ApplicationView[]>([]);
  readonly bookings     = signal<BookingView[]>([]);
  readonly jobs         = signal<ServiceJob[]>([]);

  readonly adminUsers    = signal<AdminUser[]>([]);
  readonly platformStats = signal<PlatformStats | null>(null);
  readonly adminLoading  = signal(false);
  readonly editingRoleFor = signal<number | null>(null);
  readonly roles = ['CUSTOMER', 'PROVIDER', 'SUPPLIER', 'ADMIN'];

  readonly isAdmin    = computed(() => this.auth.role() === 'admin');
  readonly isProvider = computed(() => this.auth.role() === 'provider');

  readonly availableTabs = computed(() => {
    const role = this.auth.role();
    const tabs: { id: DashboardTab; label: string; count: () => number }[] = [
      { id: 'overview', label: 'Overview', count: () => 0 }
    ];
    if (role === 'customer' || role === 'admin') {
      tabs.push(
        { id: 'requests',     label: 'Service Requests',    count: () => this.requests().length },
        { id: 'applications', label: 'Tender Applications', count: () => this.applications().length },
        { id: 'bookings',     label: 'Provider Bookings',   count: () => this.bookings().length },
        { id: 'jobs',         label: 'Service Jobs',        count: () => this.jobs().length }
      );
    } else if (role === 'provider') {
      tabs.push(
        { id: 'bookings',     label: 'Incoming Bookings',   count: () => this.bookings().length },
        { id: 'applications', label: 'Tender Applications', count: () => this.applications().length },
        { id: 'jobs',         label: 'Service Jobs',        count: () => this.jobs().length }
      );
    } else if (role === 'supplier') {
      tabs.push({ id: 'applications', label: 'Tender Applications', count: () => this.applications().length });
    }
    if (role === 'admin') {
      tabs.push({ id: 'admin', label: 'User Management', count: () => this.adminUsers().length });
    }
    return tabs;
  });

  readonly totalActivity = computed(() =>
    this.requests().length + this.applications().length + this.bookings().length + this.jobs().length
  );

  constructor(
    private readonly auth: AuthService,
    private readonly subscriptionSvc: SubscriptionService,
    private readonly api: ApiService,
    private readonly marketApi: MarketplaceApiService,
    private readonly toast: ToastService
  ) {}

  ngOnInit(): void {
    this.requests.set(this.loadLocal<SavedRequest>('mchakataji.requests'));
    this.jobs.set(this.loadLocal<ServiceJob>('mchakataji.serviceJobs'));

    this.marketApi.getMyBookings().subscribe({
      next:  (list) => this.bookings.set(list),
      error: () => {}
    });
    this.marketApi.getMyApplications().subscribe({
      next:  (list) => this.applications.set(list),
      error: () => {}
    });

    if (this.isAdmin()) this.loadAdminData();
    this.subscriptionSvc.syncFromBackend();
  }

  loadAdminData(): void {
    this.adminLoading.set(true);
    this.api.get<AdminUser[]>('/admin/users').subscribe({
      next:  (users) => { this.adminUsers.set(users); this.adminLoading.set(false); },
      error: () => this.adminLoading.set(false)
    });
    this.api.get<PlatformStats>('/admin/stats').subscribe({
      next:  (stats) => this.platformStats.set(stats),
      error: () => {}
    });
  }

  updateRole(userId: number, newRole: string): void {
    this.api.patch(`/admin/users/${userId}/role`, { role: newRole }).subscribe({
      next: () => {
        this.adminUsers.update((list) => list.map((u) => u.id === userId ? { ...u, role: newRole } : u));
        this.editingRoleFor.set(null);
        this.toast.show('User role updated.');
      },
      error: (err) => this.toast.show(err?.error?.message ?? 'Failed to update role.', 'error')
    });
  }

  toggleUserActive(userId: number, active: boolean): void {
    this.api.patch(`/admin/users/${userId}/active`, { active }).subscribe({
      next: () => {
        this.adminUsers.update((list) => list.map((u) => u.id === userId ? { ...u, active } : u));
        this.toast.show(`Account ${active ? 'activated' : 'suspended'}.`);
      },
      error: () => this.toast.show('Failed to update account status.', 'error')
    });
  }

  jobStatusClass(status: string): string {
    if (status === 'Completed')   return 'badge-success';
    if (status === 'In progress') return 'badge-info';
    return 'badge-pending';
  }

  roleBadgeClass(role: string): string {
    const map: Record<string, string> = { ADMIN: 'badge-admin', PROVIDER: 'badge-provider', SUPPLIER: 'badge-supplier', CUSTOMER: 'badge-info' };
    return map[role] ?? 'badge-info';
  }

  private loadLocal<T>(key: string): T[] {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  }
}
