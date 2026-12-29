import Parser from 'rss-parser';
import sanitizeHtml from 'sanitize-html';
import { z } from 'zod';
import { SUBSTACK_FEED_URL, SUBSTACK_HOME_URL } from '@/data/continuum';
import snapshotData from '@/data/substack-snapshot.json';

export const EssaySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  link: z.string().url(),
  pubDate: z.string().min(1),
  contentSnippet: z.string().min(1),
  contentHtml: z.string().min(1),
});

export type Essay = z.infer<typeof EssaySchema>;

export interface EssaysResult {
  posts: Essay[];
  source: 'live' | 'snapshot';
}

interface FetchSubstackOptions {
  feedUrl?: string;
  limit?: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

interface SubstackFeedItem {
  title?: string;
  link?: string;
  pubDate?: string;
  contentSnippet?: string;
  content?: string;
  'content:encoded'?: string;
}

export const SNAPSHOT_ESSAYS: readonly Essay[] = z
  .array(EssaySchema)
  .parse(snapshotData);

export function slugifyEssayTitle(title: string): string {
  const normalized = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized.length > 0 ? normalized : 'ensayo';
}

export function sanitizeEssayHtml(rawHtml: string): string {
  const cleaned = sanitizeHtml(rawHtml, {
    allowedTags: [
      'p',
      'h2',
      'h3',
      'h4',
      'blockquote',
      'ul',
      'ol',
      'li',
      'strong',
      'em',
      'code',
      'pre',
      'a',
      'hr',
      'br',
    ],
    allowedAttributes: {
      a: ['href', 'rel', 'target'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    disallowedTagsMode: 'discard',
    transformTags: {
      h1: 'h2',
      a: (tagName, attribs) => ({
        tagName,
        attribs: {
          ...attribs,
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
    },
  }).trim();

  return cleaned.length > 0
    ? cleaned
    : '<p>Leer ensayo completo en Substack.</p>';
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
  limit = 10,
): Promise<Essay[]> {
  const parser = new Parser<Record<string, unknown>, SubstackFeedItem>({
    customFields: {
      item: ['content:encoded'],
    },
  });
  const feed = await parser.parseString(xml);
  const items = Array.isArray(feed.items) ? feed.items : [];

  const seenSlugs = new Set<string>();
  const essays: Essay[] = [];

  for (const item of items) {
    if (essays.length >= limit) break;
    const title = (item.title ?? '').trim();
    if (!title) continue;

    const baseSlug = slugifyEssayTitle(title);
    let slug = baseSlug;
    let suffix = 2;
    while (seenSlugs.has(slug)) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
    seenSlugs.add(slug);

    const rawBody =
      item['content:encoded'] ?? item.content ?? item.contentSnippet ?? '';
    const candidate = {
      slug,
      title,
      link: normalizeLink(item.link),
      pubDate: formatPubDate(item.pubDate),
      contentSnippet: buildSnippet(item.contentSnippet, rawBody),
      contentHtml: sanitizeEssayHtml(rawBody),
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
    limit = 10,
    timeoutMs = 2500,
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
      return { posts: [...SNAPSHOT_ESSAYS], source: 'snapshot' };
    }

    const xml = await response.text();
    const posts = await parseRssXmlToEssays(xml, limit);

    if (posts.length === 0) {
      return { posts: [...SNAPSHOT_ESSAYS], source: 'snapshot' };
    }

    return { posts, source: 'live' };
  } catch {
    return { posts: [...SNAPSHOT_ESSAYS], source: 'snapshot' };
  }
}

export async function getEssayBySlug(slug: string): Promise<Essay | undefined> {
  const { posts } = await fetchSubstackEssays({ limit: 10 });
  return posts.find((post) => post.slug === slug);
}
