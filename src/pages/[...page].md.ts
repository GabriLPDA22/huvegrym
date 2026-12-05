import type { APIRoute, GetStaticPaths } from 'astro';
import { markdownPages } from '@/lib/agent';

/**
 * Versión Markdown de cada página (`/obras/sono/` → `/obras/sono/index.md`).
 * Apache la sirve en la URL normal cuando el agente pide `Accept: text/markdown`.
 */
export const getStaticPaths = (() =>
  markdownPages().map(({ route, body }) => ({
    params: { page: `${route.slice(1)}index` },
    props: { body },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) =>
  new Response((props.body as () => string)(), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
