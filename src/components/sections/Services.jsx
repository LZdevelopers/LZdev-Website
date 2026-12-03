import { useContent, useLocalePath } from '../../i18n/LocaleContext'
import { Button } from '../primitives/Button'
import { Card } from '../primitives/Card'
import { Icon } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'
import { ServiceVisual } from './services/ServiceVisual'

/**
 * SERVIÇOS — o que se contrata aqui, em três formatos.
 *
 * MOSTRAR, NÃO DESCREVER. Cada card abre com uma miniatura do próprio formato
 * (ServiceVisual.jsx): a landing page é uma coluna que rola até o botão, o site
 * institucional tem menu de várias páginas, o sistema tem painel e gráfico. A
 * diferença entre os três se vê antes de se ler — e por isso o texto do card
 * encolheu para uma frase, uma linha de "ideal para" e três itens curtos.
 *
 * A ordem de leitura é a da decisão: o QUE é (nome e frase), PARA QUEM é e o
 * que VEM junto. Sem preço e sem prazo, por regra do site (ver data/site.js).
 *
 * A cor categórica cicla como no resto da página: ela não classifica nada, só
 * separa os três cards de relance. A miniatura usa a mesma cor (`--cat`).
 */
const TONES = ['var(--color-cat-1)', 'var(--color-cat-2)', 'var(--color-cat-3)']

const CARD_INNER = 'flex h-full flex-col p-3 sm:p-3.5'

function ServiceCard({ service, index, idealFor }) {
  return (
    <Card
      as="article"
      className="h-full"
      innerClassName={CARD_INNER}
      style={{ '--cat': TONES[index % TONES.length] }}
    >
      <ServiceVisual kind={service.visual} />

      <div className="flex flex-1 flex-col px-2 pt-5 pb-2 sm:px-2.5">
        <div className="flex items-center gap-3">
          <span
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--cat)_14%,transparent)] text-[var(--cat)] ring-1 ring-[color-mix(in_oklab,var(--cat)_32%,transparent)]"
            aria-hidden="true"
          >
            <Icon name={service.icon} size={18} strokeWidth={1.7} />
          </span>
          <h3 className="text-[1.2rem] leading-tight text-ink">{service.name}</h3>
        </div>

        <p className="mt-3 text-[0.92rem] leading-snug text-muted">{service.what}</p>

        <p className="mt-3 flex items-start gap-2 text-[0.8rem] leading-snug text-muted">
          <Icon name="userCheck" size={14} className="mt-0.5 shrink-0 text-[var(--cat)]" aria-hidden="true" />
          <span>
            <span className="font-semibold text-ink">{idealFor}</span> {service.audience}
          </span>
        </p>

        <ul className="mt-4 flex flex-col gap-2 border-t border-white/8 pt-4">
          {service.includes.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-[0.84rem] leading-snug text-ink/90">
              <span
                className="grid size-4.5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--cat)_16%,transparent)] text-[var(--cat)]"
                aria-hidden="true"
              >
                <Icon name="check" size={11} strokeWidth={2.6} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

export function Services() {
  const { hero, primaryCta, services } = useContent()
  const to = useLocalePath()

  return (
    <Section id="servicos">
      <SectionHeader title={services.title} subtitle={services.subtitle} />

      <ul className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-2 lg:grid-cols-3">
        {services.items.map((service, i) => (
          <Reveal
            as="li"
            key={service.name}
            delay={i * 110}
            className={`flex ${i === 2 ? 'md:col-span-2 lg:col-span-1' : ''}`}
          >
            <ServiceCard service={service} index={i} idealFor={services.idealFor} />
          </Reveal>
        ))}
      </ul>

      {/* Fechamento com UM botão. Três cards com três botões idênticos seriam
          três CTAs disputando o mesmo clique — aqui o botão é um só, e o link
          de texto ao lado pesa visivelmente menos que ele. */}
      <Reveal delay={120}>
        <div className="mt-6 flex flex-col gap-5 rounded-[var(--radius-xl2)] border border-white/8 bg-surface/40 px-5 py-5 border-gradient sm:px-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="flex items-start gap-3.5">
            <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-ink ring-1 ring-white/10 sm:grid" aria-hidden="true">
              <Icon name="chat" size={18} />
            </span>
            <div>
              <p className="text-[0.98rem] leading-snug font-semibold text-ink">{services.closing.text}</p>
              <p className="mt-1.5 flex items-center gap-2 text-[0.8rem] text-faint">
                <Icon name="map" size={14} className="shrink-0" aria-hidden="true" />
                {services.closing.note}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
            <Button href={to('/contato')} variant="outline" size="lg" icon="arrowRight">
              {primaryCta}
            </Button>
            <a
              href={to('/projetos')}
              /* py-1: 20px de alvo viram 28px. Ver o comentário do rodapé. */
              className="group inline-flex items-center gap-1.5 py-1 text-sm font-semibold text-muted transition-colors duration-300 hover:text-ink"
            >
              {hero.secondaryCta}
              <Icon
                name="arrowDown"
                size={15}
                className="shrink-0 transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
