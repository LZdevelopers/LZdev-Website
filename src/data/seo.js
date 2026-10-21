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
 */
export const pages = [{ path: '/', lastmod: '2026-10-20' }]
