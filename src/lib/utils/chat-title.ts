const FILLER_PREFIXES = [
  /^(?:hola+|buenos?\s+d[ií]as|buenas?\s+tardes|buenas?\s+noches|buenas|hey|hi|hello|saludos|qu[eé]\s+tal|oye|oiga|disculpa|perd[oó]n)[\s,!.:;-]+/i,
  /^(?:por\s+favor|pls|please)[\s,!.:;-]+/i,
  /^(?:me\s+puedes|puedes|podr[ií]as|quiero\s+que\s+me|necesito\s+que\s+me|necesito|quiero|ay[uú]dame\s+a|ayudame\s+a|dime|cu[eé]ntame|expl[ií]came|explicame|hazme|crea|genera|escribe|can\s+you|could\s+you|please\s+help\s+me\s+to|help\s+me\s+to|help\s+me|i\s+need\s+you\s+to|i\s+want\s+you\s+to)\s+/i,
  /^(?:a\s+entender|a\s+crear|a\s+hacer|a\s+escribir|a\s+resolver|a\s+arreglar|sobre|acerca\s+de|un\s+poco\s+sobre|cómo|como)\s+/i,
];

function stripMarkdownAndUrls(text: string): string {
  return text
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[#*_~>\[\]()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateAtWord(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const clean = lastSpace > Math.floor(maxLen * 0.55) ? sliced.slice(0, lastSpace) : sliced;
  return clean.replace(/[\s,.;:!?-]+$/, '').trim();
}

function capitalizeFirst(text: string): string {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Cleans an LLM-generated title (removes quotes, prefixes, emojis-only junk, trailing punctuation).
 */
export function cleanGeneratedTitle(raw: string): string {
  const firstLine = raw
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, ' ')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0);

  if (!firstLine) return '';

  const cleaned = firstLine
    .replace(/^(?:t[ií]tulo|title|tema|topic|asunto)\s*[:\-–—]\s*/i, '')
    .replace(/^["'«»“”‘’`*#\-•\d.)\s]+/, '')
    .replace(/["'«»“”‘’`*.,:;!?]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.length < 2) return '';
  return capitalizeFirst(truncateAtWord(cleaned, 52));
}

/**
 * Produces an immediate, contextual local title from the user's first message
 * (and optionally the assistant's reply) without waiting for an LLM call.
 */
export function generateInstantSmartTitle(userMessage: string, assistantMessage?: string): string {
  let candidate = stripMarkdownAndUrls(userMessage);

  // Strip up to 3 layers of conversational filler prefixes
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const re of FILLER_PREFIXES) {
      const next = candidate.replace(re, '').trim();
      if (next.length >= 6 && next !== candidate) {
        candidate = next;
        changed = true;
      }
    }
    if (!changed) break;
  }

  // Prefer the first clause/sentence if the prompt is long
  const firstClause = candidate.split(/(?:[.!?]\s+|\n)/)[0]?.trim() || candidate;
  if (firstClause.length >= 10) {
    candidate = firstClause;
  }

  // Remove trailing question/exclamation marks for a clean title look
  candidate = candidate.replace(/^[¿¡]+/, '').replace(/[?!.,:;]+$/, '').trim();

  // If the user message was just a greeting or super short, borrow context from assistant reply
  if (candidate.length < 5 && assistantMessage) {
    const headingMatch = assistantMessage.match(/^#{1,3}\s+(.+)$/m);
    const fromReply = headingMatch?.[1]
      ? stripMarkdownAndUrls(headingMatch[1])
      : stripMarkdownAndUrls(assistantMessage).split(/(?:[.!?]\s+)/)[0] ?? '';
    if (fromReply.length >= 5) {
      candidate = fromReply;
    }
  }

  if (!candidate) return 'Nueva conversación';
  return capitalizeFirst(truncateAtWord(candidate, 46));
}
