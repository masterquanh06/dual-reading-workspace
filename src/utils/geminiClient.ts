import type { ReadingSet } from '../types/reading';
import { stripFurigana } from './furigana';

export const GEMINI_API_KEY_STORAGE_KEY = 'dual-reading-workspace:gemini-key:v1';

export const GEMINI_GENERATE_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent';

export const MAX_CONTEXT_MESSAGES = 10;

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface GeminiContentTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface AskGeminiParams {
  apiKey: string;
  systemInstruction: string;
  messages: Array<Pick<ChatMessage, 'role' | 'text'>>;
  signal?: AbortSignal;
}

export type ApiKeyValidationResult =
  | { ok: true; key: string }
  | { ok: false; error: string };

const TOEIC_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function sanitizeApiKey(raw: string): ApiKeyValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng nhập Gemini API key.' };
  }
  if (/\s/.test(trimmed)) {
    return {
      ok: false,
      error: 'API key không được chứa khoảng trắng hoặc ký tự xuống dòng.',
    };
  }
  return { ok: true, key: trimmed };
}

function formatOptionLabel(isJlpt: boolean, index: number): string {
  return isJlpt ? String(index + 1) : (TOEIC_LETTERS[index] ?? String(index + 1));
}

/**
 * Builds a concise Vietnamese AI Tutor system instruction from the active ReadingSet.
 * When submitted === false, omits answerIndex and explanation to prevent answer spoilers.
 */
export function buildReadingTutorInstruction(
  readingSet: ReadingSet,
  userAnswers: Record<string, number>,
  submitted: boolean,
): string {
  const isJlpt = readingSet.exam !== 'TOEIC';
  const examLabel =
    readingSet.exam === 'TOEIC' ? 'TOEIC' : readingSet.exam.replace('_', ' ');
  const cleanTitle = stripFurigana(readingSet.title);

  const lines: string[] = [
    `Bạn là gia sư luyện đọc hiểu ${examLabel} song ngữ, giải thích ngắn gọn, dễ hiểu bằng tiếng Việt và trích dẫn ngắn cụm từ gốc khi cần.`,
    submitted
      ? 'Trạng thái bài làm: ĐÃ NỘP. Bạn có thể giải thích trực tiếp đáp án đúng, phân tích lỗi ở phương án học viên đã chọn và chỉ rõ bẫy paraphrase/ngữ pháp.'
      : 'Trạng thái bài làm: CHƯA NỘP. Chỉ gợi ý cách đọc, từ khóa, ngữ pháp hoặc đoạn dẫn chứng liên quan; KHÔNG tiết lộ thẳng đáp án đúng trừ khi học viên yêu cầu rõ ràng.',
    '',
    `Tiêu đề bài đọc: ${cleanTitle}`,
  ];

  if (readingSet.passages.length > 0) {
    lines.push('', '=== NỘI DUNG BÀI ĐỌC ===');
    for (const passage of readingSet.passages) {
      lines.push(`[${stripFurigana(passage.label)}]`);
      lines.push(stripFurigana(passage.content));
      lines.push('');
    }
  } else {
    lines.push('');
  }

  lines.push('=== CÂU HỎI ===');
  readingSet.questions.forEach((question, qIndex) => {
    lines.push(`Q${qIndex + 1}: ${stripFurigana(question.prompt)}`);
    question.options.forEach((opt, optIdx) => {
      lines.push(
        `  ${formatOptionLabel(isJlpt, optIdx)}. ${stripFurigana(opt)}`,
      );
    });

    const chosen = userAnswers[question.id];
    const hasChosen =
      typeof chosen === 'number' &&
      Number.isInteger(chosen) &&
      chosen >= 0 &&
      chosen < question.options.length;

    if (submitted) {
      const correctLabel = formatOptionLabel(isJlpt, question.answerIndex);
      const chosenLabel = hasChosen
        ? formatOptionLabel(isJlpt, chosen)
        : 'Chưa chọn';
      const status =
        hasChosen && chosen === question.answerIndex ? 'Đúng' : 'Sai/Chưa chọn';
      lines.push(
        `  -> Đáp án chuẩn: ${correctLabel} | Học viên chọn: ${chosenLabel} (${status})`,
      );
      lines.push(`  -> Giải thích gốc: ${stripFurigana(question.explanation)}`);
    } else if (hasChosen) {
      lines.push(
        `  -> Học viên đang cân nhắc phương án: ${formatOptionLabel(isJlpt, chosen)}`,
      );
    }
  });

  return lines.join('\n').trim();
}

/**
 * Normalizes chat history into Gemini REST `contents` turns:
 * keeps at most `maxMessages` recent non-empty messages, strictly `'user' | 'model'`,
 * and trims leading `'model'` turns so the conversation window starts with `'user'`.
 */
export function buildGeminiContents(
  messages: Array<Pick<ChatMessage, 'role' | 'text'>>,
  maxMessages: number = MAX_CONTEXT_MESSAGES,
): GeminiContentTurn[] {
  const limit = Math.max(1, Math.floor(maxMessages));
  const cleaned = messages
    .filter(
      (msg) =>
        (msg.role === 'user' || msg.role === 'model') &&
        msg.text.trim().length > 0,
    )
    .slice(-limit);

  let startIdx = 0;
  while (startIdx < cleaned.length && cleaned[startIdx].role === 'model') {
    startIdx += 1;
  }

  return cleaned.slice(startIdx).map((msg) => ({
    role: msg.role,
    parts: [{ text: msg.text.trim() }],
  }));
}

export function parseGeminiResponse(payload: unknown): string {
  if (!payload || typeof payload !== 'object') {
    throw new Error('Phản hồi từ Gemini không đúng định dạng JSON.');
  }

  const data = payload as {
    promptFeedback?: { blockReason?: string };
    candidates?: Array<{
      finishReason?: string;
      content?: {
        parts?: Array<{ text?: unknown; thought?: unknown }>;
      };
    }>;
  };

  if (!Array.isArray(data.candidates) || data.candidates.length === 0) {
    if (data.promptFeedback?.blockReason) {
      throw new Error(
        `Yêu cầu bị bộ lọc an toàn của Gemini từ chối (${data.promptFeedback.blockReason}).`,
      );
    }
    throw new Error('Gemini không trả về nội dung phản hồi nào.');
  }

  const candidate = data.candidates[0];
  const parts = candidate?.content?.parts;
  const text = Array.isArray(parts)
    ? parts
        .filter(
          (part) =>
            part &&
            part.thought !== true &&
            typeof part.text === 'string' &&
            part.text.length > 0,
        )
        .map((part) => part.text as string)
        .join('')
        .trim()
    : '';

  if (!text) {
    if (
      candidate?.finishReason &&
      candidate.finishReason !== 'STOP' &&
      candidate.finishReason !== 'MAX_TOKENS'
    ) {
      throw new Error(
        `Phản hồi bị chặn bởi Gemini (finishReason: ${candidate.finishReason}).`,
      );
    }
    throw new Error('Gemini trả về nội dung rỗng. Hãy thử đặt câu hỏi cụ thể hơn.');
  }

  return text;
}

function extractApiErrorDetail(bodyText?: string): string | null {
  if (!bodyText || !bodyText.trim()) return null;
  try {
    const parsed = JSON.parse(bodyText) as { error?: { message?: unknown } };
    if (typeof parsed?.error?.message === 'string') {
      const msg = parsed.error.message.trim();
      return msg.length > 160 ? `${msg.slice(0, 157)}...` : msg;
    }
  } catch {
    // Non-JSON error body
  }
  return null;
}

export function mapGeminiHttpError(status: number, bodyText?: string): string {
  const detail = extractApiErrorDetail(bodyText);
  const suffix = detail ? ` (${detail})` : '';

  if (status === 400) {
    return `Yêu cầu hoặc API key không hợp lệ (HTTP 400). Kiểm tra lại Gemini API key của bạn.${suffix}`;
  }
  if (status === 401 || status === 403) {
    return `API key không đúng hoặc thiếu quyền truy cập Gemini API (HTTP ${status}). Hãy kiểm tra key tại Google AI Studio.${suffix}`;
  }
  if (status === 429) {
    return `Đã vượt giới hạn tốc độ hoặc hạn mức miễn phí của Gemini API (HTTP 429). Vui lòng đợi một lát rồi thử lại.${suffix}`;
  }
  if (status >= 500 && status <= 599) {
    return `Máy chủ Gemini đang gặp sự cố tạm thời (HTTP ${status}). Vui lòng thử lại sau.${suffix}`;
  }
  return `Lỗi kết nối Gemini API (HTTP ${status}).${suffix}`;
}

export async function askGemini({
  apiKey,
  systemInstruction,
  messages,
  signal,
}: AskGeminiParams): Promise<string> {
  const validatedKey = sanitizeApiKey(apiKey);
  if (!validatedKey.ok) {
    throw new Error(validatedKey.error);
  }

  const contents = buildGeminiContents(messages, MAX_CONTEXT_MESSAGES);
  if (contents.length === 0) {
    throw new Error('Vui lòng nhập nội dung câu hỏi.');
  }

  const response = await fetch(GEMINI_GENERATE_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-goog-api-key': validatedKey.key,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      contents,
    }),
    signal,
  });

  if (!response.ok) {
    const bodyText = await response.text().catch(() => '');
    throw new Error(mapGeminiHttpError(response.status, bodyText));
  }

  const payload: unknown = await response.json();
  return parseGeminiResponse(payload);
}
