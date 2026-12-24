import { Card } from '../../../components/ui/Card';
import type { StudentProfileInput } from '../types/eligibility.types';
import { SkillsInput } from './SkillsInput';

interface StudentProfileFormProps {
  profile: StudentProfileInput;
  onChange: (updated: StudentProfileInput) => void;
}

export function StudentProfileForm({
  profile,
  onChange,
}: StudentProfileFormProps) {
  const updateNumberField = (
    field: keyof StudentProfileInput,
    raw: string
  ) => {
    const val = raw === '' ? null : Number(raw);
    onChange({ ...profile, [field]: val });
  };

  return (
    <Card className="p-6">
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">
          2. Your Academic Profile
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Profile data is kept in your current session only. Leave unknown fields
          blank rather than entering 0.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="student-branch"
            className="block text-xs font-medium text-slate-700"
          >
            Branch / Specialization
          </label>
          <input
            id="student-branch"
            type="text"
            value={profile.branch || ''}
            onChange={(e) => onChange({ ...profile, branch: e.target.value })}
            placeholder="e.g., CS, IT, CSBS, ENTC"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="student-tenth"
            className="block text-xs font-medium text-slate-700"
          >
            10th Percentage (%)
          </label>
          <input
            id="student-tenth"
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={profile.tenthPercentage ?? ''}
            onChange={(e) => updateNumberField('tenthPercentage', e.target.value)}
            placeholder="e.g., 87.4"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="student-twelfth"
            className="block text-xs font-medium text-slate-700"
          >
            12th Percentage (%)
          </label>
          <input
            id="student-twelfth"
            type="number"
            min={0}
            max={100}
            step="0.01"
            value={profile.twelfthPercentage ?? ''}
            onChange={(e) =>
              updateNumberField('twelfthPercentage', e.target.value)
            }
            placeholder="e.g., 76.17"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="student-cgpa"
            className="block text-xs font-medium text-slate-700"
          >
            Current CGPA
          </label>
          <input
            id="student-cgpa"
            type="number"
            min={0}
            max={profile.cgpaScale || 10}
            step="0.01"
            value={profile.cgpa ?? ''}
            onChange={(e) => updateNumberField('cgpa', e.target.value)}
            placeholder="e.g., 8.7"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="student-cgpa-scale"
            className="block text-xs font-medium text-slate-700"
          >
            CGPA Scale
          </label>
          <input
            id="student-cgpa-scale"
            type="number"
            min={1}
            max={100}
            value={profile.cgpaScale ?? 10}
            onChange={(e) =>
              onChange({
                ...profile,
                cgpaScale: e.target.value ? Number(e.target.value) : 10,
              })
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor="student-backlogs"
            className="block text-xs font-medium text-slate-700"
          >
            Active Backlogs
          </label>
          <input
            id="student-backlogs"
            type="number"
            min={0}
            step={1}
            value={profile.activeBacklogs ?? ''}
            onChange={(e) => updateNumberField('activeBacklogs', e.target.value)}
            placeholder="e.g., 0"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-5">
        <SkillsInput
          skills={profile.skills}
          onChange={(skills) => onChange({ ...profile, skills })}
        />
      </div>
    </Card>
  );
}
