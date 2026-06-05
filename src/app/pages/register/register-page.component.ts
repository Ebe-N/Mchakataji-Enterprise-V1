import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, SSOProvider, UserRole } from '../../services/auth.service';

type RoleOption = { value: UserRole; label: string; description: string };

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.css'
})
export class RegisterPageComponent implements OnInit {
  readonly name = signal('');
  readonly email = signal('');
  readonly phone = signal('');
  readonly password = signal('');
  readonly confirmPassword = signal('');
  readonly selectedRole = signal<UserRole>('customer');
  readonly localError = signal('');
  readonly apiError = this.auth.regError;
  readonly error = computed(() => this.localError() || this.apiError());
  readonly returnUrl = signal('');

  readonly roleOptions: RoleOption[] = [
    {
      value: 'customer',
      label: 'Customer',
      description: 'Access services, apply for tenders, and book professionals.'
    },
    {
      value: 'provider',
      label: 'Service Provider',
      description: 'Offer your professional services and receive booking requests.'
    },
    {
      value: 'supplier',
      label: 'Supplier / Vendor',
      description: 'Bid on tenders and supply goods or materials to organisations.'
    }
  ];

  constructor(
    private readonly auth: AuthService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    const ru = this.route.snapshot.queryParams['returnUrl'] ?? '';
    this.returnUrl.set(ru);
    if (this.auth.isAuthenticated()) {
      this.router.navigateByUrl(ru || '/dashboard');
    }
  }

  register(): void {
    if (!this.name() || !this.email() || !this.password()) {
      this.localError.set('Please fill in all required fields.');
      return;
    }
    if (this.password() !== this.confirmPassword()) {
      this.localError.set('Passwords do not match.');
      return;
    }
    if (this.password().length < 8) {
      this.localError.set('Password must be at least 8 characters.');
      return;
    }
    this.localError.set('');
    this.auth.register(
      this.name(), this.email(), this.phone(), this.password(),
      this.selectedRole(), this.returnUrl() || undefined
    );
  }

  loginWithSSO(provider: SSOProvider): void {
    this.auth.loginWithSSO(provider, this.returnUrl() || undefined);
  }
}
