CREATE DATABASE IF NOT EXISTS mchakataji_enterprise;
USE mchakataji_enterprise;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'PROVIDER', 'SUPPLIER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS services (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  estimated_turnaround VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS providers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  trade VARCHAR(120) NOT NULL,
  rating DOUBLE DEFAULT 0,
  distance VARCHAR(80),
  jobs INT DEFAULT 0,
  verified BOOLEAN DEFAULT FALSE,
  quote VARCHAR(80),
  availability VARCHAR(120),
  response_time VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS tenders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  organization VARCHAR(160) NOT NULL,
  category VARCHAR(120) NOT NULL,
  budget VARCHAR(80),
  deadline DATE,
  location VARCHAR(120)
);

CREATE TABLE IF NOT EXISTS service_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  service VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL,
  budget VARCHAR(80),
  schedule VARCHAR(120),
  details TEXT,
  status VARCHAR(40) DEFAULT 'matching',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_service_requests_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS tender_applications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  tender_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  company_name VARCHAR(160) NOT NULL,
  contact VARCHAR(160) NOT NULL,
  bid_amount VARCHAR(80),
  notes TEXT,
  status VARCHAR(40) DEFAULT 'submitted',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tender_applications_tender FOREIGN KEY (tender_id) REFERENCES tenders(id),
  CONSTRAINT fk_tender_applications_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS provider_bookings (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  provider_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  service VARCHAR(120) NOT NULL,
  location VARCHAR(120) NOT NULL,
  schedule VARCHAR(120),
  status VARCHAR(40) DEFAULT 'booked',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_provider_bookings_provider FOREIGN KEY (provider_id) REFERENCES providers(id),
  CONSTRAINT fk_provider_bookings_user FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT IGNORE INTO services (id, name, summary, estimated_turnaround) VALUES
(1, 'Plumbing', 'Emergency repairs, leakage fixes, inspections, and maintenance.', 'Provider match in minutes'),
(2, 'IT Support', 'Networking, software setup, device maintenance, and support.', 'Same-day support'),
(3, 'Office Supplies', 'Stationery, furniture, printers, consumables, and workplace needs.', 'Quotes in 2-6 hours'),
(4, 'Tender Support', 'Tender discovery, bid preparation, and document readiness.', 'Checklist in 2 hours');

INSERT IGNORE INTO providers (id, name, trade, rating, distance, jobs, verified, quote, availability, response_time) VALUES
(1, 'John K.', 'Plumber', 4.8, '2.3 km', 120, TRUE, 'TSh 95,000', 'Today, 3:00 PM', 'Replies in 8 min'),
(2, 'Asha M.', 'IT Technician', 4.9, '3.1 km', 88, TRUE, 'TSh 120,000', 'Tomorrow, 9:30 AM', 'Replies in 12 min'),
(3, 'Benson Group', 'Construction Team', 4.7, '5.6 km', 214, TRUE, 'TSh 350,000', 'Site visit this week', 'Replies in 30 min');

INSERT IGNORE INTO tenders (id, title, organization, category, budget, deadline, location) VALUES
(1, 'Supply of office stationery and printing materials', 'Kigamboni Municipal Council', 'Office Supplies', 'TSh 48M', '2026-05-21', 'Dar es Salaam'),
(2, 'Network maintenance for regional offices', 'Tanzania Logistics Board', 'IT Support', 'TSh 72M', '2026-05-27', 'Dodoma');
