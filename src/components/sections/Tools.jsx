import { useId, useState } from 'react'
import { useContent } from '../../i18n/LocaleContext'
import { brandColors, Icon } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'

/**
 * Tecnologias — três painéis, um por camada (front-end · back-end e dados ·
 * design e versionamento), cada um com os logos grandes e UMA linha de
 * detalhe no rodapé.
 *
 * MENOS TEXTO À VISTA. A versão anterior tinha um card por tecnologia, cada um
 * com uma frase: doze frases que quase ninguém lia, porque quem chega aqui
 * varre os logos em vez de ler. Agora a seção mostra só o que se reconhece de
 * relance — logo na cor oficial e nome — e a frase de cada tecnologia aparece
 * no rodapé do painel ao passar o mouse, tocar ou focar pelo teclado. Sem
 * interação, o rodapé mostra a legenda da camada.
 *
 * As pastilhas da base (HTML, CSS, JavaScript) funcionam do mesmo jeito: quem
 * não é da área não precisa saber de cor o que cada uma é.
 *
 * As frases continuam no HTML (empilhadas no mesmo lugar, só a da vez
 * visível): o Google as lê, e o leitor de tela também, porque cada logo aponta
 * para a sua por `aria-describedby`.
 *
 * Cada logo é um <button> de verdade: ele FAZ algo (troca o detalhe), e é isso
 * que justifica a parada de tabulação.
 *
 * A cor de cada tecnologia entra na variável `--tool` e tinge o tile e o halo
 * por `color-mix`; o painel inteiro herda a cor da tecnologia ativa no halo do
 * topo, então o painel "acende" na cor do que está sendo explicado.
 */

/** Liga um logo ao detalhe do rodapé: passar o mouse, focar ou tocar. */
const pickProps = (i, setActive) => ({
  type: 'button',
  onPointerEnter: (event) => event.pointerType === 'mouse' && setActive(i),
  onFocus: () => setActive(i),
  onClick: () => setActive(i),
})

const tint = (tool) => brandColors[tool.icon] || 'var(--color-brand-soft)'

function StackPanel({ group }) {
  const [active, setActive] = useState(null)
  const baseId = useId()
  // logos e pastilhas dividem o mesmo índice e o mesmo rodapé
  const all = [...group.items, ...(group.extras ?? [])]
  const shown = active == null ? null : all[active]
  const offset = group.items.length

  /* O mouse saiu do painel: volta para a legenda. Toque não conta — no
     celular o `pointerleave` dispara logo depois do toque, e apagaria o
     detalhe que a pessoa acabou de pedir. */
  const onPointerLeave = (event) => {
    if (event.pointerType === 'mouse') setActive(null)
  }
  const onBlur = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
  }

  return (
    <div
      onPointerLeave={onPointerLeave}
      onBlur={onBlur}
      style={{ '--tool': shown ? tint(shown) : 'var(--color-brand-soft)' }}
      className="relative flex h-full flex-col overflow-hidden rounded-[var(--radius-xl2)] border border-white/8 bg-surface/40 p-4 sm:p-5 border-gradient"
    >
      {/* Halo do topo na cor da tecnologia ativa */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-40 transition-opacity duration-500 ${shown ? 'opacity-100' : 'opacity-0'}`}
        style={{
          background: 'radial-gradient(80% 100% at 50% 0%, color-mix(in oklab, var(--tool) 16%, transparent), transparent 72%)',
        }}
      />

      <div className="relative flex items-center gap-3">
        <h3 className="text-[0.72rem] font-bold tracking-[0.14em] text-ink uppercase">{group.label}</h3>
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-white/12 to-transparent" />
      </div>

      <ul className="relative mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
        {group.items.map((tool, i) => {
          const on = active === i
          return (
            <li key={tool.name} className="flex">
              <button
                {...pickProps(i, setActive)}
                aria-pressed={on}
                aria-describedby={`${baseId}-${i}`}
                style={{ '--tool': tint(tool) }}
                className={`flex w-full flex-col items-center gap-2.5 rounded-2xl border px-2 pt-4 pb-3 transition-[border-color,background-color,transform] duration-300 ease-[var(--ease-out-soft)] ${
                  on
                    ? '-translate-y-0.5 border-[color-mix(in_oklab,var(--tool)_55%,transparent)] bg-[color-mix(in_oklab,var(--tool)_9%,transparent)]'
                    : 'border-white/8 bg-white/[0.02] hover:border-white/16'
                }`}
              >
                <span
                  className={`grid size-12 place-items-center rounded-xl ring-1 transition-[background-color,box-shadow,transform] duration-300 ${
                    on
                      ? 'scale-110 bg-[color-mix(in_oklab,var(--tool)_20%,transparent)] shadow-[0_8px_28px_-8px_var(--tool)] ring-[color-mix(in_oklab,var(--tool)_55%,transparent)]'
                      : 'bg-[color-mix(in_oklab,var(--tool)_10%,transparent)] ring-[color-mix(in_oklab,var(--tool)_24%,transparent)]'
                  }`}
                >
                  <Icon name={tool.icon} size={26} colored />
                </span>
                <span className={`text-[0.8rem] font-semibold transition-colors ${on ? 'text-ink' : 'text-muted'}`}>
                  {tool.name}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {group.extras?.length ? (
        <div className="relative mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          <p className="text-[0.64rem] font-semibold tracking-[0.14em] text-faint uppercase">{group.extrasLabel}</p>
          <ul className="flex flex-wrap gap-1.5">
            {group.extras.map((tool, j) => {
              const i = offset + j
              const on = active === i
              return (
                <li key={tool.name}>
                  <button
                    {...pickProps(i, setActive)}
                    aria-pressed={on}
                    aria-describedby={`${baseId}-${i}`}
                    style={{ '--tool': tint(tool) }}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[0.72rem] font-medium transition-[border-color,background-color,color] duration-300 ${
                      on
                        ? 'border-[color-mix(in_oklab,var(--tool)_55%,transparent)] bg-[color-mix(in_oklab,var(--tool)_12%,transparent)] text-ink'
                        : 'border-white/8 bg-white/[0.02] text-muted hover:border-white/18'
                    }`}
                  >
                    <Icon name={tool.icon} size={13} colored />
                    {tool.name}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      {/* Rodapé de detalhe. Todas as frases ocupam a MESMA célula do grid:
          a altura é a da mais longa, então trocar de tecnologia não faz o
          painel pular. */}
      <div className="relative mt-auto pt-4">
        <div className="grid border-t border-white/8 pt-4 [&>*]:[grid-area:1/1]">
          <p
            className={`flex items-start gap-2 text-[0.84rem] leading-snug text-faint transition-opacity duration-300 ${shown ? 'opacity-0' : 'opacity-100'}`}
            aria-hidden={shown ? 'true' : undefined}
          >
            <Icon name="layers" size={15} className="mt-0.5 shrink-0" />
            {group.caption}
          </p>
          {all.map((tool, i) => (
            <p
              key={tool.name}
              id={`${baseId}-${i}`}
              className={`text-[0.84rem] leading-snug text-muted transition-[opacity,transform] duration-300 ease-[var(--ease-out-soft)] ${
                active === i ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-1 opacity-0'
              }`}
            >
              <span className="font-semibold text-ink">{tool.name}</span>
              <span
                aria-hidden="true"
                className="mx-1.5 inline-block size-1.5 rounded-full align-middle"
                style={{ background: brandColors[tool.icon] }}
              />
              {tool.text}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Tools() {
  const { tools } = useContent()

  return (
    // `tight` porque esta é a seção de apoio da jornada: ela prova que existe
    // critério técnico e passa a bola para a próxima.
    <Section id="tecnologias" tight>
      <SectionHeader title={tools.title} subtitle={tools.subtitle} />

      {/* A dica só existe em tela larga E com mouse (`lg:` + `desktop:` =
          hover e ponteiro fino). No celular ela falava de um gesto que a tela
          não tem — e a largura sozinha também esconde, para a dica sumir
          mesmo quando o navegador do computador é estreitado. */}
      <Reveal delay={40} className="hidden lg:desktop:block">
        <p className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-[0.75rem] text-faint">
          <Icon name="sparkles" size={13} className="shrink-0" />
          {tools.hint}
        </p>
      </Reveal>

      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {tools.groups.map((group, g) => (
          <Reveal as="li" key={group.label} delay={g * 80} className="flex">
            <div className="w-full">
              <StackPanel group={group} />
            </div>
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
