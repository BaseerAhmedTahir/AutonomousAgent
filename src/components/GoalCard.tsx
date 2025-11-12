import { Target, Clock, CheckCircle, Pause } from 'lucide-react';
import { Goal } from '../lib/supabase';

interface GoalCardProps {
  goal: Goal;
  onClick: () => void;
}

export function GoalCard({ goal, onClick }: GoalCardProps) {
  const statusColors = {
    active: 'bg-blue-50 border-blue-200',
    completed: 'bg-green-50 border-green-200',
    paused: 'bg-gray-50 border-gray-200',
  };

  const statusIcons = {
    active: <Clock className="w-5 h-5 text-blue-600" />,
    completed: <CheckCircle className="w-5 h-5 text-green-600" />,
    paused: <Pause className="w-5 h-5 text-gray-600" />,
  };

  return (
    <div
      onClick={onClick}
      className={`p-6 rounded-lg border-2 cursor-pointer hover:shadow-md transition-shadow ${
        statusColors[goal.status as keyof typeof statusColors] || statusColors.active
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Target className="w-6 h-6 text-gray-700" />
          <h3 className="font-semibold text-lg text-gray-900">{goal.goal_type.replace('_', ' ').toUpperCase()}</h3>
        </div>
        {statusIcons[goal.status as keyof typeof statusIcons]}
      </div>
      <p className="text-gray-700 mb-4">{goal.goal_description}</p>
      <div className="flex items-center gap-4 text-sm text-gray-600">
        <span>Tasks: {Array.isArray(goal.roadmap) ? goal.roadmap.length : 0}</span>
        <span>•</span>
        <span>{new Date(goal.created_at).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
