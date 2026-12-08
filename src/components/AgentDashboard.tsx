import { useState, useEffect } from 'react';
import { Plus, Settings, Activity, Zap, Brain } from 'lucide-react';
import { supabase, Goal, Task } from '../lib/supabase';
import { GoalCard } from './GoalCard';
import { TaskList } from './TaskList';
import { NewGoalModal } from './NewGoalModal';

export function AgentDashboard() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUserId(user.id);
      loadGoals(user.id);
    } else {
      setIsLoading(false);
    }
  };

  const loadGoals = async (uid: string) => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from('agent_goals')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading goals:', error);
    } else {
      setGoals(data || []);
      if (data && data.length > 0 && !selectedGoal) {
        setSelectedGoal(data[0].id);
        loadTasks(data[0].id);
      }
    }
    setIsLoading(false);
  };

  const loadTasks = async (goalId: string) => {
    const { data, error } = await supabase
      .from('agent_tasks')
      .select('*')
      .eq('goal_id', goalId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading tasks:', error);
    } else {
      setTasks(data || []);
    }
  };

  const handleCreateGoal = async (goalType: string, description: string) => {
    if (!userId) return;

    const { data, error } = await supabase
      .from('agent_goals')
      .insert({
        user_id: userId,
        goal_type: goalType,
        goal_description: description,
        status: 'active',
      })
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error creating goal:', error);
      alert('Failed to create goal. Please try again.');
    } else if (data) {
      setGoals([data, ...goals]);
      setSelectedGoal(data.id);
      triggerAgentPlanning(data.id);
    }
  };

  const triggerAgentPlanning = async (goalId: string) => {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-planner`;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { alert('Please sign in again.'); return; }
    const headers = {
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ goal_id: goalId }),
      });
      if (!response.ok) throw new Error('Planning request failed');
      loadTasks(goalId);
    } catch (error) {
      console.error('Error triggering agent:', error);
      alert('Could not plan this goal. Please try again.');
    }
  };

  const handleStartAutomation = async (goalId: string) => {
    const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/agent-executor`;
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { alert('Please sign in again.'); return; }
    const headers = {
      'Authorization': `Bearer ${session.access_token}`,
      'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
      'Content-Type': 'application/json',
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ goal_id: goalId, action: 'start' }),
      });

      if (response.ok) {
        alert('Agent request completed. Check task status for the result.');
        loadTasks(goalId);
      } else { alert('Could not start the agent.'); }
    } catch (error) {
      console.error('Error starting automation:', error);
    }
  };

  if (!userId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <Brain className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Autonomous Agent System</h1>
          <p className="text-gray-600 mb-6">Please sign in to use the agent</p>
        </div>
      </div>
    );
  }

  const currentGoal = goals.find(g => g.id === selectedGoal);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-600 rounded-xl">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Autonomous Agent</h1>
                <p className="text-gray-600">Your AI-powered career assistant</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button className="p-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                New Goal
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-600">Active Goals</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {goals.filter(g => g.status === 'active').length}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Zap className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-gray-600">Completed Tasks</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {tasks.filter(t => t.status === 'completed').length}
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Brain className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-gray-600">In Progress</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {tasks.filter(t => t.status === 'in_progress').length}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Your Goals</h2>
              {isLoading ? (
                <div className="text-center py-8 text-gray-500">Loading...</div>
              ) : goals.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="mb-4">No goals yet</p>
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Create your first goal
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {goals.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      onClick={() => {
                        setSelectedGoal(goal.id);
                        loadTasks(goal.id);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {currentGoal ? `Tasks for: ${currentGoal.goal_type.replace('_', ' ')}` : 'Tasks'}
                </h2>
                {selectedGoal && (
                  <button
                    onClick={() => handleStartAutomation(selectedGoal)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
                  >
                    <Zap className="w-4 h-4" />
                    Start Agent
                  </button>
                )}
              </div>
              <TaskList tasks={tasks} />
            </div>
          </div>
        </div>
      </div>

      <NewGoalModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateGoal}
      />
    </div>
  );
}
