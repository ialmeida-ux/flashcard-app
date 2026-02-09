/*
  # Add Title, Subject, and Image to Cards

  1. Changes
    - Add `title` column to cards table (text, required)
    - Add `subject` column to cards table (text, required for organizing cards by topic)
    - Add `image_url` column to cards table (text, optional for visual learning aids)

  2. Important Notes
    - Existing cards will need default values for new required fields
    - Image URLs will be stored as text (can be external URLs or Supabase Storage URLs)
    - These changes enhance the learning experience with better organization and visual support
*/

-- Add new columns to cards table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'title'
  ) THEN
    ALTER TABLE cards ADD COLUMN title text NOT NULL DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'subject'
  ) THEN
    ALTER TABLE cards ADD COLUMN subject text NOT NULL DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cards' AND column_name = 'image_url'
  ) THEN
    ALTER TABLE cards ADD COLUMN image_url text;
  END IF;
END $$;