import { CheckCircle, Circle, AlertCircle, Loader, Calendar } from 'lucide-react';
import { Task } from '../lib/supabase';

interface TaskListProps {
  tasks: Task[];
}

export function TaskList({ tasks }: TaskListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in_progress':
        return <Loader className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-50 border-green-200';
      case 'in_progress':
        return 'bg-blue-50 border-blue-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No tasks yet. Create a goal to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div
          key={task.id}
          className={`p-4 rounded-lg border ${getStatusColor(task.status)} transition-colors`}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5">{getStatusIcon(task.status)}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-medium text-gray-900">{task.task_description}</h4>
                <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                  {task.task_type}
                </span>
              </div>
              {task.scheduled_for && (
                <div className="flex items-center gap-1 text-sm text-gray-600 mb-2">
                  <Calendar className="w-4 h-4" />
                  <span>Scheduled: {new Date(task.scheduled_for).toLocaleString()}</span>
                </div>
              )}
              {task.error_log && (
                <div className="mt-2 p-2 bg-red-100 rounded text-sm text-red-800">
                  <span className="font-medium">Error:</span> {task.error_log}
                </div>
              )}
              {task.reflection && (
                <div className="mt-2 p-2 bg-yellow-50 rounded text-sm text-yellow-900">
                  <span className="font-medium">Reflection:</span> {task.reflection}
                </div>
              )}
              {task.attempt_count > 0 && (
                <div className="mt-2 text-xs text-gray-500">
                  Attempt {task.attempt_count}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
