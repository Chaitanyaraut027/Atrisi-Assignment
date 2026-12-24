import { AlertCircle, HelpCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { useGenerateQuestions } from '../hooks/usePreparation';
import type {
  QuestionDifficulty,
  QuestionType,
} from '../types/preparation.types';

interface PracticeQuestionsPanelProps {
  announcementId: string;
}

export function PracticeQuestionsPanel({
  announcementId,
}: PracticeQuestionsPanelProps) {
  const [topic, setTopic] = useState('JavaScript');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('MEDIUM');
  const [questionType, setQuestionType] = useState<QuestionType>('TECHNICAL');
  const [count, setCount] = useState(3);

  const mutation = useGenerateQuestions();

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    mutation.mutate({
      announcementId,
      topic: topic.trim(),
      difficulty,
      questionType,
      count,
    });
  };

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-2">
        <HelpCircle className="h-5 w-5 text-indigo-600" />
        <h3 className="text-base font-semibold text-slate-900">
          AI Practice Questions
        </h3>
      </div>

      <form
        onSubmit={handleGenerate}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Topic (e.g., SQL, React)"
          aria-label="Practice topic"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <select
          value={questionType}
          onChange={(e) => setQuestionType(e.target.value as QuestionType)}
          aria-label="Question type"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="TECHNICAL">Technical</option>
          <option value="CODING">Coding</option>
          <option value="APTITUDE">Aptitude</option>
          <option value="SQL_DBMS">SQL & DBMS</option>
          <option value="PROJECT">Project</option>
          <option value="HR">HR</option>
        </select>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)}
          aria-label="Difficulty"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>

        <input
          type="number"
          min={1}
          max={15}
          value={count}
          onChange={(e) => setCount(Number(e.target.value) || 3)}
          aria-label="Question count"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating...</span>
            </>
          ) : (
            <span>Generate Questions</span>
          )}
        </Button>
      </form>

      {mutation.isError && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{mutation.error?.message || 'Failed to generate questions.'}</span>
        </div>
      )}

      {mutation.isSuccess && mutation.data?.data?.questions && (
        <div className="mt-5 space-y-4">
          {mutation.data.data.questions.map((q, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 bg-slate-50 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">{q.questionType}</Badge>
                <Badge variant="neutral">{q.difficulty}</Badge>
                <span className="text-xs text-slate-500">{q.topic}</span>
              </div>
              <p className="mt-2 text-sm font-medium text-slate-900">
                {idx + 1}. {q.questionText}
              </p>
              {q.expectedAnswerPoints.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600">
                  {q.expectedAnswerPoints.map((pt, pIdx) => (
                    <li key={pIdx}>{pt}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
