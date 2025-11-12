import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Goal = {
  id: string;
  user_id: string;
  goal_type: string;
  goal_description: string;
  roadmap: any[];
  status: string;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  goal_id: string;
  task_type: string;
  task_description: string;
  status: string;
  input_data: any;
  output_data: any;
  error_log?: string;
  reflection?: string;
  attempt_count: number;
  scheduled_for?: string;
  created_at: string;
  updated_at: string;
};

export type UserPreferences = {
  id: string;
  user_id: string;
  github_token?: string;
  twitter_api_key?: string;
  twitter_api_secret?: string;
  twitter_access_token?: string;
  twitter_access_secret?: string;
  automation_enabled: boolean;
  daily_commit_time: string;
  created_at: string;
  updated_at: string;
};
