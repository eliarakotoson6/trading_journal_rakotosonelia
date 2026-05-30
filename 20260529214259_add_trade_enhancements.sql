/*
  # Enhance Trades Table

  1. New Columns Added
    - `opening_time` (time) - Opening time in HH:MM format
    - `closing_time` (time) - Closing time in HH:MM format
    - `sl` (numeric) - Stop Loss price
    - `tp` (numeric) - Take Profit price
    - `screenshot_link` (text) - Link to screenshot

  2. Updated Constraints
    - Added 'SP' to outcome enum
    - Kept pair constraint flexible to accept any value
    - Made entry_price, opening_time, closing_time, sl, tp nullable for flexibility

  3. Auto-calculation
    - Duration can be calculated from opening_time and closing_time
    - RR can be calculated from entry, sl, and tp
*/

-- Add new columns if they don't exist
DO $$ 
BEGIN
  BEGIN
    ALTER TABLE trades ADD COLUMN opening_time time;
  EXCEPTION WHEN duplicate_column THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE trades ADD COLUMN closing_time time;
  EXCEPTION WHEN duplicate_column THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE trades ADD COLUMN sl numeric(10, 6);
  EXCEPTION WHEN duplicate_column THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE trades ADD COLUMN tp numeric(10, 6);
  EXCEPTION WHEN duplicate_column THEN NULL;
  END;
  
  BEGIN
    ALTER TABLE trades ADD COLUMN screenshot_link text;
  EXCEPTION WHEN duplicate_column THEN NULL;
  END;
END $$;

-- Update outcome constraint to include 'SP'
ALTER TABLE trades DROP CONSTRAINT IF EXISTS trades_outcome_check;
ALTER TABLE trades ADD CONSTRAINT trades_outcome_check 
  CHECK (outcome IN ('W', 'L', 'B.E', 'SP'));

-- Add index for date filtering
CREATE INDEX IF NOT EXISTS idx_trades_trade_date_desc ON trades(trade_date DESC);