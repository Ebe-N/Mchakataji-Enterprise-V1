INSERT IGNORE INTO services (id, name, summary, estimated_turnaround) VALUES
(1, 'Plumbing', 'Emergency repairs, leakage fixes, inspections, and maintenance.', 'Provider match in minutes'),
(2, 'IT Support', 'Networking, software setup, device maintenance, and support.', 'Same-day support'),
(3, 'Office Supplies', 'Stationery, furniture, printers, consumables, and workplace needs.', 'Quotes in 2-6 hours'),
(4, 'Tender Support', 'Tender discovery, bid preparation, and document readiness.', 'Checklist in 2 hours');

INSERT IGNORE INTO providers (id, name, trade, rating, distance, jobs, verified, quote, availability, response_time, booked) VALUES
(1, 'John K.', 'Plumber', 4.8, '2.3 km', 120, TRUE, 'TSh 95,000', 'Today, 3:00 PM', 'Replies in 8 min', FALSE),
(2, 'Asha M.', 'IT Technician', 4.9, '3.1 km', 88, TRUE, 'TSh 120,000', 'Tomorrow, 9:30 AM', 'Replies in 12 min', FALSE),
(3, 'Benson Group', 'Construction Team', 4.7, '5.6 km', 214, TRUE, 'TSh 350,000', 'Site visit this week', 'Replies in 30 min', FALSE),
(4, 'Neema Events Co.', 'Event Logistics', 4.8, '4.2 km', 76, TRUE, 'TSh 280,000', 'Package review today', 'Replies in 20 min', FALSE);

INSERT IGNORE INTO tenders (id, title, organization, category, budget, deadline, location) VALUES
(1, 'Supply of office stationery and printing materials', 'Kigamboni Municipal Council', 'Office Supplies', 'TSh 48M', '2026-05-21', 'Dar es Salaam'),
(2, 'Network maintenance for regional offices', 'Tanzania Logistics Board', 'IT Support', 'TSh 72M', '2026-05-27', 'Dodoma');
