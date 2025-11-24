/*
  # Seed Initial Data

  ## Overview
  This migration adds initial scenarios and events to help users get started with the simulation.

  ## Data Added
  1. Sample Scenarios
    - Retail startup scenario
    - Tech startup scenario
    - Manufacturing startup scenario

  2. Sample Events
    - Economic downturn event
    - Market opportunity event
    - Staff shortage event
    - Viral marketing event

  ## Notes
  - All scenarios are set to active
  - Events have realistic probabilities
  - Can be used immediately by new users
*/

-- Insert sample scenarios
INSERT INTO scenarios (title, description, industry, difficulty, initial_conditions, is_active) VALUES
  (
    'Retail Store Launch',
    'Start your own retail store in a competitive urban market. Balance inventory costs with customer demand while building brand awareness.',
    'retail',
    'easy',
    '{"starting_inventory": 50, "initial_marketing_budget": 5000}',
    true
  ),
  (
    'Tech Startup Challenge',
    'Launch a technology startup with limited resources. Focus on product development, user acquisition, and securing additional funding.',
    'tech',
    'hard',
    '{"burn_rate": 20000, "runway_months": 12}',
    true
  ),
  (
    'Manufacturing Expansion',
    'Grow a small manufacturing operation into a mid-sized company. Optimize production, manage supply chain, and expand market reach.',
    'manufacturing',
    'medium',
    '{"production_capacity": 1000, "supplier_relationships": 3}',
    true
  );

-- Insert sample events
INSERT INTO events (title, description, event_type, impact, probability, is_active) VALUES
  (
    'Economic Recession',
    'A sudden economic downturn reduces consumer spending across all sectors.',
    'economic',
    '{"revenue": -15000, "customer_satisfaction": -10, "market_share": -5}',
    0.12,
    true
  ),
  (
    'Market Opportunity',
    'A competitor exits the market, creating new opportunities for growth.',
    'market',
    '{"revenue": 20000, "market_share": 8, "brand_awareness": 10}',
    0.08,
    true
  ),
  (
    'Labor Shortage',
    'Difficulty hiring qualified staff leads to operational challenges.',
    'internal',
    '{"expenses": 10000, "employee_morale": -15, "customer_satisfaction": -8}',
    0.15,
    true
  ),
  (
    'Viral Marketing Success',
    'Your product goes viral on social media, driving massive brand awareness.',
    'external',
    '{"revenue": 25000, "brand_awareness": 20, "customer_satisfaction": 12}',
    0.05,
    true
  ),
  (
    'Supply Chain Disruption',
    'Global supply chain issues increase costs and delay deliveries.',
    'external',
    '{"expenses": 12000, "customer_satisfaction": -12}',
    0.10,
    true
  );
