import { AlertCircle, FileText, Loader2, UploadCloud, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { AnnouncementResults } from '../components/AnnouncementResults';
import { useAnalyzeAnnouncement } from '../hooks/useAnalyzeAnnouncement';

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function AnnouncementAnalyzerPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const mutation = useAnalyzeAnnouncement();

  const validateAndSetFile = (file: File) => {
    setValidationError(null);
    const lowerName = file.name.toLowerCase();
    const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

    if (!hasValidExt) {
      setValidationError(
        'Unsupported file type. Please upload a PDF, JPG, JPEG, or PNG file.'
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError('File exceeds the maximum allowed size of 10 MB.');
      return;
    }

    setSelectedFile(file);
    setPastedText('');
  };

  const handleTextChange = (value: string) => {
    setValidationError(null);
    setPastedText(value);
    if (value.trim().length > 0 && selectedFile) {
      setSelectedFile(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (selectedFile && pastedText.trim().length > 0) {
      setValidationError('Please provide either a file or pasted text, not both.');
      return;
    }

    if (selectedFile) {
      mutation.mutate({ mode: 'file', file: selectedFile });
      return;
    }

    const trimmed = pastedText.trim();
    if (trimmed.length < 10) {
      setValidationError(
        'Please upload a file or paste at least 10 characters of announcement text.'
      );
      return;
    }

    mutation.mutate({ mode: 'text', text: trimmed });
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPastedText('');
    setValidationError(null);
    mutation.reset();
  };

  const errorMessage = validationError || mutation.error?.message || null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Placement Announcement Analyzer
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Turn placement notices into structured, actionable information.
        </p>
      </div>

      {mutation.isSuccess && mutation.data?.data ? (
        <AnnouncementResults result={mutation.data.data} onReset={handleReset} />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Option 1: File Upload */}
            <Card className="p-6">
              <h3 className="text-sm font-semibold text-slate-900">
                1. Upload Announcement
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Supported formats: PDF, JPG, JPEG, PNG (max 10 MB)
              </p>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) validateAndSetFile(file);
                }}
                className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-50/50'
                    : 'border-slate-300 bg-slate-50/50 hover:border-slate-400'
                }`}
              >
                <UploadCloud className="h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-700">
                  Drag and drop your file here
                </p>
                <p className="mt-1 text-xs text-slate-500">or</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  aria-label="Upload announcement file"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) validateAndSetFile(file);
                    e.target.value = '';
                  }}
                />
                <Button
                  variant="secondary"
                  className="mt-3"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Browse File
                </Button>
              </div>

              {selectedFile && (
                <div className="mt-4 flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/60 px-3 py-2 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
                    <span className="truncate font-medium text-slate-900">
                      {selectedFile.name}
                    </span>
                    <span className="shrink-0 text-xs text-slate-500">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove selected file"
                    onClick={() => setSelectedFile(null)}
                    className="rounded p-1 text-slate-500 hover:bg-indigo-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </Card>

            {/* Option 2: Pasted Text */}
            <Card className="flex flex-col p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    2. Paste Announcement Text
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Paste email, WhatsApp notice, or job portal text directly
                  </p>
                </div>
                {pastedText.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPastedText('')}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    Clear text
                  </button>
                )}
              </div>

              <textarea
                value={pastedText}
                onChange={(e) => handleTextChange(e.target.value)}
                rows={7}
                placeholder="Paste placement announcement details here (company, role, CGPA cutoff, branches, deadline)..."
                aria-label="Announcement text"
                className="mt-4 w-full flex-1 resize-none rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <div className="mt-2 text-right text-xs text-slate-500">
                {pastedText.length.toLocaleString()} / 50,000 characters
              </div>
            </Card>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing announcement with AI...</span>
                </>
              ) : (
                <span>Analyze Announcement</span>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
