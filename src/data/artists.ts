import type { ImageMetadata } from 'astro';
import type { Localized } from '@/i18n/config';
import { photographers, type Credit } from './credits';

import hugoPortrait from '@/assets/images/artists/hugo.jpg';
import hugoPortrait2 from '@/assets/images/artists/hugo-2.jpg';
import vegaPortrait from '@/assets/images/artists/vega.jpg';
import vegaPortrait2 from '@/assets/images/artists/vega-2.jpg';
import hugoEnsayo from '@/assets/images/gallery/hugo-ensayo.jpg';
import hugoEscena from '@/assets/images/gallery/hugo-cibanal.jpg';
import duoEnsayo from '@/assets/images/gallery/duo-ensayo.jpg';
import vegaCalle from '@/assets/images/gallery/vega-ensayo.jpg';
import vegaSolo from '@/assets/images/gallery/vega-solo.jpg';
import duoEscena from '@/assets/images/gallery/duo-conexion.jpg';

export interface GalleryItem {
  src: ImageMetadata;
  alt: Localized;
  credit?: Credit;
}

/** Proyecto fuera de Huvegrym. Se agrupan por `type` en la página del artista. */
export interface Project {
  type: Localized;
  title: string;
  /** Creador, compañía, cadena… */
  credit?: string;
  /** Web oficial del creador o la compañía */
  creditUrl?: string;
  note?: Localized;
  award?: Localized;
}

export interface Artist {
  slug: string;
  shortName: string;
  fullName: string;
  /** Género gramatical para textos en castellano. */
  gender: 'm' | 'f';
  role: Localized;
  jobTitle: Localized;
  tagline: Localized;
  headline: Localized<[string, string]>;
  /** Párrafos de biografía. Admiten <em> para nombres de proyectos/creadores. */
  bio: Localized<string[]>;
  facts: { label: 'origin' | 'basedIn' | 'company'; value: string }[];
  quote: Localized;
  /** Obras de Huvegrym en las que participa (slugs de pieces.ts) */
  pieces: string[];
  projects: Project[];
  schools: { name: Localized; detail: Localized }[];
  companies: string[];
  creatorsTitle: Localized;
  creators: string[];
  portrait: { src: ImageMetadata; alt: Localized; credit?: Credit };
  portraitAlt: { src: ImageMetadata; alt: Localized };
  gallery: GalleryItem[];
  ogImage: string;
  seo: { title: Localized; description: Localized };
}

export const artists: Artist[] = [
  {
    slug: 'hugo-grimalt-arnal',
    shortName: 'Hugo',
    fullName: 'Hugo Grimalt Arnal',
    gender: 'm',
    role: {
      es: 'Bailarín, coreógrafo & artista escénico',
      en: 'Dancer, choreographer & performing artist',
    },
    jobTitle: { es: 'Bailarín y coreógrafo', en: 'Dancer and choreographer' },
    tagline: {
      es: 'Zaragoza · Madrid · Conservatorio Superior de Danza',
      en: 'Zaragoza · Madrid · Superior Conservatory of Dance',
    },
    headline: { es: ['Cuerpo,', 'emoción & escena'], en: ['Body,', 'emotion & stage'] },
    bio: {
      es: [
        'Bailarín, coreógrafo y artista escénico zaragozano. Graduado por el Conservatorio Profesional Municipal de Danza de Zaragoza, continuó su desarrollo artístico en el Conservatorio Superior de Danza de Madrid (CSDMA), donde se especializó en Coreografía e Interpretación.',
        'Su visión del movimiento se ha expandido mediante talleres con creadores de renombre internacional como <em>Chevi Muraday</em>, <em>Richard Siegal</em>, <em>Sabrina Gargano</em>, <em>Guy Nader</em>, <em>María Campos</em>, <em>Alejandro Moya</em>, <em>La Chula</em> y <em>Fabian Thomé</em>, entre otros.',
        'Como bailarín destacan <em>El Cascanueces</em> (LaMov), <em>Don Quijote en Nueva York</em> (Elephant in the Black Box), <em>Cell White</em> (Jean Philippe Dury) y <em>Los Domingos No</em>, pieza galardonada con el Premio Madroño. Formó parte del proyecto para Dom Pérignon con coreografía de Sadeck Waff en el Monasterio de Santa María la Real de Valdeiglesias. Con Huvegrym ha creado e interpretado <em>Cibanal</em>, <em>Pas de Trois</em> y <em>SOÑO</em>, y ha participado en <em>Plastifera</em> de ArtScience Danza.',
        'Más allá de la danza contemporánea, cuenta con un sólido bagaje audiovisual y teatral: los largometrajes <em>La novia</em> (Paula Ortiz), <em>Reset</em> (Alejandro Cortés) y <em>Cariñena, vino del mar</em> (Javier Calvo), cortometrajes y series para Aragón TV, y colaboraciones con compañías como PAI y Teatro Borboleta.',
      ],
      en: [
        'Dancer, choreographer and performing artist from Zaragoza. A graduate of the Zaragoza Municipal Professional Dance Conservatory, he continued his artistic development at the Madrid Higher Conservatory of Dance (CSDMA), specialising in Choreography and Performance.',
        'His view of movement has been broadened through workshops with internationally renowned creators such as <em>Chevi Muraday</em>, <em>Richard Siegal</em>, <em>Sabrina Gargano</em>, <em>Guy Nader</em>, <em>María Campos</em>, <em>Alejandro Moya</em>, <em>La Chula</em> and <em>Fabian Thomé</em>, among others.',
        'As a dancer, highlights include <em>El Cascanueces</em> (LaMov), <em>Don Quijote en Nueva York</em> (Elephant in the Black Box), <em>Cell White</em> (Jean Philippe Dury) and <em>Los Domingos No</em>, winner of the Madroño Award. He also took part in a project for Dom Pérignon choreographed by Sadeck Waff at the Monastery of Santa María la Real de Valdeiglesias. With Huvegrym he has created and performed <em>Cibanal</em>, <em>Pas de Trois</em> and <em>SOÑO</em>, and he has been part of <em>Plastifera</em> by ArtScience Danza.',
        'Beyond contemporary dance, he has solid experience in film and theatre: the feature films <em>La novia</em> (Paula Ortiz), <em>Reset</em> (Alejandro Cortés) and <em>Cariñena, vino del mar</em> (Javier Calvo), short films and series for Aragón TV, and work with companies such as PAI and Teatro Borboleta.',
      ],
    },
    facts: [
      { label: 'origin', value: 'Zaragoza, 2002' },
      { label: 'basedIn', value: 'Madrid' },
      { label: 'company', value: 'Huvegrym' },
    ],
    quote: {
      es: 'Mi enfoque artístico se basa en la fusión del cuerpo, la emoción y la interpretación, buscando siempre nuevos lenguajes escénicos que me permitan crecer y conectar con el público.',
      en: 'My artistic approach is based on the fusion of body, emotion and interpretation, always seeking new scenic languages that allow me to grow and connect with the audience.',
    },
    pieces: ['sono', 'cibanal', 'pas-de-trois'],
    projects: [
      {
        type: { es: 'Danza', en: 'Dance' },
        title: 'Los Domingos No',
        credit: 'Cecilia Vincent',
        award: { es: 'Premio Madroño', en: 'Madroño Award' },
      },
      { type: { es: 'Danza', en: 'Dance' }, title: 'El Cascanueces', credit: 'LaMov', creditUrl: 'https://www.facebook.com/lamovdanza/' },
      { type: { es: 'Danza', en: 'Dance' }, title: 'Don Quijote en Nueva York', credit: 'Elephant in the Black Box' },
      { type: { es: 'Danza', en: 'Dance' }, title: 'Cell White', credit: 'Jean Philippe Dury' },
      {
        type: { es: 'Danza', en: 'Dance' },
        title: 'Dom Pérignon',
        credit: 'Sadeck Waff',
        note: {
          es: 'Monasterio de Santa María la Real de Valdeiglesias',
          en: 'Monastery of Santa María la Real de Valdeiglesias',
        },
      },
      { type: { es: 'Danza', en: 'Dance' }, title: 'Plastifera', credit: 'ArtScience Danza' },
      { type: { es: 'Cine & televisión', en: 'Film & television' }, title: 'La novia', credit: 'Paula Ortiz' },
      { type: { es: 'Cine & televisión', en: 'Film & television' }, title: 'Reset', credit: 'Alejandro Cortés' },
      { type: { es: 'Cine & televisión', en: 'Film & television' }, title: 'Cariñena, vino del mar', credit: 'Javier Calvo' },
      {
        type: { es: 'Cine & televisión', en: 'Film & television' },
        title: 'Aragón TV',
        note: { es: 'Cortometrajes y series', en: 'Short films and series' },
      },
    ],
    schools: [
      {
        name: { es: 'Conservatorio Superior de Danza de Madrid (CSDMA)', en: 'Madrid Higher Conservatory of Dance (CSDMA)' },
        detail: { es: 'Coreografía e Interpretación · Madrid', en: 'Choreography and Performance · Madrid' },
      },
      {
        name: {
          es: 'Conservatorio Profesional Municipal de Danza de Zaragoza',
          en: 'Zaragoza Municipal Professional Dance Conservatory',
        },
        detail: { es: 'Graduado · Zaragoza', en: 'Graduate · Zaragoza' },
      },
    ],
    companies: ['Huvegrym', 'LaMov', 'PAI', 'Teatro Borboleta', 'ArtScience Danza'],
    creatorsTitle: { es: 'Creadores con los que se ha formado', en: 'Creators he has trained with' },
    creators: [
      'Chevi Muraday',
      'Richard Siegal',
      'Sabrina Gargano',
      'Guy Nader',
      'María Campos',
      'Alejandro Moya',
      'La Chula',
      'Fabian Thomé',
    ],
    portrait: {
      src: hugoPortrait,
      alt: { es: 'Retrato en blanco y negro de Hugo Grimalt Arnal', en: 'Black and white portrait of Hugo Grimalt Arnal' },
      credit: photographers.sandrinecosny,
    },
    portraitAlt: {
      src: hugoPortrait2,
      alt: { es: 'Hugo Grimalt Arnal de perfil', en: 'Hugo Grimalt Arnal in profile' },
    },
    gallery: [
      {
        src: hugoEnsayo,
        alt: { es: 'Hugo Grimalt Arnal bailando al aire libre con una silla en alto', en: 'Hugo Grimalt Arnal dancing outdoors holding a chair aloft' },
        credit: photographers.adoras,
      },
      {
        src: hugoEscena,
        alt: { es: 'Hugo Grimalt Arnal en escena junto a otros intérpretes', en: 'Hugo Grimalt Arnal on stage with other performers' },
        credit: photographers.dancingShots,
      },
      {
        src: duoEnsayo,
        alt: { es: 'Hugo y Vega Grimalt en un ensayo en dúo', en: 'Hugo and Vega Grimalt rehearsing a duet' },
        credit: photographers.sandrinecosny,
      },
    ],
    ogImage: '/og/hugo-grimalt-arnal.jpg',
    seo: {
      title: {
        es: 'Hugo Grimalt Arnal | Bailarín y coreógrafo · Huvegrym',
        en: 'Hugo Grimalt Arnal | Dancer and choreographer · Huvegrym',
      },
      description: {
        es: 'Hugo Grimalt Arnal (Zaragoza, 2002) es bailarín y coreógrafo de danza contemporánea en Madrid e integrante de Huvegrym. Trayectoria, formación y proyectos.',
        en: 'Hugo Grimalt Arnal (Zaragoza, 2002) is a contemporary dancer and choreographer based in Madrid and a member of Huvegrym. Career, training and projects.',
      },
    },
  },
  {
    slug: 'vega-grimalt-arnal',
    shortName: 'Vega',
    fullName: 'Vega Grimalt Arnal',
    gender: 'f',
    role: { es: 'Bailarina & coreógrafa', en: 'Dancer & choreographer' },
    jobTitle: { es: 'Bailarina y coreógrafa', en: 'Dancer and choreographer' },
    tagline: {
      es: 'Zaragoza · Madrid · Conservatorio Superior de Danza',
      en: 'Zaragoza · Madrid · Superior Conservatory of Dance',
    },
    headline: { es: ['Honestidad,', 'movimiento & escucha'], en: ['Honesty,', 'movement & listening'] },
    bio: {
      es: [
        'Bailarina y coreógrafa zaragozana, licenciada en Coreografía e Interpretación de Danza Contemporánea por el Conservatorio Superior de Danza de Madrid (CSDMA). Su formación comenzó en el Conservatorio Municipal Profesional de Danza de Zaragoza, donde estudió danza clásica y contemporánea.',
        'A lo largo de su trayectoria se ha formado con artistas como <em>Jorge Crecis</em>, <em>Sharon Fridman</em>, <em>Lucio Baglivo</em>, <em>Paula Sánchez</em>, <em>Mercedes Pedroche</em> y <em>Marko Fonseca</em>, que han influido en su manera de abordar la danza.',
        'Como coreógrafa ha creado e interpretado <em>Pas de Trois</em> y <em>SOÑO</em> con Huvegrym, junto a Hugo Grimalt y Laura L. Muñoz. Ha formado parte del proyecto <em>Anustraka</em> y de <em>Los Domingos No</em>, pieza de Cecilia Vincent galardonada con el Premio Madroño.',
        'Ha participado en proyectos escénicos y audiovisuales como el programa <em>La Posada de las Almas</em> (Aragón TV), actuaciones en directo como <em>El Último Conciertazo</em> en Las Armas (Zaragoza) y experiencias como <em>Danza por el Cambio</em>, que exploraba la danza desde una perspectiva ecológica.',
      ],
      en: [
        'Dancer and choreographer from Zaragoza, with a degree in Contemporary Dance Choreography and Performance from the Madrid Higher Conservatory of Dance (CSDMA). She began her training at the Zaragoza Municipal Professional Dance Conservatory, where she studied classical and contemporary dance.',
        'Throughout her career she has trained with artists such as <em>Jorge Crecis</em>, <em>Sharon Fridman</em>, <em>Lucio Baglivo</em>, <em>Paula Sánchez</em>, <em>Mercedes Pedroche</em> and <em>Marko Fonseca</em>, who have shaped her approach to dance.',
        'As a choreographer she has created and performed <em>Pas de Trois</em> and <em>SOÑO</em> with Huvegrym, together with Hugo Grimalt and Laura L. Muñoz. She has also been part of the <em>Anustraka</em> project and of <em>Los Domingos No</em>, a piece by Cecilia Vincent that won the Madroño Award.',
        'She has taken part in stage and screen projects such as the TV programme <em>La Posada de las Almas</em> (Aragón TV), live performances such as <em>El Último Conciertazo</em> at Las Armas (Zaragoza), and experiences such as <em>Danza por el Cambio</em>, which explored dance from an ecological perspective.',
      ],
    },
    facts: [
      { label: 'origin', value: 'Zaragoza' },
      { label: 'basedIn', value: 'Madrid' },
      { label: 'company', value: 'Huvegrym' },
    ],
    quote: {
      es: 'Veo la danza como una forma de conectar, escuchar y cuestionar. Busco constantemente la honestidad en el movimiento y esos momentos frágiles y poderosos donde algo real se abre paso.',
      en: 'I see dance as a way to connect, listen and question. I constantly seek honesty in movement and those fragile, powerful moments where something real breaks through.',
    },
    pieces: ['sono', 'pas-de-trois'],
    projects: [
      {
        type: { es: 'Danza', en: 'Dance' },
        title: 'Los Domingos No',
        credit: 'Cecilia Vincent',
        award: { es: 'Premio Madroño', en: 'Madroño Award' },
      },
      { type: { es: 'Danza', en: 'Dance' }, title: 'Anustraka' },
      {
        type: { es: 'Danza', en: 'Dance' },
        title: 'Danza por el Cambio',
        note: { es: 'La danza desde una perspectiva ecológica', en: 'Dance from an ecological perspective' },
      },
      {
        type: { es: 'Escena & televisión', en: 'Stage & television' },
        title: 'La Posada de las Almas',
        credit: 'Aragón TV',
      },
      {
        type: { es: 'Escena & televisión', en: 'Stage & television' },
        title: 'El Último Conciertazo',
        credit: 'Las Armas, Zaragoza',
      },
    ],
    schools: [
      {
        name: { es: 'Conservatorio Superior de Danza de Madrid (CSDMA)', en: 'Madrid Higher Conservatory of Dance (CSDMA)' },
        detail: {
          es: 'Licenciada en Coreografía e Interpretación de Danza Contemporánea',
          en: 'Degree in Contemporary Dance Choreography and Performance',
        },
      },
      {
        name: {
          es: 'Conservatorio Municipal Profesional de Danza de Zaragoza',
          en: 'Zaragoza Municipal Professional Dance Conservatory',
        },
        detail: { es: 'Danza clásica y contemporánea', en: 'Classical and contemporary dance' },
      },
    ],
    companies: ['Huvegrym'],
    creatorsTitle: { es: 'Artistas con los que se ha formado', en: 'Artists she has trained with' },
    creators: ['Jorge Crecis', 'Sharon Fridman', 'Lucio Baglivo', 'Paula Sánchez', 'Mercedes Pedroche', 'Marko Fonseca'],
    portrait: {
      src: vegaPortrait,
      alt: { es: 'Retrato en blanco y negro de Vega Grimalt Arnal bailando', en: 'Black and white portrait of Vega Grimalt Arnal dancing' },
      credit: photographers.oscarbarea,
    },
    portraitAlt: {
      src: vegaPortrait2,
      alt: { es: 'Vega Grimalt Arnal sentada en el suelo en un invernadero', en: 'Vega Grimalt Arnal sitting on the floor of a glasshouse' },
    },
    gallery: [
      {
        src: vegaCalle,
        alt: { es: 'Vega Grimalt Arnal bailando un dúo en la calle', en: 'Vega Grimalt Arnal dancing a duet in the street' },
        credit: photographers.adoras,
      },
      {
        src: vegaSolo,
        alt: { es: 'Vega Grimalt Arnal en un solo de danza contemporánea', en: 'Vega Grimalt Arnal in a contemporary dance solo' },
        credit: photographers.oscarbarea,
      },
      {
        src: duoEscena,
        alt: { es: 'Vega Grimalt Arnal en escena junto a otros intérpretes', en: 'Vega Grimalt Arnal on stage with other performers' },
        credit: photographers.danzaVisual,
      },
    ],
    ogImage: '/og/vega-grimalt-arnal.jpg',
    seo: {
      title: {
        es: 'Vega Grimalt Arnal | Bailarina y coreógrafa · Huvegrym',
        en: 'Vega Grimalt Arnal | Dancer and choreographer · Huvegrym',
      },
      description: {
        es: 'Vega Grimalt Arnal es bailarina y coreógrafa de danza contemporánea e integrante de Huvegrym. Trayectoria, formación y obras como SOÑO y Pas de Trois.',
        en: 'Vega Grimalt Arnal is a contemporary dancer and choreographer and a member of Huvegrym. Career, training and works such as SOÑO and Pas de Trois.',
      },
    },
  },
];

export const getArtist = (slug: string) => artists.find((a) => a.slug === slug);
