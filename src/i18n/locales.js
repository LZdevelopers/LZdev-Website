/**
 * Os idiomas do site e a regra de URL de cada um.
 *
 * O português é o idioma da RAIZ (`/`, `/servicos`…) e os outros dois moram
 * num prefixo (`/en`, `/es/projetos`…). Cada idioma é uma página própria,
 * pré-renderizada no build, com title, description, canonical e `<html lang>`
 * dela — e as três se apontam umas para as outras por `hreflang`. É isso que
 * deixa o Google indexar as três versões e mostrar a certa para cada pessoa.
 *
 * Por que NÃO trocar o idioma só no navegador, sem mudar a URL: o robô não
 * clica em seletor de idioma. Uma tradução que só existe depois de um clique
 * não existe para a busca, para o WhatsApp nem para o LinkedIn.
 *
 * Por que NÃO redirecionar pelo idioma do navegador: o Googlebot rastreia a
 * partir dos EUA, sem `Accept-Language`. Um redirecionamento automático o
 * mandaria sempre para a versão em inglês, e a raiz em português sumiria do
 * índice. Quem escolhe o idioma é a pessoa, pelo seletor do header.
 *
 * Arquivo em JavaScript puro (sem JSX): o prerender e o `npm run check`, que
 * rodam no Node, importam daqui.
 */

/**
 * `lang`     · atributo `<html lang>` e código do `hreflang` (BCP 47).
 * `ogLocale` · formato do Open Graph (idioma_PAÍS). Espanhol como `es_LA`: o
 *              público é a América Latina, e o Facebook trata as duas variantes
 *              como públicos distintos.
 * `prefix`   · início das URLs do idioma. Vazio = raiz.
 * `short`    · o que o botão do seletor mostra fechado.
 * `name`     · o nome do idioma NA PRÓPRIA LÍNGUA — quem não lê português
 *              precisa reconhecer "English" sem saber o que é "Inglês".
 */
export const LOCALES = [
  { code: 'pt', lang: 'pt-BR', ogLocale: 'pt_BR', prefix: '', short: 'PT', name: 'Português' },
  { code: 'en', lang: 'en', ogLocale: 'en_US', prefix: '/en', short: 'EN', name: 'English' },
  { code: 'es', lang: 'es', ogLocale: 'es_LA', prefix: '/es', short: 'ES', name: 'Español' },
]

export const DEFAULT_LOCALE = 'pt'

export const localeByCode = Object.fromEntries(LOCALES.map((locale) => [locale.code, locale]))

/**
 * Caminho completo → idioma + caminho sem o prefixo.
 *   '/en/projetos' → { locale: 'en', path: '/projetos' }
 *   '/es'          → { locale: 'es', path: '/' }
 *   '/servicos'    → { locale: 'pt', path: '/servicos' }
 */
export function splitLocale(pathname) {
  for (const { code, prefix } of LOCALES) {
    if (!prefix) continue
    if (pathname === prefix || pathname === `${prefix}/`) return { locale: code, path: '/' }
    if (pathname.startsWith(`${prefix}/`)) return { locale: code, path: pathname.slice(prefix.length) }
  }
  return { locale: DEFAULT_LOCALE, path: pathname }
}

/**
 * Caminho sem prefixo → o mesmo caminho no idioma pedido.
 *   localizePath('/', 'en')        → '/en'   (sem barra no fim: vercel.json
 *                                             usa trailingSlash: false)
 *   localizePath('/contato', 'es') → '/es/contato'
 *   localizePath('/contato', 'pt') → '/contato'
 */
export function localizePath(path, code) {
  const prefix = localeByCode[code]?.prefix ?? ''
  if (!prefix) return path
  return path === '/' ? prefix : `${prefix}${path}`
}
