import { Injectable } from '@angular/core';
import { JourneyStep, PlatformStat, Provider, RequestForm, ServiceCategory, Tender } from '../models/marketplace.models';

@Injectable({ providedIn: 'root' })
export class MarketplaceDataService {
  readonly defaultRequest: RequestForm = {
    service: 'Plumbing',
    location: 'Dar es Salaam',
    budget: 'TSh 80,000 - 150,000',
    schedule: 'Today',
    details: ''
  };

  readonly categories: ServiceCategory[] = [
    {
      name: 'Office Supplies',
      summary: 'Stationery, furniture, printers, consumables, and recurring workplace needs.',
      icon: 'OS',
      accent: 'blue',
      tags: ['supplies', 'stationery', 'printers', 'furniture'],
      requestFields: ['Item list or bill of quantities', 'Delivery location', 'Expected quantity', 'Preferred delivery date'],
      deliverables: ['Supplier quotations', 'Availability confirmation', 'Delivery tracking'],
      estimatedTurnaround: 'Quotes in 2-6 hours'
    },
    {
      name: 'IT Support',
      summary: 'Reliable technical help, networking, software setup, and device maintenance.',
      icon: 'IT',
      accent: 'blue',
      tags: ['technology', 'software', 'networking', 'support'],
      requestFields: ['Device or system issue', 'Site access details', 'Urgency level', 'Preferred support window'],
      deliverables: ['Technician match', 'Diagnosis notes', 'Service completion report'],
      estimatedTurnaround: 'Same-day support'
    },
    {
      name: 'Safety Equipment',
      summary: 'Protective gear, workplace safety materials, signage, and compliance items.',
      icon: 'SE',
      accent: 'orange',
      tags: ['helmets', 'ppe', 'safety', 'equipment'],
      requestFields: ['PPE type', 'Compliance standard', 'Quantity', 'Delivery deadline'],
      deliverables: ['Supplier shortlist', 'Compliance confirmation', 'Procurement handoff'],
      estimatedTurnaround: 'Quotes in 1 business day'
    },
    {
      name: 'Construction',
      summary: 'Building materials, tools, skilled labor, site support, and contracting.',
      icon: 'CN',
      accent: 'green',
      tags: ['materials', 'tools', 'contracting', 'building'],
      requestFields: ['Work scope', 'Site location', 'Materials needed', 'Inspection date'],
      deliverables: ['Contractor options', 'Site visit booking', 'Progress tracking'],
      estimatedTurnaround: 'Site visit in 24-48 hours'
    },
    {
      name: 'Events',
      summary: 'Planning, rentals, venue support, catering coordination, and logistics.',
      icon: 'EV',
      accent: 'violet',
      tags: ['events', 'rentals', 'catering', 'logistics'],
      requestFields: ['Event date', 'Guest count', 'Venue location', 'Required rentals or catering'],
      deliverables: ['Vendor package', 'Booking confirmation', 'Event support tracking'],
      estimatedTurnaround: 'Package options in 1 day'
    },
    {
      name: 'Plumbing',
      summary: 'Emergency repairs, installations, leakage fixes, inspections, and maintenance.',
      icon: 'PL',
      accent: 'blue',
      tags: ['plumbing', 'leak', 'repair', 'pipe'],
      requestFields: ['Problem description', 'Photos or notes', 'Location', 'Preferred arrival time'],
      deliverables: ['Nearby plumber matches', 'Quote comparison', 'Job tracking and review'],
      estimatedTurnaround: 'Provider match in minutes'
    },
    {
      name: 'Electrical',
      summary: 'Home and office electrical fixes, installation, safety checks, and maintenance.',
      icon: 'EL',
      accent: 'orange',
      tags: ['electrical', 'wiring', 'power', 'installation'],
      requestFields: ['Issue description', 'Building type', 'Safety concern', 'Preferred schedule'],
      deliverables: ['Certified technician options', 'Secure booking', 'Completion report'],
      estimatedTurnaround: 'Same-day matching'
    },
    {
      name: 'Cleaning',
      summary: 'Residential, office, post-construction, and scheduled cleaning services.',
      icon: 'CL',
      accent: 'green',
      tags: ['cleaning', 'home', 'office', 'maintenance'],
      requestFields: ['Space type', 'Room or floor count', 'Cleaning frequency', 'Preferred time'],
      deliverables: ['Cleaner shortlist', 'Booking confirmation', 'Service rating'],
      estimatedTurnaround: 'Booking in under 1 hour'
    },
    {
      name: 'Tender Support',
      summary: 'Tender discovery, bid preparation guidance, supplier documents, and submission readiness.',
      icon: 'TS',
      accent: 'violet',
      tags: ['tender', 'bid', 'procurement', 'documents'],
      requestFields: ['Tender category', 'Submission deadline', 'Document gaps', 'Support needed'],
      deliverables: ['Relevant tender matches', 'Document checklist', 'Submission support plan'],
      estimatedTurnaround: 'Checklist in 2 hours'
    }
  ];

  readonly tenders: Tender[] = [
    {
      title: 'Supply of office stationery and printing materials',
      organization: 'Kigamboni Municipal Council',
      category: 'Office Supplies',
      budget: 'TSh 48M',
      deadline: '21 May 2026',
      location: 'Dar es Salaam'
    },
    {
      title: 'Network maintenance for regional offices',
      organization: 'Tanzania Logistics Board',
      category: 'IT Support',
      budget: 'TSh 72M',
      deadline: '27 May 2026',
      location: 'Dodoma'
    },
    {
      title: 'PPE procurement for field operations',
      organization: 'Lake Zone Infrastructure Ltd',
      category: 'Safety Equipment',
      budget: 'TSh 36M',
      deadline: '4 Jun 2026',
      location: 'Mwanza'
    },
    {
      title: 'Registered plumbing and maintenance providers',
      organization: 'Commercial Property Cooperative',
      category: 'Plumbing',
      budget: 'TSh 18M',
      deadline: '12 Jun 2026',
      location: 'Arusha'
    },
    {
      title: 'Event logistics and equipment hire framework',
      organization: 'National SME Forum',
      category: 'Events',
      budget: 'TSh 54M',
      deadline: '18 Jun 2026',
      location: 'Dar es Salaam'
    }
  ];

  readonly providers: Provider[] = [
    {
      name: 'John K.',
      trade: 'Plumber',
      rating: 4.8,
      distance: '2.3 km',
      jobs: 120,
      verified: true,
      specialties: ['Plumbing', 'Office Supplies'],
      quote: 'TSh 95,000',
      availability: 'Today, 3:00 PM',
      responseTime: 'Replies in 8 min'
    },
    {
      name: 'Asha M.',
      trade: 'IT Technician',
      rating: 4.9,
      distance: '3.1 km',
      jobs: 88,
      verified: true,
      specialties: ['IT Support', 'Electrical'],
      quote: 'TSh 120,000',
      availability: 'Tomorrow, 9:30 AM',
      responseTime: 'Replies in 12 min'
    },
    {
      name: 'Benson Group',
      trade: 'Construction Team',
      rating: 4.7,
      distance: '5.6 km',
      jobs: 214,
      verified: true,
      specialties: ['Construction', 'Safety Equipment', 'Cleaning'],
      quote: 'TSh 350,000',
      availability: 'Site visit this week',
      responseTime: 'Replies in 30 min'
    },
    {
      name: 'Neema Events Co.',
      trade: 'Event Logistics',
      rating: 4.8,
      distance: '4.2 km',
      jobs: 76,
      verified: true,
      specialties: ['Events', 'Tender Support'],
      quote: 'TSh 280,000',
      availability: 'Package review today',
      responseTime: 'Replies in 20 min'
    }
  ];

  readonly journey: JourneyStep[] = [
    { name: 'Discovery', context: 'App Home', action: 'User explores popular services, trusted professionals, and active opportunities.' },
    { name: 'Search', context: 'Finding Service', action: 'User searches by keyword or browses by category to find providers near them.' },
    { name: 'Request', context: 'Filling Form', action: 'User shares the issue, location, budget, quantity, and preferred time.' },
    { name: 'Matching', context: 'Receiving Proposals', action: 'User compares providers, ratings, response times, and prices.' },
    { name: 'Booking', context: 'Payment', action: 'User selects a provider and confirms payment by M-Pesa, card, or invoice.' },
    { name: 'Delivery', context: 'Service in Progress', action: 'User tracks arrival, progress, and milestone updates in real time.' },
    { name: 'Completion', context: 'Review', action: 'User confirms completion, releases payment, and leaves a review.' }
  ];

  readonly stats: PlatformStat[] = [
    { value: '10,000+', label: 'Verified suppliers' },
    { value: '5,000+', label: 'Tenders published' },
    { value: '3,000+', label: 'Businesses connected' },
    { value: 'Nationwide', label: 'Across Tanzania' }
  ];

  slugify(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  findService(slug: string): ServiceCategory | undefined {
    return this.categories.find((category) => this.slugify(category.name) === slug);
  }

  findTender(index: number): Tender | undefined {
    return this.tenders[index];
  }

  findProvider(index: number): Provider | undefined {
    return this.providers[index];
  }
}
