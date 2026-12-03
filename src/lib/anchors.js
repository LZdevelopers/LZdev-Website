/**
 * Rolagem até uma âncora da página, feita à mão — e o porquê de não ser o
 * comportamento nativo do link.
 *
 * O menu do celular precisa disso. Ele trava a rolagem do body enquanto está
 * aberto (`overflow: hidden`, senão a página rola atrás do painel). Ao tocar num
 * item, o navegador processa o salto da âncora no MESMO instante do clique —
 * antes de o React fechar o painel e devolver a rolagem. Resultado: o navegador
 * tenta rolar um documento travado, e o menu fecha com a página parada onde
 * estava. É o clássico "o menu do celular não vai para a seção".
 *
 * Aqui a ordem é invertida: o painel fecha primeiro, esperamos dois quadros para
 * a trava sair do body e só então rolamos.
 *
 * `scrollIntoView({ block: 'start' })` respeita `scroll-margin-top`, que é onde
 * mora o desconto da altura da barra fixa (src/styles/index.css). Ou seja: a
 * posição final é a MESMA do clique nativo no desktop — não existem duas contas
 * diferentes de offset para divergirem.
 *
 * O foco vai para a seção porque a rolagem sozinha não move o cursor do teclado:
 * sem isso, quem navega por Tab continuaria no menu, e o próximo Tab voltaria
 * para o topo da página em vez de seguir dentro da seção que acabou de abrir.
 */
import { LOCALES, localizePath, splitLocale } from '../i18n/locales.js'
import { scrollToElement } from './smoothScroll.js'

/**
 * Caminho → id da seção, SEM o prefixo de idioma. É a FONTE ÚNICA das rotas
 * do site: rota nova entra aqui, e só aqui.
 *
 * Todas as rotas de seção servem a MESMA página do idioma, com o canonical
 * apontando para a raiz dele (`/` ou `/en`…): são atalhos de rolagem, não
 * páginas — por isso nenhuma delas entra no sitemap (ver src/data/seo.js).
 *
 * Os caminhos continuam em português também em /en e /es (`/en/projetos`): o
 * id da seção é o mesmo nos três idiomas, e a URL de seção nunca é a que o
 * Google indexa — ela canonicaliza para `/en`.
 */
export const SECTIONS = {
  '/': 'inicio',
  '/servicos': 'servicos',
  '/projetos': 'projetos',
  '/tecnologias': 'tecnologias',
  '/custo-invisivel': 'custo-invisivel',
  '/diferenciais': 'diferenciais',
  '/equipe': 'equipe',
  '/faq': 'faq',
  '/contato': 'contato',
}

/**
 * Todas as rotas publicadas, já com o prefixo de cada idioma:
 * '/', '/servicos', …, '/en', '/en/servicos', …, '/es', '/es/servicos', …
 *
 * O prerender (scripts/prerender.mjs) cria uma cópia do HTML do idioma para
 * cada caminho daqui, e o `npm run check` confere que todo link interno cai num
 * deles e que cada id existe na página.
 */
export const ROUTES = Object.fromEntries(
  LOCALES.flatMap(({ code }) => Object.entries(SECTIONS).map(([path, id]) => [localizePath(path, code), id]))
)

/** Idioma de uma rota: `routeLocale('/en/faq')` → 'en'. */
export const routeLocale = (pathname) => splitLocale(normalizePathname(pathname)).locale

const normalizePathname = (pathname) => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname)

export function isSiteRoute(pathname) {
  return Object.hasOwn(ROUTES, normalizePathname(pathname))
}

/** Navega pelas seções sem expor âncoras na URL. */
export function scrollToAnchor(pathname, { updateHistory = true, focus = true, behavior } = {}) {
  const route = normalizePathname(pathname)
  const target = document.getElementById(ROUTES[route])
  if (!target) return

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // com a rolagem suave ligada (src/lib/smoothScroll.js), a viagem é a do Lenis
  scrollToElement(target, { behavior: behavior || (reduce ? 'auto' : 'smooth'), block: 'start' })

  // `-1` = focável por script, nunca por Tab. `preventScroll` para o foco não
  // desfazer a rolagem suave que acabou de começar.
  if (focus) {
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }

  // A URL passa a valer para compartilhar e para o botão voltar, como no link
  // nativo. `pushState` (e não `replaceState`) preserva o histórico.
  if (updateHistory && window.location.pathname !== route) {
    window.history.pushState(null, '', route)
  }
}

/** Espera dois quadros — o suficiente para o React soltar a trava do body. */
export function afterTwoFrames(callback) {
  requestAnimationFrame(() => requestAnimationFrame(callback))
}
