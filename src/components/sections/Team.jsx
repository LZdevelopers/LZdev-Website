import { fill, useContent } from '../../i18n/LocaleContext'
import optimized from '../../data/images.json'
import { Card } from '../primitives/Card'
import { brandColors, Icon } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'

/**
 * Fundo da seção: trama de pontos, uma luz suave vinda de cima e um halo que
 * deriva na direção do cursor. Três divs sem estado nenhum — o desenho inteiro
 * e o porquê de cada camada estão em src/styles/team.css.
 *
 * Sem animação de propósito. Esta é a seção em que o visitante lê nomes e
 * decide falar com alguém; fundo que se mexe compete justamente com isso.
 */
function TeamBackdrop() {
  return (
    <div className="team-fx" aria-hidden="true">
      <div className="team-fx-dots" />
      <div className="team-fx-wash" />
      <div className="team-fx-glow" />
    </div>
  )
}

/**
 * Largura do retrato na tela, para o navegador escolher o WebP antes do
 * layout: a coluna da foto (w-64 / w-60) a partir de sm e, no celular, o card
 * inteiro.
 */
const PORTRAIT_SIZES = '(min-width: 1024px) 256px, (min-width: 640px) 240px, calc(100vw - 82px)'

/**
 * Cada link puxa a sua cor por `--net`: o hover tinge borda e fundo no mesmo
 * tom, então os dois botões se separam de relance sem precisar ler o rótulo.
 */
const SOCIAL_BASE =
  'inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-2 text-sm font-medium text-muted transition-[border-color,background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--net)_50%,transparent)] hover:bg-[color-mix(in_oklab,var(--net)_12%,transparent)] hover:text-ink'

/**
 * Retrato do membro: painel vertical em grafite com a foto. Sem `photo` em
 * data/site.js, as iniciais ocupam a mesma moldura.
 *
 * A moldura tem a PROPORÇÃO do retrato (3:4 ao lado do texto, 4:5 no topo do
 * card no celular), não a altura do texto: a foto aparece inteira, da cintura
 * para cima. Uma versão anterior esticava o retrato na altura do texto (~250px)
 * e o recorte ficava só no rosto. Sem selo por cima (o "Contato direto" saiu
 * em 03/12/2026): nada cobre a foto.
 *
 * Com variantes em src/data/images.json (`npm run images`), a foto vira um
 * <picture>: o navegador baixa só o WebP na largura certa e o JPEG fica de
 * reserva. O recorte é ancorado perto do topo (`object-[50%_18%]`): se a foto
 * for mais alta que a moldura, perde-se um pouco da barra, nunca a cabeça.
 *
 * A placa é grafite, não branca: ela ocupa meia largura do card e em branco
 * roubaria o destaque dos CTAs. O cinza médio ainda deixa as iniciais brancas
 * legíveis e separa o retrato do fundo do card.
 */
function Portrait({ member }) {
  const { ui } = useContent()
  const variants = member.photo ? optimized[member.photo] : null
  return (
    <div className="relative aspect-[4/5] w-full shrink-0 self-start overflow-hidden rounded-2xl bg-[linear-gradient(165deg,#4a4a4a_0%,#2a2a2a_50%,#141414_100%)] ring-1 ring-white/12 sm:aspect-[3/4] sm:w-60 lg:w-64">
      {member.photo ? (
        <picture className="contents">
          {variants ? (
            <source
              type="image/webp"
              srcSet={variants.map((variant) => `${variant.src} ${variant.width}w`).join(', ')}
              sizes={PORTRAIT_SIZES}
            />
          ) : null}
          <img
            src={member.photo}
            alt={fill(ui.team.photoAlt, { name: member.name })}
            width={member.photoSize?.width}
            height={member.photoSize?.height}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover object-[50%_18%]"
          />
        </picture>
      ) : (
        <span
          className="absolute inset-0 grid place-items-center font-display text-4xl font-extrabold text-white sm:text-5xl"
          aria-hidden="true"
        >
          {member.initials}
        </span>
      )}
    </div>
  )
}

/**
 * O cartão tem UMA frase (`headline`): a bio de três linhas saiu para a seção
 * falar menos. A altura do card vem do retrato; como a coluna de texto empurra
 * os links com `mt-auto`, a folga entra entre a frase e os botões — vira
 * respiro, não buraco.
 */
const CARD_INNER = 'flex h-full flex-col gap-5 p-5 sm:flex-row sm:gap-7 sm:p-6'

function MemberCard({ member, delay }) {
  const { ui } = useContent()
  return (
    <Reveal delay={delay} className="h-full">
      <Card className="h-full" innerClassName={CARD_INNER}>
        <Portrait member={member} />

        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-lg leading-tight font-bold text-ink">{member.name}</h3>
          <p className="mt-1.5 text-sm font-medium text-accent">{member.role}</p>

          {/* A linha destacada responde "o que muda para mim se eu chamar esta
              pessoa?" — e a resposta é sobre CONVÍVIO, não sobre tecnologia.
              Nenhum cartão desta seção divide áreas nem lista stack; o porquê
              está no comentário de `team` em data/site.js. */}
          <p className="mt-5 border-l-2 border-brand pl-4 font-display text-[1.15rem] leading-snug font-bold text-ink sm:text-[1.25rem]">
            {member.headline}
          </p>

          <div className="mt-auto flex flex-wrap gap-2 border-t border-white/8 pt-5">
            <a
              href={member.links.github}
              target="_blank"
              rel="noopener noreferrer"
              style={{ '--net': brandColors.github }}
              className={SOCIAL_BASE}
            >
              <Icon name="github" size={16} colored />
              GitHub
            </a>
            {/* Portfólio não é marca de terceiro e não tem cor oficial: o ícone
                herda a cor do texto (globe é traço, não logo) e o hover puxa o
                token --accent, o mesmo tom que a página usa para dado. */}
            <a
              href={member.links.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              style={{ '--net': 'var(--color-accent)' }}
              className={SOCIAL_BASE}
            >
              <Icon name="globe" size={16} />
              {ui.team.portfolio}
            </a>
          </div>
        </div>
      </Card>
    </Reveal>
  )
}

/**
 * Leva o halo do fundo na direção do cursor.
 *
 * A escrita é a mais barata possível, e igual à do brilho dos cards: duas
 * custom properties em PORCENTAGEM da seção, num elemento que já existe. O
 * React não re-renderiza nada, não há estado envolvido e o único
 * `getBoundingClientRect` acontece por evento de ponteiro, não por quadro. As
 * duas variáveis são herdadas pelo `.team-fx` lá dentro.
 *
 * `mouse` exclui dedo e caneta: em toque o halo ficaria congelado no último
 * ponto tocado, o que não é resposta nenhuma — no celular ele fica parado no
 * lugar padrão, e ali ele é só um degradê atrás dos cards.
 */
const trackGlow = (event) => {
  if (event.pointerType !== 'mouse') return
  const rect = event.currentTarget.getBoundingClientRect()
  const style = event.currentTarget.style
  style.setProperty('--team-x', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(2)}%`)
  style.setProperty('--team-y', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(2)}%`)
}

/** Cursor fora da seção: as variáveis somem e o halo volta ao padrão do CSS. */
const releaseGlow = (event) => {
  event.currentTarget.style.removeProperty('--team-x')
  event.currentTarget.style.removeProperty('--team-y')
}

export function Team() {
  const { team } = useContent()

  return (
    <Section id="equipe" className="team" onPointerMove={trackGlow} onPointerLeave={releaseGlow}>
      <TeamBackdrop />

      <SectionHeader title={team.title} subtitle={team.subtitle} />

      <div className="mt-10 grid gap-5 sm:mt-12 lg:grid-cols-2">
        {team.members.map((member, i) => (
          <MemberCard key={member.name} member={member} delay={i * 120} />
        ))}
      </div>
    </Section>
  )
}
