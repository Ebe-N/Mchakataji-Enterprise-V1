import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService, SSOProvider, UserRole } from '../../services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent implements OnInit {
  readonly email     = signal('customer@mchakataji.co.tz');
  readonly password  = signal('password');
  readonly role      = signal<UserRole>('customer');
  readonly roles: UserRole[] = ['customer', 'provider', 'supplier', 'admin'];
  readonly returnUrl = signal('');
  readonly error     = signal('');

  constructor(
    private readonly auth: AuthService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.returnUrl.set(this.route.snapshot.queryParams['returnUrl'] ?? '');
    const err = this.route.snapshot.queryParams['error'];
    if (err === 'oauth_no_email') this.error.set('Your SSO account has no accessible email. Please use email login.');
    if (err === 'account_suspended') this.error.set('Your account has been suspended. Contact support.');
  }

  login(): void {
    this.auth.login(this.email(), this.password(), this.role(), this.returnUrl() || undefined);
  }

  loginWithSSO(provider: SSOProvider): void {
    this.auth.loginWithSSO(provider, this.returnUrl() || undefined);
  }
}
