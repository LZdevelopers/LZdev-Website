/**
 * Fonte única de verdade do conteúdo do site — em PORTUGUÊS.
 * Nenhum componente contém texto fixo — alterar copy nunca exige tocar em JSX.
 *
 * ⚠️  TRÊS IDIOMAS. Este arquivo é o português (raiz do site); site.en.js e
 *     site.es.js têm exatamente a mesma forma e são servidos em /en e /es.
 *     Mudou um texto aqui? Mude nos dois irmãos — senão as páginas em inglês e
 *     espanhol passam a dizer outra coisa. As explicações de cada campo (o
 *     porquê de cada decisão de conteúdo) moram SÓ aqui; os irmãos trazem a
 *     tradução e reaproveitam daqui tudo o que não é texto (links, contatos,
 *     imagens, ícones).
 *
 * Metadados (title, description, Open Graph, domínio) NÃO moram aqui: eles têm
 * arquivo próprio em src/data/seo.js.
 *
 * Ordem das seções na página (App.jsx):
 *   1 Hero · 2 Serviços · 3 Projetos · 4 Tecnologias · 5 Custo invisível
 *   6 Diferenciais · 7 Equipe · 8 FAQ · 9 Contato
 *
 * A seção "Nossos números" (30+ projetos, 20+ clientes…) saiu em 21/10/2026:
 * os números não tinham comprovação. Número de vitrine não volta sem dado que
 * alguém confirme — o `npm run check` reprova o build se um "30+" reaparecer.
 *
 * Campos OPCIONAIS, vazios de propósito (nada foi inventado para preenchê-los):
 *   · `contact.socials` — só perfis OFICIAIS da LZdev. Ainda não há nenhum,
 *     então o bloco "Também estamos aqui" do contato simplesmente não aparece.
 * O marcador FALTA (num comentário de linha, ao lado do campo) fica reservado
 * a dado que o site PRECISA e ninguém informou — o `npm run check` avisa
 * enquanto houver um. Campo opcional vazio não é falta.
 *
 * ⚠️  O que o site OFERECE está em `services`, e essa lista é contrato: os dados
 *     estruturados (JSON-LD) são gerados a partir dela. Anunciar em schema um
 *     serviço que a página não mostra é exatamente o que o Google trata como
 *     marcação enganosa — se um serviço novo entrar, ele entra AQUI primeiro.
 */

/* -------------------------------------------------------------------------- */
/*  PERFIS DO TIME                                                            */
/*                                                                            */
/*  Fonte ÚNICA dos contatos pessoais. Cada um aparece em mais de um lugar    */
/*  (GitHub e portfólio no cartão da Equipe e no JSON-LD; WhatsApp nos canais */
/*  diretos), e repetir o valor em cada um deles é o caminho garantido para   */
/*  um ficar velho quando alguém trocar de usuário.                           */
/*                                                                            */
/*  Instagram e LinkedIn pessoais saíram em 21/10/2026: o LinkedIn nunca foi  */
/*  lido por componente nenhum, e o Instagram só aparecia como "rede" da      */
/*  empresa no contato — perfil pessoal não é canal oficial da LZdev.         */
/*                                                                            */
/*  `whatsapp`: formato internacional, só dígitos (55 + DDD + número).         */
/*  `phone`: o mesmo número como se lê na tela.                               */
/* -------------------------------------------------------------------------- */
const enzo = {
  first: 'Enzo',
  github: 'https://github.com/destypc',
  portfolio: 'https://destypc.github.io/Portfolio-Enzo/',
  whatsapp: '5545998507429',
  phone: '(45) 99850-7429',
}

const luis = {
  first: 'Luis',
  github: 'https://github.com/luizeh',
  portfolio: 'https://luizeh.github.io/Portfolio-Oficial/',
  whatsapp: '5544998483756',
  phone: '(44) 99848-3756',
}

/* -------------------------------------------------------------------------- */
/*  CONTATO                                                                   */
/* -------------------------------------------------------------------------- */
export const contact = {
  email: 'suporte@lzdev.com.br',

  /**
   * Os dois WhatsApp do time, exibidos lado a lado nos canais diretos.
   * O PRIMEIRO da lista é o canal principal: o botão flutuante e o envio do
   * formulário precisam de um destino só, e é dele que eles saem.
   */
  whatsapps: [
    { person: enzo.first, number: enzo.whatsapp, display: enzo.phone },
    { person: luis.first, number: luis.whatsapp, display: luis.phone },
  ],

  /**
   * Redes OFICIAIS da LZdev, exibidas no bloco "Também estamos aqui" do
   * contato. Lista vazia esconde o bloco inteiro.
   *
   * Até 21/10/2026 moravam aqui o GitHub e o Instagram PESSOAIS dos dois
   * desenvolvedores — e a área de contato da empresa apresentava perfis
   * pessoais como se fossem canais da LZdev. Saíram; o GitHub e o portfólio
   * de cada um continuam no cartão da Equipe, que é onde a pessoa aparece.
   *
   * Quando houver perfil oficial: { icon: 'instagram', label: 'Instagram da
   * LZdev', href: '…' } — sem `person`, ele entra num grupo sem rótulo.
   * `href` vazio esconde o botão: nada de link morto no ar.
   */
  socials: [],
}

/** Canal principal — botão flutuante, rodapé e envio do formulário. */
export const primaryWhatsapp = contact.whatsapps[0]

/** Link de conversa. Sem `number`, vai para o canal principal. */
export const whatsappLink = (message, number = primaryWhatsapp.number) =>
  `https://wa.me/${number}?text=${encodeURIComponent(message)}`

/**
 * E-mail já composto, nas duas formas que o visitante pode ter à mão:
 * `mailto` entrega para o app de e-mail do sistema; `gmail` abre o compositor do
 * Gmail no navegador — a saída de quem usa webmail e não tem app configurado,
 * caso em que um `mailto:` simplesmente não faz nada ao ser clicado.
 */
export const emailLink = {
  mailto: (subject, body, to = contact.email) =>
    `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
  gmail: (subject, body, to = contact.email) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`,
}

/** Redes com link preenchido — base do agrupamento da seção de contato. */
export const activeSocials = contact.socials.filter((social) => social.href)

/**
 * As mesmas redes, agrupadas por dono — é assim que a seção de contato lista.
 * Sem o agrupamento, os quatro ícones ficam em fileira única com dois GitHub e
 * dois Instagram idênticos, e não há como saber de quem é cada um antes de
 * clicar. Uma rede sem `person` (um perfil da LZdev, quando existir) cai num
 * grupo sem rótulo e continua aparecendo.
 */
export const socialsByPerson = activeSocials.reduce((groups, social) => {
  const person = social.person || ''
  const group = groups.find((item) => item.person === person)
  if (group) group.links.push(social)
  else groups.push({ person, links: [social] })
  return groups
}, [])

/* -------------------------------------------------------------------------- */
/*  NAVEGAÇÃO                                                                 */
/* -------------------------------------------------------------------------- */
/**
 * Menu principal. Cinco destinos, todos com nome de coisa concreta — quem lê
 * "Serviços" sabe que vai ver o que pode contratar, e quem lê "Projetos" sabe
 * que vai ver trabalho entregue. Nada de rótulo criativo onde o óbvio serve.
 *
 * "Contato" NÃO está na lista de propósito: ele é o CTA da barra, e repetir o
 * mesmo destino como link discreto ao lado do botão só divide o clique.
 *
 * `label` é também o texto que o leitor de tela anuncia, e `href` a âncora da
 * seção correspondente — a mesma string que o id do <section> usa.
 */
export const navLinks = [
  { label: 'Serviços', href: '/servicos' },
  { label: 'Projetos', href: '/projetos' },
  { label: 'Tecnologias', href: '/tecnologias' },
  { label: 'Equipe', href: '/equipe' },
  { label: 'FAQ', href: '/faq' },
]

/**
 * Rótulo do CTA principal, em UM lugar só.
 * Ele aparece na barra, no Hero, no fechamento do custo invisível e no envio do
 * formulário — quatro pontos da página que precisam prometer a MESMA coisa. Com
 * quatro strings soltas, uma sempre ficava diferente das outras.
 */
export const primaryCta = 'Solicitar orçamento'

/* -------------------------------------------------------------------------- */
/*  1 · HERO                                                                  */
/* -------------------------------------------------------------------------- */
export const hero = {
  /**
   * Título em linhas controladas: cada item externo é uma linha do <h1> e cada
   * token interno uma palavra/trecho. `accent: true` marca a palavra em branco
   * pleno, contra o cinza-claro do resto da frase. Ajustar a quebra é mudar o
   * array — o CSS escala a fonte pela largura da coluna, então nada estoura em
   * tela estreita.
   *
   * O H1 DIZ O SERVIÇO, não a promessa. "Transformamos desafios em soluções
   * digitais que geram resultado" descrevia qualquer empresa de tecnologia do
   * mundo: o visitante lia a frase inteira e ainda não sabia se aqui se compra
   * um site, uma consultoria ou um curso. Agora a primeira linha da página
   * responde "o que vocês fazem?" — e é essa a frase que o Google usa como
   * assunto principal.
   *
   * As duas palavras em destaque são justamente os dois serviços (`services`).
   */
  title: [
    [{ text: 'Desenvolvemos' }],
    [{ text: 'sites', accent: true }, { text: ' e ' }, { text: 'sistemas web', accent: true }],
    [{ text: 'sob medida.' }],
  ],

  /**
   * O subtítulo é a primeira frase da página que diz QUEM faz. Até aqui o nome
   * da empresa só aparecia no logo, no rodapé e no e-mail — nenhuma frase do
   * conteúdo dizia "a LZdev é/faz…", e é esse tipo de frase que liga a marca ao
   * serviço para quem pesquisa o nome (o visitante e o Google).
   *
   * O comprimento foi medido: esta frase quebra no MESMO número de linhas que a
   * anterior, de 360px a 1440px — por isso "sites institucionais" virou
   * "sites" (o formato continua nomeado no card de Serviços e na description).
   */
  subtitle:
    'A LZdev cria landing pages, sites e sistemas de gestão do zero para o seu processo — da tela ao banco de dados, com escopo fechado antes de começar.',

  /** O CTA primário sai de `primaryCta`: é o mesmo rótulo da barra e do envio. */
  secondaryCta: 'Ver projetos',

  /**
   * Convite a girar a estrela 3D do Hero, ao pé dela. Some sozinho depois do
   * primeiro arraste — a partir daí ele não ensina mais nada.
   *
   * O painel de dashboard e os três cards flutuantes (Performance, Código
   * limpo, Segurança) saíram em 02/12/2026: o hero ganhou a marca da LZdev em
   * 3D, que é identidade em vez de mais um mockup genérico com texto miúdo.
   */
  dragHint: 'Arraste para girar',
}

/* -------------------------------------------------------------------------- */
/*  2 · SERVIÇOS                                                              */
/*                                                                            */
/*  A seção que faltava na página. O site apresentava projetos, stack,         */
/*  diferenciais, equipe e números — e em nenhum lugar dizia O QUE SE CONTRATA */
/*  aqui. Pior: o title e o JSON-LD anunciavam SaaS, automações e APIs, que    */
/*  seção nenhuma sustentava. A LZdev confirmou (18/08/2026) que o que vende   */
/*  hoje são as DUAS famílias abaixo, e o schema passou a sair desta lista.    */
/*                                                                            */
/*  NADA aqui é inventado. Cada linha vem de informação que já estava no site: */
/*    · o que cada formato entrega → respostas do FAQ                        */
/*    · login e conta por cliente → Tio Preto Barbearia                     */
/*  RESSALVA: "cadastros, vendas e relatórios num painel único" vinha do      */
/*  Sprint Max, que saiu da página em 01/09/2026. A frase continua verdadeira  */
/*  sobre o que a LZdev faz, mas nenhum projeto na tela a comprova hoje.       */
/*    · caminho curto até o WhatsApp → Kimori e Tio Preto                     */
/*  RESSALVA: Kimori e Tio Preto também saíram (21/10/2026, aplicações fora   */
/*  do ar) — as duas linhas acima ficam pelo mesmo motivo da do Sprint Max.   */
/*    · "sem template" e "o código é seu" → diferenciais e FAQ                */
/*    · atendimento remoto em todo o Brasil → FAQ                             */
/* -------------------------------------------------------------------------- */
export const services = {
  title: 'O que a gente desenvolve',
  subtitle: 'Três formatos, um jeito de trabalhar: escopo fechado e o código no seu nome.',

  /** Rótulo da linha "para quem é" de cada card — `audience` completa a frase. */
  idealFor: 'Ideal para',

  /**
   * SEM PREÇO E SEM PRAZO, e é regra do site — não descuido.
   *
   * Cada card tinha um pé com "A partir de R$ 1.800" e "cerca de 1 semana".
   * Os dois saíram por decisão da LZdev: valor e cronograma sem escopo definido
   * são chute, e chute publicado vira âncora contra a própria proposta (o
   * visitante decide por um número antes de saber o que está comprando) e
   * promessa que alguém cobra depois. Os dois voltam na conversa, onde existe
   * escopo para sustentá-los.
   *
   * A trava está em `scripts/check-seo.mjs`: ela varre o HTML publicado e
   * REPROVA o build se um preço ou um prazo reaparecer em qualquer lugar.
   *
   * `visual` escolhe a miniatura animada do topo do card (ServiceVisual.jsx):
   * o card MOSTRA o formato em vez de descrevê-lo. Por isso os textos ficaram
   * curtos — `what` é uma frase, `audience` completa "Ideal para…" e cada item
   * de `includes` cabe numa linha.
   */
  items: [
    {
      icon: 'rocket',
      visual: 'landing',
      name: 'Landing page',
      what: 'Uma página, um objetivo.',
      audience: 'divulgar um serviço, produto ou campanha',
      includes: ['A decisão em uma rolagem', 'Atalho para o WhatsApp', 'Pronta para anúncios'],
    },
    {
      icon: 'globe',
      visual: 'site',
      name: 'Site institucional',
      what: 'A presença completa da empresa na internet.',
      audience: 'ser encontrado e passar credibilidade',
      includes: ['Serviços, portfólio e contato', 'Estrutura para o Google', 'Fácil de crescer depois'],
    },
    {
      icon: 'blocks',
      visual: 'system',
      name: 'Sistema web sob medida',
      what: 'O software da sua operação, feito para o seu processo.',
      audience: 'operação que vive em planilha, papel ou WhatsApp',
      includes: ['Login com permissão por perfil', 'Cadastros e relatórios num painel', 'As suas regras, não as de prateleira'],
    },
  ],

  /**
   * Rodapé da seção: a resposta para quem não se encaixou em nenhum dos três
   * cards, e o único botão da seção. Três cards com três botões iguais
   * transformariam a página numa fileira de CTAs disputando o mesmo clique.
   */
  closing: {
    text: 'Não sabe qual formato encaixa? Conte como funciona a sua operação e a gente indica.',
    note: 'Atendimento remoto em todo o Brasil, por vídeo, WhatsApp e e-mail.',
  },
}

/* -------------------------------------------------------------------------- */
/*  3 · PROJETOS                                                              */
/* -------------------------------------------------------------------------- */
export const projects = {
  title: 'Resultado entregue',
  /* Sem "amostra" nem "do sistema completo à ferramenta": com um projeto na
     tela, a frase prometia uma variedade que o visitante não encontra. */
  subtitle: 'O que já está publicado — abra e confira no ar.',

  /**
   * `image`: caminho de uma imagem em /public (ex.: '/projetos/global-time.png').
   * Enquanto estiver vazio, o card mostra uma moldura de espera com o nome do
   * projeto — nunca uma imagem quebrada. Captura nova: rode `npm run images`.
   *
   * `shot`: a dimensão REAL do arquivo, só para o navegador reservar o espaço
   * antes da imagem chegar. A moldura recorta com `object-cover`, então
   * cravar um tamanho único no componente descreveria errado qualquer captura
   * diferente.
   *
   * Padrão das capturas (14/12/2026): print de tela cheia (~1910×930), recorte
   * da coluna central com o cabeçalho inteiro do site, sem o rodapé nem os
   * cantos de baixo, salvo em 1280×862 (proporção 1,485).
   *
   * Kimori Korean Food e Tio Preto Barbearia saíram em 21/10/2026: as
   * aplicações deixaram de responder ("Application not found") e o portfólio
   * só mostra o que abre de verdade.
   *
   * A moldura recorta a partir do TOPO (ver ProjectShot): numa captura nova,
   * deixe o cabeçalho do site no alto e nada importante nos cantos de baixo.
   *
   * `url`: endereço público do projeto no ar. VAZIO ESCONDE O BOTÃO, e é por
   * isso que ele existe assim: os quatro cards apontavam para `#`, um link que
   * recarrega a própria página e volta ao topo. Para o visitante é um botão
   * quebrado; para o Google, quatro links internos que não levam a nada. Sem
   * URL, o card diz honestamente que a publicação está a caminho.
   *
   * `repo`: endereço do repositório PÚBLICO no GitHub. Vazio esconde o botão
   * "Acessar o repositório" — repositório privado não entra aqui, porque o
   * visitante cairia num 404 do GitHub.
   */
  /* A ORDEM É A DO CARROSSEL: o primeiro item é o que aparece na tela ao
     chegar na seção. O Fileosophy é a prioridade e fica em primeiro. */
  items: [
    {
      name: 'Fileosophy',
      category: 'Plataforma online',
      /* Recorte de 1380×929 do print de 1909×929 (do logo ao botão de tema),
         reduzido para 1280×862. */
      image: '/projetos/fileosophy.png',
      shot: { width: 1280, height: 862 },
      text: 'Fileosophy reúne mais de 70 ferramentas para converter, comprimir e editar vídeos, áudios, imagens, PDFs e documentos. Quase tudo roda no navegador: gratuito, sem cadastro e sem enviar seus arquivos para ninguém.',
      /* Sem logo na seção de tecnologias, "WebAssembly" vira um chip neutro. */
      stack: ['React', 'Tailwind CSS', 'Node.js', 'WebAssembly'],
      url: 'https://fileosophy.lzdev.com.br',
      repo: 'https://github.com/LZdevelopers/Fileosophy',
    },
    {
      name: 'Global Time',
      category: 'Ferramenta online',
      /* Recorte da coluna central do print de 1918×924: os cantos de baixo
         ("Próximo feriado" e "Todas as ferramentas") apareciam cortados pela
         metade na moldura, e o rodapé só somava altura vazia. */
      image: '/projetos/global-time.png',
      shot: { width: 1280, height: 862 },
      text: 'Global Time mostra a hora certa sincronizada no seu fuso e reúne cronômetro, temporizador, calendário, fusos horários e clima, em 13 idiomas, com uma interface moderna, responsiva e intuitiva.',
      stack: ['HTML', 'CSS', 'JavaScript'],
      url: 'https://global-time.lzdev.com.br',
      repo: 'https://github.com/LZdevelopers/Global-Time',
    },
  ],
  /**
   * `cta` diz o que o clique faz: abre o projeto REAL, no ar, em outra aba —
   * "Visualizar projeto" podia ser um modal, uma galeria ou nada. `soon` é o
   * lugar do card que ainda não tem endereço público: um selo honesto no lugar
   * de um botão que não leva a nada.
   */
  cta: 'Abrir o site no ar',
  repoCta: 'Acessar o repositório',
  soon: 'Publicação em breve',
}

/* -------------------------------------------------------------------------- */
/*  4 · TECNOLOGIAS                                                           */
/*                                                                            */
/*  A âncora e o rótulo do menu dizem "tecnologias", não "ferramentas": o que  */
/*  a seção lista são linguagens, frameworks e bancos — "ferramenta" é o nome  */
/*  interno de quem escreve o código, não o de quem lê a página.              */
/* -------------------------------------------------------------------------- */
export const tools = {
  title: 'A stack que sustenta cada entrega',
  subtitle: 'Escolher a tecnologia certa é o nosso trabalho. Esta é a base de cada entrega.',
  /**
   * Dica acima dos painéis: a frase de cada tecnologia aparece sob demanda.
   * Só aparece onde existe mouse — no celular ela falava de um gesto que a
   * tela de toque não tem, e o toque no logo se descobre sozinho.
   */
  hint: 'Passe o mouse num logo para ver o porquê',

  /**
   * Agrupado por camada em vez de uma lista solta: mostra que a stack cobre o
   * projeto de ponta a ponta, e não que sabemos quinze nomes.
   *
   * DOIS NÍVEIS por grupo, e é isso que impede a seção de virar um paredão de
   * logos:
   *
   *   `items`  · QUATRO por grupo: o grid 2×2 de logos de cada painel. São
   *              as escolhas que definem o projeto — o que muda a arquitetura,
   *              o prazo e a manutenção. O `text` de cada um NÃO fica à vista:
   *              aparece no rodapé do painel ao passar o mouse, tocar ou focar
   *              o logo (ver Tools.jsx). Escreva curto — é uma linha.
   *   `extras` · a base que vem junto de qualquer projeto web. Continua listada
   *              (omitir seria esconder parte do trabalho), mas como pastilha de
   *              ícone e nome, sem descrição. HTML, CSS e JavaScript não são uma
   *              DECISÃO técnica: existem em todo site do mundo, e dar a eles o
   *              mesmo card do React inflava o front-end para sete cards, três
   *              deles dizendo o óbvio. O que ENTRA no card é o que muda o
   *              projeto — a biblioteca, a tipagem, o sistema de estilo.
   */
  groups: [
    {
      label: 'Front-end',
      caption: 'O que o seu cliente vê e usa',
      items: [
        { name: 'React', icon: 'react', text: 'Interfaces componentizadas, rápidas e fáceis de evoluir.' },
        { name: 'TypeScript', icon: 'typescript', text: 'Tipagem que revela o erro antes de ele chegar em produção.' },
        { name: 'Tailwind CSS', icon: 'tailwind', text: 'Design consistente e CSS que não cresce sem controle.' },
        { name: 'Bootstrap', icon: 'bootstrap', text: 'Base responsiva madura para telas administrativas.' },
      ],
      extrasLabel: 'Base de todo projeto',
      /* As pastilhas da base também explicam o que são, no mesmo rodapé do
         painel: quem não é da área não precisa saber de cor o que é CSS. */
      extras: [
        { name: 'HTML', icon: 'html', text: 'A estrutura de toda página: títulos, textos, links e formulários.' },
        { name: 'CSS', icon: 'css', text: 'O visual: cores, espaçamentos, layout e adaptação a cada tela.' },
        { name: 'JavaScript', icon: 'javascript', text: 'A interação: menus, formulários e tudo que reage ao clique.' },
      ],
    },
    {
      label: 'Back-end e dados',
      caption: 'A regra de negócio e a informação',
      items: [
        { name: 'PHP', icon: 'php', text: 'Maturidade e hospedagem acessível para regras de negócio.' },
        { name: 'Laravel', icon: 'laravel', text: 'Estrutura robusta com segurança e autenticação prontas.' },
        { name: 'Node.js', icon: 'nodejs', text: 'APIs e automações de alta performance em tempo real.' },
        { name: 'MySQL', icon: 'mysql', text: 'Dados íntegros, consultas rápidas e backup confiável.' },
      ],
    },
    {
      label: 'Design, build e versionamento',
      caption: 'Como o projeto nasce, é montado e fica rastreável',
      items: [
        { name: 'Figma', icon: 'figma', text: 'Protótipo navegável aprovado antes da primeira linha de código.' },
        { name: 'Git', icon: 'git', text: 'Histórico completo: qualquer mudança é reversível.' },
        { name: 'GitHub', icon: 'github', text: 'Código hospedado e revisado: o projeto nunca mora numa máquina só.' },
        { name: 'Composer', icon: 'composer', text: 'Dependências PHP com versão travada: mesmo ambiente em todo lugar.' },
      ],
    },
  ],
}

/* -------------------------------------------------------------------------- */
/*  5 · O CUSTO INVISÍVEL                                                     */
/* -------------------------------------------------------------------------- */
/**
 * A seção segue a fórmula PAS (problema → agitação → solução), que é o padrão
 * das seções de dor que convertem, com os três dispositivos que os estudos de
 * página apontam como os que funcionam — e nenhum enfeite além deles:
 *
 *   1 · RECONHECIMENTO (`heard`) · falas que o dono do negócio já ouviu de um
 *       cliente. É o "isso é sobre mim" em dois segundos, e vem antes de
 *       qualquer argumento nosso: o visitante chega à lista de prejuízos já
 *       tendo concordado.
   *   2 · PREJUÍZO E SAÍDA (`items`) · à vista ficam só `title` e
 *       `consequence`, o que se lê de relance. `text` (a dor) e `fix` (a
 *       saída) ficam lado a lado dentro de cada linha, num acordeão que abre
 *       com um clique — a solução continua item por item, sem obrigar
 *       ninguém a ler dez parágrafos.
 *   3 · FECHAMENTO (`closing`) · a conta que corre todo mês e o próximo passo.
 *
 * O que NÃO entrou: número de pesquisa de mercado. A estatística aumentaria a
 * credibilidade, mas as que encontrei sobre comportamento do consumidor
 * brasileiro (Opinion Box, Reclame AQUI) medem preço e avaliação de produto, não
 * "procurei a empresa e não achei site" — citá-las aqui seria esticar o dado
 * para um argumento que ele não sustenta. Se algum dia houver um número da
 * própria LZdev (quantos clientes chegaram pelo Google, por exemplo), ele entra
 * aqui e vale mais que qualquer pesquisa de terceiro.
 */
export const invisibleCost = {
  title: 'Não ter um site profissional não aparece na conta — mas você paga por ele',
  subtitle: 'Nenhum desses prejuízos chega com boleto. Eles acontecem em silêncio, todo dia.',

  /**
   * Frases genéricas de situação, não depoimento de cliente real — são o retrato
   * do que qualquer negócio sem site escuta, e é assim que a seção as apresenta.
   */
  heard: {
    label: 'Frases que você já ouviu',
    quotes: [
      'Vocês têm site? Pesquisei e não achei nada.',
      'Me manda tudo no WhatsApp que depois eu vejo.',
      'Fechei com a outra empresa — a apresentação deles me deu mais segurança.',
    ],
  },

  /** Rótulos das duas colunas da comparação. */
  columns: {
    now: 'Hoje, sem site',
    after: 'Com o site no ar',
  },

  /** Rótulos do botão que abre cada prejuízo (o problema e a saída). */
  toggle: {
    open: 'Ver a saída',
    close: 'Fechar',
  },

  /**
   * `text` é a dor e `fix` é a saída — os dois na mesma linha da comparação, e
   * por isso escritos curtos e em paralelo: um par que não fecha no mesmo
   * tamanho desalinha a leitura das duas colunas.
   */
  items: [
    {
      icon: 'userX',
      title: 'Credibilidade em dúvida',
      text: 'Antes de ligar, o cliente pesquisa. Sem site, ele fica sem saber o tamanho e a seriedade da operação.',
      consequence: 'O contato morre antes de existir',
      fix: 'Quem pesquisa encontra estrutura, trabalhos entregues e um canal de contato — e liga com a decisão meio tomada.',
    },
    {
      icon: 'moon',
      title: 'Venda perdida fora do horário',
      text: 'A decisão de compra raramente acontece de segunda a sexta, das 8h às 18h. A intenção esfria até alguém responder.',
      consequence: 'Demanda que chega quando ninguém atende',
      fix: 'O site apresenta, responde a dúvida comum e recebe o pedido às 23h de um domingo, sem ninguém de plantão.',
    },
    {
      icon: 'share',
      title: 'Presença alugada nas redes',
      text: 'Perfil suspenso, alcance derrubado por algoritmo ou conta perdida — e todo o histórico comercial vai junto.',
      consequence: 'A regra é de outro dono',
      fix: 'Domínio, conteúdo e contatos no seu nome. A rede social volta a ser vitrine, e não o seu endereço.',
    },
    {
      icon: 'trendingDown',
      title: 'Concorrente na frente',
      text: 'Na comparação lado a lado, ganha quem apresenta melhor a proposta — não sempre quem entrega melhor.',
      consequence: 'Você perde antes de poder argumentar',
      fix: 'Você entra na reunião já apresentado, no mesmo nível de quem investiu em estrutura há anos.',
    },
    {
      icon: 'searchX',
      title: 'Invisível no Google',
      text: 'Quem procura pelo seu serviço hoje encontra quem investiu em conteúdo. Você não está entre as opções.',
      consequence: 'Demanda pronta indo para outro lugar',
      fix: 'Páginas indexáveis, SEO e dados estruturados desde a primeira entrega: você aparece para quem já quer comprar.',
    },
  ],
  closing: {
    title: 'Todo mês sem site é um mês pagando essa conta',
    text: 'A boa notícia: nenhum desses pontos é difícil de resolver. É estrutura, não sorte.',
    /* O rótulo sai de `primaryCta`: "Quero resolver isso" era entusiasmo, não
       informação — o visitante não sabia se ia para um formulário, uma tabela
       de preços ou uma chamada de vídeo. */
  },
}

/* -------------------------------------------------------------------------- */
/*  6 · DIFERENCIAIS                                                          */
/* -------------------------------------------------------------------------- */
export const why = {
  title: 'Feito certo agora custa menos que refeito depois',
  subtitle: 'Nosso padrão de engenharia existe para você nunca precisar recomeçar.',

  /**
   * `art`: a ilustração animada do diferencial, pelo nome em
   * src/components/sections/why/WhyArt.jsx (antes eram arquivos em
   * /public/diferenciais; viraram SVG no próprio HTML para animar quando o
   * diferencial é escolhido). São vetores desenhados para ESTE site — mesmo
   * grafite do tema, mesma malha do fundo e o acento categórico na ordem em
   * que o card aparece (azul, ciano, violeta, ciclando). A ilustração mostra a
   * própria promessa (a régua de medida, o medidor subindo, o editor
   * indentado) em vez de decorar. Vazio → o painel mostra só o ícone.
   *
   * FOTOGRAFIA FOI TESTADA E RECUSADA (18/08/2026). As sete ilustrações foram
   * trocadas por foto real e a LZdev preferiu voltar ao vetor — o que faz
   * sentido: as ilustrações nascem na paleta do site, e sete fotos de sete
   * fotógrafos diferentes chegam com sete iluminações, o que aparece na hora
   * numa página preta. Se um dia forem retomadas, as escolhidas estavam no
   * Unsplash (ids wdnpaTNwOEQ, JKUTrJ4vK00, h7v_38e3iGE, c4aT8MfEzdw,
   * _SgRNwAVNKw, Im_cQ6hQo10, 2mc2B5iX6as, nesta ordem de card).
   */
  items: [
    {
      icon: 'ruler',
      title: 'Desenvolvimento sob medida',
      art: 'sob-medida',
      text: 'Nada de template: as suas regras, o seu fluxo.',
    },
    {
      icon: 'gauge',
      title: 'Performance e velocidade',
      art: 'performance',
      text: 'Página rápida segura o cliente.',
    },
    {
      icon: 'palette',
      title: 'Design moderno',
      art: 'design',
      text: 'Bonito de ver, fácil de usar.',
    },
    {
      icon: 'search',
      title: 'SEO otimizado',
      art: 'seo',
      /* Era "Core Web Vitals no verde desde a primeira entrega": um resultado
         de medição de campo, que depende de tráfego real e ninguém garante de
         antemão. Fica o compromisso, não a nota. */
      text: 'Pronto para o Google desde a primeira entrega.',
    },
    {
      icon: 'code',
      title: 'Código limpo',
      art: 'codigo-limpo',
      text: 'Qualquer dev assume sem reescrever.',
    },
    {
      icon: 'lifebuoy',
      title: 'Suporte contínuo',
      art: 'suporte',
      text: 'Entrega não é despedida.',
    },
    {
      icon: 'devices',
      title: 'Responsividade completa',
      art: 'responsividade',
      text: 'Testado do celular à tela grande.',
    },
  ],
}

/* -------------------------------------------------------------------------- */
/*  7 · EQUIPE                                                                */
/* -------------------------------------------------------------------------- */

/**
 * NENHUM CARTÃO DESTA SEÇÃO DIVIDE TRABALHO NEM LISTA TECNOLOGIA.
 *
 * Nada de "fulano cuida do front", "sicrano mexe com React, TypeScript e
 * JavaScript". São dois motivos:
 *
 *   · dividir áreas é o contrário do que a seção promete. O título diz que o
 *     cliente fala DIRETO com quem escreve o código; um card que separa "front"
 *     de "back" já cria a pergunta "então com qual dos dois eu falo?";
 *   · a stack já é apresentada uma vez, com descrição, na seção Tecnologias.
 *     Repetida no cartão da pessoa ela vira etiqueta — e etiqueta de tecnologia
 *     envelhece a cada projeto novo.
 *
 * O que fica no cartão é o que não muda: quem é a pessoa, que ela acompanha o
 * projeto inteiro e por onde falar com ela.
 */
export const team = {
  title: 'Você fala direto com quem escreve o código',
  subtitle: 'Sem intermediário e sem recado repassado: time enxuto, contato direto.',

  /**
   * `photo`: caminho de um JPEG em /public (retrato vertical, ~3:4). Depois de
   * trocar uma foto, rode `npm run images` para gerar as versões WebP.
   * `photoSize`: dimensão real do arquivo, para o <img> reservar o espaço.
   * Vazio → o card usa o avatar de iniciais, mantendo a identidade visual.
   * `headline`: a única frase do cartão.
   *
   * `headline` fala de RELAÇÃO, não de stack: com quem o cliente vai
   * falar, em que etapas e até quando. É o único recorte em que os dois cartões
   * podem dizer coisas parecidas sem mentir — porque aqui eles fazem, de fato,
   * a mesma coisa.
   */
  members: [
    {
      name: 'Enzo Pontes do Nascimento',
      role: 'Desenvolvedor',
      initials: 'EN',
      photo: '/equipe/enzo.jpg',
      photoSize: { width: 1086, height: 1448 },
      headline: 'Você fala com ele do primeiro contato à entrega',
      links: {
        github: enzo.github,
        portfolio: enzo.portfolio,
      },
    },
    {
      name: 'Luis Ricardo Soares',
      role: 'Desenvolvedor',
      initials: 'LS',
      photo: '/equipe/luis.jpg',
      photoSize: { width: 1024, height: 1536 },
      headline: 'Do que foi combinado ao site no ar, sem intermediário',
      links: {
        github: luis.github,
        portfolio: luis.portfolio,
      },
    },
  ],
}

/* -------------------------------------------------------------------------- */
/*  8 · FAQ                                                                   */
/* -------------------------------------------------------------------------- */
export const faq = {
  title: 'As dúvidas que chegam antes do primeiro contato',
  subtitle: 'Respostas curtas, direto ao ponto. Se a sua não estiver aqui, é só perguntar.',
  helper: {
    title: 'Fale com quem desenvolve',
    text: 'Sua dúvida não está aqui? Pergunte direto — resposta rápida, sem compromisso.',
    cta: 'Fazer uma pergunta',
  },

  search: {
    label: 'Buscar nas dúvidas',
    placeholder: 'Busque por orçamento, suporte, celular…',
    results: '{n} de {total} dúvidas',
    empty: 'Nenhuma dúvida com esse termo — mas a gente responde a sua.',
    clear: 'Limpar busca',
  },
  answerBy: 'LZdev respondeu',

  /**
   * Ordem = ordem de exibição.
   * `icon`: o ícone da pergunta (nome em primitives/Icon.jsx); EN e ES herdam.
   * `tag`: o assunto da resposta, exibido como selo no fim dela.
   * Respostas curtas de propósito: duas frases resolvem a dúvida e quem quiser
   * detalhe fala com a gente — é esse o próximo passo que a seção quer.
   */
  items: [
    /**
     * As duas primeiras perguntas mudaram de RESPOSTA, não de assunto: elas
     * publicavam tabela de preço e de semanas. Continuam sendo as duas dúvidas
     * que chegam primeiro, e agora explicam COMO se chega ao número — que é a
     * resposta honesta quando ninguém sabe ainda o escopo.
     */
    {
      icon: 'briefcase',
      q: 'Como funciona o orçamento?',
      tag: 'Orçamento',
      a: 'A primeira conversa é para entender o que você precisa: o que o site ou o sistema tem de fazer, quem vai usar e o que já existe hoje. Com isso na mão você recebe uma proposta de escopo fechado, e nada muda no meio do caminho sem você aprovar antes.',
    },
    {
      icon: 'layers',
      q: 'Como funciona do primeiro contato até a entrega?',
      tag: 'Processo',
      a: 'Conversa, proposta com escopo fechado, protótipo aprovado no Figma, desenvolvimento em ambiente de homologação que você acompanha, entrega e suporte. Cada etapa é aprovada antes de a próxima começar.',
    },
    {
      icon: 'rotate',
      q: 'Posso solicitar alterações?',
      tag: 'Escopo',
      a: 'Pode, e é esperado que aconteça. Os ajustes previstos no escopo entram sem custo extra; o que amplia o escopo original é orçado antes de qualquer execução, então nenhuma fatura surpreende você.',
    },
    {
      icon: 'devices',
      q: 'O site funciona no celular?',
      tag: 'Responsivo',
      a: 'Sim, e essa é a prioridade — a maior parte dos acessos vem de celular. Todo projeto nasce pensando na tela pequena e é testado de verdade em celular, tablet, notebook e monitor grande.',
    },
    {
      icon: 'blocks',
      q: 'Desenvolvem sistemas personalizados?',
      tag: 'Sob medida',
      a: 'É exatamente o nosso foco. Nada de template nem de encaixar a sua operação num software de prateleira: mapeamos o seu processo e construímos as regras, permissões e fluxos em cima dele. O código é seu.',
    },
    {
      icon: 'lifebuoy',
      q: 'Vocês oferecem suporte?',
      tag: 'Suporte',
      a: 'Sim, entrega não é despedida. Cuidamos de correções, atualizações de segurança, performance e novas funcionalidades conforme o negócio evolui — de forma pontual ou em plano mensal.',
    },
    {
      icon: 'globe',
      q: 'Atendem empresas de fora da região?',
      tag: 'Atendimento',
      a: 'Atendemos todo o Brasil de forma remota: reuniões por vídeo, acompanhamento online e contato por WhatsApp e e-mail. A distância não muda o padrão de entrega nem o tempo de resposta.',
    },
  ],
}

/* -------------------------------------------------------------------------- */
/*  9 · FALE COM A GENTE                                                      */
/* -------------------------------------------------------------------------- */
export const contactSection = {
  title: 'Descreva o desafio. Nós desenhamos a solução.',
  subtitle:
    'Quatro campos e a gente responde com as próximas etapas. Se quiser adiantar o diagnóstico, conte o desafio na descrição — o campo é opcional.',
  /* "Retorno em até 2 horas úteis" saiu: era um prazo publicado — e um que um
     time de duas pessoas não controla em dia de entrega —, do tipo que o
     visitante cobra no minuto 121. As duas linhas que sobraram são as que a
     LZdev consegue cumprir sempre. */
  reassurance: ['Diagnóstico inicial sem custo', 'Seus dados não são compartilhados'],

  /**
   * O que acontece DEPOIS de clicar, escrito antes do clique.
   * O botão não envia um e-mail: ele monta a mensagem e abre o WhatsApp com ela
   * pronta. Descobrir isso só quando a aba abre é a diferença entre "que bom,
   * já está escrito" e "espera, eu não pedi isso" — e a segunda reação fecha a
   * aba. `submitNote` fica ao lado do botão; `sent` é a confirmação.
   */
  submitNote:
    'Ao enviar, abrimos o WhatsApp com a sua solicitação já escrita. Você lê, ajusta se quiser e manda.',
  sent: 'Tudo pronto — abrimos o WhatsApp com a sua solicitação preenchida. Se a aba não abriu, verifique o bloqueador de pop-ups ou use um dos canais ao lado.',
  direct: {
    title: 'Prefere falar direto?',
    text: 'Escolha o canal que preferir. Respondemos rápido em todos.',
    socialsLabel: 'Também estamos aqui',

    /**
     * Painel do canal de e-mail.
     *
     * Um `mailto:` sozinho é aposta: em máquina sem cliente de e-mail
     * configurado — a maioria de quem usa webmail no navegador — o clique não
     * faz absolutamente nada, e o visitante conclui que o site está quebrado.
     * Por isso o botão abre um painel com TRÊS saídas: o Gmail na web (o caso
     * mais comum no Brasil), o app de e-mail do sistema e o endereço para
     * copiar. Assunto e corpo já vão preenchidos nos dois primeiros — o mesmo
     * tratamento que os botões de WhatsApp recebem.
     *
     * `\n` no corpo: o roteiro de campos existe para o visitante não travar no
     * "não sei o que escrever". Ele pode apagar tudo e escrever à mão.
     */
    email: {
      openLabel: 'Enviar um e-mail',
      /** O endereço em si NÃO mora aqui: ele vem de `contact.email`. */
      panelTitle: 'Enviar para',
      subject: 'Solicitação de projeto — site LZdev',
      body: 'Olá, equipe LZdev!\n\nVim pelo site e gostaria de conversar sobre um projeto.\n\nNome:\nEmpresa:\nTelefone:\nO que eu preciso:\n',
      gmail: 'Abrir no Gmail',
      app: 'Abrir meu app de e-mail',
      copy: 'Copiar endereço',
      copied: 'Endereço copiado',
      note: 'O assunto e o texto inicial já vão preenchidos. Você revisa antes de enviar.',
    },
  },
}

/* -------------------------------------------------------------------------- */
/*  FOOTER                                                                    */
/* -------------------------------------------------------------------------- */
export const footer = {
  /* A tagline diz o serviço, como o H1 — é o texto que fecha a página e o que
     um leitor de tela lê no rodapé para saber onde está. */
  tagline:
    'Desenvolvimento de sites, landing pages e sistemas web sob medida — da tela ao banco de dados.',

  /**
   * Atalhos do rodapé: são OITO, um para cada seção abaixo do Hero, na ordem em
   * que aparecem na página — nenhuma fica órfã, sem nada que aponte para ela.
   * "Tecnologias" entrou aqui quando "Nossos números" saiu da página (21/10/2026):
   * é a seção que faltava no rodapé, e com ela a grade volta a fechar em oito.
   *
   * Oito é o número máximo antes de a grade quebrar feio: em 2 colunas
   * (celular) e 4 (a partir de sm), oito fecham duas fileiras exatas. Um nono
   * link deixaria um item órfão numa terceira linha.
   *
   * O texto de cada link nomeia o destino: nenhum "clique aqui" e nenhum rótulo
   * que só faz sentido depois de chegar lá.
   */
  columns: [
    {
      title: 'Navegação',
      links: [
        { label: 'Serviços', href: '/servicos' },
        { label: 'Projetos', href: '/projetos' },
        { label: 'Tecnologias', href: '/tecnologias' },
        { label: 'Custo invisível', href: '/custo-invisivel' },
      ],
    },
    {
      title: 'Empresa',
      links: [
        { label: 'Diferenciais', href: '/diferenciais' },
        { label: 'Equipe', href: '/equipe' },
        { label: 'Perguntas frequentes', href: '/faq' },
        { label: 'Fale com a gente', href: '/contato' },
      ],
    },
  ],
  rights: 'Todos os direitos reservados.',
  madeBy: 'Desenvolvido pela própria LZdev — como todo projeto que entregamos.',
}

/* -------------------------------------------------------------------------- */
/*  TEXTOS DE INTERFACE                                                       */
/*                                                                            */
/*  Rótulos de botão, mensagens de validação e textos para leitor de tela que */
/*  moravam fixos dentro dos componentes. Com três idiomas, nenhum texto pode */
/*  ficar no JSX: o que não está aqui (e nos irmãos site.en.js e site.es.js)  */
/*  sairia em português na página em inglês.                                  */
/*                                                                            */
/*  `{name}`, `{n}`, `{total}`… são trocados por `fill()` (src/i18n).          */
/* -------------------------------------------------------------------------- */
export const ui = {
  skipLink: 'Ir para o conteúdo',
  newTab: '(abre em nova aba)',

  nav: {
    label: 'Navegação principal',
    home: 'LZdev — voltar ao início da página',
    open: 'Abrir menu de navegação',
    close: 'Fechar menu de navegação',
  },

  /** Seletor de idioma do header. `label` nomeia o botão para o leitor de tela. */
  language: {
    label: 'Idioma do site: {name}. Trocar idioma',
    menu: 'Escolha o idioma',
  },

  carousel: {
    role: 'carrossel',
    slide: 'slide',
    position: '{n} de {total}',
    prev: 'Item anterior',
    next: 'Próximo item',
    goTo: 'Ir para o item {n} de {total}',
    status: 'Item {n} de {total}',
  },

  projects: {
    carousel: 'Projetos em destaque',
    shotAlt: 'Interface do projeto {name}',
    shotSoon: 'Captura em breve',
    stack: 'Tecnologias',
    /** Nome da lista de projetos nos dados estruturados. */
    schemaName: 'Projetos desenvolvidos pela LZdev',
  },


  team: { photoAlt: 'Foto de {name}', portfolio: 'Portfólio' },

  contact: {
    form: 'Solicitação de orçamento',
    optional: '(opcional)',
    privacy: 'Suas informações são usadas apenas para responder ao seu contato.',
    /**
     * `br`: máscara (00) 00000-0000 e DDD obrigatório. Os outros idiomas usam
     * `intl` — telefone de fora do Brasil não cabe na máscara brasileira, e
     * travar o campo nela impediria o contato de quem a página em inglês ou
     * espanhol existe para atender.
     */
    phoneFormat: 'br',
    fields: {
      name: { label: 'Nome', placeholder: 'Seu nome completo' },
      company: { label: 'Empresa', placeholder: 'Nome da sua empresa' },
      phone: { label: 'Telefone', placeholder: '(00) 00000-0000' },
      email: { label: 'E-mail', placeholder: 'voce@empresa.com.br' },
      message: {
        label: 'Descrição do projeto',
        hint: 'Quanto mais contexto, mais preciso o diagnóstico — mas dá para conversar sem isso.',
        placeholder:
          'Ex.: hoje controlamos os pedidos em planilha e perdemos informação toda semana. Precisamos de um sistema onde a equipe registre tudo em um só lugar.',
      },
    },
    errors: {
      name: 'Informe seu nome completo.',
      email: 'Informe um e-mail válido.',
      phone: 'Informe um telefone com DDD.',
    },
    /** A mensagem que chega no WhatsApp do time — em negrito do próprio WhatsApp. */
    message: {
      title: '*Nova solicitação de projeto — site LZdev*',
      name: 'Nome',
      company: 'Empresa',
      phone: 'Telefone',
      email: 'E-mail',
      description: 'Descrição',
    },
    whatsappGreeting: 'Olá, {person}! Vim pelo site da LZdev e gostaria de conversar sobre um projeto.',
  },

  whatsappFab: {
    message: 'Olá! Vim pelo site da LZdev e gostaria de conversar.',
    label: 'Conversar pelo WhatsApp (abre em nova aba)',
    title: 'Conversar pelo WhatsApp',
  },

  footer: { label: 'Links do rodapé' },

  notFound: {
    home: 'LZdev — voltar ao início',
    title: 'Ops! Essa página não existe.',
    text: 'O endereço pode ter mudado ou estar incompleto. Você pode voltar à página inicial e continuar por lá.',
    back: 'Voltar para a página inicial',
    contact: 'Falar com a nossa equipe',
  },
}
