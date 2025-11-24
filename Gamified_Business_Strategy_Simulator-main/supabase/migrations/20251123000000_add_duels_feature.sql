/*
  # Add Head-to-Head Duels Feature

  ## Overview
  This migration adds support for competitive duels between players, including matchmaking,
  notifications, turn-based gameplay, and result tracking.

  ## New Tables

  ### 1. duels
  Main table for tracking duel matches
  - `id` (uuid, pk)
  - `player1_id` (uuid, fk) - First player
  - `player2_id` (uuid, fk) - Second player
  - `player1_business_name` (text)
  - `player2_business_name` (text)
  - `industry` (text)
  - `starting_capital` (numeric)
  - `current_round` (integer) - Current round number (1-7)
  - `player1_rounds_won` (integer)
  - `player2_rounds_won` (integer)
  - `match_type` (text) - 'friend_challenge', 'quick_match', 'local'
  - `status` (text) - 'pending', 'active', 'completed', 'abandoned'
  - `winner_id` (uuid) - Winner of the duel
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. duel_metrics
  Performance metrics for each player in each round
  - `id` (uuid, pk)
  - `duel_id` (uuid, fk)
  - `player_id` (uuid, fk)
  - `round_number` (integer)
  - `revenue` (numeric)
  - `expenses` (numeric)
  - `profit` (numeric)
  - `capital` (numeric)
  - `customer_satisfaction` (numeric)
  - `employee_morale` (numeric)
  - `market_share` (numeric)
  - `brand_awareness` (numeric)
  - `created_at` (timestamptz)

  ### 3. duel_decisions
  Strategic decisions made by players in each round
  - `id` (uuid, pk)
  - `duel_id` (uuid, fk)
  - `player_id` (uuid, fk)
  - `round_number` (integer)
  - `category` (text) - marketing, finance, hr, operations
  - `decision_data` (jsonb)
  - `submitted_at` (timestamptz)

  ### 4. duel_notifications
  Challenge notifications and requests
  - `id` (uuid, pk)
  - `from_user_id` (uuid, fk)
  - `to_user_id` (uuid, fk)
  - `duel_id` (uuid, fk)
  - `notification_type` (text) - 'challenge_request', 'challenge_declined', 'match_found'
  - `status` (text) - 'pending', 'accepted', 'declined', 'expired'
  - `created_at` (timestamptz)

  ### 5. matchmaking_queue
  Queue for online quick matches
  - `id` (uuid, pk)
  - `user_id` (uuid, fk)
  - `starting_capital` (numeric)
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Players can only access their own duels and notifications
*/

-- Create duels table
CREATE TABLE IF NOT EXISTS duels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player1_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  player2_id uuid REFERENCES auth.users ON DELETE CASCADE,
  player1_business_name text NOT NULL,
  player2_business_name text,
  industry text NOT NULL CHECK (industry IN ('retail', 'tech', 'manufacturing', 'service', 'food', 'healthcare')),
  starting_capital numeric NOT NULL DEFAULT 100000,
  current_round integer NOT NULL DEFAULT 0,
  player1_rounds_won integer NOT NULL DEFAULT 0,
  player2_rounds_won integer NOT NULL DEFAULT 0,
  match_type text NOT NULL CHECK (match_type IN ('friend_challenge', 'quick_match', 'local')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'abandoned')),
  winner_id uuid REFERENCES auth.users,
  current_turn_player_id uuid REFERENCES auth.users,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE duels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players can view their own duels"
  ON duels FOR SELECT
  TO authenticated
  USING (auth.uid() = player1_id OR auth.uid() = player2_id);

CREATE POLICY "Players can create duels"
  ON duels FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = player1_id);

CREATE POLICY "Players can update their own duels"
  ON duels FOR UPDATE
  TO authenticated
  USING (auth.uid() = player1_id OR auth.uid() = player2_id)
  WITH CHECK (auth.uid() = player1_id OR auth.uid() = player2_id);

-- Create duel_metrics table
CREATE TABLE IF NOT EXISTS duel_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  duel_id uuid NOT NULL REFERENCES duels ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  round_number integer NOT NULL,
  revenue numeric NOT NULL DEFAULT 0,
  expenses numeric NOT NULL DEFAULT 0,
  profit numeric NOT NULL DEFAULT 0,
  capital numeric NOT NULL DEFAULT 0,
  customer_satisfaction numeric NOT NULL DEFAULT 50 CHECK (customer_satisfaction >= 0 AND customer_satisfaction <= 100),
  employee_morale numeric NOT NULL DEFAULT 50 CHECK (employee_morale >= 0 AND employee_morale <= 100),
  market_share numeric NOT NULL DEFAULT 10 CHECK (market_share >= 0 AND market_share <= 100),
  brand_awareness numeric NOT NULL DEFAULT 20 CHECK (brand_awareness >= 0 AND brand_awareness <= 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(duel_id, player_id, round_number)
);

ALTER TABLE duel_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players can view metrics for their duels"
  ON duel_metrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM duels
      WHERE duels.id = duel_metrics.duel_id
      AND (duels.player1_id = auth.uid() OR duels.player2_id = auth.uid())
    )
  );

CREATE POLICY "Players can insert metrics for their duels"
  ON duel_metrics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM duels
      WHERE duels.id = duel_metrics.duel_id
      AND (duels.player1_id = auth.uid() OR duels.player2_id = auth.uid())
    )
    AND auth.uid() = player_id
  );

-- Create duel_decisions table
CREATE TABLE IF NOT EXISTS duel_decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  duel_id uuid NOT NULL REFERENCES duels ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  round_number integer NOT NULL,
  category text NOT NULL CHECK (category IN ('marketing', 'finance', 'hr', 'operations')),
  decision_data jsonb NOT NULL DEFAULT '{}',
  submitted_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE duel_decisions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players can view decisions for their duels"
  ON duel_decisions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM duels
      WHERE duels.id = duel_decisions.duel_id
      AND (duels.player1_id = auth.uid() OR duels.player2_id = auth.uid())
    )
  );

CREATE POLICY "Players can insert their own decisions"
  ON duel_decisions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM duels
      WHERE duels.id = duel_decisions.duel_id
      AND (duels.player1_id = auth.uid() OR duels.player2_id = auth.uid())
    )
    AND auth.uid() = player_id
  );

-- Create duel_notifications table
CREATE TABLE IF NOT EXISTS duel_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  duel_id uuid REFERENCES duels ON DELETE CASCADE,
  notification_type text NOT NULL CHECK (notification_type IN ('challenge_request', 'challenge_declined', 'match_found')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE duel_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
  ON duel_notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = to_user_id OR auth.uid() = from_user_id);

CREATE POLICY "Users can create notifications"
  ON duel_notifications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = from_user_id);

CREATE POLICY "Users can update notifications sent to them"
  ON duel_notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = to_user_id)
  WITH CHECK (auth.uid() = to_user_id);

-- Create matchmaking_queue table
CREATE TABLE IF NOT EXISTS matchmaking_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  business_name text NOT NULL,
  industry text NOT NULL,
  starting_capital numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE matchmaking_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own queue entries"
  ON matchmaking_queue FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create queue entries"
  ON matchmaking_queue FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own queue entries"
  ON matchmaking_queue FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view all queue entries for matchmaking"
  ON matchmaking_queue FOR SELECT
  TO authenticated
  USING (true);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_duels_player1 ON duels(player1_id);
CREATE INDEX IF NOT EXISTS idx_duels_player2 ON duels(player2_id);
CREATE INDEX IF NOT EXISTS idx_duels_status ON duels(status);
CREATE INDEX IF NOT EXISTS idx_duel_metrics_duel_id ON duel_metrics(duel_id);
CREATE INDEX IF NOT EXISTS idx_duel_decisions_duel_id ON duel_decisions(duel_id);
CREATE INDEX IF NOT EXISTS idx_duel_notifications_to_user ON duel_notifications(to_user_id);
CREATE INDEX IF NOT EXISTS idx_duel_notifications_status ON duel_notifications(status);
CREATE INDEX IF NOT EXISTS idx_matchmaking_queue_capital ON matchmaking_queue(starting_capital);

-- Create trigger for duels updated_at
CREATE TRIGGER update_duels_updated_at
  BEFORE UPDATE ON duels
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
