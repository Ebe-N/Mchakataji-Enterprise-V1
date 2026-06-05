import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { SubscriptionService } from '../services/subscription.service';

export const subscriptionGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const sub = inject(SubscriptionService);
  const router = inject(Router);
  const returnUrl = state.url;

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/register'], { queryParams: { returnUrl } });
  }

  const role = auth.role();
  if (role !== 'customer') return true;

  if (!sub.hasActiveSubscription()) {
    return router.createUrlTree(['/subscribe'], { queryParams: { returnUrl } });
  }

  return true;
};
