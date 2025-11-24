/*
  # Business Strategy Simulator - Initial Database Schema

  ## Overview
  This migration creates the complete database schema for the gamified business strategy simulator,
  including user profiles, businesses, strategic decisions, simulation data, and admin features.

  ## New Tables

  ### 1. profiles
  Extends auth.users with additional user information and role management
  - `id` (uuid, pk) - References auth.users
  - `username` (text, unique) - Display name
  - `role` (text) - 'student' or 'admin'
  - `avatar_url` (text) - Optional profile picture
  - `total_experience` (integer) - Cumulative XP across all businesses
  - `level` (integer) - User progression level
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. businesses
  Virtual businesses created by users
  - `id` (uuid, pk)
  - `user_id` (uuid, fk) - Owner
  - `name` (text) - Business name
  - `industry` (text) - retail, tech, manufacturing, etc.
  - `starting_capital` (numeric) - Initial budget
  - `current_capital` (numeric) - Current available funds
  - `current_round` (integer) - Week/round number
  - `status` (text) - active, paused, completed, bankrupt
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 3. business_metrics
  Performance tracking for each business round
  - `id` (uuid, pk)
  - `business_id` (uuid, fk)
  - `round_number` (integer)
  - `revenue` (numeric)
  - `expenses` (numeric)
  - `profit` (numeric)
  - `cashflow` (numeric)
  - `customer_satisfaction` (numeric) - 0-100
  - `employee_morale` (numeric) - 0-100
  - `market_share` (numeric) - 0-100
  - `brand_awareness` (numeric) - 0-100
  - `created_at` (timestamptz)

  ### 4. decisions
  Strategic decisions made by users each round
  - `id` (uuid, pk)
  - `business_id` (uuid, fk)
  - `round_number` (integer)
  - `category` (text) - marketing, finance, hr, operations
  - `decision_data` (jsonb) - Flexible storage for category-specific decisions
  - `created_at` (timestamptz)

  ### 5. scenarios
  Pre-defined business scenarios and challenges (admin managed)
  - `id` (uuid, pk)
  - `title` (text)
  - `description` (text)
  - `industry` (text)
  - `difficulty` (text) - easy, medium, hard
  - `initial_conditions` (jsonb) - Starting parameters
  - `is_active` (boolean)
  - `created_by` (uuid, fk) - Admin user
  - `created_at` (timestamptz)

  ### 6. events
  Random events that can be triggered during simulation
  - `id` (uuid, pk)
  - `title` (text)
  - `description` (text)
  - `event_type` (text) - economic, market, internal, external
  - `impact` (jsonb) - Effects on various metrics
  - `probability` (numeric) - 0-1 likelihood
  - `is_active` (boolean)
  - `created_by` (uuid, fk)
  - `created_at` (timestamptz)

  ### 7. business_events
  Log of events that occurred for specific businesses
  - `id` (uuid, pk)
  - `business_id` (uuid, fk)
  - `event_id` (uuid, fk)
  - `round_number` (integer)
  - `impact_applied` (jsonb)
  - `created_at` (timestamptz)

  ### 8. achievements
  User milestones and accomplishments
  - `id` (uuid, pk)
  - `user_id` (uuid, fk)
  - `achievement_type` (text)
  - `title` (text)
  - `description` (text)
  - `earned_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Admins have broader access for management
  - Public read access for leaderboards and scenarios
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  avatar_url text,
  total_experience integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create businesses table
CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  name text NOT NULL,
  industry text NOT NULL CHECK (industry IN ('retail', 'tech', 'manufacturing', 'service', 'food', 'healthcare')),
  starting_capital numeric NOT NULL DEFAULT 100000,
  current_capital numeric NOT NULL DEFAULT 100000,
  current_round integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'bankrupt')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own businesses"
  ON businesses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own businesses"
  ON businesses FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Create business_metrics table
CREATE TABLE IF NOT EXISTS business_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses ON DELETE CASCADE,
  round_number integer NOT NULL,
  revenue numeric NOT NULL DEFAULT 0,
  expenses numeric NOT NULL DEFAULT 0,
  profit numeric NOT NULL DEFAULT 0,
  cashflow numeric NOT NULL DEFAULT 0,
  customer_satisfaction numeric NOT NULL DEFAULT 50 CHECK (customer_satisfaction >= 0 AND customer_satisfaction <= 100),
  employee_morale numeric NOT NULL DEFAULT 50 CHECK (employee_morale >= 0 AND employee_morale <= 100),
  market_share numeric NOT NULL DEFAULT 10 CHECK (market_share >= 0 AND market_share <= 100),
  brand_awareness numeric NOT NULL DEFAULT 20 CHECK (brand_awareness >= 0 AND brand_awareness <= 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(business_id, round_number)
);

ALTER TABLE business_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own business metrics"
  ON business_metrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = business_metrics.business_id
      AND businesses.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own business metrics"
  ON business_metrics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = business_metrics.business_id
      AND businesses.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all business metrics"
  ON business_metrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Create decisions table
CREATE TABLE IF NOT EXISTS decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses ON DELETE CASCADE,
  round_number integer NOT NULL,
  category text NOT NULL CHECK (category IN ('marketing', 'finance', 'hr', 'operations')),
  decision_data jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own decisions"
  ON decisions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = decisions.business_id
      AND businesses.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own decisions"
  ON decisions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = decisions.business_id
      AND businesses.user_id = auth.uid()
    )
  );

-- Create scenarios table
CREATE TABLE IF NOT EXISTS scenarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  industry text NOT NULL,
  difficulty text NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  initial_conditions jsonb NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active scenarios"
  ON scenarios FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage scenarios"
  ON scenarios FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('economic', 'market', 'internal', 'external')),
  impact jsonb NOT NULL DEFAULT '{}',
  probability numeric NOT NULL DEFAULT 0.1 CHECK (probability >= 0 AND probability <= 1),
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES auth.users,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active events"
  ON events FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage events"
  ON events FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Create business_events table
CREATE TABLE IF NOT EXISTS business_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES businesses ON DELETE CASCADE,
  event_id uuid NOT NULL REFERENCES events ON DELETE CASCADE,
  round_number integer NOT NULL,
  impact_applied jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE business_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own business events"
  ON business_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = business_events.business_id
      AND businesses.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own business events"
  ON business_events FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = business_events.business_id
      AND businesses.user_id = auth.uid()
    )
  );

-- Create achievements table
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  achievement_type text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  earned_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own achievements"
  ON achievements FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON achievements FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view all achievements for leaderboard"
  ON achievements FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_businesses_user_id ON businesses(user_id);
CREATE INDEX IF NOT EXISTS idx_businesses_status ON businesses(status);
CREATE INDEX IF NOT EXISTS idx_business_metrics_business_id ON business_metrics(business_id);
CREATE INDEX IF NOT EXISTS idx_business_metrics_round ON business_metrics(round_number);
CREATE INDEX IF NOT EXISTS idx_decisions_business_id ON decisions(business_id);
CREATE INDEX IF NOT EXISTS idx_decisions_round ON decisions(round_number);
CREATE INDEX IF NOT EXISTS idx_business_events_business_id ON business_events(business_id);
CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON achievements(user_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_businesses_updated_at
  BEFORE UPDATE ON businesses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();