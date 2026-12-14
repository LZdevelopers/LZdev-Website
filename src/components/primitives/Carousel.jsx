import { useCallback, useEffect, useRef, useState } from 'react'
import { fill, useContent } from '../../i18n/LocaleContext'
import { Icon } from './Icon'

/**
 * Carrossel de um item por vez.
 *
 * Substitui as grades de 2 e 3 colunas de Projetos e Diferenciais: com um card
 * só na tela cada item ganha o espaço para mostrar detalhe de verdade, e a
 * seção inteira passa a ocupar a altura de UM card em vez da soma de todos.
 *
 * A rolagem é NATIVA (`overflow-x` + `scroll-snap`), não um `transform`
 * controlado por estado. Isso entrega de graça o swipe no celular, o gesto
 * horizontal do trackpad e o arrasto da barra — e as setas viram apenas mais
 * uma forma de chegar ao mesmo lugar, em vez da única. O índice ativo é lido da
 * posição de rolagem (num rAF), então as bolinhas acompanham qualquer uma
 * dessas formas.
 *
 * O SLIDE OCUPA A LARGURA TODA, em qualquer tela: o card é exatamente o mesmo
 * de quando a seção tinha um item só. Já houve uma "prévia" do card seguinte
 * (slide mais estreito que a trilha, vizinho esmaecido), mas ela encolhia o
 * card em foco e deixava um pedaço de outro cortado na lateral.
 *
 * O QUE DIZ QUE EXISTE MAIS COISA AO LADO é a barra de baixo, centralizada:
 *
 *   · BOLINHAS · uma por item, logo abaixo do card, em todas as telas: dizem
 *     quantos itens existem e em qual o visitante está, e cada uma é um atalho
 *     direto para o seu item.
 *   · SETAS · anterior e próximo, lado a lado, abaixo das bolinhas. Enquanto
 *     ninguém tocou no carrossel, a seta "próximo" recebe destaque e um
 *     empurrãozinho de 3px; na primeira interação — clique, tecla, swipe ou
 *     arrasto — o destaque some.
 *
 * Teclado: ← e → navegam quando o foco está dentro do carrossel; o conteúdo de
 * cada slide continua tabulável na ordem natural.
 *
 * @param {object} props
 * @param {Array} props.items
 * @param {string} props.label Nome do carrossel para leitor de tela.
 * @param {(item: any, i: number) => React.ReactNode} props.renderSlide
 * @param {(item: any, i: number) => string} props.slideKey
 */
export function Carousel({
  items,
  label,
  renderSlide,
  slideKey,
  className = '',
}) {
  const trackRef = useRef(null)
  const [index, setIndex] = useState(0)
  // Só o PRIMEIRO contato importa: é ele que apaga o destaque da seta
  // "próximo". Depois disso o visitante já sabe que a trilha rola, e insistir
  // viraria ruído.
  const [interacted, setInteracted] = useState(false)
  const total = items.length
  const { ui } = useContent()
  const copy = ui.carousel

  const goTo = useCallback(
    (target) => {
      const track = trackRef.current
      if (!track) return
      const slide = track.children[Math.max(0, Math.min(target, total - 1))]
      if (!slide) return
      setInteracted(true)
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      // Alvo CENTRALIZADO, a mesma conta que o `snap-center` faz: se a borda do
      // slide e a da trilha divergirem por um pixel de arredondamento, o
      // navegador não corrige a posição depois do scroll (sem "pulinho").
      const centered = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2
      track.scrollTo({ left: Math.max(0, centered), behavior: smooth ? 'smooth' : 'auto' })
    },
    [total]
  )

  // Índice ativo = slide cujo centro está mais perto do centro da janela de
  // rolagem. Comparar centros (e não bordas) acerta também no meio de um swipe.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    let frame = 0
    const read = () => {
      frame = 0
      const center = track.scrollLeft + track.clientWidth / 2
      let nearest = 0
      let best = Infinity
      for (let i = 0; i < track.children.length; i += 1) {
        const child = track.children[i]
        const distance = Math.abs(child.offsetLeft + child.offsetWidth / 2 - center)
        if (distance < best) {
          best = distance
          nearest = i
        }
      }
      setIndex(nearest)
    }

    const onScroll = () => {
      // Swipe e arrasto da barra não passam por `goTo`, e são interação como
      // qualquer outra — o destaque tem de sumir neles também.
      setInteracted(true)
      if (!frame) frame = requestAnimationFrame(read)
    }

    read()
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [total])

  const onKeyDown = (event) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    goTo(index + (event.key === 'ArrowRight' ? 1 : -1))
  }

  /* Um item só não é carrossel: sem setas que não vão a lugar nenhum e sem
     uma bolinha solitária. (Os hooks acima rodam igual — o efeito sai cedo sem
     a trilha.) */
  if (total <= 1) return <div className={className}>{total ? renderSlide(items[0], 0) : null}</div>

  const atStart = index === 0
  const atEnd = index === total - 1

  return (
    <div
      role="group"
      aria-roledescription={copy.role}
      aria-label={label}
      onKeyDown={onKeyDown}
      className={`relative ${className}`}
    >
      {/* `-mx-0.5` + `px-0.5` no slide: a trilha recorta tudo o que passa da
          sua caixa (`overflow-x` corta os dois eixos), e os 2px de folga
          devolvem a borda do card sem mudar a largura dele na tela. */}
      <div
        ref={trackRef}
        className="no-scrollbar -mx-0.5 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {items.map((item, i) => (
          <div
            key={slideKey(item, i)}
            role="group"
            aria-roledescription={copy.slide}
            aria-label={fill(copy.position, { n: i + 1, total })}
            className="w-full shrink-0 snap-center px-0.5"
          >
            {renderSlide(item, i)}
          </div>
        ))}
      </div>

      {/* Barra de controle ABAIXO do card, e não sobreposta: num card grande as
          setas laterais cobririam justamente o conteúdo que o carrossel existe
          para mostrar. Bolinhas primeiro, setas logo abaixo delas, tudo centralizado. */}
      <div className="mt-5 flex flex-col items-center gap-2">
        {/* Bolinhas. O PONTO continua com 8px, mas a área clicável é o botão
            inteiro (28px de altura com o padding): um alvo de 8px é impossível
            de acertar com o dedo (o mínimo confortável da WCAG é 24px). */}
        <ul className="flex flex-wrap items-center justify-center">
          {items.map((item, i) => (
            <li key={slideKey(item, i)}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={fill(copy.goTo, { n: i + 1, total })}
                aria-current={i === index}
                className="group grid size-7 place-items-center"
              >
                <span
                  aria-hidden="true"
                  className={`block size-2 rounded-full transition-[background-color,transform] duration-400 ease-[var(--ease-out-soft)] ${
                    i === index ? 'scale-125 bg-ink' : 'bg-white/25 group-hover:bg-white/50'
                  }`}
                />
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <CarouselButton
            direction="prev"
            disabled={atStart}
            onClick={() => goTo(index - 1)}
            label={copy.prev}
          />
          <CarouselButton
            direction="next"
            disabled={atEnd}
            onClick={() => goTo(index + 1)}
            label={copy.next}
            /* O destaque extra existe até o primeiro contato — depois disso as
               duas setas voltam a pesar igual. */
            emphasis={!interacted && !atEnd}
          />
        </div>

        {/* Sem contador visível, o ANÚNCIO fica: sem ele, as setas viram dois
            botões sem nenhum retorno audível para quem navega por leitor de
            tela. */}
        <p className="sr-only" aria-live="polite">
          {fill(copy.status, { n: index + 1, total })}
        </p>
      </div>
    </div>
  )
}

/* O ÍNDICE NOMEADO foi removido daqui.
 *
 * Era uma fileira de pastilhas acima da trilha — "01 Kimori Korean Food",
 * "02 Horário de Brasília", "03 Tio Preto Barbearia"… —, uma por item, com o
 * número de ordem em destaque. A intenção era boa (mostrar o que existe fora da
 * tela antes de rolar), mas o resultado eram duas listas do mesmo conteúdo na
 * mesma seção, e a numeração dava a entender que os projetos seguem uma ordem
 * que eles não seguem.
 *
 * O que continua dizendo que há mais coisa ao lado: as BOLINHAS e as SETAS,
 * centralizadas abaixo do card. Nenhum dos dois é numerado.
 */

/**
 * Seta de navegação do carrossel.
 *
 * O botão é a 44px (o alvo mínimo confortável para o dedo), com borda e fundo
 * mais claros que o padrão dos controles secundários do site: numa página em que
 * a rolagem lateral é a única forma de ver o resto do conteúdo, a seta não pode
 * ser o elemento mais discreto da seção. `emphasis` sobe um degrau — halo
 * externo e a seta com o empurrãozinho — e é usado só na direção que leva ao
 * conteúdo ainda não visto, enquanto o visitante não interagiu.
 */
function CarouselButton({ direction, disabled, onClick, label, emphasis = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`group grid size-11 place-items-center rounded-full border text-ink transition-[background-color,border-color,box-shadow,transform,opacity] duration-300 ease-[var(--ease-out-soft)] hover:border-brand/50 hover:bg-white/14 active:scale-95 disabled:pointer-events-none disabled:opacity-25 desktop:hover:scale-110 ${
        emphasis
          ? 'border-white/40 bg-white/12 shadow-[0_0_0_4px_rgb(255_255_255/0.05)]'
          : 'border-white/20 bg-white/[0.06]'
      }`}
    >
      <Icon
        name={direction === 'next' ? 'arrowRight' : 'arrowLeft'}
        size={18}
        className={`transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:animate-none ${
          direction === 'next' ? 'group-hover:translate-x-0.5' : 'group-hover:-translate-x-0.5'
        } ${emphasis ? 'animate-nudge-x' : ''}`}
      />
    </button>
  )
}
