-- Mini ERP Test Data Script
-- This script populates the database with realistic test data

-- Insert test leads
INSERT INTO leads (name, email, phone, company, source, status, estimated_value, notes, created_at, updated_at) 
VALUES 
  ('Sarah Johnson', 'sarah.johnson@techcorp.com', '(555) 123-4567', 'Tech Corp', 'linkedin', 'new', 75000.00, 'High potential client', NOW(), NOW()),
  ('Michael Chen', 'michael.chen@retail.com', '(555) 234-5678', 'Retail Solutions Inc', 'referral', 'contacted', 50000.00, 'Interested in insurance', NOW(), NOW()),
  ('Emma Davis', 'emma.davis@estate.com', '(555) 345-6789', 'Real Estate Group', 'website', 'qualified', 150000.00, 'Large portfolio', NOW(), NOW()),
  ('James Wilson', 'james.wilson@startup.com', '(555) 456-7890', 'StartUp Labs', 'event', 'proposal', 45000.00, 'Waiting for proposal review', NOW(), NOW()),
  ('Lisa Martinez', 'lisa.martinez@consulting.com', '(555) 567-8901', 'Consulting Plus', 'cold_call', 'new', 60000.00, 'Needs follow-up', NOW(), NOW());

-- Insert test products/services
INSERT INTO products (name, description, type, category, base_price, is_active, created_at, updated_at)
VALUES
  ('Business Insurance', 'Comprehensive business liability coverage', 'insurance', 'business', 5000.00, true, NOW(), NOW()),
  ('Health Insurance Plan', 'Employee health insurance with dental', 'insurance', 'health', 3500.00, true, NOW(), NOW()),
  ('Commercial Property', 'Office building in downtown area', 'real_estate', 'commercial', 500000.00, true, NOW(), NOW()),
  ('Residential Property', 'Modern apartment complex', 'real_estate', 'residential', 300000.00, true, NOW(), NOW()),
  ('Business Consulting', 'Strategy and operations consulting services', 'service', 'consulting', 10000.00, true, NOW(), NOW()),
  ('IT Support Package', 'Managed IT services and support', 'service', 'technology', 2000.00, true, NOW(), NOW());

-- Insert test clients (from converted leads)
INSERT INTO clients (name, email, phone, company, address, city, country, total_income, notes, converted_from_lead_id, created_at, updated_at)
VALUES
  ('Tech Corp LLC', 'contact@techcorp.com', '(555) 111-2222', 'Tech Corp', '123 Tech Street', 'San Francisco', 'USA', 8500.00, 'Primary tech client', 1, NOW(), NOW()),
  ('Retail Solutions Inc', 'contact@retail.com', '(555) 222-3333', 'Retail Solutions Inc', '456 Commerce Ave', 'New York', 'USA', 5500.00, 'Growing retail chain', 2, NOW(), NOW()),
  ('Real Estate Group', 'contact@estate.com', '(555) 333-4444', 'Real Estate Group', '789 Property Blvd', 'Los Angeles', 'USA', 805000.00, 'Large real estate portfolio', 3, NOW(), NOW());

-- Assign products to clients
INSERT INTO client_products (client_id, product_id, assigned_price, created_at)
VALUES
  (1, 1, 5000.00, NOW()),  -- Tech Corp gets Business Insurance
  (1, 5, 10000.00, NOW()), -- Tech Corp gets Consulting
  (2, 2, 3500.00, NOW()),  -- Retail gets Health Insurance
  (2, 6, 2000.00, NOW()),  -- Retail gets IT Support
  (3, 3, 500000.00, NOW()), -- Real Estate gets Commercial Property
  (3, 4, 300000.00, NOW()); -- Real Estate gets Residential Property

-- Insert test claims
INSERT INTO claims (client_id, title, description, status, submitted_at, created_at, updated_at)
VALUES
  (1, 'Insurance Claim - Office Damage', 'Water damage from burst pipe in office building', 'submitted', NOW(), NOW(), NOW()),
  (2, 'Health Insurance Claim', 'Employee medical expenses reimbursement', 'in_review', NOW(), NOW(), NOW()),
  (3, 'Property Damage Claim', 'Storm damage to commercial property roof', 'in_review', NOW(), NOW(), NOW()),
  (1, 'Previous Claim - Resolved', 'Internet outage coverage claim', 'resolved', NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days', NOW() - INTERVAL '15 days');

-- Insert lead comments
INSERT INTO lead_comments (lead_id, user_id, comment, created_at)
VALUES
  (1, 1, 'Initial contact scheduled for next week', NOW()),
  (2, 1, 'Client interested in multiple insurance products', NOW()),
  (3, 1, 'Large deal potential, needs executive approval', NOW());

-- Insert client comments
INSERT INTO client_comments (client_id, user_id, comment, created_at)
VALUES
  (1, 1, 'Good payment history, reliable client', NOW()),
  (2, 1, 'Growing company, upsell opportunities', NOW()),
  (3, 1, 'Premium client with significant portfolio', NOW());

-- Insert claim comments
INSERT INTO claim_comments (claim_id, user_id, comment, created_at)
VALUES
  (1, 1, 'Documentation received and verified', NOW()),
  (2, 1, 'Processing claim - awaiting medical records', NOW()),
  (3, 1, 'Adjuster assigned, site inspection scheduled', NOW()),
  (4, 1, 'Claim approved and paid out', NOW() - INTERVAL '20 days');

-- Insert activity history
INSERT INTO activity_history (client_id, user_id, action, description, created_at)
VALUES
  (1, 1, 'client_created', 'Client profile created from lead conversion', NOW() - INTERVAL '60 days'),
  (1, 1, 'product_assigned', 'Business Insurance assigned', NOW() - INTERVAL '50 days'),
  (1, 1, 'product_assigned', 'Consulting services assigned', NOW() - INTERVAL '45 days'),
  (1, 1, 'claim_created', 'Insurance claim submitted', NOW() - INTERVAL '5 days'),
  (2, 1, 'client_created', 'Client profile created from lead conversion', NOW() - INTERVAL '40 days'),
  (2, 1, 'product_assigned', 'Health Insurance assigned', NOW() - INTERVAL '35 days'),
  (2, 1, 'claim_created', 'Health insurance claim submitted', NOW() - INTERVAL '2 days'),
  (3, 1, 'client_created', 'Client profile created from lead conversion', NOW() - INTERVAL '90 days'),
  (3, 1, 'product_assigned', 'Commercial property assigned', NOW() - INTERVAL '85 days'),
  (3, 1, 'product_assigned', 'Residential property assigned', NOW() - INTERVAL '80 days'),
  (3, 1, 'claim_created', 'Property damage claim submitted', NOW() - INTERVAL '3 days');

-- Verify data insertion
SELECT 'Leads inserted:' as category, COUNT(*) as count FROM leads
UNION ALL
SELECT 'Products inserted:', COUNT(*) FROM products
UNION ALL
SELECT 'Clients inserted:', COUNT(*) FROM clients
UNION ALL
SELECT 'Client products assigned:', COUNT(*) FROM client_products
UNION ALL
SELECT 'Claims submitted:', COUNT(*) FROM claims
UNION ALL
SELECT 'Lead comments:', COUNT(*) FROM lead_comments
UNION ALL
SELECT 'Client comments:', COUNT(*) FROM client_comments
UNION ALL
SELECT 'Claim comments:', COUNT(*) FROM claim_comments
UNION ALL
SELECT 'Activity history:', COUNT(*) FROM activity_history;
