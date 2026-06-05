import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { subscriptionGuard } from './guards/subscription.guard';
import { DashboardPageComponent } from './pages/dashboard/dashboard-page.component';
import { HomePageComponent } from './pages/home/home-page.component';
import { LoginPageComponent } from './pages/login/login-page.component';
import { OAuthCallbackComponent } from './pages/oauth-callback/oauth-callback.component';
import { ProviderDetailPageComponent } from './pages/provider-detail/provider-detail-page.component';
import { RegisterPageComponent } from './pages/register/register-page.component';
import { ServiceDetailPageComponent } from './pages/service-detail/service-detail-page.component';
import { SubscriptionPageComponent } from './pages/subscription/subscription-page.component';
import { TenderDetailPageComponent } from './pages/tender-detail/tender-detail-page.component';

export const routes: Routes = [
  { path: '',              component: HomePageComponent,         title: 'Mchakataji Enterprise – Tanzania\'s Business Platform' },
  { path: 'login',         component: LoginPageComponent,        title: 'Login – Mchakataji' },
  { path: 'register',      component: RegisterPageComponent,     title: 'Create Account – Mchakataji' },
  { path: 'oauth2/callback', component: OAuthCallbackComponent,  title: 'Signing in – Mchakataji' },
  { path: 'subscribe',     component: SubscriptionPageComponent, title: 'Subscription Plans – Mchakataji', canActivate: [authGuard] },
  { path: 'dashboard',     component: DashboardPageComponent,    title: 'Dashboard – Mchakataji',          canActivate: [authGuard] },
  { path: 'services/:slug', component: ServiceDetailPageComponent,  canActivate: [subscriptionGuard] },
  { path: 'tenders/:id',   component: TenderDetailPageComponent,    canActivate: [subscriptionGuard] },
  { path: 'providers/:id', component: ProviderDetailPageComponent,  canActivate: [subscriptionGuard] },
  { path: '**', redirectTo: '' }
];
