import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { parseFurigana, stripFurigana } from '../utils/furigana';
import { FuriganaText } from '../components/FuriganaText';
import { JLPT_N2_MOCK_SET } from '../data/mockReadingData';

describe('parseFurigana', () => {
  it('returns empty array for empty string', () => {
    expect(parseFurigana('')).toEqual([]);
  });

  it('keeps text without brackets unchanged', () => {
    expect(parseFurigana('ひらがなとカタカナだけ')).toEqual([
      { text: 'ひらがなとカタカナだけ' },
    ]);
  });

  it('parses single and consecutive kanji clusters cleanly', () => {
    expect(parseFurigana('漢字[かんじ]')).toEqual([
      { text: '漢字', reading: 'かんじ' },
    ]);
    expect(parseFurigana('日本語[にほんご]勉強[べんきょう]')).toEqual([
      { text: '日本語', reading: 'にほんご' },
      { text: '勉強', reading: 'べんきょう' },
    ]);
  });

  it('separates okurigana and supports kanji iteration/counter marks', () => {
    expect(parseFurigana('取[と]り組[く]みと様々[さまざま]な一ヶ月[いっかげつ]')).toEqual([
      { text: '取', reading: 'と' },
      { text: 'り' },
      { text: '組', reading: 'く' },
      { text: 'みと' },
      { text: '様々', reading: 'さまざま' },
      { text: 'な' },
      { text: '一ヶ月', reading: 'いっかげつ' },
    ]);
  });

  it('handles empty or whitespace-only brackets safely without empty readings', () => {
    expect(parseFurigana('漢字[]')).toEqual([{ text: '漢字[]' }]);
    expect(parseFurigana('漢字[   ]です')).toEqual([{ text: '漢字[   ]です' }]);
  });

  it('handles unclosed and malformed brackets safely without crashing', () => {
    expect(parseFurigana('漢字[かんじ')).toEqual([{ text: '漢字[かんじ' }]);
    expect(parseFurigana('漢字[abc 勉強[べんきょう]')).toEqual([
      { text: '漢字[abc ' },
      { text: '勉強', reading: 'べんきょう' },
    ]);
    expect(parseFurigana('漢字[[かんじ]]')).toEqual([{ text: '漢字[[かんじ]]' }]);
  });

  it('preserves English text containing square brackets untouched', () => {
    const english = 'Please check [Attachment A], items[0], and [URGENT] updates.';
    expect(parseFurigana(english)).toEqual([{ text: english }]);
  });

  it('strips readings cleanly across the entire JLPT N2 mock passage with zero leftover brackets', () => {
    const raw = JLPT_N2_MOCK_SET.passages[0].content;
    const stripped = stripFurigana(raw);
    expect(stripped).not.toContain('[');
    expect(stripped).not.toContain(']');
    expect(stripped.replace(/\s+/g, '').length).toBeGreaterThanOrEqual(300);
  });
});

describe('<FuriganaText /> 3-mode behavior & zero-CLS DOM invariance', () => {
  const sample = '都市部[としぶ]から地方[ちほう]へ';

  it('keeps the exact same <rt> nodes mounted when switching show -> peek -> hide', () => {
    const { container, rerender } = render(
      <FuriganaText text={sample} mode="show" />,
    );

    const initialRts = Array.from(container.querySelectorAll('rt'));
    expect(initialRts).toHaveLength(2);
    expect(initialRts[0]).toHaveTextContent('としぶ');
    expect(initialRts[1]).toHaveTextContent('ちほう');
    expect(initialRts[0]).toHaveAttribute('aria-hidden', 'false');

    // Switch to peek: same DOM nodes stay mounted
    rerender(<FuriganaText text={sample} mode="peek" />);
    const peekRts = Array.from(container.querySelectorAll('rt'));
    expect(peekRts).toHaveLength(2);
    expect(peekRts[0]).toBe(initialRts[0]);
    expect(peekRts[1]).toBe(initialRts[1]);
    expect(peekRts[0]).toHaveAttribute('aria-hidden', 'true');

    // Switch to hide: same <rt> DOM nodes remain mounted with aria-hidden="true"
    rerender(<FuriganaText text={sample} mode="hide" />);
    const hideRts = Array.from(container.querySelectorAll('rt'));
    expect(hideRts).toHaveLength(2);
    expect(hideRts[0]).toBe(initialRts[0]);
    expect(hideRts[1]).toBe(initialRts[1]);
    expect(hideRts[0]).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('ruby')).toHaveAttribute('data-mode', 'hide');
  });

  it('toggles individual word reading on single click in peek mode without triggering highlight removal', () => {
    const onRemove = vi.fn();
    const { container } = render(
      <FuriganaText
        text={sample}
        mode="peek"
        highlights={[{ id: 'h1', passageId: 'p1', start: 0, end: 3 }]}
        onRemoveHighlights={onRemove}
      />,
    );

    const ruby = container.querySelector('ruby')!;
    const rt = ruby.querySelector('rt')!;
    const mark = container.querySelector('mark')!;

    expect(ruby).toHaveAttribute('data-revealed', 'false');
    expect(rt).toHaveAttribute('aria-hidden', 'true');

    // Single click reveals Furigana, must NOT remove highlight
    fireEvent.click(ruby);
    expect(ruby).toHaveAttribute('data-revealed', 'true');
    expect(rt).toHaveAttribute('aria-hidden', 'false');
    expect(onRemove).not.toHaveBeenCalled();

    // Double-click on <mark> removes the highlight
    fireEvent.doubleClick(mark);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith(['h1']);

    // Alt+Click on <mark> also removes the highlight
    fireEvent.click(mark, { altKey: true });
    expect(onRemove).toHaveBeenCalledTimes(2);
  });
});
