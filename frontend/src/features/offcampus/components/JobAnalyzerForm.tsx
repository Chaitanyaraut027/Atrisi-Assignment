import { AlertCircle, FileText, Loader2, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';

interface JobAnalyzerFormProps {
  onAnalyze: (input: { mode: 'text'; text: string } | { mode: 'file'; file: File }) => void;
  isPending: boolean;
  apiError: string | null;
}

const ALLOWED_EXTS = ['.pdf', '.jpg', '.jpeg', '.png'];
const MAX_SIZE = 10 * 1024 * 1024;

export function JobAnalyzerForm({
  onAnalyze,
  isPending,
  apiError,
}: JobAnalyzerFormProps) {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (selected: File) => {
    setValidationError(null);
    const lower = selected.name.toLowerCase();
    if (!ALLOWED_EXTS.some((ext) => lower.endsWith(ext))) {
      setValidationError('Unsupported file type. Use PDF, JPG, JPEG, or PNG.');
      return;
    }
    if (selected.size > MAX_SIZE) {
      setValidationError('File exceeds 10 MB limit.');
      return;
    }
    setFile(selected);
    setText('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (file && text.trim().length > 0) {
      setValidationError('Provide either a file or pasted job description, not both.');
      return;
    }
    if (file) {
      onAnalyze({ mode: 'file', file });
      return;
    }
    if (text.trim().length < 20) {
      setValidationError('Please paste at least 20 characters of job description or upload a file.');
      return;
    }
    onAnalyze({ mode: 'text', text: text.trim() });
  };

  const error = validationError || apiError;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="text-sm font-semibold text-slate-900">
            1. Upload Job Description
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Supported: PDF, JPG, JPEG, PNG (max 10 MB)
          </p>
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-6 text-center">
            <UploadCloud className="h-7 w-7 text-slate-400" />
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              aria-label="Upload job description file"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelect(f);
                e.target.value = '';
              }}
            />
            <Button
              variant="secondary"
              className="mt-3"
              onClick={() => fileRef.current?.click()}
            >
              Browse File
            </Button>
          </div>
          {file && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm">
              <div className="flex items-center gap-2 truncate">
                <FileText className="h-4 w-4 text-indigo-600" />
                <span className="truncate font-medium">{file.name}</span>
              </div>
              <button
                type="button"
                aria-label="Remove file"
                onClick={() => setFile(null)}
                className="rounded p-1 text-slate-500 hover:bg-indigo-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </Card>

        <Card className="flex flex-col p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              2. Paste Job Description
            </h3>
            {text.length > 0 && (
              <button
                type="button"
                onClick={() => setText('')}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Clear text
              </button>
            )}
          </div>
          <textarea
            value={text}
            onChange={(e) => {
              setValidationError(null);
              setText(e.target.value);
              if (e.target.value.trim() && file) setFile(null);
            }}
            rows={6}
            placeholder="Paste external job description here..."
            aria-label="Job description text"
            className="mt-3 w-full flex-1 resize-none rounded-lg border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <div className="mt-2 text-right text-xs text-slate-500">
            {text.length.toLocaleString()} / 50,000 characters
          </div>
        </Card>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing Job Description...</span>
            </>
          ) : (
            <span>Analyze Job Description</span>
          )}
        </Button>
      </div>
    </form>
  );
}
