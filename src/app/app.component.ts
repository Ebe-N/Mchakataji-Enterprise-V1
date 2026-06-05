import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { animate, query, style, transition, trigger } from '@angular/animations';
import { SiteFooterComponent } from './components/site-footer/site-footer.component';
import { SiteHeaderComponent } from './components/site-header/site-header.component';
import { ToastComponent } from './components/toast/toast.component';
import { ScrollTopComponent } from './components/scroll-top/scroll-top.component';

const routeFade = trigger('routeAnimation', [
  transition('* <=> *', [
    query(':enter', [
      style({ opacity: 0, transform: 'translateY(7px)' }),
      animate('180ms ease', style({ opacity: 1, transform: 'translateY(0)' }))
    ], { optional: true })
  ])
]);

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SiteFooterComponent, SiteHeaderComponent, ToastComponent, ScrollTopComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  animations: [routeFade]
})
export class AppComponent {
  routeKey(outlet: RouterOutlet): string {
    return outlet.isActivated ? (outlet.activatedRoute.snapshot.url[0]?.path ?? 'home') : '';
  }
}
