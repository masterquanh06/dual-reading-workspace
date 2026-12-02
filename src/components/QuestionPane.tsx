import { memo, useMemo } from 'react';
import { CheckCircle2, Flag, Info, RotateCcw, Send, X, XCircle } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import type {
  ExamType,
  FuriganaMode,
  QuestionItem,
  StudySection,
} from '../types/reading';
import {
  PACE_WARNING_THRESHOLD_SEC,
  calculatePaceSec,
  calculateScore,
  formatSeconds,
} from '../utils/readingHelpers';
import { FuriganaText } from './FuriganaText';

interface QuestionPaneProps {
  paneId: string;
  exam: ExamType;
  section: StudySection;
  questions: QuestionItem[];
  answers: Record<string, number>;
  eliminatedOptions?: Record<string, number[]>;
  uncertainQuestionIds?: string[];
  submitted: boolean;
  submittedElapsedSec: number;
  furiganaMode: FuriganaMode;
  fullHeight?: boolean;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onToggleEliminateOption: (questionId: string, optionIndex: number) => void;
  onToggleUncertainQuestion: (questionId: string) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const TOEIC_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const QuestionPane = memo(function QuestionPane({
  paneId,
  exam,
  section,
  questions,
  answers,
  eliminatedOptions,
  uncertainQuestionIds,
  submitted,
  submittedElapsedSec,
  furiganaMode,
  fullHeight = false,
  onSelectAnswer,
  onToggleEliminateOption,
  onToggleUncertainQuestion,
  onSubmit,
  onReset,
}: QuestionPaneProps) {
  const isJlpt = exam !== 'TOEIC';
  const score = useMemo(
    () => calculateScore(questions, answers),
    [questions, answers],
  );
  const uncertainSet = useMemo(
    () => new Set(uncertainQuestionIds ?? []),
    [uncertainQuestionIds],
  );
  const paceSec = useMemo(
    () => calculatePaceSec(submittedElapsedSec, questions.length),
    [submittedElapsedSec, questions.length],
  );
  const paceThresholdSec = PACE_WARNING_THRESHOLD_SEC[section];
  const isOverPace = submitted && paceSec > paceThresholdSec;

  const accentSelectedClass = isJlpt
    ? 'border-indigo-600 bg-indigo-50/70 text-stone-900'
    : 'border-teal-700 bg-teal-50/70 text-stone-900';

  const accentBadgeClass = isJlpt
    ? 'bg-indigo-700 text-white'
    : 'bg-teal-700 text-white';

  return (
    <section
      aria-label={`Câu hỏi ${paneId.toUpperCase()}`}
      className={`flex ${fullHeight ? 'flex-1' : 'basis-[45%]'} min-h-0 flex-col bg-[#F7F5F0]`}
    >
      <div
        className="reading-scroll flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-3.5"
        data-testid={`scroll-questions-${paneId}`}
      >
        {questions.map((question, qIndex) => {
          const chosen = answers[question.id];
          const isCorrect = submitted && chosen === question.answerIndex;
          const isUncertain = uncertainSet.has(question.id);
          const eliminatedList = eliminatedOptions?.[question.id] ?? [];

          return (
            <div
              key={question.id}
              className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
            >
              <div className="mb-2.5 flex items-start gap-2">
                <span
                  className={`mt-0.5 inline-flex h-5 min-w-[26px] shrink-0 items-center justify-center rounded px-1.5 text-[11px] font-semibold ${
                    submitted
                      ? isCorrect
                        ? 'bg-emerald-700 text-white'
                        : 'bg-rose-700 text-white'
                      : 'bg-stone-800 text-white'
                  }`}
                >
                  Q{qIndex + 1}
                </span>
                <p
                  className={`min-w-0 flex-1 text-sm font-medium text-stone-900 ${
                    isJlpt ? 'font-jp jp-question-prose' : 'leading-snug'
                  }`}
                >
                  {isJlpt ? (
                    <FuriganaText text={question.prompt} mode={furiganaMode} />
                  ) : (
                    question.prompt
                  )}
                </p>

                {!submitted ? (
                  <button
                    type="button"
                    aria-pressed={isUncertain}
                    onClick={() => onToggleUncertainQuestion(question.id)}
                    data-testid={`flag-uncertain-${question.id}`}
                    title="Gắn cờ Phân vân (đưa vào Sổ lỗi sai & Auto-Note kể cả khi khoanh đúng)"
                    className={`inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                      isUncertain
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-stone-200 bg-white text-stone-500 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-700'
                    }`}
                  >
                    <Flag
                      size={11}
                      fill={isUncertain ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                    <span>Phân vân</span>
                  </button>
                ) : (
                  isUncertain && (
                    <span
                      data-testid={`flag-uncertain-badge-${question.id}`}
                      className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 text-[11px] font-medium text-amber-800"
                    >
                      <Flag size={11} fill="currentColor" aria-hidden="true" />
                      Phân vân
                    </span>
                  )
                )}
              </div>

              <div
                role="radiogroup"
                aria-label={`Câu hỏi ${qIndex + 1}`}
                className="space-y-1.5"
              >
                {question.options.map((option, optIdx) => {
                  const isSelected = chosen === optIdx;
                  const isAnswer = question.answerIndex === optIdx;
                  const isEliminated =
                    !submitted && eliminatedList.includes(optIdx);
                  const optionMarker = isJlpt
                    ? String(optIdx + 1)
                    : (TOEIC_LETTERS[optIdx] ?? String(optIdx + 1));

                  let optionStateClass =
                    'border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50';
                  let markerClass = 'bg-stone-100 text-stone-600';

                  if (isEliminated) {
                    optionStateClass =
                      'border-stone-200/80 bg-stone-50/70 text-stone-400';
                    markerClass = 'bg-stone-100 text-stone-400';
                  } else if (!submitted && isSelected) {
                    optionStateClass = accentSelectedClass;
                    markerClass = accentBadgeClass;
                  } else if (submitted && isAnswer) {
                    optionStateClass =
                      'border-emerald-600 bg-emerald-50/80 text-emerald-950';
                    markerClass = 'bg-emerald-700 text-white';
                  } else if (submitted && isSelected && !isAnswer) {
                    optionStateClass =
                      'border-rose-500 bg-rose-50/80 text-rose-950';
                    markerClass = 'bg-rose-700 text-white';
                  }

                  return (
                    <div
                      key={optIdx}
                      onContextMenu={(e) => {
                        if (submitted) return;
                        e.preventDefault();
                        onToggleEliminateOption(question.id, optIdx);
                      }}
                      className={`flex items-stretch rounded-md border transition-colors ${optionStateClass}`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-disabled={isEliminated || undefined}
                        disabled={submitted}
                        data-testid={`option-${question.id}-${optIdx}`}
                        data-eliminated={isEliminated ? 'true' : 'false'}
                        onClick={() => {
                          if (submitted || isEliminated) return;
                          onSelectAnswer(question.id, optIdx);
                        }}
                        className={`flex min-h-[44px] min-w-0 flex-1 items-start gap-2.5 rounded-md px-3 py-2 text-left text-[13.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                          submitted || isEliminated
                            ? 'cursor-default'
                            : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${markerClass}`}
                        >
                          {optionMarker}
                        </span>
                        <span
                          className={`min-w-0 flex-1 ${
                            isEliminated ? 'line-through opacity-55' : ''
                          } ${
                            isJlpt ? 'font-jp jp-question-prose' : 'leading-relaxed'
                          }`}
                        >
                          {isJlpt ? (
                            <FuriganaText text={option} mode={furiganaMode} />
                          ) : (
                            option
                          )}
                        </span>
                        {submitted && isAnswer && (
                          <CheckCircle2
                            size={16}
                            className="mt-0.5 shrink-0 text-emerald-700"
                            aria-label="Đáp án đúng"
                          />
                        )}
                        {submitted && isSelected && !isAnswer && (
                          <XCircle
                            size={16}
                            className="mt-0.5 shrink-0 text-rose-700"
                            aria-label="Đáp án sai"
                          />
                        )}
                      </button>

                      {!submitted && (
                        <button
                          type="button"
                          aria-label={
                            isEliminated
                              ? `Bỏ gạch loại trừ phương án ${optionMarker}`
                              : `Gạch loại trừ phương án ${optionMarker}`
                          }
                          aria-pressed={isEliminated}
                          title={
                            isEliminated
                              ? 'Bỏ gạch loại trừ (hoặc chuột phải)'
                              : 'Gạch loại trừ đáp án (hoặc chuột phải)'
                          }
                          data-testid={`eliminate-${question.id}-${optIdx}`}
                          onClick={() =>
                            onToggleEliminateOption(question.id, optIdx)
                          }
                          className={`mr-1.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center self-center rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                            isEliminated
                              ? 'bg-stone-200/80 text-stone-700 hover:bg-stone-300/80'
                              : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
                          }`}
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {submitted && (
                <div className="mt-2.5 flex items-start gap-2 rounded-md border-l-3 border-stone-400 bg-stone-50 px-3 py-2 text-[13px] leading-relaxed text-stone-700">
                  <Info
                    size={15}
                    className="mt-0.5 shrink-0 text-stone-500"
                    aria-hidden="true"
                  />
                  <p className="text-[13px] leading-relaxed text-stone-700">
                    {question.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-stone-200 bg-white px-4 py-2.5">
        {submitted ? (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="font-semibold text-stone-900">
                Điểm: {score.correct}/{score.total} ({score.percentage}%)
              </span>
              <span className="font-mono-timer text-stone-500">
                Thời gian: {formatSeconds(submittedElapsedSec)}
              </span>
              <span
                data-testid={`pace-stat-${paneId}`}
                data-over-pace={isOverPace ? 'true' : 'false'}
                title={`Ngưỡng thực chiến: ≤ ${paceThresholdSec}s/câu`}
                className={`font-mono-timer ${
                  isOverPace
                    ? 'rounded bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200/80'
                    : 'text-stone-500'
                }`}
              >
                TB: {paceSec}s/câu
              </span>
            </div>
            <Button
              size="sm"
              variant="secondary"
              label="Làm lại"
              icon={<RotateCcw size={14} />}
              onClick={onReset}
            />
          </>
        ) : (
          <>
            <span className="text-xs font-medium text-stone-600">
              Đã chọn {score.answered} / {score.total} câu
            </span>
            <Button
              size="sm"
              variant="primary"
              label={isJlpt ? 'Nộp bài JLPT' : 'Nộp bài TOEIC'}
              icon={<Send size={14} />}
              onClick={onSubmit}
            />
          </>
        )}
      </footer>
    </section>
  );
});
