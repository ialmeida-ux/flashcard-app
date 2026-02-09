/*
  # Add Folders Structure

  1. New Tables
    - `folders`
      - `id` (uuid, primary key) - Unique identifier for each folder
      - `user_id` (uuid) - Owner of the folder
      - `name` (text) - Folder name
      - `created_at` (timestamptz) - Creation timestamp
      - `order_index` (integer) - Position for custom ordering

  2. Changes to Existing Tables
    - Add `folder_id` column to decks table (uuid, nullable)
    - Add foreign key constraint to link decks to folders

  3. Security
    - Enable RLS on folders table
    - Users can create, read, update, and delete their own folders
    - Decks can exist without a folder (folder_id is nullable)

  4. Important Notes
    - Folders help organize decks by topic or category
    - Cascading behavior: when a folder is deleted, decks are kept but folder_id is set to null
    - Order index allows for custom folder sequencing
*/

-- Create folders table
CREATE TABLE IF NOT EXISTS folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  order_index integer DEFAULT 0
);

-- Add folder_id to decks table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'decks' AND column_name = 'folder_id'
  ) THEN
    ALTER TABLE decks ADD COLUMN folder_id uuid REFERENCES folders(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Enable RLS on folders
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;

-- Folders policies
CREATE POLICY "Users can view own folders"
  ON folders FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own folders"
  ON folders FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own folders"
  ON folders FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own folders"
  ON folders FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON folders(user_id);
CREATE INDEX IF NOT EXISTS idx_decks_folder_id ON decks(folder_id);