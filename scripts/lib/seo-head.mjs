/**
 * O bloco de SEO do <head> — title, description, canonical, hreflang, Open
 * Graph e X — de UM idioma.
 *
 * Dois usuários, a mesma função:
 *   · scripts/generate-seo.mjs escreve a versão PORTUGUESA no index.html do
 *     código-fonte (é ela que o `npm run dev` serve);
 *   · scripts/prerender.mjs troca o bloco pela versão INGLESA e ESPANHOLA ao
 *     gerar dist/en e dist/es.
 * Um template só garante que as três páginas tenham exatamente as mesmas tags,
 * mudando apenas o texto e os endereços.
 *
 * O bloco vive entre os marcadores SEO_START e SEO_END. O Vite preserva os
 * comentários do index.html no build, e é por eles que o prerender encontra o
 * que substituir.
 */
import { LOCALES, localizePath } from '../../src/i18n/locales.js'
import { absolute, googleSiteVerification, pageMeta } from '../../src/data/seo.js'

export const SEO_START = '<!-- SEO:START'
export const SEO_END = '<!-- SEO:END -->'

/** Escapa o que vai dentro de um atributo HTML/XML. */
export const esc = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * `hreflang`: cada versão aponta para TODAS, inclusive para si mesma — o
 * Google ignora o par quando a volta não existe. `x-default` é a raiz em
 * português: o destino de quem fala uma língua que o site não tem.
 */
export const alternates = () => [
  ...LOCALES.map((locale) => ({ hreflang: locale.lang, href: absolute(localizePath('/', locale.code)) })),
  { hreflang: 'x-default', href: absolute('/') },
]

export function buildHead(code) {
  const meta = pageMeta(code)
  const url = absolute(meta.path)
  const ogImage = absolute(meta.ogImage.path)
  const others = LOCALES.filter((locale) => locale.code !== code)

  return `${SEO_START} — bloco GERADO a partir de src/data/seo.js por \`npm run seo\`,
         que o \`npm run build\` executa antes de qualquer coisa. Editar aqui
         funciona até o próximo build, e aí a alteração desaparece sem aviso:
         o domínio, o title, a description e o Open Graph moram no seo.js. -->
    <title>${esc(meta.title)}</title>
    <meta
      name="description"
      content="${esc(meta.description)}"
    />
    <meta name="author" content="${esc(meta.name)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="theme-color" content="${esc(meta.themeColor)}" />
    <meta name="apple-mobile-web-app-title" content="${esc(meta.name)}" />
    <link rel="canonical" href="${esc(url)}" />
    <link rel="manifest" href="/site.webmanifest" />

    <!-- Versões da página em outros idiomas (ver src/i18n/locales.js) -->
${alternates()
  .map((alt) => `    <link rel="alternate" hreflang="${esc(alt.hreflang)}" href="${esc(alt.href)}" />`)
  .join('\n')}

    <!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="${esc(meta.locale)}" />
${others.map((locale) => `    <meta property="og:locale:alternate" content="${esc(locale.ogLocale)}" />`).join('\n')}
    <meta property="og:site_name" content="${esc(meta.name)}" />
    <meta property="og:url" content="${esc(url)}" />
    <meta property="og:title" content="${esc(meta.ogTitle)}" />
    <meta
      property="og:description"
      content="${esc(meta.ogDescription)}"
    />
    <meta property="og:image" content="${esc(ogImage)}" />
    <meta property="og:image:type" content="${esc(meta.ogImage.type)}" />
    <meta property="og:image:width" content="${meta.ogImage.width}" />
    <meta property="og:image:height" content="${meta.ogImage.height}" />
    <meta
      property="og:image:alt"
      content="${esc(meta.ogImage.alt)}"
    />

    <!-- X / Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(meta.ogTitle)}" />
    <meta
      name="twitter:description"
      content="${esc(meta.ogDescription)}"
    />
    <meta name="twitter:image" content="${esc(ogImage)}" />
    <meta
      name="twitter:image:alt"
      content="${esc(meta.ogImage.alt)}"
    />
${
  googleSiteVerification
    ? `
    <!-- Verificação da propriedade no Google Search Console -->
    <meta name="google-site-verification" content="${esc(googleSiteVerification)}" />`
    : `
    <!-- Google Search Console: a tag de verificação entra aqui automaticamente
         quando \`googleSiteVerification\` deixar de ser null em src/data/seo.js.
         Nunca preencha com um valor inventado — uma tag falsa não valida nada. -->`
}
    ${SEO_END}`
}

/** Troca o bloco SEO de um documento HTML pelo do idioma pedido. */
export function replaceHead(html, code) {
  const from = html.indexOf(SEO_START)
  const to = html.indexOf(SEO_END)
  if (from === -1 || to === -1) {
    throw new Error(`o HTML perdeu os marcadores ${SEO_START} ... ${SEO_END} — sem eles não há onde escrever`)
  }
  return `${html.slice(0, from)}${buildHead(code)}${html.slice(to + SEO_END.length)}`
}
