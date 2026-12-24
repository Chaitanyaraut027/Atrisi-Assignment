import { Sparkles } from 'lucide-react';
import { Card } from '../../../components/ui/Card';

interface EligibilityExplanationProps {
  explanation: string;
}

export function EligibilityExplanation({
  explanation,
}: EligibilityExplanationProps) {
  if (!explanation) return null;

  return (
    <Card className="p-6">
      <div className="mb-2 flex items-center gap-2 text-slate-900">
        <Sparkles className="h-4 w-4 text-indigo-600" />
        <h3 className="text-base font-semibold">AI Explanation</h3>
      </div>
      <p className="text-sm leading-relaxed text-slate-700">{explanation}</p>
    </Card>
  );
}
