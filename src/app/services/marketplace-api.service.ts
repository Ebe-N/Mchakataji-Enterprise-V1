import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationView, BookingView, Provider, RequestForm, Tender } from '../models/marketplace.models';
import { ApiService } from './api.service';
import { UserRole } from './auth.service';

@Injectable({ providedIn: 'root' })
export class MarketplaceApiService {
  constructor(private readonly api: ApiService) {}

  login(email: string, password: string, role: UserRole): Observable<{ token: string }> {
    return this.api.post<{ token: string }>('/auth/login', { email, password, role });
  }

  getProviders(): Observable<Provider[]> {
    return this.api.get<Provider[]>('/providers');
  }

  getProvider(id: number): Observable<Provider> {
    return this.api.get<Provider>(`/providers/${id}`);
  }

  getTenders(): Observable<Tender[]> {
    return this.api.get<Tender[]>('/tenders');
  }

  getTender(id: number): Observable<Tender> {
    return this.api.get<Tender>(`/tenders/${id}`);
  }

  createRequest(request: RequestForm): Observable<{ id: number }> {
    return this.api.post<{ id: number }>('/requests', request);
  }

  applyForTender(tenderId: number, application: unknown): Observable<{ id: number }> {
    return this.api.post<{ id: number }>(`/tenders/${tenderId}/applications`, application);
  }

  bookProvider(providerId: number, booking: unknown): Observable<{ id: number }> {
    return this.api.post<{ id: number }>(`/providers/${providerId}/bookings`, booking);
  }

  getMyBookings(): Observable<BookingView[]> {
    return this.api.get<BookingView[]>('/bookings/mine');
  }

  getMyApplications(): Observable<ApplicationView[]> {
    return this.api.get<ApplicationView[]>('/applications/mine');
  }
}
