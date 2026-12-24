import { Clock, ListChecks } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import type {
  PreparationTask,
  PrioritizedTopic,
} from '../types/preparation.types';

interface PreparationRoadmapProps {
  prioritizedTopics: PrioritizedTopic[];
  tasks: PreparationTask[];
}

function priorityVariant(level: 'HIGH' | 'MEDIUM' | 'LOW') {
  if (level === 'HIGH') return 'danger';
  if (level === 'MEDIUM') return 'warning';
  return 'neutral';
}

export function PreparationRoadmap({
  prioritizedTopics,
  tasks,
}: PreparationRoadmapProps) {
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  const toggleTask = (idx: number) => {
    setCompleted((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          Prioritized Preparation Topics
        </h3>
        {prioritizedTopics.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {prioritizedTopics.map((item) => (
              <div
                key={item.topic}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-900">
                      {item.topic}
                    </span>
                    <Badge variant={priorityVariant(item.priorityLevel)}>
                      {item.priorityLevel} ({item.priorityScore}/100)
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{item.reason}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {item.estimatedPrepTime}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No prioritized topics available.</p>
        )}
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ListChecks className="h-5 w-5 text-indigo-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Personalized Learning Roadmap
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Checkboxes track progress locally in this session only.
          </span>
        </div>

        {tasks.length > 0 ? (
          <div className="space-y-3">
            {tasks.map((task, idx) => {
              const isDone = Boolean(completed[idx]);
              return (
                <label
                  key={idx}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors ${
                    isDone
                      ? 'border-slate-200 bg-slate-50 opacity-75'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggleTask(idx)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-medium ${
                          isDone ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        {task.taskTitle}
                      </span>
                      <Badge variant={priorityVariant(task.priority)}>
                        {task.priority}
                      </Badge>
                      <span className="text-xs text-slate-500">
                        {task.estimatedDuration}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      {task.description}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-slate-500">No roadmap tasks generated.</p>
        )}
      </Card>
    </div>
  );
}
