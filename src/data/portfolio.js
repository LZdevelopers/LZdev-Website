import portfolio from './portfolio.generated.js'

/**
 * Os projetos da seção "Projetos" num idioma.
 *
 * A lista vem do GitHub (portfolio.generated.js, escrito por
 * `npm run portfolio`): nome, imagem, stack e links são os mesmos nos três
 * idiomas, e só categoria e descrição mudam. Por isso a tradução não mora em
 * site.en.js/site.es.js como o resto do conteúdo — ela vem pronta do
 * portfolio.json de cada repositório. Ver docs/PORTFOLIO.md.
 *
 * @param {'pt' | 'en' | 'es'} locale
 */
export const projectItems = (locale) =>
  portfolio.map(({ category, text, ...project }) => ({
    ...project,
    category: category[locale],
    text: text[locale],
  }))
