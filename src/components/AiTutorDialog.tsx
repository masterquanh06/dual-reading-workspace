import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  Send,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { IconButton } from '@astryxdesign/core/IconButton';
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl';
import type { PaneKey, PaneSessionState, ReadingSet } from '../types/reading';
import { stripFurigana } from '../utils/furigana';
import {
  GEMINI_API_KEY_STORAGE_KEY,
  askGemini,
  buildReadingTutorInstruction,
  sanitizeApiKey,
  type ChatMessage,
} from '../utils/geminiClient';
import {
  loadFromStorage,
  removeFromStorage,
  saveToStorageWithResult,
} from '../utils/storage';

interface AiTutorDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  activePane: PaneKey;
  activeSets: Record<PaneKey, ReadingSet>;
  panes: Record<PaneKey, PaneSessionState>;
}

type AbortReason = 'stop' | 'reset' | 'context' | null;

const QUICK_PROMPTS = [
  'Tóm tắt ý chính',
  'Giải thích từ vựng/ngữ pháp khó',
  'Phân tích bẫy Paraphrase / câu hỏi',
] as const;

function loadStoredKey(): string {
  const raw = loadFromStorage<string>(
    GEMINI_API_KEY_STORAGE_KEY,
    '',
    (val): val is string => typeof val === 'string',
  );
  const check = sanitizeApiKey(raw);
  return check.ok ? check.key : '';
}

export function AiTutorDialog({
  isOpen,
  onOpenChange,
  activePane,
  activeSets,
  panes,
}: AiTutorDialogProps) {
  const [savedKey, setSavedKey] = useState<string>(() => loadStoredKey());
  const [keyDraft, setKeyDraft] = useState<string>(() => loadStoredKey());
  const [isEditingKey, setIsEditingKey] = useState<boolean>(() => !loadStoredKey());
  const [showKey, setShowKey] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);

  const [contextPane, setContextPane] = useState<PaneKey>(activePane);
  const [messagesBySetId, setMessagesBySetId] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const pendingMsgRef = useRef<{ setId: string; msgId: string; text: string } | null>(
    null,
  );
  const requestIdRef = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const currentSet = activeSets[contextPane];
  const currentSession = panes[contextPane];
  const currentMessages = useMemo(
    () => messagesBySetId[currentSet.id] ?? [],
    [messagesBySetId, currentSet.id],
  );

  const abortInFlight = useCallback((reason: AbortReason) => {
    requestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    const pending = pendingMsgRef.current;
    pendingMsgRef.current = null;
    if (pending && reason !== 'reset') {
      setMessagesBySetId((prev) => ({
        ...prev,
        [pending.setId]: (prev[pending.setId] ?? []).filter(
          (m) => m.id !== pending.msgId,
        ),
      }));
      if (reason === 'stop') {
        setInputText(pending.text);
      }
    }
    setIsLoading(false);
  }, []);

  // Sync default reading context on open; abort any active request when closing
  useEffect(() => {
    if (isOpen) {
      setContextPane(activePane);
      setChatError(null);
      setKeyError(null);
    } else {
      abortInFlight('context');
      setShowKey(false);
    }
  }, [isOpen, activePane, abortInFlight]);

  // Abort on unmount to prevent memory leaks or stale state updates
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Scroll transcript to latest message
  useEffect(() => {
    if (isOpen && currentMessages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [isOpen, currentMessages.length, isLoading]);

  const handleSaveKey = useCallback(() => {
    setKeyError(null);
    const check = sanitizeApiKey(keyDraft);
    if (!check.ok) {
      setKeyError(check.error);
      return;
    }
    const write = saveToStorageWithResult(GEMINI_API_KEY_STORAGE_KEY, check.key);
    if (!write.ok) {
      setKeyError(write.errorMessage);
      return;
    }
    abortInFlight('context');
    setSavedKey(check.key);
    setKeyDraft(check.key);
    setIsEditingKey(false);
    setShowKey(false);
    setChatError(null);
  }, [keyDraft, abortInFlight]);

  const handleDeleteKey = useCallback(() => {
    abortInFlight('context');
    removeFromStorage(GEMINI_API_KEY_STORAGE_KEY);
    setSavedKey('');
    setKeyDraft('');
    setIsEditingKey(true);
    setShowKey(false);
    setKeyError(null);
    setChatError(null);
  }, [abortInFlight]);

  const handleStartEditKey = useCallback(() => {
    abortInFlight('context');
    setKeyDraft(savedKey);
    setIsEditingKey(true);
    setKeyError(null);
  }, [savedKey, abortInFlight]);

  const handleContextChange = useCallback(
    (value: string) => {
      if (value !== 'jlpt' && value !== 'toeic') return;
      if (value === contextPane) return;
      abortInFlight('context');
      setContextPane(value);
      setChatError(null);
    },
    [contextPane, abortInFlight],
  );

  const handleClearChat = useCallback(() => {
    abortInFlight('reset');
    setMessagesBySetId((prev) => {
      if (!prev[currentSet.id]?.length) return prev;
      const next = { ...prev };
      delete next[currentSet.id];
      return next;
    });
    setChatError(null);
  }, [abortInFlight, currentSet.id]);

  const sendQuestion = useCallback(
    async (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed || !savedKey || isLoading) return;

      const targetSet = currentSet;
      const targetSession = currentSession;
      const priorMessages = messagesBySetId[targetSet.id] ?? [];
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: trimmed,
      };
      const optimisticHistory = [...priorMessages, userMsg];

      setChatError(null);
      setInputText('');
      setMessagesBySetId((prev) => ({
        ...prev,
        [targetSet.id]: optimisticHistory,
      }));
      setIsLoading(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;
      pendingMsgRef.current = { setId: targetSet.id, msgId: userMsg.id, text: trimmed };
      const reqId = requestIdRef.current + 1;
      requestIdRef.current = reqId;

      const systemInstruction = buildReadingTutorInstruction(
        targetSet,
        targetSession.answers,
        targetSession.submitted,
      );

      try {
        const replyText = await askGemini({
          apiKey: savedKey,
          systemInstruction,
          messages: optimisticHistory,
          signal: controller.signal,
        });

        if (requestIdRef.current !== reqId) return;

        pendingMsgRef.current = null;
        const modelMsg: ChatMessage = {
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'model',
          text: replyText,
        };
        setMessagesBySetId((prev) => ({
          ...prev,
          [targetSet.id]: [...optimisticHistory, modelMsg],
        }));
      } catch (err) {
        if (requestIdRef.current !== reqId) return;

        pendingMsgRef.current = null;
        const isAbort = err instanceof Error && err.name === 'AbortError';

        // Roll back the failed/aborted user turn so two consecutive 'user' turns never get stuck
        setMessagesBySetId((prev) => ({
          ...prev,
          [targetSet.id]: (prev[targetSet.id] ?? []).filter(
            (m) => m.id !== userMsg.id,
          ),
        }));
        setInputText(trimmed);

        if (isAbort) return;

        setChatError(
          err instanceof Error
            ? err.message
            : 'Không thể kết nối tới Gemini API. Kiểm tra lại mạng hoặc API key.',
        );
      } finally {
        if (requestIdRef.current === reqId) {
          abortControllerRef.current = null;
          pendingMsgRef.current = null;
          setIsLoading(false);
        }
      }
    },
    [savedKey, isLoading, currentSet, currentSession, messagesBySetId],
  );

  const handleTextareaKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Guard Japanese/Vietnamese IME composition so Enter confirms kanji instead of sending
      if (
        e.key === 'Enter' &&
        !e.shiftKey &&
        !e.nativeEvent.isComposing &&
        e.keyCode !== 229
      ) {
        e.preventDefault();
        void sendQuestion(inputText);
      }
    },
    [sendQuestion, inputText],
  );

  const hasKey = savedKey.length > 0;
  const isJlptContext = currentSet.exam !== 'TOEIC';

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width="min(740px, calc(100vw - 24px))"
      maxHeight="86dvh"
      padding={0}
      purpose="info"
    >
      <div className="flex h-[min(78dvh,680px)] max-h-[86dvh] flex-col overflow-hidden bg-[#F7F5F0] text-stone-900">
        <div className="shrink-0 border-b border-stone-200 bg-white px-4 pt-3.5 pb-3 sm:px-5 sm:pt-4 sm:pb-3">
          <DialogHeader
            title="Hỏi AI (Gemini Tutor)"
            subtitle="BYOK · API key chỉ lưu cục bộ trên trình duyệt, không nằm trong Backup JSON."
            hasDivider={false}
            onOpenChange={onOpenChange}
          />
        </div>

        {/* BYOK API Key Bar */}
        <div className="shrink-0 border-b border-stone-200 bg-white px-4 py-2.5 sm:px-5">
          {hasKey && !isEditingKey ? (
            <div
              data-testid="ai-key-status-bar"
              className="flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2 text-stone-700">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-emerald-600"
                />
                <KeyRound size={13} className="shrink-0 text-stone-500" aria-hidden="true" />
                <span className="font-medium">Đã lưu Gemini API key cục bộ</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  label="Đổi key"
                  onClick={handleStartEditKey}
                  data-testid="ai-edit-key-btn"
                />
                <Button
                  size="sm"
                  variant="ghost"
                  label="Xóa key"
                  onClick={handleDeleteKey}
                  data-testid="ai-delete-key-btn"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2" data-testid="ai-key-form">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={keyDraft}
                    onChange={(e) => {
                      setKeyDraft(e.target.value);
                      if (keyError) setKeyError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveKey();
                      }
                    }}
                    placeholder="Dán Gemini API key (AIza...) từ Google AI Studio"
                    aria-label="Gemini API key"
                    data-testid="ai-key-input"
                    autoComplete="off"
                    spellCheck={false}
                    className="font-mono-timer w-full rounded-md border border-stone-300 bg-white py-1.5 pl-3 pr-9 text-xs text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
                  />
                  <span className="absolute right-1 top-1/2 -translate-y-1/2">
                    <IconButton
                      size="sm"
                      variant="ghost"
                      label={showKey ? 'Ẩn API key' : 'Hiện API key'}
                      icon={showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                      onClick={() => setShowKey((prev) => !prev)}
                      data-testid="ai-toggle-key-visibility"
                    />
                  </span>
                </div>

                <Button
                  size="sm"
                  variant="primary"
                  label="Lưu key"
                  onClick={handleSaveKey}
                  data-testid="ai-save-key-btn"
                />
                {hasKey && (
                  <Button
                    size="sm"
                    variant="ghost"
                    label="Hủy"
                    onClick={() => {
                      setKeyDraft(savedKey);
                      setIsEditingKey(false);
                      setKeyError(null);
                    }}
                  />
                )}
              </div>

              {keyError && (
                <p className="text-xs font-medium text-rose-700" role="alert">
                  {keyError}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Reading Context Switcher */}
        <div className="shrink-0 space-y-1.5 border-b border-stone-200 bg-stone-50/80 px-4 py-2 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedControl
              size="sm"
              label="Chọn ngữ cảnh bài đọc"
              value={contextPane}
              onChange={handleContextChange}
            >
              <SegmentedControlItem value="jlpt" label="Bài JLPT đang mở" />
              <SegmentedControlItem value="toeic" label="Bài TOEIC đang mở" />
            </SegmentedControl>

            <span className="text-[11px] font-medium text-stone-500">
              {currentSession.submitted
                ? 'Đã nộp · Cho phép giải thích đáp án'
                : 'Chưa nộp · Gợi ý không spoil đáp án'}
            </span>
          </div>

          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0">
              <Badge
                variant={isJlptContext ? 'purple' : 'teal'}
                label={
                  isJlptContext
                    ? currentSet.exam.replace('_', ' ')
                    : 'TOEIC'
                }
              />
            </span>
            <span
              data-testid="ai-context-title"
              className={`truncate text-xs font-medium text-stone-700 ${
                isJlptContext ? 'font-jp' : ''
              }`}
            >
              {stripFurigana(currentSet.title)}
            </span>
          </div>
        </div>

        {/* Chat Transcript */}
        <div
          data-testid="ai-chat-transcript"
          className="reading-scroll flex-1 min-h-0 space-y-3 overflow-y-auto p-4 sm:p-5"
        >
          {currentMessages.length === 0 ? (
            <div className="rounded-lg border border-stone-200 bg-white p-4 text-center">
              <Sparkles
                size={18}
                className="mx-auto mb-1.5 text-stone-500"
                aria-hidden="true"
              />
              <p className="text-sm font-medium text-stone-800">
                {hasKey
                  ? 'Đặt câu hỏi về bài đọc đang mở hoặc chọn nhanh gợi ý bên dưới.'
                  : 'Nhập và lưu Gemini API key ở trên để bắt đầu hỏi đáp theo ngữ cảnh bài đọc.'}
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={!hasKey || isLoading}
                    onClick={() => void sendQuestion(prompt)}
                    className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {currentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      msg.role === 'user'
                        ? 'bg-stone-800 text-white'
                        : 'border border-stone-200 bg-white text-stone-900'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start" data-testid="ai-loading-indicator">
                  <div className="rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-xs text-stone-500">
                    Đang phân tích bài đọc với Gemini...
                  </div>
                </div>
              )}
            </>
          )}

          {chatError && (
            <div data-testid="ai-error-banner">
              <Banner
                status="error"
                title="Không thể nhận phản hồi từ AI"
                description={chatError}
                isDismissable
                dismissLabel="Đóng lỗi"
                onDismiss={() => setChatError(null)}
              />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick prompts (compact bar once chat has messages) + Composer */}
        <footer className="shrink-0 space-y-2 border-t border-stone-200 bg-white p-3 sm:px-5 sm:py-3.5">
          {currentMessages.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={!hasKey || isLoading}
                  onClick={() => void sendQuestion(prompt)}
                  className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              value={inputText}
              disabled={!hasKey}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleTextareaKeyDown}
              placeholder={
                hasKey
                  ? 'Hỏi về từ vựng, ngữ pháp, hoặc dẫn chứng... (Enter gửi, Shift+Enter xuống dòng)'
                  : 'Cần lưu Gemini API key trước khi hỏi...'
              }
              aria-label="Nhập câu hỏi cho AI Tutor"
              data-testid="ai-question-input"
              className="min-w-0 flex-1 resize-none rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-stone-100"
            />

            <div className="flex shrink-0 flex-col gap-1.5 sm:flex-row">
              {isLoading ? (
                <Button
                  size="sm"
                  variant="destructive"
                  label="Dừng"
                  icon={<Square size={13} />}
                  onClick={() => abortInFlight('stop')}
                  data-testid="ai-stop-btn"
                />
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  label="Gửi"
                  icon={<Send size={13} />}
                  isDisabled={!hasKey || inputText.trim().length === 0}
                  onClick={() => void sendQuestion(inputText)}
                  data-testid="ai-send-btn"
                />
              )}

              <Button
                size="sm"
                variant="ghost"
                label="Xóa chat"
                icon={<Trash2 size={13} />}
                isDisabled={currentMessages.length === 0 && !isLoading}
                onClick={handleClearChat}
                data-testid="ai-clear-chat-btn"
              />
            </div>
          </div>
        </footer>
      </div>
    </Dialog>
  );
}
