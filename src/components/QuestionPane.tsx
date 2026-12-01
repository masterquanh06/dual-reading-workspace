import { memo, useMemo } from 'react';
import { CheckCircle2, Info, RotateCcw, Send, XCircle } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import type { ExamType, FuriganaMode, QuestionItem } from '../types/reading';
import { calculateScore, formatSeconds } from '../utils/readingHelpers';
import { FuriganaText } from './FuriganaText';

interface QuestionPaneProps {
  paneId: string;
  exam: ExamType;
  questions: QuestionItem[];
  answers: Record<string, number>;
  submitted: boolean;
  submittedElapsedSec: number;
  furiganaMode: FuriganaMode;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const TOEIC_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const QuestionPane = memo(function QuestionPane({
  paneId,
  exam,
  questions,
  answers,
  submitted,
  submittedElapsedSec,
  furiganaMode,
  onSelectAnswer,
  onSubmit,
  onReset,
}: QuestionPaneProps) {
  const isJlpt = exam !== 'TOEIC';
  const score = useMemo(
    () => calculateScore(questions, answers),
    [questions, answers],
  );

  const accentSelectedClass = isJlpt
    ? 'border-indigo-600 bg-indigo-50/70 text-stone-900'
    : 'border-teal-700 bg-teal-50/70 text-stone-900';

  const accentBadgeClass = isJlpt
    ? 'bg-indigo-700 text-white'
    : 'bg-teal-700 text-white';

  return (
    <section
      aria-label={`Câu hỏi ${paneId.toUpperCase()}`}
      className="flex basis-[45%] min-h-0 flex-col bg-[#F7F5F0]"
    >
      <div
        className="reading-scroll flex-1 min-h-0 space-y-3 overflow-y-auto px-4 py-3.5"
        data-testid={`scroll-questions-${paneId}`}
      >
        {questions.map((question, qIndex) => {
          const chosen = answers[question.id];
          const isCorrect = submitted && chosen === question.answerIndex;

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
                  className={`text-sm font-medium text-stone-900 ${
                    isJlpt ? 'font-jp jp-question-prose' : 'leading-snug'
                  }`}
                >
                  {isJlpt ? (
                    <FuriganaText text={question.prompt} mode={furiganaMode} />
                  ) : (
                    question.prompt
                  )}
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label={`Câu hỏi ${qIndex + 1}`}
                className="space-y-1.5"
              >
                {question.options.map((option, optIdx) => {
                  const isSelected = chosen === optIdx;
                  const isAnswer = question.answerIndex === optIdx;
                  const optionMarker = isJlpt
                    ? String(optIdx + 1)
                    : (TOEIC_LETTERS[optIdx] ?? String(optIdx + 1));

                  let optionStateClass =
                    'border-stone-200 bg-white text-stone-800 hover:border-stone-300 hover:bg-stone-50';
                  let markerClass = 'bg-stone-100 text-stone-600';

                  if (!submitted && isSelected) {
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
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={submitted}
                      onClick={() => onSelectAnswer(question.id, optIdx)}
                      className={`flex min-h-[44px] w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-[13.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                        submitted ? 'cursor-default' : 'cursor-pointer'
                      } ${optionStateClass}`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${markerClass}`}
                      >
                        {optionMarker}
                      </span>
                      <span
                        className={`flex-1 ${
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
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
              <span className="font-semibold text-stone-900">
                Điểm: {score.correct}/{score.total} ({score.percentage}%)
              </span>
              <span className="font-mono-timer text-stone-500">
                Thời gian: {formatSeconds(submittedElapsedSec)}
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
