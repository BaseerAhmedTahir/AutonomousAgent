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

    // Recover interrupted claims conservatively: never replay an external side effect.
    // The current executor has no connected adapters and finishes synchronously.
    if (action === 'start' || action === 'execute_task') {
      const { error: recoveryError } = await supabaseClient.from('agent_tasks')
        .update({ status: 'failed', error_log: 'Interrupted execution; review before retrying', updated_at: new Date().toISOString() })
        .eq('goal_id', goal_id).eq('status', 'in_progress')
        .lt('updated_at', new Date(Date.now() - 15 * 60_000).toISOString());
      if (recoveryError) throw recoveryError;
    }

    if (action === 'start') {
      const { data: tasks, error: tasksError } = await supabaseClient
        .from('agent_tasks')
        .select('*')
        .eq('goal_id', goal_id)
        .eq('status', 'pending')
        .or('scheduled_for.is.null,scheduled_for.lte.' + new Date().toISOString())
        .order('created_at', { ascending: true })
        .limit(1);
      if (tasksError) throw tasksError;

      const outcome = tasks?.length ? await executeTask(supabaseClient, tasks[0]) : { status: 'no_pending_task' };

      return new Response(
        JSON.stringify({ success: outcome.status !== 'failed', outcome }),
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
      const outcome = await executeTask(supabaseClient, task);

      return new Response(
        JSON.stringify({ success: outcome.status !== 'failed', outcome }),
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
  // Conditional update claims a pending task exactly once, even with concurrent requests.
  const { data: claimed, error: claimError } = await supabaseClient
    .from('agent_tasks')
    .update({ status: 'in_progress', updated_at: new Date().toISOString() })
    .eq('id', task.id)
    .eq('status', 'pending')
    .or('scheduled_for.is.null,scheduled_for.lte.' + new Date().toISOString())
    .select('id')
    .maybeSingle();
  if (claimError) throw claimError;
  if (!claimed) return { status: 'not_claimed' };

  // External integrations are not connected to this edge function yet.
  // Fail explicitly instead of inventing commits, posts or review results.
  const reason = 'No real execution adapter configured for ' + task.task_type;
  const { error: finishError } = await supabaseClient
    .from('agent_tasks')
    .update({
      status: 'failed',
      output_data: {},
      error_log: reason,
      reflection: generateReflection(task.task_type, reason),
      attempt_count: (task.attempt_count ?? 0) + 1,
      updated_at: new Date().toISOString(),
    })
    .eq('id', task.id)
    .eq('status', 'in_progress');
  if (finishError) throw finishError;
  return { status: 'failed', reason };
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

