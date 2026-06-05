import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-oauth-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="callback-screen">
      <div class="callback-card">
        <svg class="spinner" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3"
                  fill="none" stroke-dasharray="40" stroke-dashoffset="10"/>
        </svg>
        <p *ngIf="!error">Completing sign-in…</p>
        <p *ngIf="error" class="error-text">{{ error }}</p>
      </div>
    </div>
  `,
  styles: [`
    .callback-screen {
      min-height: 70vh;
      display: grid;
      place-items: center;
    }
    .callback-card {
      display: grid;
      place-items: center;
      gap: 16px;
      padding: 40px;
    }
    .spinner {
      width: 40px;
      height: 40px;
      color: var(--blue-800);
      animation: spin 0.9s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    p { margin: 0; color: var(--muted); font-weight: 700; }
    .error-text { color: #c0392b; }
  `]
})
export class OAuthCallbackComponent implements OnInit {
  error = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    const err   = this.route.snapshot.queryParamMap.get('error');

    if (err) {
      this.error = err === 'oauth_no_email'
        ? 'Your account does not have an accessible email address. Please use email registration.'
        : err === 'account_suspended'
        ? 'Your account has been suspended. Contact support.'
        : 'Sign-in failed. Please try again.';
      return;
    }

    if (!token) {
      this.error = 'No token received. Please try again.';
      return;
    }

    this.auth.handleOAuthCallback(token);
  }
}
