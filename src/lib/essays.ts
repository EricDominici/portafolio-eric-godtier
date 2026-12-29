import Parser from 'rss-parser';
import {
  EssaySchema,
  FALLBACK_ESSAYS,
  SUBSTACK_FEED_URL,
  SUBSTACK_HOME_URL,
  type Essay,
} from '@/data/portfolio';

export interface EssaysResult {
  posts: Essay[];
  source: 'live' | 'fallback';
}

interface FetchSubstackOptions {
  feedUrl?: string;
  limit?: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

function stripHtmlTags(raw: string): string {
  return raw.replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
}

function formatPubDate(rawDate: string | undefined): string {
  if (!rawDate) return 'Reciente';
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return 'Reciente';
  return parsed.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function buildSnippet(
  snippet: string | undefined,
  content: string | undefined,
): string {
  const cleanSnippet = snippet ? stripHtmlTags(snippet) : '';
  if (cleanSnippet.length > 0) {
    return cleanSnippet.length > 220
      ? `${cleanSnippet.slice(0, 217).trimEnd()}...`
      : cleanSnippet;
  }

  const cleanContent = content ? stripHtmlTags(content) : '';
  if (cleanContent.length > 0) {
    return cleanContent.length > 180
      ? `${cleanContent.slice(0, 177).trimEnd()}...`
      : cleanContent;
  }

  return 'Leer ensayo completo en Substack.';
}

function normalizeLink(rawLink: string | undefined): string {
  if (!rawLink) return SUBSTACK_HOME_URL;
  try {
    const parsed = new URL(rawLink);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Caer en URL principal si el feed trae un link inválido
  }
  return SUBSTACK_HOME_URL;
}

export async function parseRssXmlToEssays(
  xml: string,
  limit = 3,
): Promise<Essay[]> {
  const parser = new Parser();
  const feed = await parser.parseString(xml);
  const items = Array.isArray(feed.items) ? feed.items : [];

  const essays: Essay[] = [];
  for (const item of items) {
    if (essays.length >= limit) break;
    const candidate = {
      title: (item.title ?? '').trim(),
      link: normalizeLink(item.link),
      pubDate: formatPubDate(item.pubDate),
      contentSnippet: buildSnippet(item.contentSnippet, item.content),
    };

    const validated = EssaySchema.safeParse(candidate);
    if (validated.success) {
      essays.push(validated.data);
    }
  }

  return essays;
}

export async function fetchSubstackEssays(
  options: FetchSubstackOptions = {},
): Promise<EssaysResult> {
  const {
    feedUrl = SUBSTACK_FEED_URL,
    limit = 3,
    timeoutMs = 5000,
    fetchImpl = fetch,
  } = options;

  try {
    const response = await fetchImpl(feedUrl, {
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      return { posts: [...FALLBACK_ESSAYS], source: 'fallback' };
    }

    const xml = await response.text();
    const posts = await parseRssXmlToEssays(xml, limit);

    if (posts.length === 0) {
      return { posts: [...FALLBACK_ESSAYS], source: 'fallback' };
    }

    return { posts, source: 'live' };
  } catch {
    return { posts: [...FALLBACK_ESSAYS], source: 'fallback' };
  }
}
