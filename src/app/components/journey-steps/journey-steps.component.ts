import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { JourneyStep } from '../../models/marketplace.models';

@Component({
  selector: 'app-journey-steps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './journey-steps.component.html',
  styleUrl: './journey-steps.component.css'
})
export class JourneyStepsComponent {
  @Input({ required: true }) steps: JourneyStep[] = [];
}
