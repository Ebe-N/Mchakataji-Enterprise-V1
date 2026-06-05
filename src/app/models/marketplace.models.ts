export type ServiceAccent = 'blue' | 'orange' | 'green' | 'violet';

export type ServiceCategory = {
  name: string;
  summary: string;
  icon: string;
  accent: ServiceAccent;
  tags: string[];
  requestFields: string[];
  deliverables: string[];
  estimatedTurnaround: string;
};

export type Tender = {
  id?: number;
  title: string;
  organization: string;
  category: string;
  budget: string;
  deadline: string;
  location: string;
};

export type Provider = {
  id?: number;
  name: string;
  trade: string;
  rating: number;
  distance: string;
  jobs: number;
  verified: boolean;
  specialties?: string[];
  quote: string;
  availability: string;
  responseTime: string;
};

export type BookingView = {
  id: number;
  providerName: string;
  customerName: string;
  customerEmail: string;
  service: string;
  location: string;
  schedule: string;
  status: string;
  createdAt: string;
};

export type ApplicationView = {
  id: number;
  tenderId: number;
  tenderTitle: string;
  tenderOrganization: string;
  applicantName: string;
  applicantEmail: string;
  companyName: string;
  contact: string;
  bidAmount: string;
  notes: string;
  status: string;
  submittedAt: string;
};

export type RequestForm = {
  service: string;
  location: string;
  budget: string;
  schedule: string;
  details: string;
};

export type PlatformStat = {
  value: string;
  label: string;
};

export type JourneyStep = {
  name: string;
  context: string;
  action: string;
};

export type PaymentOption = {
  name: string;
  detail: string;
};

export type DeliveryUpdate = {
  status: string;
  detail: string;
};
