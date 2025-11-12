/*
  # Create Autonomous Agent System Schema

  1. New Tables
    - `agent_goals`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `goal_type` (text) - e.g., 'get_job', 'build_portfolio', 'social_media'
      - `goal_description` (text) - user's high-level goal
      - `roadmap` (jsonb) - decomposed plan with tasks
      - `status` (text) - 'active', 'completed', 'paused'
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `agent_tasks`
      - `id` (uuid, primary key)
      - `goal_id` (uuid, foreign key to agent_goals)
      - `task_type` (text) - e.g., 'github_commit', 'social_post', 'code_refactor'
      - `task_description` (text)
      - `status` (text) - 'pending', 'in_progress', 'completed', 'failed'
      - `input_data` (jsonb)
      - `output_data` (jsonb)
      - `error_log` (text)
      - `reflection` (text) - self-critique for failed tasks
      - `attempt_count` (int) - for Reflexion retry tracking
      - `scheduled_for` (timestamptz) - for daily automation
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `agent_memory`
      - `id` (uuid, primary key)
      - `goal_id` (uuid, foreign key to agent_goals)
      - `memory_type` (text) - 'observation', 'reflection', 'plan'
      - `content` (text)
      - `metadata` (jsonb)
      - `created_at` (timestamptz)
    
    - `github_repos`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `repo_name` (text)
      - `repo_url` (text)
      - `last_analyzed` (timestamptz)
      - `analysis_result` (jsonb)
      - `contribution_streak` (int)
      - `created_at` (timestamptz)
    
    - `social_posts`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `platform` (text) - 'twitter', 'linkedin', 'facebook'
      - `content` (text)
      - `status` (text) - 'scheduled', 'posted', 'failed'
      - `posted_at` (timestamptz)
      - `method_used` (text) - 'api' or 'gui'
      - `created_at` (timestamptz)
    
    - `user_preferences`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `github_token` (text)
      - `twitter_api_key` (text)
      - `twitter_api_secret` (text)
      - `twitter_access_token` (text)
      - `twitter_access_secret` (text)
      - `automation_enabled` (boolean)
      - `daily_commit_time` (time)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to access only their own data
*/

CREATE TABLE IF NOT EXISTS agent_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  goal_type text NOT NULL,
  goal_description text NOT NULL,
  roadmap jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid REFERENCES agent_goals(id) ON DELETE CASCADE NOT NULL,
  task_type text NOT NULL,
  task_description text NOT NULL,
  status text DEFAULT 'pending',
  input_data jsonb DEFAULT '{}'::jsonb,
  output_data jsonb DEFAULT '{}'::jsonb,
  error_log text,
  reflection text,
  attempt_count int DEFAULT 0,
  scheduled_for timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_memory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid REFERENCES agent_goals(id) ON DELETE CASCADE NOT NULL,
  memory_type text NOT NULL,
  content text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS github_repos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  repo_name text NOT NULL,
  repo_url text NOT NULL,
  last_analyzed timestamptz,
  analysis_result jsonb DEFAULT '{}'::jsonb,
  contribution_streak int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS social_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform text NOT NULL,
  content text NOT NULL,
  status text DEFAULT 'scheduled',
  posted_at timestamptz,
  method_used text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  github_token text,
  twitter_api_key text,
  twitter_api_secret text,
  twitter_access_token text,
  twitter_access_secret text,
  automation_enabled boolean DEFAULT false,
  daily_commit_time time DEFAULT '09:00:00',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE agent_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE github_repos ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own goals"
  ON agent_goals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own goals"
  ON agent_goals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own goals"
  ON agent_goals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own goals"
  ON agent_goals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own tasks"
  ON agent_tasks FOR SELECT
  TO authenticated
  USING (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own tasks"
  ON agent_tasks FOR INSERT
  TO authenticated
  WITH CHECK (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own tasks"
  ON agent_tasks FOR UPDATE
  TO authenticated
  USING (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()))
  WITH CHECK (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete own tasks"
  ON agent_tasks FOR DELETE
  TO authenticated
  USING (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()));

CREATE POLICY "Users can view own memory"
  ON agent_memory FOR SELECT
  TO authenticated
  USING (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own memory"
  ON agent_memory FOR INSERT
  TO authenticated
  WITH CHECK (goal_id IN (SELECT id FROM agent_goals WHERE user_id = auth.uid()));

CREATE POLICY "Users can view own repos"
  ON github_repos FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own repos"
  ON github_repos FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own repos"
  ON github_repos FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own repos"
  ON github_repos FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view own posts"
  ON social_posts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own posts"
  ON social_posts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON social_posts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_agent_goals_user_id ON agent_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_goal_id ON agent_tasks(goal_id);
CREATE INDEX IF NOT EXISTS idx_agent_tasks_status ON agent_tasks(status);
CREATE INDEX IF NOT EXISTS idx_agent_memory_goal_id ON agent_memory(goal_id);
CREATE INDEX IF NOT EXISTS idx_github_repos_user_id ON github_repos(user_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_user_id ON social_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_status ON social_posts(status);