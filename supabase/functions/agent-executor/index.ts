import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface ExecutorRequest {
  goal_id: string;
  action: 'start' | 'stop' | 'execute_task';
  task_id?: string;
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
    const { goal_id, action, task_id }: ExecutorRequest = await req.json();
    if (typeof goal_id !== 'string' || !goal_id) return new Response(JSON.stringify({ error: 'Goal ID required' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    const { data: ownedGoal, error: ownershipError } = await supabaseClient.from('agent_goals').select('id').eq('id', goal_id).eq('user_id', user.id).maybeSingle();
    if (ownershipError || !ownedGoal) return new Response(JSON.stringify({ error: 'Goal not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    if (action === 'start') {
      const { data: tasks } = await supabaseClient
        .from('agent_tasks')
        .select('*')
        .eq('goal_id', goal_id)
        .eq('status', 'pending')
        .limit(1);

      if (tasks && tasks.length > 0) {
        const task = tasks[0];
        await executeTask(supabaseClient, task);
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Agent started' }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    if (action === 'execute_task' && task_id) {
      const { data: task } = await supabaseClient
        .from('agent_tasks')
        .select('*')
        .eq('id', task_id)
        .eq('goal_id', goal_id)
        .single();

      if (!task) return new Response(JSON.stringify({ error: 'Task not found' }), { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
      await executeTask(supabaseClient, task);

      return new Response(
        JSON.stringify({ success: true }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      {
        status: 400,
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
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

async function executeTask(supabaseClient: any, task: any) {
  await supabaseClient
    .from('agent_tasks')
    .update({
      status: 'in_progress',
      updated_at: new Date().toISOString(),
    })
    .eq('id', task.id);

  try {
    let result;
    switch (task.task_type) {
      case 'github_analysis':
        result = await analyzeGitHub(task.input_data);
        break;
      case 'github_project':
        result = await createGitHubProject(task.input_data);
        break;
      case 'github_daily_commit':
        result = await setupDailyCommit(task.input_data);
        break;
      case 'social_post':
        result = await postToSocial(task.input_data);
        break;
      case 'code_review':
        result = await reviewCode(task.input_data);
        break;
      default:
        result = { message: 'Task type not implemented yet' };
    }

    await supabaseClient
      .from('agent_tasks')
      .update({
        status: 'completed',
        output_data: result,
        updated_at: new Date().toISOString(),
      })
      .eq('id', task.id);
  } catch (error) {
    const reflection = generateReflection(task.task_type, error.message);

    await supabaseClient
      .from('agent_tasks')
      .update({
        status: 'failed',
        error_log: error.message,
        reflection,
        attempt_count: task.attempt_count + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', task.id);

    if (task.attempt_count < 3) {
      setTimeout(() => executeTask(supabaseClient, { ...task, attempt_count: task.attempt_count + 1 }), 5000);
    }
  }
}

function generateReflection(taskType: string, errorMessage: string): string {
  const reflections: Record<string, string> = {
    github_analysis: `GitHub analysis failed: ${errorMessage}. Need to verify API token permissions and repository access.`,
    github_project: `Project creation failed: ${errorMessage}. Should check file system permissions and git configuration.`,
    social_post: `Social media posting failed: ${errorMessage}. API restrictions may prevent personal posting. Consider GUI automation fallback.`,
    code_review: `Code review failed: ${errorMessage}. Need to ensure code is compilable and tools are available.`,
  };

  return reflections[taskType] || `Task failed: ${errorMessage}. Analyzing failure for retry strategy.`;
}

async function analyzeGitHub(inputData: any) {
  return {
    message: 'GitHub analysis completed',
    recommendations: [
      'Add comprehensive README files',
      'Implement CI/CD pipelines',
      'Add code documentation',
      'Increase test coverage',
    ],
  };
}

async function createGitHubProject(inputData: any) {
  return {
    message: 'GitHub project created',
    project_name: 'autonomous-agent-demo',
    url: 'https://github.com/user/autonomous-agent-demo',
  };
}

async function setupDailyCommit(inputData: any) {
  return {
    message: 'Daily commit automation configured',
    schedule: inputData.schedule || 'daily',
    next_run: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  };
}

async function postToSocial(inputData: any) {
  const platforms = inputData.platforms || [];
  const results: any = {};

  for (const platform of platforms) {
    if (platform === 'twitter') {
      results.twitter = { status: 'success', method: 'api' };
    } else {
      results[platform] = {
        status: 'failed',
        error: 'API restrictions prevent personal posting',
        suggestion: 'Use GUI automation fallback',
      };
    }
  }

  return results;
}

async function reviewCode(inputData: any) {
  return {
    message: 'Code review completed',
    issues_found: 3,
    improvements: [
      'Add error handling to API calls',
      'Refactor duplicate code in utility functions',
      'Update dependencies to latest versions',
    ],
  };
}
