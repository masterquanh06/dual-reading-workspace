export interface FuriganaToken {
  text: string;
  reading?: string;
}

// Matches pure Kanji clusters (including 々, 〆, 〇, ヶ, ヵ) directly followed by [non-empty reading]
const FURIGANA_PATTERN =
  /([\u4E00-\u9FFF\u3400-\u4DBF\u3005-\u3007\u30F5\u30F6]+)\[([^[\]\r\n]+)\]/g;

function pushPlain(tokens: FuriganaToken[], text: string): void {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.reading === undefined) {
    last.text += text;
  } else {
    tokens.push({ text });
  }
}

export function parseFurigana(input: string): FuriganaToken[] {
  if (!input) return [];

  const tokens: FuriganaToken[] = [];
  let cursor = 0;

  FURIGANA_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = FURIGANA_PATTERN.exec(input)) !== null) {
    const [fullMatch, kanji, rawReading] = match;
    const reading = rawReading.trim();

    if (match.index > cursor) {
      pushPlain(tokens, input.slice(cursor, match.index));
    }

    if (reading.length === 0) {
      pushPlain(tokens, fullMatch);
    } else {
      tokens.push({ text: kanji, reading });
    }

    cursor = match.index + fullMatch.length;
  }

  if (cursor < input.length) {
    pushPlain(tokens, input.slice(cursor));
  }

  return tokens;
}

/** Strips [reading] annotations to obtain visible base-text for highlight offset indexing */
export function stripFurigana(input: string): string {
  return parseFurigana(input)
    .map((token) => token.text)
    .join('');
}
