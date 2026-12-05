import type { APIRoute } from 'astro';
import { site } from '@/data/site';

/**
 * robots.txt generado con el dominio de `site.url` (una sola fuente de verdad).
 *
 * Content-Signal (https://contentsignals.org) declara el uso permitido del
 * contenido: aparecer en buscadores y en respuestas de IA, pero no servir
 * para entrenar modelos. Es una declaración, no un bloqueo técnico.
 */
export const GET: APIRoute = () =>
  new Response(
    `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

Sitemap: ${new URL('/sitemap.xml', site.url).href}
`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
