import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  SNAPSHOT_ESSAYS,
  fetchSubstackEssaysUncached as fetchSubstackEssays,
  parseRssXmlToEssays,
  sanitizeEssayHtml,
} from '@/lib/essaysCore';
import { SUBSTACK_HOME_URL } from '@/data/continuum';

const SAMPLE_RSS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Eric Dominici</title>
    <item>
      <title>  Arquitectura y Caos  </title>
      <link>https://ericdominici18.substack.com/p/arquitectura-y-caos</link>
      <pubDate>Mon, 15 Jun 2026 12:00:00 GMT</pubDate>
      <content:encoded><![CDATA[<h1>Encabezado</h1><p>El orden <strong>se construye</strong> con criterio.</p><script>alert("xss")</script><img src="x" onerror="alert(1)" /><a href="javascript:alert(2)">malo</a>]]></content:encoded>
    </item>
    <item>
      <title>Artículo con enlace peligroso y fecha rota</title>
      <link>javascript:alert(1)</link>
      <pubDate>fecha-invalida</pubDate>
      <description><![CDATA[<div>Texto   con   espacios</div>]]></description>
    </item>
    <item>
      <title></title>
      <link>https://ericdominici18.substack.com/p/sin-titulo</link>
      <description>Debe filtrarse por título vacío</description>
    </item>
  </channel>
</rss>`;

describe('sanitizeEssayHtml (XSS y jerarquía)', () => {
  it('elimina script, onerror y javascript:, y normaliza h1 a h2', () => {
    const clean = sanitizeEssayHtml(
      '<h1>Título</h1><p onclick="evil()">Texto</p><script>alert(1)</script><img src=x onerror=alert(2)><a href="javascript:alert(3)">click</a>',
    );
    assert.ok(clean.includes('<h2>Título</h2>'));
    assert.ok(!clean.includes('<script'));
    assert.ok(!clean.includes('onerror'));
    assert.ok(!clean.includes('onclick'));
    assert.ok(!clean.includes('javascript:'));
  });
});

describe('parseRssXmlToEssays', () => {
  it('parsea XML válido, genera slugs, sanea XSS y filtra títulos vacíos', async () => {
    const essays = await parseRssXmlToEssays(SAMPLE_RSS_XML, 5);

    assert.equal(essays.length, 2);
    assert.equal(essays[0]?.slug, 'arquitectura-y-caos');
    assert.equal(essays[0]?.title, 'Arquitectura y Caos');
    assert.ok(!essays[0]?.contentHtml.includes('<script'));
    assert.ok(!essays[0]?.contentHtml.includes('onerror'));
    assert.ok(essays[0]?.contentHtml.includes('<h2>Encabezado</h2>'));

    assert.equal(essays[1]?.link, SUBSTACK_HOME_URL);
    assert.equal(essays[1]?.pubDate, 'Reciente');
  });
});

describe('fetchSubstackEssays', () => {
  it('retorna source=live cuando el feed responde 200 con XML válido', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(SAMPLE_RSS_XML, {
        status: 200,
        headers: { 'content-type': 'application/rss+xml' },
      });

    const result = await fetchSubstackEssays({ fetchImpl: mockFetch, limit: 3 });

    assert.equal(result.source, 'live');
    assert.equal(result.posts.length, 2);
  });

  it('cae a SNAPSHOT_ESSAYS ante HTTP 503 sin lanzar excepción', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response('Service Unavailable', { status: 503 });

    const result = await fetchSubstackEssays({ fetchImpl: mockFetch });

    assert.equal(result.source, 'snapshot');
    assert.deepEqual(result.posts, [...SNAPSHOT_ESSAYS]);
  });

  it('cae a SNAPSHOT_ESSAYS ante timeout 2.5s / error de red', async () => {
    const mockFetch: typeof fetch = async () => {
      throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    };

    const result = await fetchSubstackEssays({
      fetchImpl: mockFetch,
      timeoutMs: 10,
    });

    assert.equal(result.source, 'snapshot');
    assert.deepEqual(result.posts, [...SNAPSHOT_ESSAYS]);
  });
});
