import type { ImageMetadata } from 'astro';
import type { Localized } from '@/i18n/config';
import { photographers, type Credit } from './credits';

import cibanalImg from '@/assets/images/pieces/cibanal.jpg';
import cibanalPoster from '@/assets/images/pieces/cibanal-poster.jpg';
import pasDeTroisImg from '@/assets/images/pieces/pas-de-trois.jpg';
import pasDeTroisAlt from '@/assets/images/pieces/pas-de-trois-2.jpg';
import pasDeTroisPoster from '@/assets/images/pieces/pas-de-trois-poster.jpg';
import sonoImg from '@/assets/images/pieces/sono.jpg';
import sonoCasa from '@/assets/images/pieces/sono-casa.jpg';
import sonoSuelo from '@/assets/images/pieces/sono-suelo.jpg';
import sonoTeatro from '@/assets/images/pieces/sono-teatro.jpg';
import sonoEscena1 from '@/assets/images/pieces/sono-escena-1.jpg';
import sonoEscena2 from '@/assets/images/pieces/sono-escena-2.jpg';
import sonoPapel from '@/assets/images/pieces/sono-papel.jpg';
import sonoTelefono from '@/assets/images/pieces/sono-telefono.jpg';
import lauraImg from '@/assets/images/artists/laura-lopez-munoz.jpg';

export interface PieceVideo {
  /** Vídeo propio (public/media/video) o, si no lo hay, uno de YouTube */
  src?: string;
  /** Versión 1080p para pantallas grandes (se elige al reproducir) */
  srcHd?: string;
  youtubeId?: string;
  poster: ImageMetadata;
  label: Localized;
  width?: number;
  height?: number;
  /** El vídeo tiene sonido: el reproductor arranca con audio */
  audio?: boolean;
}

/** Vídeo completo alojado en YouTube. Se carga solo al pulsar (fachada). */
export interface FullVideo {
  youtubeId: string;
  label: Localized;
  note: Localized;
  poster: ImageMetadata;
  posterAlt: Localized;
}

/** Intérprete o creador. artistSlug enlaza con su página si es de la compañía. */
export interface CastMember {
  name: string;
  role: Localized;
  artistSlug?: string;
  /** Solo para artistas invitados (sin página propia) */
  portrait?: ImageMetadata;
  /** Admite enlaces <a> a compañías y creadores */
  bio?: Localized;
}

export interface Piece {
  slug: string;
  title: string;
  genre: Localized;
  tags: Localized[];
  /** Duración aproximada en minutos (si se conoce). */
  durationMin?: number;
  preview: Localized;
  story: Localized<string[]>;
  image: ImageMetadata;
  imageAlt: Localized;
  credit?: Credit;
  secondaryImage?: { src: ImageMetadata; alt: Localized };
  video: PieceVideo;
  /** Clip corto sin sonido para la vista previa de la tarjeta (mp4 + webm). */
  clip?: { mp4: string; webm: string };
  ogImage: string;
  seoDescription: Localized;
  /** Frase de apertura (la del dossier) */
  logline?: Localized;
  /** Sinopsis en verso: cada elemento es una estrofa; los versos van separados por \n */
  synopsis?: Localized<string[]>;
  /** Fondo de la sinopsis (por defecto, el póster del vídeo) */
  synopsisImage?: ImageMetadata;
  cast?: CastMember[];
  /** Ficha artística. Cada valor es una lista de líneas; admiten <em> */
  sheet?: { role: Localized; lines: Localized<string[]> }[];
  fullVideos?: FullVideo[];
  /** Dossier descargable por idioma */
  dossier?: Localized<{ href: string; sizeMb: number }>;
  /** Entidades que han apoyado la pieza */
  support?: string[];
  gallery?: { src: ImageMetadata; alt: Localized; wide?: boolean }[];
}

export const pieces: Piece[] = [
  {
    slug: 'sono',
    title: 'SOÑO',
    genre: { es: 'Danza contemporánea', en: 'Contemporary dance' },
    tags: [
      { es: 'Danza contemporánea', en: 'Contemporary dance' },
      { es: '16 min', en: '16 min' },
      { es: 'Espacios no convencionales', en: 'Non-conventional spaces' },
    ],
    durationMin: 16,
    logline: {
      es: 'Una llamada que insiste en ser escuchada, una casa que despierta en el momento previo al sueño y dos hermanos que no saben si la esperanza que los sostiene pertenece todavía a la realidad…',
      en: 'A call that insists on being heard, a house that awakens in the moment just before sleep, and two siblings who no longer know whether the hope that holds them up still belongs to reality…',
    },
    preview: {
      es: 'Una llamada que insiste en ser escuchada, una casa que despierta antes del sueño y dos hermanos que no saben si su esperanza pertenece todavía a la realidad.',
      en: 'A call that insists on being heard, a house that awakens just before sleep, and two siblings unsure whether their hope still belongs to reality.',
    },
    story: {
      es: [
        'SOÑO [<em>italiano: Sogno</em>] es una pieza de corta duración creada por Vega Grimalt, Hugo Grimalt y Laura L. Muñoz, para espacios no convencionales.',
        'Esta sinergia de artistas zaragozanos es el resultado de la colaboración y resiliencia del potencial creativo aragonés. Surge a través de un enfoque artístico común, fundamentado en la fusión del cuerpo, la emoción y la interpretación, orientándose hacia la búsqueda constante de nuevos lenguajes escénicos que conecten de forma directa con el espectador.',
        'El proyecto apuesta por la creación colectiva a través del lenguaje contemporáneo compartido, como herramienta de exploración artística. Una propuesta escénica que refleja tanto la identidad individual de sus intérpretes como la fuerza coral.',
      ],
      en: [
        'SOÑO [<em>Italian: Sogno</em>] is a short piece created by Vega Grimalt, Hugo Grimalt and Laura L. Muñoz for non-conventional spaces.',
        "This synergy of artists from Zaragoza is the result of the collaboration and resilience of Aragon's creative potential. It grows out of a shared artistic approach, grounded in the fusion of body, emotion and performance, and is driven by a constant search for new stage languages that connect directly with the audience.",
        'The project is committed to collective creation through a shared contemporary language as a tool for artistic exploration. A stage proposal that reflects both the individual identity of its performers and their strength as an ensemble.',
      ],
    },
    synopsis: {
      es: [
        'Ahí, entre sábanas heredadas y paredes agrietadas',
        'Ahí… está la casa',
        'Sus muros, desgastados por el tiempo, crujen con nuestra respiración;\nla memoria aflora entre sus huecos,\notra vez otros, otra vez propios',
        'En ella, <em>io sogno</em>',
        'La lumbre de este sueño no puede calentarme más,\nsu tenue luz alumbra un suelo que me es extraño\ny que extrañaré pronto',
        'Una llamada rompe el silencio, un tren se va.',
      ],
      en: [
        'There, between inherited sheets and cracked walls',
        'There… stands the house',
        "Its walls, worn down by time, creak with our breathing;\nmemory surfaces through its gaps,\nonce again others', once again our own",
        'In it, <em>io sogno</em>',
        'The embers of this dream can no longer warm me;\nits faint light falls on a floor that feels strange to me,\nand that I will soon miss',
        'A call breaks the silence, a train departs.',
      ],
    },
    cast: [
      {
        name: 'Vega Grimalt Arnal',
        artistSlug: 'vega-grimalt-arnal',
        role: { es: 'Coreografía e interpretación', en: 'Choreography and performance' },
      },
      {
        name: 'Laura López Muñoz',
        role: { es: 'Coreografía e interpretación · artista invitada', en: 'Choreography and performance · guest artist' },
        portrait: lauraImg,
        bio: {
          es: 'Bailarina y creadora zaragozana formada en el Conservatorio Profesional de Zaragoza y en el Conservatorio Superior de Danza María de Ávila (CSDMA). Ha formado parte de <a href="https://www.facebook.com/lamovdanza/" target="_blank" rel="noopener">LaMov</a>, del <a href="https://www.harztheater.de/" target="_blank" rel="noopener">Nordharzer Städtebundtheater</a> (Alemania), de <a href="https://www.dantzaz.net/" target="_blank" rel="noopener">Dantzaz Konpainia</a> y de <a href="https://valenciadancingforward.com/" target="_blank" rel="noopener">Valencia Dancing Forward</a>, y ha trabajado con creadores como <a href="https://www.blancali.com/" target="_blank" rel="noopener">Blanca Li</a>, <a href="https://www.danielabreu.com/" target="_blank" rel="noopener">Daniel Abreu</a> o <a href="https://www.antonioruz.com/" target="_blank" rel="noopener">Antonio Ruz</a>.',
          en: 'Dancer and creator from Zaragoza, trained at the Zaragoza Professional Conservatory and the María de Ávila Superior Conservatory of Dance (CSDMA). She has been part of <a href="https://www.facebook.com/lamovdanza/" target="_blank" rel="noopener">LaMov</a>, the <a href="https://www.harztheater.de/" target="_blank" rel="noopener">Nordharzer Städtebundtheater</a> (Germany), <a href="https://www.dantzaz.net/" target="_blank" rel="noopener">Dantzaz Konpainia</a> and <a href="https://valenciadancingforward.com/" target="_blank" rel="noopener">Valencia Dancing Forward</a>, and has worked with creators such as <a href="https://www.blancali.com/" target="_blank" rel="noopener">Blanca Li</a>, <a href="https://www.danielabreu.com/" target="_blank" rel="noopener">Daniel Abreu</a> and <a href="https://www.antonioruz.com/" target="_blank" rel="noopener">Antonio Ruz</a>.',
        },
      },
      {
        name: 'Hugo Grimalt Arnal',
        artistSlug: 'hugo-grimalt-arnal',
        role: { es: 'Coreografía e interpretación', en: 'Choreography and performance' },
      },
    ],
    sheet: [
      {
        role: { es: 'Coreografía e interpretación', en: 'Choreography and performance' },
        lines: {
          es: ['Hugo Grimalt Arnal, Laura López Muñoz y Vega Grimalt Arnal'],
          en: ['Hugo Grimalt Arnal, Laura López Muñoz and Vega Grimalt Arnal'],
        },
      },
      {
        role: { es: 'Música original', en: 'Original music' },
        lines: {
          es: [
            'Archivos sonoros de creación propia',
            '<em>Asfalt Tango</em> — Fanfare Ciocărlia',
            "Interpretación original de <em>What a Diff'rence a Day Makes</em> de Dinah Washington por Vega Grimalt",
          ],
          en: [
            'Original sound recordings',
            '<em>Asfalt Tango</em> — Fanfare Ciocărlia',
            "Original rendition of <em>What a Diff'rence a Day Makes</em> by Dinah Washington, performed by Vega Grimalt",
          ],
        },
      },
      {
        role: { es: 'Vídeo y fotografía', en: 'Video and photography' },
        lines: { es: ['Carlos Grimalt'], en: ['Carlos Grimalt'] },
      },
      {
        role: { es: 'Duración', en: 'Duration' },
        lines: { es: ['16 minutos'], en: ['16 minutes'] },
      },
    ],
    fullVideos: [
      {
        youtubeId: 'y9MFSEz_4O4',
        label: { es: 'Espacio no convencional', en: 'Non-conventional space' },
        note: { es: 'Vídeo completo de la pieza', en: 'Full video of the piece' },
        poster: sonoSuelo,
        posterAlt: {
          es: 'Intérprete de SOÑO tumbada en el suelo de una casa con un teléfono rojo',
          en: 'SOÑO performer lying on the floor of a house holding a red telephone',
        },
      },
    ],
    dossier: {
      es: { href: '/dossier/sono-dossier-es.pdf', sizeMb: 1.7 },
      en: { href: '/dossier/sono-dossier-en.pdf', sizeMb: 1.7 },
    },
    support: ['Ayuntamiento de Zaragoza', 'Centro de Danza de Zaragoza', 'Conservatorio Superior de Danza de Madrid (CSDMA)'],
    gallery: [
      {
        src: sonoEscena1,
        alt: { es: 'Escena de SOÑO: una intérprete se apoya en otra mientras alza la pierna', en: 'SOÑO scene: one performer leans on another while raising her leg' },
      },
      {
        src: sonoCasa,
        alt: { es: 'Intérprete de SOÑO con el auricular de un teléfono rojo en una casa en penumbra', en: 'SOÑO performer holding a red telephone receiver in a dim house' },
      },
      {
        src: sonoEscena2,
        alt: { es: 'Los tres intérpretes de SOÑO en movimiento con un teléfono rojo', en: 'The three SOÑO performers moving with a red telephone' },
        wide: true,
      },
      {
        src: sonoPapel,
        alt: { es: 'Intérprete de SOÑO suspendida ante un papel pintado antiguo', en: 'SOÑO performer suspended before vintage wallpaper' },
      },
      {
        src: sonoTelefono,
        alt: { es: 'Una mano sobre un teléfono rojo de disco', en: 'A hand resting on a red rotary telephone' },
      },
    ],
    image: sonoImg,
    imageAlt: {
      es: 'Los tres intérpretes de SOÑO tiran del cable de un teléfono rojo sobre el escenario',
      en: 'The three SOÑO performers pull on a red telephone cord on stage',
    },
    credit: photographers.carlosGrimalt,
    // PENDIENTE: cuando esté el teaser (public/media/video/sono-teaser.mp4), pasa a
    // ser el vídeo principal { src, poster: sonoCasa, label: Teaser, audio: true } y
    // la versión teatro se mueve a fullVideos.
    video: {
      youtubeId: 'IkAKnTbSGOE',
      poster: sonoTeatro,
      label: { es: 'Versión teatro', en: 'Theatre version' },
    },
    synopsisImage: sonoCasa,
    ogImage: '/og/sono.jpg',
    seoDescription: {
      es: 'SOÑO, pieza de danza contemporánea (16 min) de Vega Grimalt, Hugo Grimalt y Laura L. Muñoz para espacios no convencionales. Teaser, vídeo y dossier.',
      en: 'SOÑO, a 16-minute contemporary dance piece by Vega Grimalt, Hugo Grimalt and Laura L. Muñoz for non-conventional spaces. Teaser, video and dossier.',
    },
  },
  {
    slug: 'cibanal',
    title: 'Cibanal',
    genre: { es: 'Danza-teatro', en: 'Dance-theatre' },
    tags: [
      { es: 'Danza-teatro', en: 'Dance-theatre' },
      { es: '15 min', en: '15 min' },
      { es: 'Existencialismo', en: 'Existentialism' },
    ],
    durationMin: 15,
    preview: {
      es: 'Una obra que se inspira en el esperpento de Valle-Inclán y el existencialismo de Dostoyevski, explorando los límites entre lo onírico y lo grotesco.',
      en: "A piece inspired by Valle-Inclán's 'esperpento' and Dostoyevsky's existentialism, exploring the boundaries between the dreamlike and the grotesque.",
    },
    story: {
      es: [
        'Cibanal es una obra de danza-teatro. Tiene una duración aproximada de 15 minutos. Se inspira en el esperpento de Valle-Inclán, así como en el existencialismo presente en las obras de Fiódor Dostoyevski y Andréi Tarkovski.',
        'El objetivo del proyecto tiene una doble naturaleza: formal y sustantiva. Desde el punto de vista formal, busca conectar la palabra con el movimiento para que ambos se integren en las intenciones de los personajes.',
        'En cuanto al contenido, se utilizará un lenguaje que oscile entre lo onírico y lo grotesco, para abordar temas como la desesperación, el vacío, la muerte y la búsqueda, a través de un camino tortuoso que desgarrará la humanidad de sus personajes.',
        'La pieza actúa como un prólogo de una historia más extensa; por ello, se presenta como una escena de negociación entre los personajes, que se resuelve dando inicio al viaje, el cual nunca es mostrado.',
      ],
      en: [
        "Cibanal is a dance-theatre piece. It has an approximate duration of 15 minutes. It is inspired by Valle-Inclán's 'esperpento', as well as the existentialism present in the works of Fyodor Dostoevsky and Andrei Tarkovsky.",
        "The project's objective has a dual nature: formal and substantive. From a formal point of view, it seeks to connect the word with movement so that both are integrated into the characters' intentions.",
        'As for the content, a language that oscillates between the dreamlike and the grotesque is used to address themes such as despair, emptiness, death and the search, through a tortuous path that tears apart the humanity of its characters.',
        'The piece acts as a prologue to a longer story; it is therefore presented as a negotiation scene between the characters, which is resolved by starting the journey, which is never shown.',
      ],
    },
    image: cibanalImg,
    imageAlt: {
      es: 'Dos intérpretes de Huvegrym en escena bajo luz ámbar durante Cibanal',
      en: 'Two Huvegrym performers on stage under amber light during Cibanal',
    },
    credit: photographers.kyesoluan,
    video: {
      src: '/media/video/cibanal-trailer.mp4',
      srcHd: '/media/video/cibanal-trailer-1080.mp4',
      poster: cibanalPoster,
      label: { es: 'Tráiler oficial', en: 'Official trailer' },
      width: 1280,
      height: 720,
    },
    clip: { mp4: '/media/video/preview-cibanal.mp4', webm: '/media/video/preview-cibanal.webm' },
    ogImage: '/og/cibanal.jpg',
    seoDescription: {
      es: 'Cibanal, obra de danza-teatro de Huvegrym (15 min) inspirada en el esperpento de Valle-Inclán y el existencialismo de Dostoyevski y Tarkovski. Tráiler y dossier.',
      en: "Cibanal, a Huvegrym dance-theatre piece (15 min) inspired by Valle-Inclán's esperpento and the existentialism of Dostoevsky and Tarkovsky. Trailer and details.",
    },
  },
  {
    slug: 'pas-de-trois',
    title: 'Pas de Trois',
    genre: { es: 'Danza contemporánea', en: 'Contemporary dance' },
    tags: [
      { es: 'Contemporáneo', en: 'Contemporary' },
      { es: 'Tango', en: 'Tango' },
      { es: 'Humor', en: 'Humour' },
    ],
    preview: {
      es: 'La combinación de danza contemporánea, danza clown y tango crea un enfoque cómico que ofrece una mirada irónica sobre los conflictos de poder.',
      en: 'The combination of contemporary dance, clown dance and tango creates a comic approach that offers an ironic look at power conflicts.',
    },
    story: {
      es: [
        'En Pas de Trois, la combinación de danza contemporánea, danza clown, tango y, más concretamente, el humor, responde a la búsqueda de un contexto que evite el drama que surge inevitablemente al tratar los conflictos de poder.',
        'En un intento de escapar de ello, se plantea un enfoque cómico que no suaviza el problema, sino que ofrece una mirada irónica, la cual, en ocasiones, puede ser más útil para la reflexión que la propia tragedia.',
        'La obra explora las dinámicas de poder entre tres personajes, utilizando el humor como herramienta de análisis social y como mecanismo de distanciamiento que permite al espectador reflexionar sin caer en el melodrama.',
      ],
      en: [
        'In Pas de Trois, the combination of contemporary dance, clown dance, tango and, more specifically, humour, responds to the search for a context that avoids the drama that inevitably arises when dealing with power conflicts.',
        'In an attempt to escape it, a comic approach is proposed that does not soften the problem, but offers an ironic perspective, which at times can be more useful for reflection than tragedy itself.',
        'The piece explores the power dynamics between three characters, using humour as a tool for social analysis and as a distancing mechanism that allows the audience to reflect without falling into melodrama.',
      ],
    },
    image: pasDeTroisImg,
    imageAlt: {
      es: 'Intérpretes de Pas de Trois sentados ante un fondo rojo',
      en: 'Pas de Trois performers seated against a red backdrop',
    },
    credit: photographers.adoras,
    secondaryImage: {
      src: pasDeTroisAlt,
      alt: {
        es: 'Dos intérpretes de Pas de Trois, uno cargando al otro a la espalda junto a un muro',
        en: 'Two Pas de Trois performers, one carrying the other piggyback beside a wall',
      },
    },
    video: {
      src: '/media/video/pas-de-trois-teaser.mp4',
      poster: pasDeTroisPoster,
      label: { es: 'Extracto', en: 'Excerpt' },
      width: 1280,
      height: 720,
    },
    clip: { mp4: '/media/video/preview-pas-de-trois.mp4', webm: '/media/video/preview-pas-de-trois.webm' },
    ogImage: '/og/pas-de-trois.jpg',
    seoDescription: {
      es: 'Pas de Trois, pieza de Huvegrym que mezcla danza contemporánea, danza clown y tango para mirar con humor e ironía los conflictos de poder. Vídeo y dossier.',
      en: 'Pas de Trois, a Huvegrym piece blending contemporary dance, clown dance and tango to look at power conflicts with humour and irony. Video and details.',
    },
  },
];

export const getPiece = (slug: string) => pieces.find((p) => p.slug === slug);
