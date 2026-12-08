import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface PlannerRequest {
  goal_id: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) return new Response(JSON.stringify({ error: 'Authentication required' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const { goal_id }: PlannerRequest = await req.json();
    if (typeof goal_id !== 'string' || !goal_id) return new Response(JSON.stringify({ error: 'Goal ID required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const { data: ownedGoal, error: ownershipError } = await supabaseClient.from('agent_goals').select('id').eq('id', goal_id).eq('user_id', user.id).maybeSingle();
    if (ownershipError || !ownedGoal) return new Response(JSON.stringify({ error: 'Goal not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const { data: goal, error: goalError } = await supabaseClient
      .from('agent_goals')
      .select('*')
      .eq('id', goal_id)
      .single();

    if (goalError || !goal) {
      throw new Error('Goal not found');
    }

    const roadmap = generateRoadmap(goal.goal_type, goal.goal_description);

    const { error: updateError } = await supabaseClient
      .from('agent_goals')
      .update({ roadmap })
      .eq('id', goal_id);

    if (updateError) throw updateError;

    const tasks = roadmap.map((task: any, index: number) => ({
      goal_id,
      task_type: task.type,
      task_description: task.description,
      status: index === 0 ? 'pending' : 'pending',
      input_data: task.input_data || {},
    }));

    const { error: insertError } = await supabaseClient
      .from('agent_tasks')
      .insert(tasks);

    if (insertError) throw insertError;

    return new Response(
      JSON.stringify({ success: true, roadmap }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: 'Request failed' }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

function generateRoadmap(goalType: string, description: string) {
  const roadmaps: Record<string, any[]> = {
    get_job: [
      {
        type: 'github_analysis',
        description: 'Analyze existing GitHub profile for improvements',
        input_data: { action: 'analyze_profile' },
      },
      {
        type: 'github_project',
        description: 'Create portfolio project showcasing key skills',
        input_data: { project_type: 'full_stack_app' },
      },
      {
        type: 'github_daily_commit',
        description: 'Set up daily contribution automation',
        input_data: { schedule: 'daily', time: '09:00' },
      },
      {
        type: 'social_post',
        description: 'Share portfolio project on social media',
        input_data: { platforms: ['twitter', 'linkedin'] },
      },
      {
        type: 'code_review',
        description: 'Review and refactor existing repositories',
        input_data: { action: 'code_quality_check' },
      },
    ],
    build_portfolio: [
      {
        type: 'github_analysis',
        description: 'Audit current GitHub repositories',
        input_data: { action: 'audit_repos' },
      },
      {
        type: 'github_project',
        description: 'Generate new project with documentation',
        input_data: { include_readme: true, include_tests: true },
      },
      {
        type: 'github_daily_commit',
        description: 'Start daily contribution schedule',
        input_data: { schedule: 'daily' },
      },
    ],
    social_media: [
      {
        type: 'social_post',
        description: 'Create and schedule daily content',
        input_data: { platforms: ['twitter', 'linkedin'], frequency: 'daily' },
      },
      {
        type: 'social_engagement',
        description: 'Engage with community posts',
        input_data: { action: 'like_and_comment' },
      },
    ],
    custom: [
      {
        type: 'custom_task',
        description: description,
        input_data: {},
      },
    ],
  };

  return roadmaps[goalType] || roadmaps.custom;
}
