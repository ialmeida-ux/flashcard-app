/*
  # Add Spaced Repetition Fields (Leitner Method)

  1. Changes to Cards Table
    - Add `next_review_date` (timestamptz) - When the card should be reviewed next
    - Add `review_count` (integer) - How many times the card has been reviewed
    - Add `difficulty_level` (integer) - Current difficulty level (0-4)
    - Add `last_reviewed_at` (timestamptz) - When the card was last reviewed

  2. Difficulty Levels
    - 0: Not reviewed yet (new card)
    - 1: Very Easy (15 days)
    - 2: Easy (7 days)
    - 3: Medium (2 days)
    - 4: Hard (1 day)
    - 5: Don't know (repeat immediately)

  3. Important Notes
    - Cards start with next_review_date = now() so they appear in review
    - Review count tracks learning progress
    - Difficulty level helps optimize future reviews
*/

-- Add spaced repetition fields to cards table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'next_review_date'
  ) THEN
    ALTER TABLE cards ADD COLUMN next_review_date timestamptz DEFAULT now();
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'review_count'
  ) THEN
    ALTER TABLE cards ADD COLUMN review_count integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'difficulty_level'
  ) THEN
    ALTER TABLE cards ADD COLUMN difficulty_level integer DEFAULT 0;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'last_reviewed_at'
  ) THEN
    ALTER TABLE cards ADD COLUMN last_reviewed_at timestamptz;
  END IF;
END $$;

-- Create index for efficient querying of cards due for review
CREATE INDEX IF NOT EXISTS idx_cards_next_review_date ON cards(deck_id, next_review_date);