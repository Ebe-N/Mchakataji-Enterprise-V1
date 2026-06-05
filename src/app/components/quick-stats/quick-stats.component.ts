import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { PlatformStat } from '../../models/marketplace.models';

@Component({
  selector: 'app-quick-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quick-stats.component.html',
  styleUrl: './quick-stats.component.css'
})
export class QuickStatsComponent {
  @Input({ required: true }) stats: PlatformStat[] = [];
}
