/**
 * ROLAGEM SUAVE — o Lenis assume a roda do mouse e o trackpad.
 *
 * A rolagem nativa da roda anda em degraus (um "dente" = um salto de ~100px),
 * e é isso que deixa a descida da página com cara de tranco. O Lenis
 * interpola a posição a cada quadro: o mesmo gesto vira um deslizar contínuo,
 * o "clean" dos sites de agência. Custa ~4 kB comprimidos.
 *
 * O que ele NÃO muda:
 *   · Toque (celular e tablet): a rolagem nativa do sistema já é suave e tem
 *     a física que o dedo espera. `syncTouch` fica desligado.
 *   · Teclado, barra de rolagem, Ctrl+F: continuam nativos.
 *   · A posição continua sendo a do `window`: `scrollY`, eventos de `scroll`,
 *     IntersectionObserver e `position: sticky` funcionam como antes.
 *
 * Com movimento reduzido, nada disso liga: a rolagem é a nativa.
 *
 * As âncoras do site (src/lib/anchors.js) passam por `scrollToElement`, que
 * usa o Lenis quando ele existe — senão os dois brigariam pela mesma rolagem.
 */
import Lenis from 'lenis'

let lenis = null

export function startSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  // só onde existe roda/trackpad: em tela de toque puro não há o que suavizar
  if (!window.matchMedia('(pointer: fine)').matches) return null

  lenis = new Lenis({
    autoRaf: true,
    lerp: 0.1, // quanto da distância restante anda a cada quadro: 0.1 = macio sem ficar "boiando"
    wheelMultiplier: 1,
    smoothWheel: true,
    syncTouch: false,
    // caixas com rolagem própria (menu, listas) rolam por dentro, não a página
    allowNestedScroll: true,
  })

  /* O menu do celular trava a rolagem pondo `overflow: hidden` no <body>.
     O Lenis rola o documento por script, e script passa por cima dessa trava —
     então ele também para enquanto ela estiver lá. */
  const syncLock = () => {
    if (document.body.style.overflow === 'hidden') lenis.stop()
    else lenis.start()
  }
  new MutationObserver(syncLock).observe(document.body, { attributes: true, attributeFilter: ['style'] })

  return lenis
}

/**
 * Rola até um elemento respeitando o `scroll-margin-top` dele (o desconto da
 * barra fixa, src/styles/index.css). Com o Lenis, a viagem é a dele; sem ele,
 * `scrollIntoView` nativo.
 */
export function scrollToElement(target, { behavior = 'smooth', block = 'start' } = {}) {
  if (!lenis) {
    target.scrollIntoView({ behavior, block })
    return
  }
  // o Lenis já desconta o scroll-margin-top do alvo sozinho
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0
  const offset = block === 'center' ? margin - (window.innerHeight - target.getBoundingClientRect().height) / 2 : 0
  if (behavior === 'smooth') lenis.scrollTo(target, { offset, duration: 1.1, easing: (t) => 1 - (1 - t) ** 4, force: true })
  else lenis.scrollTo(target, { offset, immediate: true, force: true })
}
