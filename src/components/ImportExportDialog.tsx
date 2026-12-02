import { useCallback, useRef, useState } from 'react';
import { Check, Copy, Download, FileUp, Upload } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import type {
  AutoNoteEntry,
  ConflictStrategy,
  MistakeBankEntry,
  ReadingSet,
  WorkspaceBackupPayload,
} from '../types/reading';
import type { ImportCommitResult } from '../hooks/useWorkspaceState';
import { stripFurigana } from '../utils/furigana';
import {
  SAMPLE_IMPORT_JSON,
  validateReadingImport,
} from '../utils/importValidator';

interface ImportExportDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  readingSets: ReadingSet[];
  onImport: (
    sets: ReadingSet[],
    strategy: ConflictStrategy,
    mistakes?: MistakeBankEntry[],
    notes?: AutoNoteEntry[],
  ) => ImportCommitResult;
  buildBackupPayload: () => WorkspaceBackupPayload;
}

export function ImportExportDialog({
  isOpen,
  onOpenChange,
  readingSets,
  onImport,
  buildBackupPayload,
}: ImportExportDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [rawJson, setRawJson] = useState('');
  const [strategy, setStrategy] = useState<ConflictStrategy>('skip');
  const [errors, setErrors] = useState<string[]>([]);
  const [quotaError, setQuotaError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const resetFeedback = useCallback(() => {
    setErrors([]);
    setQuotaError(null);
    setSuccessMessage(null);
  }, []);

  const readFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      resetFeedback();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setRawJson(reader.result);
        }
      };
      reader.onerror = () => {
        setErrors(['Không thể đọc file đã chọn.']);
      };
      reader.readAsText(file);
    },
    [resetFeedback],
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      readFile(e.target.files?.[0]);
      e.target.value = '';
    },
    [readFile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      readFile(e.dataTransfer.files?.[0]);
    },
    [readFile],
  );

  const handleImport = useCallback(() => {
    resetFeedback();
    const validation = validateReadingImport(rawJson);
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }

    const commit = onImport(
      validation.sets,
      strategy,
      validation.mistakes,
      validation.notes,
    );
    if (!commit.ok) {
      setQuotaError(commit.errorMessage);
      return;
    }

    const { addedCount, updatedCount, skippedCount } = commit.setsResult;
    const mistakeSummary = commit.mistakesResult
      ? ` · Sổ lỗi sai: +${commit.mistakesResult.addedCount} mới, ${commit.mistakesResult.updatedCount} ghi đè, ${commit.mistakesResult.skippedCount} bỏ qua`
      : '';
    const notesSummary = commit.notesResult
      ? ` · Auto-Note: +${commit.notesResult.addedCount} mới, ${commit.notesResult.updatedCount} ghi đè, ${commit.notesResult.skippedCount} bỏ qua`
      : '';
    setSuccessMessage(
      `Bộ đề: +${addedCount} mới, ${updatedCount} ghi đè, ${skippedCount} bỏ qua${mistakeSummary}${notesSummary}.`,
    );
  }, [rawJson, strategy, onImport, resetFeedback]);

  const handleCopySample = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_IMPORT_JSON);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback: populate textarea directly when clipboard API is blocked
      setRawJson(SAMPLE_IMPORT_JSON);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }, []);

  const handleExportBackup = useCallback(() => {
    const payload = buildBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date(payload.exportedAt).toISOString().slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dual-reading-backup-${dateStamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [buildBackupPayload]);

  const handleStrategyChange = useCallback((value: string) => {
    if (value === 'skip' || value === 'overwrite') {
      setStrategy(value);
    }
  }, []);

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width="min(680px, calc(100vw - 24px))"
      maxHeight="85dvh"
      padding={0}
      purpose="info"
    >
      <div className="flex max-h-[85dvh] flex-col overflow-hidden bg-white text-stone-900">
        <div className="shrink-0 border-b border-stone-200 bg-white px-4 pt-3.5 pb-3 sm:px-5 sm:pt-4 sm:pb-3">
          <DialogHeader
            title="Quản lý bộ đề (JSON)"
            subtitle="Import thêm đề JLPT/TOEIC bằng file hoặc dán JSON, hoặc xuất bản sao lưu cục bộ."
            hasDivider={false}
            onOpenChange={onOpenChange}
          />
        </div>

        <div className="reading-scroll flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-3 transition-colors ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/50'
                : 'border-stone-300 bg-stone-50/70'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs text-stone-600">
              <FileUp size={16} className="shrink-0 text-stone-500" aria-hidden="true" />
              <span>Kéo thả file `.json` vào đây hoặc chọn từ máy</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileInput}
              className="hidden"
              data-testid="import-file-input"
            />
            <Button
              size="sm"
              variant="secondary"
              label="Chọn file .json"
              onClick={() => fileInputRef.current?.click()}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="import-json-textarea"
                className="text-xs font-semibold text-stone-700"
              >
                Nội dung JSON (`ReadingSet[]` hoặc `{`{ sets, mistakes?, notes? }`}`)
              </label>
              <SegmentedControl
                size="sm"
                label="Chiến lược khi trùng ID"
                value={strategy}
                onChange={handleStrategyChange}
              >
                <SegmentedControlItem value="skip" label="Bỏ qua trùng ID" />
                <SegmentedControlItem value="overwrite" label="Ghi đè" />
              </SegmentedControl>
            </div>

            <textarea
              id="import-json-textarea"
              data-testid="import-json-textarea"
              rows={8}
              value={rawJson}
              onChange={(e) => {
                setRawJson(e.target.value);
                if (errors.length > 0 || successMessage || quotaError) {
                  resetFeedback();
                }
              }}
              placeholder='Dán JSON tại đây (bấm "Copy JSON mẫu" để lấy cấu trúc chuẩn)...'
              className="font-mono-timer w-full rounded-lg border border-stone-300 bg-white p-3 text-xs leading-relaxed text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="primary"
                label="Import JSON"
                icon={<Upload size={14} />}
                onClick={handleImport}
              />
              <Button
                size="sm"
                variant="secondary"
                label={copied ? 'Đã copy JSON mẫu' : 'Copy JSON mẫu'}
                icon={copied ? <Check size={14} /> : <Copy size={14} />}
                onClick={handleCopySample}
              />
            </div>

            <Button
              size="sm"
              variant="secondary"
              label="Export Backup (.json)"
              icon={<Download size={14} />}
              onClick={handleExportBackup}
            />
          </div>

          {errors.length > 0 && (
            <Banner
              status="error"
              title={`Phát hiện ${errors.length} lỗi trong JSON`}
              collapsible={false}
            >
              <ul
                data-testid="import-error-list"
                className="list-disc space-y-1 pl-5 text-xs text-stone-800"
              >
                {errors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </Banner>
          )}

          {quotaError && (
            <Banner
              status="warning"
              title="Vượt giới hạn bộ nhớ localStorage"
              description={quotaError}
            />
          )}

          {successMessage && (
            <Banner
              status="success"
              title="Import thành công"
              description={successMessage}
            />
          )}

          <div className="space-y-2 border-t border-stone-200 pt-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Bộ đề đang có ({readingSets.length})
            </h3>
            <ul className="divide-y divide-stone-100 rounded-lg border border-stone-200 bg-stone-50/50">
              {readingSets.map((set) => (
                <li
                  key={set.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0">
                      <Badge
                        variant={set.exam === 'TOEIC' ? 'teal' : 'purple'}
                        label={set.exam === 'TOEIC' ? 'TOEIC' : set.exam.replace('_', ' ')}
                      />
                    </span>
                    <span
                      className={`truncate font-medium text-stone-900 ${
                        set.exam !== 'TOEIC' ? 'font-jp' : ''
                      }`}
                    >
                      {stripFurigana(set.title)}
                    </span>
                  </div>
                  <span className="shrink-0 text-stone-500">
                    {set.passages.length} đoạn · {set.questions.length} câu
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
