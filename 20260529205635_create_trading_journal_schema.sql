/*
  # Trading Journal Database Schema

  1. New Tables
    - `trades` - Stores individual trade records
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `pair` (text) - Trading pair (e.g., EURUSD, GBPUSD)
      - `trade_date` (date) - Date of the trade
      - `side` (text) - LONG or SHORT
      - `entry_price` (numeric) - Entry price
      - `exit_price` (numeric) - Exit price
      - `model` (text) - Setup model (Gibier, CDI, Silver Bullet)
      - `duration` (text) - Trade duration
      - `session` (text) - Trading session (AS, LOKZ, NYOKZ, LCKZ)
      - `rr` (numeric) - Risk/Reward ratio
      - `outcome` (text) - Trade outcome (W, L, B.E)
      - `notes` (text) - Trade notes
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `monthly_stats` - Cached monthly statistics (optional optimization)
      - `id` (uuid, primary key)
      - `month` (text) - Month identifier (YYYY-MM)
      - `total_trades` (integer)
      - `win_rate` (numeric)
      - `profit_factor` (numeric)
      - `total_rr` (numeric)
      - `avg_duration_minutes` (numeric)

  2. Security
    - Enable RLS on both tables
    - Users can only access their own trades
    - Public read access for demo purposes (can be restricted later)

  3. Indexes
    - Index on user_id for faster queries
    - Index on trade_date for date-based filtering
    - Index on outcome for filtering wins/losses
*/

CREATE TABLE IF NOT EXISTS trades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  pair text NOT NULL,
  trade_date date NOT NULL,
  side text NOT NULL CHECK (side IN ('LONG', 'SHORT')),
  entry_price numeric(10, 6),
  exit_price numeric(10, 6),
  model text CHECK (model IN ('Gibier', 'CDI', 'Silver Bullet', 'Other')),
  duration text,
  session text CHECK (session IN ('AS', 'LOKZ', 'NYOKZ', 'LCKZ', 'Other')),
  rr numeric(4, 2) DEFAULT 0,
  outcome text NOT NULL CHECK (outcome IN ('W', 'L', 'B.E')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_trade_date ON trades(trade_date);
CREATE INDEX IF NOT EXISTS idx_trades_outcome ON trades(outcome);
CREATE INDEX IF NOT EXISTS idx_trades_session ON trades(session);
CREATE INDEX IF NOT EXISTS idx_trades_model ON trades(model);

-- Enable Row Level Security
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;

-- Create policies for authenticated users
CREATE POLICY "Users can view own trades"
  ON trades FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trades"
  ON trades FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trades"
  ON trades FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own trades"
  ON trades FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create a function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_trades_updated_at
    BEFORE UPDATE ON trades
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();