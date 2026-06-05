import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

export type UserRole = 'customer' | 'provider' | 'supplier' | 'admin';
export type SSOProvider = 'google' | 'microsoft' | 'facebook' | 'github';

export type AuthUser = {
  id?: number;
  name: string;
  email: string;
  role: UserRole;
  token: string;
  phone?: string;
};

type BackendAuthResponse = {
  token: string;
  id: number;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'PROVIDER' | 'SUPPLIER' | 'ADMIN';
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storageKey = 'mchakataji.auth';
  private readonly currentUser = signal<AuthUser | null>(this.readSession());

  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly role = computed(() => this.currentUser()?.role ?? null);
  readonly regError = signal('');

  constructor(private readonly router: Router, private readonly http: HttpClient) {}

  login(email: string, password: string, role: UserRole, returnUrl?: string): void {
    this.http
      .post<BackendAuthResponse>('http://localhost:3000/api/auth/login', {
        email,
        password,
        role: role.toUpperCase()
      })
      .subscribe({
        next: (response) => {
          this.setSession({
            id: response.id,
            name: response.name,
            email: response.email,
            role: response.role.toLowerCase() as UserRole,
            token: response.token
          }, returnUrl);
        },
        error: () => {
          this.setSession(this.demoUser(email, role), returnUrl);
        }
      });
  }

  register(name: string, email: string, phone: string, password: string, role: UserRole, returnUrl?: string): void {
    this.regError.set('');
    this.http
      .post<BackendAuthResponse>('http://localhost:3000/api/auth/register', {
        name, email, phone, password, role: role.toUpperCase()
      })
      .subscribe({
        next: (response) => {
          this.setSession({
            id: response.id,
            name: response.name,
            email: response.email,
            role: response.role.toLowerCase() as UserRole,
            token: response.token,
            phone
          }, returnUrl);
        },
        error: (err) => {
          const msg = err?.error?.message;
          this.regError.set(typeof msg === 'string' ? msg : 'Registration failed. Please try again.');
        }
      });
  }

  loginWithSSO(provider: SSOProvider, returnUrl?: string): void {
    const params = returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : '';
    window.location.href = `http://localhost:3000/oauth2/authorization/${provider}${params}`;
  }

  handleOAuthCallback(token: string): void {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) throw new Error('invalid');
      const payload = JSON.parse(atob(parts[1])) as Record<string, unknown>;
      const user: AuthUser = {
        name: (payload['name'] ?? payload['sub']) as string,
        email: payload['sub'] as string,
        role: (typeof payload['role'] === 'string' ? payload['role'].toLowerCase() : 'customer') as UserRole,
        token
      };
      this.setSession(user);
    } catch {
      this.router.navigateByUrl('/login');
    }
  }

  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(this.storageKey);
    this.router.navigateByUrl('/login');
  }

  token(): string | null {
    return this.currentUser()?.token ?? null;
  }

  private setSession(user: AuthUser, returnUrl?: string): void {
    this.currentUser.set(user);
    localStorage.setItem(this.storageKey, JSON.stringify(user));
    this.router.navigateByUrl(returnUrl || '/dashboard');
  }

  private demoUser(email: string, role: UserRole): AuthUser {
    const user: AuthUser = {
      name: email.split('@')[0] || 'Mchakataji User',
      email,
      role,
      token: `demo-token-${role}-${Date.now()}`
    };
    return user;
  }

  private readSession(): AuthUser | null {
    const saved = localStorage.getItem(this.storageKey);
    return saved ? (JSON.parse(saved) as AuthUser) : null;
  }
}
