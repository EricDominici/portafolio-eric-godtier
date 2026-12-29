import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { fetchSubstackEssays, parseRssXmlToEssays } from '@/lib/essays';
import { FALLBACK_ESSAYS, SUBSTACK_HOME_URL } from '@/data/portfolio';

const SAMPLE_RSS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Eric Dominici</title>
    <item>
      <title>  Arquitectura y Caos  </title>
      <link>https://ericdominici18.substack.com/p/arquitectura-y-caos</link>
      <pubDate>Mon, 15 Jun 2026 12:00:00 GMT</pubDate>
      <description><![CDATA[<p>El orden <strong>se construye</strong> con criterio.</p>]]></description>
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
    <item>
      <title>Tercer ensayo válido</title>
      <link>https://ericdominici18.substack.com/p/tercer-ensayo</link>
      <pubDate>Tue, 16 Jun 2026 12:00:00 GMT</pubDate>
      <description>Contenido limpio</description>
    </item>
  </channel>
</rss>`;

describe('parseRssXmlToEssays', () => {
  it('parsea XML válido, limpia HTML, neutraliza links inseguros y filtra vacíos', async () => {
    const essays = await parseRssXmlToEssays(SAMPLE_RSS_XML, 2);

    assert.equal(essays.length, 2);
    assert.equal(essays[0]?.title, 'Arquitectura y Caos');
    assert.equal(
      essays[0]?.link,
      'https://ericdominici18.substack.com/p/arquitectura-y-caos',
    );
    assert.equal(essays[0]?.contentSnippet, 'El orden se construye con criterio.');
    assert.notEqual(essays[0]?.pubDate, 'Invalid Date');

    // Segundo ítem: link javascript: se sanea al home y fecha inválida cae en "Reciente"
    assert.equal(essays[1]?.link, SUBSTACK_HOME_URL);
    assert.equal(essays[1]?.pubDate, 'Reciente');
    assert.equal(essays[1]?.contentSnippet, 'Texto con espacios');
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
    assert.equal(result.posts.length, 3);
  });

  it('cae a FALLBACK_ESSAYS ante HTTP 503 sin lanzar excepción', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response('Service Unavailable', { status: 503 });

    const result = await fetchSubstackEssays({ fetchImpl: mockFetch });

    assert.equal(result.source, 'fallback');
    assert.deepEqual(result.posts, [...FALLBACK_ESSAYS]);
  });

  it('cae a FALLBACK_ESSAYS ante XML corrupto o vacío', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response('<not-valid-xml', { status: 200 });

    const result = await fetchSubstackEssays({ fetchImpl: mockFetch });

    assert.equal(result.source, 'fallback');
    assert.equal(result.posts.length, FALLBACK_ESSAYS.length);
  });

  it('cae a FALLBACK_ESSAYS ante timeout/error de red', async () => {
    const mockFetch: typeof fetch = async () => {
      throw new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    };

    const result = await fetchSubstackEssays({
      fetchImpl: mockFetch,
      timeoutMs: 10,
    });

    assert.equal(result.source, 'fallback');
    assert.deepEqual(result.posts, [...FALLBACK_ESSAYS]);
  });
});
