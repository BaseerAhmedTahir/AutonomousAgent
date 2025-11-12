import { useState } from 'react';
import { X, Target, Briefcase, Users, Code } from 'lucide-react';

interface NewGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (goalType: string, description: string) => void;
}

const goalTemplates = [
  {
    type: 'get_job',
    icon: Briefcase,
    title: 'Get a Job',
    description: 'Land a position at a top company',
    placeholder: 'e.g., Get a software engineering job at a FAANG company',
  },
  {
    type: 'build_portfolio',
    icon: Code,
    title: 'Build Portfolio',
    description: 'Create impressive GitHub projects',
    placeholder: 'e.g., Build 5 production-ready projects showcasing React and Node.js',
  },
  {
    type: 'social_media',
    icon: Users,
    title: 'Grow Community',
    description: 'Build social media presence',
    placeholder: 'e.g., Post daily on Twitter and LinkedIn to grow my developer community',
  },
  {
    type: 'custom',
    icon: Target,
    title: 'Custom Goal',
    description: 'Define your own goal',
    placeholder: 'e.g., Learn machine learning and deploy 3 ML models',
  },
];

export function NewGoalModal({ isOpen, onClose, onSubmit }: NewGoalModalProps) {
  const [selectedType, setSelectedType] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedType && description.trim()) {
      onSubmit(selectedType, description.trim());
      setSelectedType('');
      setDescription('');
      onClose();
    }
  };

  const selectedTemplate = goalTemplates.find((t) => t.type === selectedType);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white">
          <h2 className="text-2xl font-bold text-gray-900">Create New Goal</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Goal Type
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {goalTemplates.map((template) => {
                const Icon = template.icon;
                return (
                  <button
                    key={template.type}
                    type="button"
                    onClick={() => setSelectedType(template.type)}
                    className={`p-4 rounded-lg border-2 text-left transition-all ${
                      selectedType === template.type
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`w-6 h-6 mb-2 ${
                      selectedType === template.type ? 'text-blue-600' : 'text-gray-600'
                    }`} />
                    <h3 className="font-semibold text-gray-900 mb-1">{template.title}</h3>
                    <p className="text-sm text-gray-600">{template.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedType && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe Your Goal
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={selectedTemplate?.placeholder}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
                required
              />
              <p className="mt-2 text-sm text-gray-500">
                Be specific! The agent will create a detailed roadmap based on your description.
              </p>
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedType || !description.trim()}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Create Goal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
