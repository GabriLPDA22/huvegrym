/** Fotógrafos acreditados (Instagram). */
export const photographers = {
  sandrinecosny: { handle: '@sandrinecosny', url: 'https://instagram.com/sandrinecosny' },
  oscarbarea: { handle: '@oscarbarea_foto', url: 'https://instagram.com/oscarbarea_foto' },
  kyesoluan: { handle: '@kyesoluan', url: 'https://www.instagram.com/kyesoluan/' },
  adoras: { handle: '@ado_ra_s', url: 'https://instagram.com/ado_ra_s' },
  dancingShots: { handle: '@dancing_shots', url: 'https://instagram.com/dancing_shots' },
  danzaVisual: { handle: '@danza_visual', url: 'https://instagram.com/danza_visual' },
  /** Vídeo y fotografía de SOÑO (sin enlace de momento) */
  carlosGrimalt: { handle: 'Carlos Grimalt' },
} as const;

export interface Credit {
  handle: string;
  /** Instagram u otra web; sin url se muestra solo el nombre */
  url?: string;
}
