import { useContent, useLocalePath } from '../../i18n/LocaleContext'
import { Button } from '../primitives/Button'
import { Icon } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'

/**
 * O CUSTO INVISÍVEL — problema, agitação e solução na mesma seção.
 *
 *   1 · FALAS · três frases que o dono do negócio já ouviu de um cliente, em
 *       forma de balão de conversa. O reconhecimento vem antes do argumento.
 *   2 · PREJUÍZOS · cinco linhas que mostram SÓ o título e a consequência — o
 *       que se lê de relance. A explicação do problema e a saída ficam dentro
 *       de cada linha, num <details> que abre com um clique.
 *   3 · FECHAMENTO · a conta que corre todo mês e o CTA.
 *
 * POR QUE ACORDEÃO. A versão anterior mostrava os cinco pares dor × saída
 * abertos: dez parágrafos numa seção só, e a página inteira já "falava muito".
 * Quem varre lê título e consequência e segue; quem quer o argumento abre.
 * <details> nativo, e não um componente com estado: funciona sem JavaScript,
 * o texto fechado continua no HTML (o Google indexa) e o teclado e o leitor de
 * tela já sabem operar. A primeira linha começa aberta para mostrar que as
 * outras abrem.
 *
 * A animação de abrir e fechar é CSS (`.cost-item` em index.css), onde o
 * navegador suporta `::details-content`; nos outros, abre na hora.
 */
function CostItem({ item, index, labels }) {
  return (
    <li>
      <details className="cost-item group" open={index === 0}>
        <summary className="flex cursor-pointer list-none items-center gap-3.5 px-4 py-4 transition-colors duration-300 select-none hover:bg-white/[0.025] sm:gap-4 sm:px-5 [&::-webkit-details-marker]:hidden">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-danger/10 text-danger ring-1 ring-danger/20 transition-[background-color,box-shadow] duration-300 group-open:bg-danger/15 group-open:ring-danger/35">
            <Icon name={item.icon} size={19} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[0.98rem] leading-snug font-bold text-ink sm:text-[1.05rem]">{item.title}</h3>
            <span className="mt-1 flex items-start gap-1.5 text-[0.78rem] leading-snug font-semibold text-danger">
              <Icon name="trendingDown" size={13} className="mt-[0.15em] shrink-0" />
              {item.consequence}
            </span>
          </div>
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/12 py-1.5 pr-1.5 pl-1.5 text-[0.75rem] font-semibold text-muted transition-[border-color,background-color,color] duration-300 group-open:border-success/35 group-open:bg-success/[0.07] group-open:text-success sm:pl-3.5"
          >
            <span className="hidden sm:inline sm:group-open:hidden">{labels.open}</span>
            <span className="hidden sm:group-open:inline">{labels.close}</span>
            <span className="grid size-6 place-items-center rounded-full bg-white/[0.06] transition-transform duration-400 ease-[var(--ease-out-soft)] group-open:rotate-180 group-open:bg-success/15">
              <Icon name="chevronDown" size={14} />
            </span>
          </span>
        </summary>

        <div className="grid gap-3 px-4 pb-5 sm:px-5 md:grid-cols-2 md:pl-[4.75rem]">
          <div className="rounded-2xl border border-white/6 bg-white/[0.02] p-4">
            <p className="flex items-center gap-2 text-[0.66rem] font-bold tracking-[0.16em] text-danger/85 uppercase">
              <Icon name="xCircle" size={13} className="shrink-0" />
              {labels.now}
            </p>
            <p className="mt-2 text-[0.86rem] leading-relaxed text-muted">{item.text}</p>
          </div>
          <div className="rounded-2xl border border-success/20 bg-success/[0.05] p-4">
            <p className="flex items-center gap-2 text-[0.66rem] font-bold tracking-[0.16em] text-success uppercase">
              <Icon name="checkCircle" size={13} className="shrink-0" />
              {labels.after}
            </p>
            <p className="mt-2 text-[0.86rem] leading-relaxed text-ink">{item.fix}</p>
          </div>
        </div>
      </details>
    </li>
  )
}

export function InvisibleCost() {
  const { invisibleCost, primaryCta } = useContent()
  const to = useLocalePath()
  const labels = { ...invisibleCost.columns, ...invisibleCost.toggle }

  return (
    <Section id="custo-invisivel">
      <SectionHeader title={invisibleCost.title} subtitle={invisibleCost.subtitle} />

      {/* 1 · As falas, como balões de conversa. O rótulo fica acima para
          ninguém ler as frases como depoimentos de clientes da LZdev — são o
          que o visitante ouve, não o que dizem de nós. */}
      <Reveal delay={60}>
        <div className="mt-10 sm:mt-12">
          <p className="flex items-center justify-center gap-2 text-[0.68rem] font-bold tracking-[0.16em] text-faint uppercase">
            <Icon name="chat" size={14} className="shrink-0" />
            {invisibleCost.heard.label}
          </p>
          <ul className="mt-4 grid gap-3 md:grid-cols-3">
            {/* Os três balões alinhados no topo e com a mesma altura (o grid
                estica todos até o mais alto); o texto fica centrado na altura. */}
            {invisibleCost.heard.quotes.map((quote) => (
              <li
                key={quote}
                className="relative flex items-center rounded-2xl rounded-bl-md border border-white/8 bg-white/[0.035] px-4 py-3.5 transition-[border-color,background-color,transform] duration-400 hover:-translate-y-0.5 hover:border-white/16 hover:bg-white/[0.05]"
              >
                <p className="text-[0.88rem] leading-snug text-muted">“{quote}”</p>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>

      {/* 2 · Os prejuízos */}
      <Reveal variant="scale" delay={100}>
        <ul className="mt-9 divide-y divide-white/8 overflow-hidden rounded-[var(--radius-xl2)] border border-white/8 bg-surface/40 border-gradient">
          {invisibleCost.items.map((item, i) => (
            <CostItem key={item.title} item={item} index={i} labels={labels} />
          ))}
        </ul>
      </Reveal>

      {/* 3 · Virada de tom: fecha a seção olhando para a solução, não para a dor */}
      <Reveal variant="scale" delay={120}>
        <div className="mt-6 flex flex-col items-center gap-5 rounded-[var(--radius-xl2)] border border-brand/25 bg-brand/[0.07] px-6 py-7 text-center sm:flex-row sm:justify-between sm:px-8 sm:text-left border-gradient">
          <div className="max-w-xl">
            <h3 className="text-[clamp(1.25rem,2.6vw,1.6rem)] text-ink">{invisibleCost.closing.title}</h3>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">{invisibleCost.closing.text}</p>
          </div>
          <Button href={to('/contato')} size="lg" icon="arrowRight" className="shrink-0">
            {primaryCta}
          </Button>
        </div>
      </Reveal>
    </Section>
  )
}
