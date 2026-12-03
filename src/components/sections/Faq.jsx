import { Fragment, useId, useMemo, useState } from 'react'
import { useContent, useLocalePath } from '../../i18n/LocaleContext'
import { Button } from '../primitives/Button'
import { Icon } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'

/**
 * FAQ — as dúvidas como uma CONVERSA.
 *
 *   · À esquerda (fixa no desktop): título, a BUSCA e o cartão "fale com quem
 *     desenvolve", com as iniciais do time.
 *   · À direita: as perguntas. Cada uma tem ícone e assunto; aberta, a
 *     resposta chega como mensagem da LZdev — primeiro o "digitando…", depois
 *     o balão. É o mesmo tom do resto da página: você fala direto com quem
 *     escreve o código.
 *
 * A BUSCA filtra por pergunta, resposta e assunto, sem acento e sem
 * maiúscula ("orcamento" acha "Orçamento"), e marca o termo no texto. Se a
 * pergunta aberta sai do filtro, a primeira que sobrou abre no lugar. Sem
 * resultado, a seção oferece perguntar direto — que é o próximo passo que ela
 * quer de qualquer jeito.
 *
 * SEO E SEM JAVASCRIPT. Todas as respostas estão no HTML (a fechada só tem
 * altura zero), na mesma redação do FAQPage do StructuredData. Sem JavaScript
 * a busca não filtra, e a primeira pergunta vem aberta.
 *
 * O acordeão é o de antes: botão com aria-expanded/aria-controls, um item
 * aberto por vez, altura animada por grid-template-rows. O "digitando…" é só
 * CSS (src/styles/faq.css) e some com movimento reduzido.
 */

/** Minúsculas e sem acento, LETRA A LETRA: o índice no texto normalizado é o mesmo do original. */
const fold = (text) =>
  Array.from(text, (c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().charAt(0) || c).join('')

/** O texto com cada ocorrência do termo dentro de <mark>. */
function Highlight({ text, term }) {
  if (!term) return text
  const haystack = fold(text)
  const parts = []
  let from = 0
  let at = haystack.indexOf(term)
  while (at !== -1) {
    if (at > from) parts.push(text.slice(from, at))
    parts.push(<mark key={at}>{text.slice(at, at + term.length)}</mark>)
    from = at + term.length
    at = haystack.indexOf(term, from)
  }
  if (from < text.length) parts.push(text.slice(from))
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>)
}

/** Brilho que segue o mouse dentro do cartão. */
const followPointer = (event) => {
  if (event.pointerType !== 'mouse') return
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
  event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
}

export function Faq() {
  const { faq, team } = useContent()
  const to = useLocalePath()
  const baseId = useId()
  const [openIndex, setOpenIndex] = useState(0)
  const [query, setQuery] = useState('')

  const term = fold(query.trim())
  const matches = useMemo(
    () =>
      faq.items.map((item) => !term || fold(`${item.q} ${item.a} ${item.tag ?? ''}`).includes(term)),
    [faq.items, term],
  )
  const visible = matches.filter(Boolean).length
  // a aberta saiu do filtro: abre a primeira que sobrou
  const open = term && !matches[openIndex] ? matches.indexOf(true) : openIndex

  return (
    <Section id="faq">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:gap-14">
        {/* — coluna fixa: título, busca e contato — */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeader title={faq.title} subtitle={faq.subtitle} align="left" />

          <Reveal delay={200}>
            <div className="mt-8">
              <label htmlFor={`${baseId}-search`} className="sr-only">
                {faq.search.label}
              </label>
              <div className="faq-search group relative">
                <Icon
                  name="search"
                  size={18}
                  className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-faint transition-colors group-focus-within:text-ink"
                />
                <input
                  id={`${baseId}-search`}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={faq.search.placeholder}
                  autoComplete="off"
                  spellCheck="false"
                  aria-describedby={`${baseId}-count`}
                  className="h-13 w-full rounded-2xl border border-white/10 bg-surface/60 pr-12 pl-11 text-[0.95rem] text-ink transition-[border-color,box-shadow,background-color] duration-300 outline-none placeholder:text-faint focus:border-white/25 focus:bg-surface/80 focus:shadow-[0_0_0_4px_rgb(255_255_255/0.05)] [&::-webkit-search-cancel-button]:hidden"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={faq.search.clear}
                    className="absolute top-1/2 right-2.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
                  >
                    <Icon name="close" size={16} />
                  </button>
                ) : null}
              </div>
              <p id={`${baseId}-count`} aria-live="polite" className="mt-2.5 px-1 text-[0.75rem] text-faint">
                {faq.search.results.replace('{n}', visible).replace('{total}', faq.items.length)}
              </p>
            </div>
          </Reveal>

          <Reveal delay={260}>
            <div className="relative mt-6 overflow-hidden rounded-[var(--radius-xl2)] border border-white/8 bg-surface/45 p-5 sm:p-6 border-gradient">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-success/10 blur-3xl"
              />
              <div className="relative flex items-center gap-3">
                <div className="flex -space-x-2.5" aria-hidden="true">
                  {team.members.map((member) => (
                    <span
                      key={member.name}
                      className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-white/20 to-white/5 font-display text-[0.75rem] font-bold text-ink ring-2 ring-bg"
                    >
                      {member.initials}
                    </span>
                  ))}
                </div>
                <p className="font-display text-[1.02rem] leading-tight font-bold text-ink">{faq.helper.title}</p>
              </div>
              <p className="relative mt-4 text-sm leading-relaxed text-muted">{faq.helper.text}</p>
              <Button href={to('/contato')} variant="outline" className="relative mt-5" icon="arrowRight">
                {faq.helper.cta}
              </Button>
            </div>
          </Reveal>
        </div>

        {/* — as perguntas — */}
        <div>
          <ul className="flex flex-col gap-3">
            {faq.items.map((item, i) => {
              const isOpen = open === i
              return (
                <Reveal as="li" key={item.q} delay={i * 55} hidden={!matches[i]}>
                  <div
                    onPointerMove={followPointer}
                    className={`faq-item relative overflow-hidden rounded-[var(--radius-xl2)] border transition-[border-color,background-color,box-shadow] duration-400 ${
                      isOpen
                        ? 'is-open border-white/18 bg-white/[0.035] shadow-[0_24px_60px_-34px_rgb(255_255_255/0.25)]'
                        : 'border-white/8 bg-surface/40 hover:border-white/16'
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        onClick={() => setOpenIndex(isOpen ? -1 : i)}
                        aria-expanded={isOpen}
                        aria-controls={`${baseId}-panel-${i}`}
                        id={`${baseId}-trigger-${i}`}
                        className="relative flex w-full items-center gap-3.5 px-4 py-4 text-left sm:gap-4 sm:px-5"
                      >
                        <span
                          aria-hidden="true"
                          className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 transition-[background-color,color,box-shadow] duration-400 ${
                            isOpen ? 'bg-white text-bg ring-white' : 'bg-white/[0.04] text-muted ring-white/10'
                          }`}
                        >
                          <Icon name={item.icon ?? 'chat'} size={18} strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0 flex-1">
                          {item.tag ? (
                            <span className="mb-0.5 block text-[0.64rem] font-bold tracking-[0.16em] text-faint uppercase">
                              {item.tag}
                            </span>
                          ) : null}
                          <span className="block text-[0.98rem] leading-snug font-semibold text-ink sm:text-[1.04rem]">
                            <Highlight text={item.q} term={term} />
                          </span>
                        </span>
                        {/* "+" que vira "×" */}
                        <span
                          aria-hidden="true"
                          className={`relative grid size-8 shrink-0 place-items-center rounded-full border transition-[transform,border-color,background-color] duration-400 ease-[var(--ease-out-soft)] ${
                            isOpen ? 'rotate-45 border-white/30 bg-white/10' : 'border-white/12 bg-white/[0.03]'
                          }`}
                        >
                          <span className="absolute h-px w-3 bg-current text-ink" />
                          <span className="absolute h-3 w-px bg-current text-ink" />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={`${baseId}-panel-${i}`}
                      role="region"
                      aria-labelledby={`${baseId}-trigger-${i}`}
                      className={`grid transition-[grid-template-rows] duration-450 ease-[var(--ease-out-soft)] ${
                        isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        {/* A resposta como mensagem da LZdev */}
                        {/* No desktop o balão alinha com o texto da pergunta; no
                            celular usa a largura toda — cada coluna conta. */}
                        <div className="faq-reply px-4 pb-5 sm:px-5 sm:pl-[4.75rem]">
                          <div className="relative min-w-0">
                            <span className="faq-typing" aria-hidden="true">
                              <span />
                              <span />
                              <span />
                            </span>
                            <div className="faq-bubble rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-4 py-3.5">
                              <p className="text-[0.92rem] leading-relaxed text-muted">
                                <Highlight text={item.a} term={term} />
                              </p>
                              <p className="mt-2.5 flex items-center gap-1.5 text-[0.7rem] font-semibold text-faint">
                                <Icon name="checkCircle" size={12} className="text-success" />
                                {faq.answerBy}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </ul>

          {/* Nada encontrado: a saída é perguntar */}
          {visible === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-[var(--radius-xl2)] border border-dashed border-white/12 px-6 py-10 text-center">
              <span className="grid size-12 place-items-center rounded-2xl bg-white/[0.04] text-muted ring-1 ring-white/10">
                <Icon name="searchX" size={22} />
              </span>
              <p className="max-w-sm text-[0.95rem] text-muted">{faq.search.empty}</p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button href={to('/contato')} icon="arrowRight">
                  {faq.helper.cta}
                </Button>
                <Button type="button" variant="outline" onClick={() => setQuery('')}>
                  {faq.search.clear}
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </Section>
  )
}
