import type { APIRoute } from 'astro';
import { llmsTxt } from '@/lib/agent';

/** /llms.txt: índice del sitio para modelos de lenguaje (https://llmstxt.org). */
export const GET: APIRoute = () =>
  new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
