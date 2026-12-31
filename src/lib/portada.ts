import source from '../../prototipos/tres-d.html?raw';
import { profile } from '../data/profile';

export type Lang = 'es' | 'en';

const TITLE = {
  es: 'Deyvids Alvino | Desarrollador Odoo & OWL',
  en: 'Deyvids Alvino | Odoo & OWL Developer',
};
const DESCRIPTION = {
  es: 'Desarrollo Odoo para contabilidad, tesorería y localización peruana. Python, OWL, integraciones y adaptación de módulos entre versiones.',
  en: 'Odoo development for accounting, treasury and Peruvian localization. Python, OWL, integrations and module adaptations across versions.',
};
const IMAGE_ALT = {
  es: 'Deyvids Alvino sobre un mapa de islas, cada una con un proyecto de Odoo',
  en: 'Deyvids Alvino over a map of islands, each one holding an Odoo project',
};

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/**
 * La página vive en prototipos/tres-d.html. Aquí solo se adapta la cabecera y las rutas.
 * Si el origen cambia y un ajuste deja de encajar, la compilación falla en vez de publicar algo incompleto.
 */
export function portada(lang: Lang, baseUrl: string, site?: URL): string {
  const base = baseUrl.replace(/\/$/, '') + '/';
  const paths = { es: base, en: base + 'en/' };
  const absolute = (path: string) => (site ? new URL(path, site).href : path);
  const canonical = site ? absolute(paths[lang]) : undefined;
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: profile.name, jobTitle: 'Odoo & OWL Developer',
    sameAs: [profile.github, profile.linkedin], ...(canonical ? { url: canonical } : {}),
  };
  const head = [
    `<title>${escape(TITLE[lang])}</title>`,
    `<meta name="description" content="${escape(DESCRIPTION[lang])}">`,
    `<link rel="icon" href="${base}favicon.ico?2" sizes="32x32">`,
    `<link rel="icon" href="${base}favicon.svg?2" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png?2">`,
    canonical && `<link rel="canonical" href="${canonical}">`,
    `<link rel="alternate" hreflang="es" href="${absolute(paths.es)}">`,
    `<link rel="alternate" hreflang="en" href="${absolute(paths.en)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${escape(TITLE[lang])}">`,
    `<meta property="og:description" content="${escape(DESCRIPTION[lang])}">`,
    `<meta property="og:locale" content="${lang === 'es' ? 'es_PE' : 'en_US'}">`,
    canonical && `<meta property="og:url" content="${canonical}">`,
    // Las redes piden una dirección absoluta: sin SITE_URL no hay imagen que anunciar.
    ...(site ? [
      `<meta property="og:image" content="${absolute(`${base}compartir-${lang}.jpg`)}">`,
      '<meta property="og:image:type" content="image/jpeg">',
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      `<meta property="og:image:alt" content="${escape(IMAGE_ALT[lang])}">`,
    ] : []),
    `<meta name="twitter:card" content="${site ? 'summary_large_image' : 'summary'}">`,
    `<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`,
  ].filter(Boolean).join('\n');

  let html = source;
  const swap = (find: string | RegExp, value: string) => {
    if (typeof find === 'string' ? !html.includes(find) : !find.test(html)) throw new Error(`portada: no se encontró ${find}`);
    html = html.replace(find, () => value);
  };
  swap('<html lang="es">', `<html lang="${lang}">`);
  swap('<meta name="robots" content="noindex">\n', '');
  swap(/<!-- PROTOTIPO[^]*?-->\n/, '');
  swap(/<title>[^<]*<\/title>/, head);
  // La dirección decide el idioma: / en español y /en/ en inglés; el selector actualiza la dirección.
  swap(/d\.lang=\(q\.get\('lang'\)\|\|g\('idioma'\)\)==='en'\?'en':'es'/, `d.lang='${lang}'`);
  swap('const title=document.title;', `const titles=${JSON.stringify(TITLE)};`);
  swap('document.title=tr(title)', 'document.title=titles[root.lang]');
  swap("save('idioma',b.lang);", `history.replaceState(null,'',${JSON.stringify(paths)}[b.lang]+location.search+location.hash);`);
  swap(/src="odoo\//, `src="${base}odoo/`);
  return html;
}
