import { fill, useContent } from '../../i18n/LocaleContext'
import optimized from '../../data/images.json'
import { Button } from '../primitives/Button'
import { Carousel } from '../primitives/Carousel'
import { brandColors, Icon, techIcons } from '../primitives/Icon'
import { Reveal } from '../primitives/Reveal'
import { Section, SectionHeader } from '../primitives/Section'

/**
 * Projetos em carrossel: UM card grande por vez, em vez da grade de dois.
 *
 * A troca resolve dois problemas de uma vez. A seção passa a ocupar a altura de
 * um card (antes, a de dois) e cada projeto ganha espaço para a tela cheia, o
 * texto inteiro e a stack — o card pequeno cortava a descrição em três linhas.
 *
 * Os mockups desenhados em SVG saíram: as capturas reais entram em `image` no
 * data/site.js e ocupam exatamente a mesma moldura, então nada aqui muda quando
 * elas chegarem.
 */

/**
 * Largura que a moldura ocupa na tela, para o navegador escolher a variante
 * WebP certa ANTES de saber o layout: a coluna da captura no desktop (≈680px),
 * e o card inteiro menos os respiros no tablet e no celular.
 */
const SHOT_SIZES = '(min-width: 1024px) 680px, (min-width: 640px) calc(100vw - 172px), calc(100vw - 84px)'

/** "https://fileosophy.lzdev.com.br/" → "fileosophy.lzdev.com.br", para a barra da janela. */
const hostOf = (url) => {
  try {
    return new URL(url).host
  } catch {
    return ''
  }
}

/**
 * Moldura da captura: uma janela de navegador (três bolinhas e a barra de
 * endereço com o domínio do projeto) e, dentro dela, o print da tela INTEIRA.
 *
 * A área do print tem a MESMA proporção do arquivo (2:1, ver SHOT em
 * data/portfolio.js), em qualquer tela: nada é cortado. Antes a moldura
 * esticava até a altura do texto e recortava o print pelas laterais — e o
 * visitante via um pedaço do site, sem o logo.
 *
 * Com variantes em src/data/images.json (geradas por `npm run images`), a
 * captura vira um <picture>: o navegador baixa só o WebP na largura da tela, e
 * o PNG original fica como reserva para quem não entende WebP. `contents` tira
 * o <picture> do layout — quem continua sendo dimensionado pela moldura é o
 * <img>, exatamente como antes.
 */
function ProjectShot({ image, shot, name, url }) {
  const { ui } = useContent()
  const variants = image ? optimized[image] : null
  const host = hostOf(url)

  return (
    <div className="overflow-hidden rounded-[1rem] border border-white/10 bg-surface-2 shadow-[0_24px_60px_-30px_rgb(0_0_0/0.9)]">
      {/* Barra da janela: decorativa — o domínio já está no botão "Abrir o
          site no ar", e o leitor de tela não precisa ouvi-lo duas vezes. */}
      <div aria-hidden="true" className="flex items-center gap-3 border-b border-white/8 bg-white/[0.03] px-3 py-2 sm:px-4 sm:py-2.5">
        <span className="flex shrink-0 gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        {host ? (
          <span className="mx-auto min-w-0 max-w-[70%] flex-1 truncate rounded-full bg-white/[0.06] px-3 py-1 text-center text-[0.7rem] text-faint sm:text-xs">
            {host}
          </span>
        ) : null}
        {/* Contrapeso das bolinhas: mantém o endereço no centro da barra. */}
        <span className="w-[2.625rem] shrink-0" />
      </div>

      <div className="relative aspect-[2/1] overflow-hidden">
      {image ? (
        <picture className="contents">
          {variants ? (
            <source
              type="image/webp"
              srcSet={variants.map((variant) => `${variant.src} ${variant.width}w`).join(', ')}
              sizes={SHOT_SIZES}
            />
          ) : null}
          <img
            src={image}
            alt={fill(ui.projects.shotAlt, { name })}
            /* Dimensão real do arquivo (`shot`): reserva o espaço antes da
               imagem chegar — sem isso o card salta quando ela carrega. */
            width={shot?.width}
            height={shot?.height}
            loading="lazy"
            decoding="async"
            /* Mesma proporção da moldura: `object-cover` não corta nada aqui,
               só protege de um print fora do padrão (aí corta por baixo, nunca
               o cabeçalho). O zoom do hover cresce para baixo pelo mesmo motivo. */
            className="size-full origin-top object-cover object-top transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
          />
        </picture>
      ) : (
        <div className="grid size-full place-items-center bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.05),transparent_65%)] p-6 text-center">
          <div>
            <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-white/10 bg-white/[0.04] text-faint">
              <Icon name="globe" size={22} />
            </span>
            <p className="mt-3 font-display text-sm font-bold text-muted">{name}</p>
            <p className="mt-1 text-xs text-faint">{ui.projects.shotSoon}</p>
          </div>
        </div>
      )}
      </div>
    </div>
  )
}

function ProjectSlide({ project }) {
  const { projects, ui } = useContent()
  /* Sem URL não existe botão. Os quatro cards apontavam para `href="#"`, que
     recarrega a âncora vazia e joga o visitante de volta ao topo da página —
     ou seja, um botão que promete abrir o projeto e não abre. Enquanto o
     endereço não existir, o card mostra um selo dizendo isso com palavras. */
  const live = Boolean(project.url)

  return (
    /* Print em 3/5 da largura (antes 1,15 : 1): é o print que mostra o
       projeto, e numa coluna estreita a tela inteira do site vira miniatura. */
    <article className="group grid gap-6 rounded-[var(--radius-xl2)] border border-white/8 bg-surface/40 p-5 border-gradient sm:p-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center lg:gap-8 lg:p-7">
      <ProjectShot image={project.image} shot={project.shot} name={project.name} url={project.url} />

      <div className="flex flex-col">
        <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
          {project.category}
        </p>
        <h3 className="mt-2 text-[clamp(1.5rem,3.4vw,2.1rem)] text-ink">{project.name}</h3>

        <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{project.text}</p>

        <div className="mt-6">
          <p className="text-[0.7rem] font-semibold tracking-[0.16em] text-faint uppercase">
            {ui.projects.stack}
          </p>
          {/* Chips na cor de cada tecnologia — mesma leitura da seção de
              ferramentas, então a stack do projeto é reconhecida de relance. */}
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.stack.map((tech) => {
              const icon = techIcons[tech]
              const color = icon ? brandColors[icon] : null

              return (
                <li
                  key={tech}
                  style={color ? { '--tech': color } : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.75rem] font-medium ring-1 transition-colors duration-300 ${
                    color
                      ? 'bg-[color-mix(in_oklab,var(--tech)_10%,transparent)] text-ink ring-[color-mix(in_oklab,var(--tech)_28%,transparent)]'
                      : 'bg-white/[0.05] text-muted ring-white/10'
                  }`}
                >
                  {icon ? <Icon name={icon} size={13} colored /> : null}
                  {tech}
                </li>
              )
            })}
          </ul>
        </div>

        {/* Site no ar e repositório lado a lado (quebram de linha no celular
            estreito). Os dois abrem em outra aba e dizem isso a quem ouve. */}
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
          {live ? (
            <Button
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              /* Placa branca: abrir o projeto no ar é a ação principal do card;
                 o repositório fica em contorno, um degrau abaixo. */
              variant="primary"
              icon="arrowUpRight"
            >
              {/* O rótulo avisa que abre fora: o ícone diagonal diz isso para
                  quem vê, e o texto diz para quem ouve. */}
              {projects.cta}
              <span className="sr-only"> {ui.newTab}</span>
            </Button>
          ) : (
            <p className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[0.78rem] font-medium text-faint">
              <Icon name="clock" size={14} className="shrink-0" aria-hidden="true" />
              {projects.soon}
            </p>
          )}

          {project.repo ? (
            <Button
              href={project.repo}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
              icon="github"
              iconPosition="left"
            >
              {projects.repoCta}
              <span className="sr-only"> {ui.newTab}</span>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function Projects() {
  const { projects, ui } = useContent()

  return (
    <Section id="projetos">
      <SectionHeader title={projects.title} subtitle={projects.subtitle} />

      <Reveal variant="scale" className="mt-12 block">
        <Carousel
          items={projects.items}
          label={ui.projects.carousel}
          slideKey={(project) => project.name}
          renderSlide={(project) => <ProjectSlide project={project} />}
        />
      </Reveal>
    </Section>
  )
}
