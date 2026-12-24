import { Badge } from '../../../components/ui/Badge';
import { Card } from '../../../components/ui/Card';
import type {
  SkillMatchItem,
  TfidfSkillAnalysis,
} from '../types/eligibility.types';

interface SkillMatchAnalysisProps {
  skillAnalysis: {
    matchingSkills: SkillMatchItem[];
    potentialMatches: SkillMatchItem[];
    missingSkills: string[];
    matchingMethod: string;
  };
  tfidfSkillAnalysis: TfidfSkillAnalysis | null;
}

export function SkillMatchAnalysis({
  skillAnalysis,
  tfidfSkillAnalysis,
}: SkillMatchAnalysisProps) {
  return (
    <Card className="p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900">
          Skill Match & Gap Analysis
        </h3>
        <Badge variant="neutral">Method: {skillAnalysis.matchingMethod}</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Matched Skills ({skillAnalysis.matchingSkills.length})
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skillAnalysis.matchingSkills.length > 0 ? (
              skillAnalysis.matchingSkills.map((m) => (
                <Badge key={m.requiredSkill} variant="success">
                  {m.requiredSkill} ({Math.round(m.similarity * 100)}%)
                </Badge>
              ))
            ) : (
              <span className="text-xs text-slate-500">None</span>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Related Skills ({skillAnalysis.potentialMatches.length})
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skillAnalysis.potentialMatches.length > 0 ? (
              skillAnalysis.potentialMatches.map((p) => (
                <Badge key={p.requiredSkill} variant="warning">
                  {p.requiredSkill} ↔ {p.relatedStudentSkill}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-slate-500">None</span>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-700">
            Missing Skills ({skillAnalysis.missingSkills.length})
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skillAnalysis.missingSkills.length > 0 ? (
              skillAnalysis.missingSkills.map((s) => (
                <Badge key={s} variant="danger">
                  {s}
                </Badge>
              ))
            ) : (
              <span className="text-xs text-slate-500">None</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <h4 className="text-xs font-semibold text-slate-700">
          Traditional ML (TF-IDF) Comparison
        </h4>
        {tfidfSkillAnalysis ? (
          <p className="mt-1 text-xs text-slate-600">
            Matched: {tfidfSkillAnalysis.matched_skills.length} | Related:{' '}
            {tfidfSkillAnalysis.related_skills.length} | Missing:{' '}
            {tfidfSkillAnalysis.missing_skills.length} —{' '}
            {tfidfSkillAnalysis.disclaimer}
          </p>
        ) : (
          <p className="mt-1 text-xs text-slate-500">
            Additional TF-IDF skill analysis is temporarily unavailable.
          </p>
        )}
      </div>
    </Card>
  );
}
