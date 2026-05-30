/*
  # Add Public Read Access for Demo

  1. Changes
    - Add policy for public read access to trades table
    - Add policy for public insert access to trades table
    - Add policy for public delete access to trades table
    
  2. Purpose
    - Allows the demo to work without authentication
    - Users can view, add, and delete trades for testing
    
  3. Note
    - In production, restrict these policies to authenticated users only
*/

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view own trades" ON trades;
DROP POLICY IF EXISTS "Users can insert own trades" ON trades;
DROP POLICY IF EXISTS "Users can delete own trades" ON trades;

-- Create public access policies for demo
CREATE POLICY "Public can view trades"
  ON trades FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can insert trades"
  ON trades FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public can delete trades"
  ON trades FOR DELETE
  TO public
  USING (true);