export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
}

/**
 * Lightweight, keyless privacy-friendly web search using DuckDuckGo HTML endpoint.
 * Strips client identity and returns clean top results for RAG injection.
 */
export async function performWebSearch(query: string, maxResults = 5): Promise<WebSearchResult[]> {
  const cleanQuery = query.trim().slice(0, 300);
  if (!cleanQuery) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch('https://html.duckduckgo.com/html/', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      body: new URLSearchParams({ q: cleanQuery }).toString(),
    });

    if (!res.ok) return [];
    const html = await res.text();

    const results: WebSearchResult[] = [];
    const linkRegex = /<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    const snippetRegex = /<a[^>]*class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi;

    const links: Array<{ url: string; title: string }> = [];
    let match: RegExpExecArray | null;
    while ((match = linkRegex.exec(html)) !== null && links.length < maxResults) {
      let url = decodeHtmlEntities(match[1]);
      const uddgMatch = url.match(/[?&]uddg=([^&]+)/);
      if (uddgMatch) {
        try {
          url = decodeURIComponent(uddgMatch[1]);
        } catch {
          // keep original
        }
      }
      const title = stripTags(decodeHtmlEntities(match[2])).trim();
      if (title && (url.startsWith('https://') || url.startsWith('http://'))) {
        links.push({ url, title });
      }
    }

    const snippets: string[] = [];
    while ((match = snippetRegex.exec(html)) !== null && snippets.length < maxResults) {
      snippets.push(stripTags(decodeHtmlEntities(match[1])).trim());
    }

    for (let i = 0; i < links.length; i++) {
      results.push({
        title: links[i].title,
        url: links[i].url,
        snippet: snippets[i] || '',
      });
    }

    return results;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function stripTags(str: string): string {
  return str.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ');
}
