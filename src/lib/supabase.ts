import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Folder = {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
  order_index: number;
};

export type Deck = {
  id: string;
  user_id: string;
  folder_id?: string;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
};

export type Card = {
  id: string;
  deck_id: string;
  title: string;
  subject: string;
  question: string;
  answer: string;
  image_url?: string;
  order_index: number;
  created_at: string;
  next_review_date: string;
  review_count: number;
  difficulty_level: number;
  last_reviewed_at?: string;
};

export type ReviewRating = 'very-easy' | 'easy' | 'medium' | 'hard' | 'dont-know';
