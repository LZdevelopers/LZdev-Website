/**
 * Fonte única de verdade dos metadados do site.
 *
 * Tudo que depende do DOMÍNIO sai de `SITE_URL` — canonical, Open Graph,
 * sitemap, robots e JSON-LD. Trocar de domínio é editar UMA linha aqui e
 * rodar `npm run seo`, que reescreve as tags de index.html e os arquivos
 * estáticos de public/ a partir deste arquivo.
 *
 * ⚠️  Não existe cópia deste endereço em nenhum outro arquivo-fonte. Se você
 *     encontrar o domínio escrito à mão em algum lugar, é bug.
 */
import { localeByCode, localizePath } from '../i18n/locales.js'

/**
 * Domínio final, SEM barra no fim. Confirmado pela LZdev em 18/08/2026.
 *
 * ⚠️  Este endereço precisa responder 200 — e não redirecionar. Em 20/10/2026 a
 *     Vercel estava configurada ao contrário (lzdev.com.br → 308 →
 *     www.lzdev.com.br), o que deixa canonical, sitemap e robots apontando para
 *     uma URL que redireciona. A correção é no painel da Vercel, não aqui: ver
 *     docs/SEO-PRODUCAO.md. `npm run check:prod` acusa o problema enquanto ele
 *     existir.
 */
export const SITE_URL = 'https://lzdev.com.br'

/** URL absoluta de um caminho do site. `absolute('/')` → a home. */
export const absolute = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`

export const site = {
  name: 'LZdev',
  /**
   * Outras grafias do nome, para o "nome do site" que o Google mostra acima do
   * resultado (dados estruturados `WebSite.alternateName`). Só variação de
   * escrita da própria marca — nunca um termo de busca disfarçado de nome.
   * Maiúsculas não contam como variação: a busca não diferencia "LZDEV" de
   * "LZdev".
   */
  alternateName: ['LZ Dev'],
  /** Idioma da página — usado no <html lang> e no og:locale. */
  lang: 'pt-BR',
  locale: 'pt_BR',

  /**
   * Title da home. Regra: o QUE fazemos antes do nome da marca, porque é a
   * primeira metade que aparece inteira no resultado de busca.
   * Até 60 caracteres para o Google não cortar.
   */
  title: 'Desenvolvimento de Sites e Sistemas Web | LZdev',

  /**
   * Description: o que o visitante encontra na página, em linguagem de gente.
   * Até ~160 caracteres. Nenhuma palavra-chave repetida de propósito — o texto
   * existe para ser lido no resultado de busca, não para o robô contar termos.
   */
  description:
    'A LZdev desenvolve landing pages, sites institucionais e sistemas web sob medida. Proposta com escopo fechado e atendimento remoto em todo o Brasil.',

  /** Título e texto do cartão de compartilhamento (WhatsApp, LinkedIn, Discord). */
  ogTitle: 'LZdev — Sites e sistemas web sob medida',
  ogDescription:
    'Landing pages, sites institucionais e sistemas de gestão feitos do zero para a sua operação. Você fala direto com quem escreve o código.',

  /**
   * Imagem de compartilhamento: 1200x630 (a proporção que o Facebook, o
   * LinkedIn e o WhatsApp recortam sem cortar nada). Gerada por
   * `npm run og` a partir da arte da marca — ver scripts/generate-og.mjs.
   */
  ogImage: {
    path: '/og-cover.png',
    width: 1200,
    height: 630,
    type: 'image/png',
    alt: 'LZdev — desenvolvimento de sites e sistemas web sob medida',
  },

  /** Cor da barra do navegador no mobile — o mesmo preto do fundo do site. */
  themeColor: '#000000',
}

/**
 * Os mesmos textos de busca e de compartilhamento nos outros idiomas (ver
 * src/i18n/locales.js). As regras de cima valem igual: title até 60
 * caracteres, description até ~160, o QUE fazemos antes da marca.
 *
 * O português não se repete aqui: ele é o `site` acima. A imagem também não —
 * a capa (og-cover.png) não tem texto, então serve aos três idiomas.
 */
export const localized = {
  en: {
    title: 'Website and Web System Development | LZdev',
    description:
      'LZdev builds landing pages, business websites and custom web systems. Fixed-scope proposals and remote service across Brazil.',
    ogTitle: 'LZdev — Custom websites and web systems',
    ogDescription:
      'Landing pages, business websites and management systems built from scratch for your operation. You talk directly to the people who write the code.',
    ogImageAlt: 'LZdev — custom website and web system development',
  },
  es: {
    title: 'Desarrollo de Sitios y Sistemas Web | LZdev',
    description:
      'LZdev desarrolla landing pages, sitios web corporativos y sistemas web a la medida. Propuesta con alcance cerrado y atención remota en todo Brasil.',
    ogTitle: 'LZdev — Sitios y sistemas web a la medida',
    ogDescription:
      'Landing pages, sitios web corporativos y sistemas de gestión hechos desde cero para tu operación. Hablas directo con quien escribe el código.',
    ogImageAlt: 'LZdev — desarrollo de sitios y sistemas web a la medida',
  },
}

/**
 * Os metadados de UM idioma, já resolvidos: o `site` português sobreposto
 * pela tradução, mais o idioma e o caminho da página.
 *   pageMeta('en') → { title: 'Website and…', lang: 'en', path: '/en', … }
 */
export function pageMeta(code) {
  const locale = localeByCode[code]
  const text = localized[code] ?? {}
  return {
    ...site,
    ...text,
    ogImage: { ...site.ogImage, alt: text.ogImageAlt ?? site.ogImage.alt },
    code,
    lang: locale.lang,
    locale: locale.ogLocale,
    path: localizePath('/', code),
  }
}

/**
 * Verificação do Google Search Console.
 *
 * Deixe em `null` até ter o valor REAL. Em Search Console → Adicionar
 * propriedade → prefixo de URL → "Tag HTML", copie apenas o conteúdo do
 * atributo `content` e cole aqui entre aspas. Depois rode `npm run seo`.
 *
 * Nunca preencha com um valor inventado: uma tag de verificação falsa não
 * valida a propriedade e só polui o <head>.
 */
export const googleSiteVerification = null

/**
 * As páginas que existem de verdade e devem ser indexadas — a base do
 * sitemap.xml. Hoje o site é UMA página: as seções são âncoras dela, e âncora
 * não é URL (o Google indexa a página, não o `#projetos`).
 *
 * `changefreq` e `priority` ficam de fora de propósito: o Google ignora os dois
 * desde 2023, e sitemap com campo ignorado é só arquivo maior.
 *
 * `lastmod` é a data da última mudança de CONTEÚDO da página (AAAA-MM-DD), não
 * a do último build. O Google só usa o campo enquanto ele for confiável: data
 * que muda a cada deploy sem o texto mudar ensina o robô a ignorá-la. Mudou
 * src/data/site.js? Atualize aqui — o `npm run check` avisa quando esquecer.
 *
 * As rotas de seção (/servicos, /projetos, …) NÃO entram: servem a mesma página
 * com canonical para a raiz, e URL não canônica no sitemap é sinal contraditório.
 *
 * Uma página por IDIOMA (02/12/2026): `/`, `/en` e `/es` são páginas de
 * verdade, cada uma com canonical para si mesma — e por isso as três entram.
 * Mudou src/data/site.en.js ou site.es.js? Atualize o lastmod da versão.
 */
export const pages = [
  { path: '/', lastmod: '2026-12-02' },
  { path: '/en', lastmod: '2026-12-02' },
  { path: '/es', lastmod: '2026-12-02' },
]
