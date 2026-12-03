import { useEffect, useId, useRef, useState } from 'react'
import { useContent } from '../../i18n/LocaleContext'
import { Icon } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'
import { WhyArt } from './why/WhyArt'

/**
 * Diferenciais — uma LISTA e uma VITRINE.
 *
 * À esquerda, só os sete títulos, com ícone. À direita, a ilustração e a frase
 * do diferencial escolhido — passando o mouse, tocando ou pelo teclado. Uma
 * ilustração por vez, uma frase por vez.
 *
 * POR QUE ASSIM. A versão em mosaico mostrava sete cards com ícone, título,
 * frase e três ilustrações de uma vez: tudo disputava o olho ao mesmo tempo, e a
 * seção lia como propaganda. Na lista, a passada de olho pega os sete títulos
 * em segundos; quem quiser o porquê de um deles aponta para ele.
 *
 * É o padrão de abas (WAI-ARIA tabs): `role="tablist"` vertical, setas e
 * Home/End movem a seleção e só a aba ativa entra na ordem de tabulação. As
 * sete vitrines ficam no HTML, empilhadas na mesma célula do grid — o Google lê
 * todas, a altura não pula ao trocar, e as inativas saem do caminho do teclado
 * e do leitor de tela com `inert`.
 *
 * A ILUSTRAÇÃO SE ANIMA AO SER ESCOLHIDA (why/WhyArt.jsx + src/styles/why.css):
 * o ponteiro do medidor sobe, o resultado de busca sobe para o 1º, o código se
 * escreve… O painel ganha `.is-playing` quando está ativo E a vitrine já
 * entrou na tela — sem a segunda condição, a primeira animação rodaria lá em
 * cima, antes de alguém rolar até aqui. Ela também tem hover próprio: a janela
 * sobe, o desenho aproxima e um brilho atravessa.
 *
 * A cor categórica cicla pelo índice, como no resto da página; as ilustrações
 * em /public/diferenciais seguem a mesma ordem de acento.
 */
const TONES = ['var(--color-cat-1)', 'var(--color-cat-2)', 'var(--color-cat-3)']

export function WhyUs() {
  const { why } = useContent()
  const [active, setActive] = useState(0)
  const baseId = useId()
  const tabs = useRef([])
  const stage = useRef(null)
  const [seen, setSeen] = useState(false)
  const count = why.items.length

  /* A vitrine entrou na tela: a partir daqui, escolher anima. Observa uma vez
     só — depois de vista, cada troca de aba já recomeça a animação. */
  useEffect(() => {
    const node = stage.current
    if (!node || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        io.disconnect()
      },
      { threshold: 0.35 },
    )
    io.observe(node)
    return () => io.disconnect()
  }, [])

  const select = (index, focus = false) => {
    const next = (index + count) % count
    setActive(next)
    if (focus) tabs.current[next]?.focus()
  }

  const onKeyDown = (event) => {
    const moves = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: count - 1 }
    if (!(event.key in moves)) return
    event.preventDefault()
    select(moves[event.key], true)
  }

  return (
    <Section id="diferenciais">
      <SectionHeader title={why.title} subtitle={why.subtitle} align="left" />

      <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* A lista */}
        <Reveal variant="left" className="order-last lg:order-first">
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label={why.title}
            onKeyDown={onKeyDown}
            className="flex h-full flex-col gap-1 rounded-[var(--radius-xl2)] border border-white/8 bg-surface/40 p-2 border-gradient"
          >
            {why.items.map((item, i) => {
              const on = i === active
              return (
                <button
                  key={item.title}
                  ref={(node) => {
                    tabs.current[i] = node
                  }}
                  type="button"
                  role="tab"
                  id={`${baseId}-tab-${i}`}
                  aria-selected={on}
                  aria-controls={`${baseId}-panel-${i}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  onPointerEnter={(event) => event.pointerType === 'mouse' && select(i)}
                  style={{ '--cat': TONES[i % TONES.length] }}
                  className={`group/tab flex w-full flex-1 items-center gap-3.5 rounded-2xl px-3 py-2.5 text-left transition-[background-color,color] duration-300 ${
                    on ? 'bg-[color-mix(in_oklab,var(--cat)_11%,transparent)]' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 transition-[background-color,color,box-shadow] duration-300 ${
                      on
                        ? 'bg-[color-mix(in_oklab,var(--cat)_20%,transparent)] text-[var(--cat)] ring-[color-mix(in_oklab,var(--cat)_45%,transparent)]'
                        : 'bg-white/[0.03] text-faint ring-white/8'
                    }`}
                  >
                    <Icon name={item.icon} size={18} strokeWidth={1.7} />
                  </span>
                  <span
                    className={`flex-1 font-display text-[0.98rem] leading-tight font-bold transition-colors duration-300 ${
                      on ? 'text-ink' : 'text-muted group-hover/tab:text-ink'
                    }`}
                  >
                    {item.title}
                  </span>
                  <Icon
                    name="arrowRight"
                    size={16}
                    aria-hidden="true"
                    className={`shrink-0 text-[var(--cat)] transition-[opacity,transform] duration-300 ease-[var(--ease-out-soft)] ${
                      on ? 'translate-x-0 opacity-100' : '-translate-x-1.5 opacity-0'
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </Reveal>

        {/* A vitrine: as sete empilhadas, só a ativa visível */}
        <Reveal variant="right" delay={80}>
          <div ref={stage} className="grid h-full [&>*]:[grid-area:1/1]">
            {why.items.map((item, i) => {
              const on = i === active
              return (
                <article
                  key={item.title}
                  role="tabpanel"
                  id={`${baseId}-panel-${i}`}
                  aria-labelledby={`${baseId}-tab-${i}`}
                  inert={!on}
                  style={{ '--cat': TONES[i % TONES.length] }}
                  className={`why-panel flex flex-col rounded-[var(--radius-xl2)] border border-white/8 bg-surface/40 p-3 border-gradient sm:p-3.5 ${
                    on ? 'is-active' : ''
                  } ${on && seen ? 'is-playing' : ''}`}
                >
                  <div className="why-shot">
                    {item.art ? (
                      /* decorativa: a ilustração repete o que o título já diz */
                      <WhyArt name={item.art} play={on && seen} />
                    ) : (
                      <span className="grid size-full place-items-center text-[var(--cat)]">
                        <Icon name={item.icon} size={48} strokeWidth={1.3} />
                      </span>
                    )}
                    <span className="why-shine" aria-hidden="true" />
                  </div>

                  <div className="flex items-start gap-3 px-2 pt-5 pb-2 sm:px-3">
                    <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--cat)] shadow-[0_0_12px_var(--cat)]" />
                    <div>
                      <h3 className="text-[clamp(1.2rem,2.2vw,1.45rem)] leading-tight text-ink">{item.title}</h3>
                      <p className="mt-1.5 text-[0.95rem] text-muted">{item.text}</p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
