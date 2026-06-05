import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RequestForm, ServiceCategory } from '../../models/marketplace.models';

type SavedRequest = RequestForm & {
  id: string;
  status: 'Matching providers' | 'Awaiting details';
  createdAt: string;
};

@Component({
  selector: 'app-request-workflow',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './request-workflow.component.html',
  styleUrl: './request-workflow.component.css'
})
export class RequestWorkflowComponent implements OnInit {
  @Input({ required: true }) form!: RequestForm;
  @Input({ required: true }) categories: ServiceCategory[] = [];
  @Input({ required: true }) submitted = false;
  @Output() formUpdated = new EventEmitter<{ field: keyof RequestForm; value: string }>();
  @Output() requestSubmitted = new EventEmitter<void>();

  readonly savedRequests = signal<SavedRequest[]>([]);

  ngOnInit(): void {
    this.savedRequests.set(this.readRequests());
  }

  update(field: keyof RequestForm, value: string): void {
    this.formUpdated.emit({ field, value });
  }

  submit(): void {
    const request: SavedRequest = {
      ...this.form,
      id: `REQ-${Date.now()}`,
      status: this.form.details.trim() ? 'Matching providers' : 'Awaiting details',
      createdAt: new Date().toLocaleString()
    };

    const requests = [request, ...this.savedRequests()];
    this.savedRequests.set(requests);
    localStorage.setItem('mchakataji.requests', JSON.stringify(requests));
    this.requestSubmitted.emit();
  }

  removeRequest(id: string): void {
    const requests = this.savedRequests().filter((request) => request.id !== id);
    this.savedRequests.set(requests);
    localStorage.setItem('mchakataji.requests', JSON.stringify(requests));
  }

  private readRequests(): SavedRequest[] {
    const saved = localStorage.getItem('mchakataji.requests');
    return saved ? (JSON.parse(saved) as SavedRequest[]) : [];
  }
}
