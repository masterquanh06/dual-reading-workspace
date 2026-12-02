import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { ReadingSet } from '../types/reading';
import { JLPT_N2_MOCK_SET, TOEIC_MOCK_SET } from '../data/mockReadingData';
import {
  MISTAKES_STORAGE_KEY,
  SESSION_STORAGE_KEY,
  SETS_STORAGE_KEY,
  useWorkspaceState,
} from '../hooks/useWorkspaceState';
import {
  GEMINI_API_KEY_STORAGE_KEY,
  buildGeminiContents,
  buildReadingTutorInstruction,
  mapGeminiHttpError,
  parseGeminiResponse,
  sanitizeApiKey,
} from '../utils/geminiClient';
import { saveToStorage } from '../utils/storage';

const SAMPLE_JLPT_SET: ReadingSet = {
  id: 'jlpt-n2-sample',
  exam: 'JLPT_N2',
  title: '地方[ちほう]移住[いじゅう]の課題[かだい]',
  targetTimeSec: 300,
  passages: [
    {
      id: 'p1',
      label: '本文[ほんぶん]',
      content: '近年[きんねん]、地方[ちほう]への移住[いじゅう]が増[ふ]えている。',
    },
  ],
  questions: [
    {
      id: 'q1',
      prompt: '本文[ほんぶん]に合[あ]うものはどれか。',
      options: ['移住[いじゅう]が減[へ]っている', '移住[いじゅう]が増[ふ]えている'],
      answerIndex: 1,
      explanation: 'SECRET_EXPLANATION_TOKEN: 増えている là đáp án đúng.',
    },
  ],
};

describe('sanitizeApiKey', () => {
  it('trims valid keys and rejects empty or whitespace-containing keys', () => {
    expect(sanitizeApiKey('  AIzaSyTestKey123  ')).toEqual({
      ok: true,
      key: 'AIzaSyTestKey123',
    });
    expect(sanitizeApiKey('   ').ok).toBe(false);
    expect(sanitizeApiKey('AIza key with space').ok).toBe(false);
    expect(sanitizeApiKey('AIza\nmultiline').ok).toBe(false);
  });
});

describe('buildReadingTutorInstruction', () => {
  it('strips furigana and NEVER leaks answerIndex or explanation when submitted is false', () => {
    const instruction = buildReadingTutorInstruction(
      SAMPLE_JLPT_SET,
      { q1: 0 },
      false,
    );

    expect(instruction).toContain('地方移住の課題');
    expect(instruction).toContain('近年、地方への移住が増えている。');
    expect(instruction).not.toContain('[ちほう]');
    expect(instruction).toContain('CHƯA NỘP');
    expect(instruction).toContain('KHÔNG tiết lộ thẳng đáp án đúng');
    expect(instruction).toContain('Học viên đang cân nhắc phương án: 1');
    // Must not spoil official answer or explanation before submission
    expect(instruction).not.toContain('Đáp án chuẩn:');
    expect(instruction).not.toContain('SECRET_EXPLANATION_TOKEN');
  });

  it('includes official answer, learner status, and explanation when submitted is true', () => {
    const instruction = buildReadingTutorInstruction(
      SAMPLE_JLPT_SET,
      { q1: 0 },
      true,
    );

    expect(instruction).toContain('ĐÃ NỘP');
    expect(instruction).toContain('Đáp án chuẩn: 2 | Học viên chọn: 1 (Sai/Chưa chọn)');
    expect(instruction).toContain('SECRET_EXPLANATION_TOKEN');
  });

  it('omits the empty reading passage header for Bunpou / Part 5 sets with passages: []', () => {
    const part5Set: ReadingSet = {
      id: 'toeic-p5-sample',
      exam: 'TOEIC',
      section: 'part5',
      title: 'Part 5 Drill',
      targetTimeSec: 200,
      passages: [],
      questions: [
        {
          id: 'q1',
          prompt: 'The manager recommended that staff ________ early.',
          options: ['arrives', 'arrive', 'arrived', 'arriving'],
          answerIndex: 1,
          explanation: 'Subjunctive uses bare infinitive.',
        },
      ],
    };

    const instruction = buildReadingTutorInstruction(part5Set, {}, false);
    expect(instruction).toContain('Part 5 Drill');
    expect(instruction).not.toContain('=== NỘI DUNG BÀI ĐỌC ===');
    expect(instruction).toContain('=== CÂU HỎI ===');
  });
});

describe('buildGeminiContents', () => {
  it('normalizes user/model turns, limits to last 10 messages, and drops leading model turns', () => {
    const longHistory = Array.from({ length: 13 }, (_, idx) => ({
      role: (idx % 2 === 0 ? 'user' : 'model') as 'user' | 'model',
      text: `  Message ${idx + 1}  `,
    }));

    // 13 items -> slice(-10) starts at index 3 (role: 'model'), which must be trimmed so turn 0 is 'user'
    const contents = buildGeminiContents(longHistory, 10);
    expect(contents.length).toBeLessThanOrEqual(10);
    expect(contents[0].role).toBe('user');
    expect(contents[0].parts).toEqual([{ text: 'Message 5' }]);
    expect(contents[contents.length - 1]).toEqual({
      role: 'user',
      parts: [{ text: 'Message 13' }],
    });
    expect(contents.every((c) => c.role === 'user' || c.role === 'model')).toBe(
      true,
    );
  });

  it('filters out blank messages safely', () => {
    const contents = buildGeminiContents([
      { role: 'user', text: '   ' },
      { role: 'user', text: 'Explain Q1' },
      { role: 'model', text: '' },
    ]);
    expect(contents).toEqual([
      { role: 'user', parts: [{ text: 'Explain Q1' }] },
    ]);
  });
});

describe('parseGeminiResponse', () => {
  it('extracts and joins text parts while ignoring thought parts', () => {
    const payload = {
      candidates: [
        {
          finishReason: 'STOP',
          content: {
            parts: [
              { text: 'internal chain of thought', thought: true },
              { text: 'Ý chính: ' },
              { text: 'Xu hướng di cư về địa phương.' },
            ],
          },
        },
      ],
    };

    expect(parseGeminiResponse(payload)).toBe(
      'Ý chính: Xu hướng di cư về địa phương.',
    );
  });

  it('throws clear errors when payload is empty, malformed, or safety-blocked', () => {
    expect(() => parseGeminiResponse(null)).toThrow(/không đúng định dạng/);
    expect(() => parseGeminiResponse({ candidates: [] })).toThrow(
      /không trả về nội dung/,
    );
    expect(() =>
      parseGeminiResponse({
        candidates: [],
        promptFeedback: { blockReason: 'SAFETY' },
      }),
    ).toThrow(/SAFETY/);
    expect(() =>
      parseGeminiResponse({
        candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }],
      }),
    ).toThrow(/SAFETY/);
    expect(() =>
      parseGeminiResponse({
        candidates: [{ finishReason: 'STOP', content: { parts: [{ text: '   ' }] } }],
      }),
    ).toThrow(/nội dung rỗng/);
  });
});

describe('mapGeminiHttpError', () => {
  it('classifies 400, 401, 403, 429, and 5xx HTTP errors clearly', () => {
    expect(
      mapGeminiHttpError(
        400,
        JSON.stringify({ error: { message: 'API key not valid.' } }),
      ),
    ).toMatch(/400.*API key not valid/);

    expect(mapGeminiHttpError(401)).toMatch(/401/);
    expect(mapGeminiHttpError(403)).toMatch(/403/);
    const err429 = mapGeminiHttpError(429);
    expect(err429).toContain('429');
    expect(err429).toMatch(/hạn mức|tốc độ/i);

    const err500 = mapGeminiHttpError(500);
    expect(err500).toContain('500');
    expect(err500).toMatch(/máy chủ/i);

    expect(mapGeminiHttpError(503, 'not-json')).toContain('503');
  });
});

describe('BYOK key isolation from Export Backup', () => {
  it('stores Gemini key in a dedicated key and never includes it in buildBackupPayload', () => {
    window.localStorage.clear();
    const secret = 'AIzaSyNeverLeakIntoBackup999';
    expect(GEMINI_API_KEY_STORAGE_KEY).not.toBe(SETS_STORAGE_KEY);
    expect(GEMINI_API_KEY_STORAGE_KEY).not.toBe(MISTAKES_STORAGE_KEY);
    expect(GEMINI_API_KEY_STORAGE_KEY).not.toBe(SESSION_STORAGE_KEY);

    saveToStorage(GEMINI_API_KEY_STORAGE_KEY, secret);
    const { result } = renderHook(() =>
      useWorkspaceState([JLPT_N2_MOCK_SET, TOEIC_MOCK_SET]),
    );
    const exportedJson = JSON.stringify(result.current.buildBackupPayload());
    expect(exportedJson).not.toContain(secret);
    expect(exportedJson).not.toContain('gemini-key');
  });
});
