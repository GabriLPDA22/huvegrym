/**
 * Contenido para agentes de IA (llms.txt y versión Markdown de cada página).
 *
 * Se genera en build a partir de los mismos datos que la web, así que nunca
 * se desincroniza. Apache sirve el .md cuando la petición trae
 * `Accept: text/markdown` (ver public/.htaccess); las personas siguen
 * recibiendo el HTML.
 */
import { LANGS, type Lang, type Localized } from '@/i18n/config';
import { routes } from '@/i18n/routes';
import { ui } from '@/i18n/ui';
import { about, collective, seo, site } from '@/data/site';
import { artists, type Artist } from '@/data/artists';
import { getPiece, pieces, type Piece } from '@/data/pieces';
import { upcomingEvents } from '@/data/events';
import { VENUE_CATEGORIES, venues } from '@/data/venues';

const abs = (path: string) => new URL(path, site.url).href;

/** URL pública del Markdown de una página (`/obras/sono/` → `/obras/sono/index.md`). */
export const markdownHref = (route: string) => `${route}index.md`;

/** Convierte el HTML mínimo de los datos (<em>, <a>, <br>) a Markdown. */
function md(html: string): string {
  return html
    .replace(/<a\s[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, (_, href: string, text: string) => `[${text}](${href})`)
    .replace(/<\/?(em|i)>/gi, '*')
    .replace(/<\/?(strong|b)>/gi, '**')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const joinBlocks = (blocks: (string | false | undefined)[]) =>
  `${blocks
    .filter((b): b is string => Boolean(b))
    .map((b) => b.trim())
    .join('\n\n')}\n`;
const youtube = (id: string) => `https://www.youtube.com/watch?v=${id}`;

function contactBlock(lang: Lang): string {
  return joinBlocks([
    `## ${ui.contactKicker[lang]}`,
    ui.contactProgrammers[lang] + '.',
    list([`Email: [${site.email}](mailto:${site.email})`, `Instagram: [${site.instagram.handle}](${site.instagram.url})`]),
  ]);
}

function footerBlock(lang: Lang, alternates: Localized<string>): string {
  const other: Lang = lang === 'es' ? 'en' : 'es';
  const label = lang === 'es' ? 'Esta página en inglés' : 'This page in Spanish';
  return joinBlocks([
    '---',
    list([
      `${label}: ${abs(alternates[other])}`,
      `${ui.legalNotice[lang]}: ${abs(routes.legalNotice[lang])}`,
      `${ui.privacyPolicy[lang]}: ${abs(routes.privacy[lang])}`,
      `${ui.cookiePolicy[lang]}: ${abs(routes.cookies[lang])}`,
    ]),
  ]);
}

function pieceLine(p: Piece, lang: Lang): string {
  const meta = [p.genre[lang], p.durationMin && `${p.durationMin} min`].filter(Boolean).join(', ');
  return `[${p.title}](${abs(routes.piece(p.slug)[lang])}) (${meta}): ${md(p.preview[lang])}`;
}

export function homeMarkdown(lang: Lang): string {
  const events = upcomingEvents();
  const t = (pair: readonly string[]) => pair.join(' ');
  return joinBlocks([
    `# ${site.name}: ${site.genre[lang]}`,
    `> ${seo.home.description[lang]}`,
    `## ${ui.aboutKicker[lang]}`,
    about.lead[lang],
    about.body[lang],
    `## ${ui.collectiveKicker[lang]}`,
    collective.intro[lang],
    collective.philosophy[lang],
    `## ${t(ui.artistsTitle[lang])}`,
    list(artists.map((a) => `[${a.fullName}](${abs(routes.artist(a.slug)[lang])}): ${a.role[lang]}. ${a.seo.description[lang]}`)),
    `## ${t(ui.piecesTitle[lang])}`,
    list(pieces.map((p) => pieceLine(p, lang))),
    `## ${t(ui.venuesTitle[lang])}`,
    ...VENUE_CATEGORIES.map((c) => {
      const items = venues.filter((v) => v.category === c);
      return items.length > 0 && `### ${ui.venueCategory[c][lang]}\n\n${list(items.map((v) => (v.city ? `${v.name} (${v.city})` : v.name)))}`;
    }),
    `## ${t(ui.datesTitle[lang])}`,
    events.length > 0
      ? list(
          events.map((e) => {
            const title = e.title?.[lang] ?? (e.pieceSlug ? getPiece(e.pieceSlug)?.title : undefined) ?? site.name;
            const tickets = e.ticketsUrl ? `. ${ui.tickets[lang]}: ${e.ticketsUrl}` : '';
            return `${e.date.slice(0, 10)}: ${title}, ${e.venue} (${e.city})${tickets}`;
          }),
        )
      : `${ui.datesEmpty[lang]} ${ui.datesFollow[lang]}`,
    contactBlock(lang),
    footerBlock(lang, routes.home),
  ]);
}

export function pieceMarkdown(p: Piece, lang: Lang): string {
  const facts = list([
    `${ui.genre[lang]}: ${p.genre[lang]}`,
    ...(p.durationMin ? [`${ui.duration[lang]}: ${p.durationMin} min`] : []),
    `${lang === 'es' ? 'Etiquetas' : 'Tags'}: ${p.tags.map((t) => t[lang]).join(', ')}`,
    `${lang === 'es' ? 'Compañía' : 'Company'}: [${site.name}](${abs(routes.home[lang])})`,
  ]);

  const videos = [
    p.video.youtubeId ? `${p.video.label[lang]}: ${youtube(p.video.youtubeId)}` : p.video.src && `${p.video.label[lang]}: ${abs(p.video.src)}`,
    ...(p.fullVideos ?? []).map((v) => `${v.label[lang]}: ${youtube(v.youtubeId)}`),
  ].filter((v): v is string => Boolean(v));

  return joinBlocks([
    `# ${p.title}`,
    `> ${md((p.logline ?? p.preview)[lang])}`,
    facts,
    `## ${ui.aboutPiece[lang]}`,
    ...p.story[lang].map(md),
    p.synopsis && `## ${ui.synopsis[lang]}`,
    ...(p.synopsis?.[lang] ?? []).map((stanza) => md(stanza).split('\n').join('  \n')),
    p.cast && `## ${ui.castTitle[lang]}`,
    ...(p.cast ?? []).map((c) => {
      const name = c.artistSlug ? `[${c.name}](${abs(routes.artist(c.artistSlug)[lang])})` : c.name;
      return `### ${name}\n\n${c.role[lang]}${c.bio ? `\n\n${md(c.bio[lang])}` : ''}`;
    }),
    p.sheet && `## ${ui.artisticSheet[lang]}`,
    p.sheet && list(p.sheet.map((s) => `${s.role[lang]}: ${s.lines[lang].map(md).join('; ')}`)),
    videos.length > 0 && `## ${lang === 'es' ? 'Vídeos' : 'Videos'}`,
    videos.length > 0 && list(videos),
    p.dossier && `## Dossier`,
    p.dossier && list(LANGS.map((l) => `${l.toUpperCase()} (PDF, ${p.dossier![l].sizeMb} MB): ${abs(p.dossier![l].href)}`)),
    p.support && `## ${ui.supportedBy[lang]}`,
    p.support && list(p.support),
    `## ${ui.bookPiece[lang](p.title)}`,
    `${ui.bookPieceText[lang]} [${site.email}](mailto:${site.email})`,
    footerBlock(lang, routes.piece(p.slug)),
  ]);
}

export function artistMarkdown(a: Artist, lang: Lang): string {
  const factLabel = { origin: ui.origin, basedIn: ui.basedIn, company: ui.company } as const;
  const myPieces = a.pieces.map(getPiece).filter((p): p is Piece => Boolean(p));
  const types = [...new Set(a.projects.map((p) => p.type[lang]))];

  return joinBlocks([
    `# ${a.fullName}`,
    `> ${a.role[lang]}. ${a.tagline[lang]}`,
    list(a.facts.map((f) => `${factLabel[f.label][lang]}: ${f.value}`)),
    `## ${ui.aboutArtist[lang][a.gender]}`,
    ...a.bio[lang].map(md),
    myPieces.length > 0 && `## ${ui.withCompany[lang]}`,
    myPieces.length > 0 && list(myPieces.map((p) => pieceLine(p, lang))),
    a.projects.length > 0 && `## ${ui.notableProjects[lang]}`,
    ...types.map((type) => {
      const items = a.projects.filter((p) => p.type[lang] === type);
      return `### ${type}\n\n${list(
        items.map((p) =>
          [p.title, p.credit && `(${p.credit})`, p.note && `: ${p.note[lang]}`, p.award && `. ${p.award[lang]}`]
            .filter(Boolean)
            .join(' ')
            .replace(' :', ':')
            .replace(' .', '.'),
        ),
      )}`;
    }),
    `## ${ui.academic[lang]}`,
    list(a.schools.map((s) => `${s.name[lang]}: ${s.detail[lang]}`)),
    a.companies.length > 0 && `## ${ui.companies[lang][a.gender]}`,
    a.companies.length > 0 && list(a.companies),
    a.creators.length > 0 && `## ${a.creatorsTitle[lang]}`,
    a.creators.length > 0 && list(a.creators),
    contactBlock(lang),
    footerBlock(lang, routes.artist(a.slug)),
  ]);
}

/** Páginas que tienen versión Markdown: ruta pública → generador. */
export function markdownPages(): { route: string; body: () => string }[] {
  return LANGS.flatMap((lang) => [
    { route: routes.home[lang], body: () => homeMarkdown(lang) },
    ...pieces.map((p) => ({ route: routes.piece(p.slug)[lang], body: () => pieceMarkdown(p, lang) })),
    ...artists.map((a) => ({ route: routes.artist(a.slug)[lang], body: () => artistMarkdown(a, lang) })),
  ]);
}

const MARKDOWN_ROUTES = new Set(markdownPages().map((p) => p.route));
export const hasMarkdown = (route: string) => MARKDOWN_ROUTES.has(route);

/** llms.txt (https://llmstxt.org): índice del sitio para modelos de lenguaje. */
export function llmsTxt(): string {
  const link = (title: string, route: string, note: string) => `- [${title}](${abs(markdownHref(route))}): ${note}`;
  return joinBlocks([
    `# ${site.name}`,
    `> ${seo.home.description.es}`,
    about.body.es,
    `English: ${seo.home.description.en} English pages are listed below.`,
    `Web: ${abs('/')} · Email: ${site.email} · Instagram: ${site.instagram.url}. ${ui.contactProgrammers.es}.`,
    '## Obras',
    pieces.map((p) => link(p.title, routes.piece(p.slug).es, p.seoDescription.es)).join('\n'),
    '## Artistas',
    artists.map((a) => link(a.fullName, routes.artist(a.slug).es, a.seo.description.es)).join('\n'),
    '## Compañía',
    link('Huvegrym', routes.home.es, 'Sobre nosotros, la compañía, artistas, obras, lugares, agenda y contacto.'),
    '## English',
    [
      link('Huvegrym (EN)', routes.home.en, seo.home.description.en),
      ...pieces.map((p) => link(p.title, routes.piece(p.slug).en, p.seoDescription.en)),
      ...artists.map((a) => link(a.fullName, routes.artist(a.slug).en, a.seo.description.en)),
    ].join('\n'),
    '## Optional',
    [
      ...pieces.flatMap((p) =>
        p.dossier ? LANGS.map((l) => `- [Dossier ${p.title} (${l.toUpperCase()}, PDF)](${abs(p.dossier![l].href)})`) : [],
      ),
      `- [${ui.legalNotice.es}](${abs(routes.legalNotice.es)})`,
      `- [${ui.privacyPolicy.es}](${abs(routes.privacy.es)})`,
      `- [Sitemap](${abs('/sitemap.xml')})`,
    ].join('\n'),
  ]);
}
