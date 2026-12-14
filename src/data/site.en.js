/**
 * Conteúdo do site em INGLÊS — servido em /en.
 *
 * Mesma forma de src/data/site.js, campo a campo. O PORQUÊ de cada texto e de
 * cada regra (sem preço, sem prazo, sem número sem comprovação) está
 * documentado lá e vale aqui igual: o `npm run check` aplica as mesmas travas
 * à página em inglês.
 *
 * Só o que é TEXTO mora aqui. Links, contatos, imagens, ícones e stacks vêm do
 * português por `translate()` — um GitHub trocado num arquivo só vale para os
 * três idiomas, e nenhum deles fica com um link velho.
 */
import * as pt from './site.js'

/**
 * Funde a tradução com o item português de MESMA POSIÇÃO: o que a tradução
 * não traz (ícone, imagem, URL…) continua vindo de site.js.
 * ⚠️  Reordenou ou incluiu um item em site.js? Faça o mesmo aqui.
 */
const translate = (items, texts) => items.map((item, i) => ({ ...item, ...texts[i] }))

export { contact, primaryWhatsapp, whatsappLink, emailLink, activeSocials, socialsByPerson } from './site.js'

export const navLinks = translate(pt.navLinks, [
  { label: 'Services' },
  { label: 'Projects' },
  { label: 'Technologies' },
  { label: 'Team' },
  { label: 'FAQ' },
])

export const primaryCta = 'Request a quote'

export const hero = {
  title: [
    [{ text: 'We build' }],
    [{ text: 'websites', accent: true }, { text: ' and ' }, { text: 'web systems', accent: true }],
    [{ text: 'tailor-made.' }],
  ],
  /**
   * Largura do título em unidades da coluna (cqw). A linha mais longa em
   * inglês ("websites and web systems") é mais comprida que a portuguesa, e no
   * 9.6cqw padrão ela quebraria em duas no celular.
   */
  titleFit: '7.9cqw',
  subtitle:
    'LZdev builds landing pages, websites and management systems from scratch around your process — from the interface to the database, with a fixed scope before we start.',
  secondaryCta: 'See projects',
  dragHint: 'Drag to rotate',
}

export const services = {
  title: 'What we build',
  subtitle: 'Three formats, one way of working: fixed scope and the code in your name.',
  idealFor: 'Ideal for',
  items: translate(pt.services.items, [
    {
      name: 'Landing page',
      what: 'One page, one goal.',
      audience: 'promoting a service, product or campaign',
      includes: ['The decision in one scroll', 'A shortcut to WhatsApp', 'Ready for paid ads'],
    },
    {
      name: 'Business website',
      what: 'Your company’s complete presence online.',
      audience: 'being found and trusted',
      includes: ['Services, portfolio and contact', 'Structure built for Google', 'Easy to grow later'],
    },
    {
      name: 'Custom web system',
      what: 'The software for your operation, built for your process.',
      audience: 'operations living in spreadsheets, paper or WhatsApp',
      includes: ['Login with role-based access', 'Records and reports in one dashboard', 'Your rules, not off-the-shelf ones'],
    },
  ]),
  closing: {
    text: 'Not sure which format fits? Tell us how your operation works and we’ll point the way.',
    note: 'Remote service across Brazil, by video call, WhatsApp and email.',
  },
}

export const projects = {
  title: 'Work delivered',
  subtitle: 'What is already live — open it and see for yourself.',
  hint: 'Swipe sideways to see the other projects',
  items: translate(pt.projects.items, [
    {
      category: 'Online platform',
      text: 'Fileosophy brings together more than 70 tools to convert, compress and edit videos, audio, images, PDFs and documents. Almost everything runs in the browser: free, no sign-up, and your files are never uploaded anywhere.',
    },
    {
      category: 'Online tool',
      text: 'Global Time shows the exact time synced to your time zone, plus a stopwatch, timer, calendar, world clocks and weather, in 13 languages, with a modern, responsive and intuitive interface.',
    },
  ]),
  cta: 'Open the live site',
  soon: 'Coming soon',
}

const [frontEnd, backEnd, workflow] = pt.tools.groups

export const tools = {
  title: 'The stack behind every delivery',
  subtitle: 'Choosing the right technology is our job. This is the foundation of every delivery.',
  hint: 'Hover over a logo to see why',
  groups: [
    {
      ...frontEnd,
      label: 'Front-end',
      caption: 'What your customer sees and uses',
      items: translate(frontEnd.items, [
        { text: 'Component-based interfaces, fast and easy to evolve.' },
        { text: 'Typing that reveals the bug before it reaches production.' },
        { text: 'Consistent design and CSS that never grows out of control.' },
        { text: 'A mature responsive base for admin screens.' },
      ]),
      extrasLabel: 'The base of every project',
      extras: translate(frontEnd.extras, [
        { text: 'The structure of every page: headings, text, links and forms.' },
        { text: 'The look: colors, spacing, layout and fitting every screen.' },
        { text: 'The interaction: menus, forms and everything that reacts to a click.' },
      ]),
    },
    {
      ...backEnd,
      label: 'Back-end and data',
      caption: 'Business rules and information',
      items: translate(backEnd.items, [
        { text: 'Maturity and affordable hosting for business rules.' },
        { text: 'A robust framework with security and authentication built in.' },
        { text: 'High-performance, real-time APIs and automations.' },
        { text: 'Consistent data, fast queries and reliable backups.' },
      ]),
    },
    {
      ...workflow,
      label: 'Design, build and version control',
      caption: 'How the project is born, assembled and kept traceable',
      items: translate(workflow.items, [
        { text: 'A clickable prototype approved before the first line of code.' },
        { text: 'Full history: any change can be reverted.' },
        { text: 'Hosted, reviewed code: the project never lives on a single machine.' },
        { text: 'Locked PHP dependency versions: the same environment everywhere.' },
      ]),
    },
  ],
}

export const invisibleCost = {
  title: 'Not having a professional website doesn’t show up on the bill — but you pay for it',
  subtitle: 'None of these losses comes with an invoice. They happen silently, every day.',
  heard: {
    label: 'Things you have already heard',
    quotes: [
      'Do you have a website? I searched and found nothing.',
      'Just send me everything on WhatsApp and I’ll look later.',
      'I went with the other company — their presentation made me feel more confident.',
    ],
  },
  columns: {
    now: 'Today, without a website',
    after: 'With the website live',
  },
  toggle: {
    open: 'See the fix',
    close: 'Close',
  },
  items: translate(pt.invisibleCost.items, [
    {
      title: 'Credibility in doubt',
      text: 'Before calling, the customer searches. Without a website, they can’t tell the size and seriousness of your operation.',
      consequence: 'The contact dies before it exists',
      fix: 'Whoever searches finds structure, delivered work and a contact channel — and calls with the decision half made.',
    },
    {
      title: 'Sales lost after hours',
      text: 'Buying decisions rarely happen Monday to Friday, from 8am to 6pm. Intent cools down until someone replies.',
      consequence: 'Demand that arrives when no one is there',
      fix: 'The website presents, answers the common questions and takes the order at 11pm on a Sunday, with no one on call.',
    },
    {
      title: 'Rented presence on social media',
      text: 'A suspended profile, reach cut by an algorithm or a lost account — and your entire sales history goes with it.',
      consequence: 'Someone else makes the rules',
      fix: 'Domain, content and contacts in your name. Social media goes back to being a shop window, not your address.',
    },
    {
      title: 'A competitor gets ahead',
      text: 'In a side-by-side comparison, whoever presents the proposal best wins — not always whoever delivers best.',
      consequence: 'You lose before you can make your case',
      fix: 'You walk into the meeting already introduced, on the same level as those who invested in structure years ago.',
    },
    {
      title: 'Invisible on Google',
      text: 'People searching for your service today find those who invested in content. You are not among the options.',
      consequence: 'Ready demand going elsewhere',
      fix: 'Indexable pages, SEO and structured data from the first delivery: you show up for people who already want to buy.',
    },
  ]),
  closing: {
    title: 'Every month without a website is a month paying this bill',
    text: 'The good news: none of these points is hard to fix. It is structure, not luck.',
  },
}

export const why = {
  title: 'Done right now costs less than redone later',
  subtitle: 'Our engineering standard exists so you never have to start over.',
  items: translate(pt.why.items, [
    {
      title: 'Custom development',
      text: 'No templates: your rules, your flow.',
    },
    {
      title: 'Performance and speed',
      text: 'A fast page keeps the customer.',
    },
    {
      title: 'Modern design',
      text: 'Good to look at, easy to use.',
    },
    {
      title: 'SEO-ready',
      text: 'Ready for Google from the first delivery.',
    },
    {
      title: 'Clean code',
      text: 'Any developer can take over without a rewrite.',
    },
    {
      title: 'Ongoing support',
      text: 'Delivery is not goodbye.',
    },
    {
      title: 'Fully responsive',
      text: 'Tested from phone to big screen.',
    },
  ]),
}

export const team = {
  title: 'You talk directly to the people who write the code',
  subtitle: 'No middleman and no messages passed along: a lean team, direct contact.',
  members: translate(pt.team.members, [
    {
      role: 'Developer',
      headline: 'You talk to him from first contact to delivery',
    },
    {
      role: 'Developer',
      headline: 'From what was agreed to the site going live, with no middleman',
    },
  ]),
}

export const faq = {
  title: 'The questions that come before the first contact',
  subtitle: 'Short answers, straight to the point. If yours isn’t here, just ask.',
  helper: {
    title: 'Talk to the people who build it',
    text: 'Don’t see your question here? Ask us directly — quick answer, no commitment.',
    cta: 'Ask a question',
  },
  search: {
    label: 'Search the questions',
    placeholder: 'Search for quote, support, mobile…',
    results: '{n} of {total} questions',
    empty: 'No question matches that term — but we’ll answer yours.',
    clear: 'Clear search',
  },
  answerBy: 'LZdev answered',
  items: translate(pt.faq.items, [
    {
      q: 'How does the quote work?',
      tag: 'Quote',
      a: 'The first conversation is about understanding what you need: what the website or system has to do, who will use it and what already exists today. With that in hand you receive a fixed-scope proposal, and nothing changes along the way without your approval first.',
    },
    {
      q: 'How does it work from first contact to delivery?',
      tag: 'Process',
      a: 'Conversation, fixed-scope proposal, prototype approved in Figma, development in a staging environment you can follow, delivery and support. Each stage is approved before the next one starts.',
    },
    {
      q: 'Can I request changes?',
      tag: 'Scope',
      a: 'Yes, and it is expected. Adjustments within the scope come at no extra cost; anything that expands the original scope is quoted before any work begins, so no invoice catches you by surprise.',
    },
    {
      q: 'Does the website work on mobile?',
      tag: 'Responsive',
      a: 'Yes, and that is the priority — most visits come from phones. Every project is designed for the small screen first and truly tested on phone, tablet, laptop and large monitor.',
    },
    {
      q: 'Do you build custom systems?',
      tag: 'Custom',
      a: 'That is exactly our focus. No templates and no squeezing your operation into off-the-shelf software: we map your process and build the rules, permissions and flows on top of it. The code is yours.',
    },
    {
      q: 'Do you offer support?',
      tag: 'Support',
      a: 'Yes, delivery is not goodbye. We handle fixes, security updates, performance and new features as the business evolves — on demand or with a monthly plan.',
    },
    {
      q: 'Do you work with companies outside your region?',
      tag: 'Service',
      a: 'We serve all of Brazil remotely: video meetings, online follow-up and contact by WhatsApp and email. Distance doesn’t change our delivery standard or our response time.',
    },
  ]),
}

export const contactSection = {
  title: 'Describe the challenge. We design the solution.',
  subtitle:
    'Four fields and we reply with the next steps. To speed up the diagnosis, describe the challenge in the description — the field is optional.',
  reassurance: ['Free initial diagnosis', 'Your data is never shared'],
  submitNote: 'When you submit, we open WhatsApp with your request already written. You read it, adjust it if you like and send it.',
  sent: 'All set — we opened WhatsApp with your request filled in. If the tab didn’t open, check your pop-up blocker or use one of the channels alongside.',
  direct: {
    title: 'Prefer to talk directly?',
    text: 'Pick the channel you like best. We reply quickly on all of them.',
    socialsLabel: 'You can also find us here',
    email: {
      openLabel: 'Send an email',
      panelTitle: 'Send to',
      subject: 'Project request — LZdev website',
      body: 'Hello, LZdev team!\n\nI found you through the website and would like to talk about a project.\n\nName:\nCompany:\nPhone:\nWhat I need:\n',
      gmail: 'Open in Gmail',
      app: 'Open my email app',
      copy: 'Copy address',
      copied: 'Address copied',
      note: 'The subject and opening text are already filled in. You review them before sending.',
    },
  },
}

export const footer = {
  tagline: 'Websites, landing pages and custom web systems — from the interface to the database.',
  columns: [
    {
      title: 'Navigation',
      links: translate(pt.footer.columns[0].links, [
        { label: 'Services' },
        { label: 'Projects' },
        { label: 'Technologies' },
        { label: 'Invisible cost' },
      ]),
    },
    {
      title: 'Company',
      links: translate(pt.footer.columns[1].links, [
        { label: 'Strengths' },
        { label: 'Team' },
        { label: 'Frequently asked questions' },
        { label: 'Talk to us' },
      ]),
    },
  ],
  rights: 'All rights reserved.',
  madeBy: 'Built by LZdev itself — like every project we deliver.',
}

export const ui = {
  skipLink: 'Skip to content',
  newTab: '(opens in a new tab)',
  nav: {
    label: 'Main navigation',
    home: 'LZdev — back to the top of the page',
    open: 'Open navigation menu',
    close: 'Close navigation menu',
  },
  language: {
    label: 'Site language: {name}. Change language',
    menu: 'Choose a language',
  },
  carousel: {
    role: 'carousel',
    slide: 'slide',
    position: '{n} of {total}',
    prev: 'Previous item',
    next: 'Next item',
    goTo: 'Go to item {n} of {total}',
    status: 'Item {n} of {total}',
    hint: 'Swipe sideways or use the arrows',
  },
  projects: {
    carousel: 'Featured projects',
    shotAlt: '{name} project interface',
    shotSoon: 'Screenshot coming soon',
    stack: 'Technologies',
    schemaName: 'Projects built by LZdev',
  },
  team: { photoAlt: 'Photo of {name}', portfolio: 'Portfolio' },
  contact: {
    form: 'Quote request',
    optional: '(optional)',
    privacy: 'Your information is only used to reply to your message.',
    phoneFormat: 'intl',
    fields: {
      name: { label: 'Name', placeholder: 'Your full name' },
      company: { label: 'Company', placeholder: 'Your company name' },
      phone: { label: 'Phone', placeholder: '+1 555 123 4567' },
      email: { label: 'Email', placeholder: 'you@company.com' },
      message: {
        label: 'Project description',
        hint: 'The more context, the more precise the diagnosis — but we can talk without it.',
        placeholder:
          'E.g.: today we track orders in a spreadsheet and lose information every week. We need a system where the team records everything in one place.',
      },
    },
    errors: {
      name: 'Please enter your full name.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a phone number with country code.',
    },
    message: {
      title: '*New project request — LZdev website (EN)*',
      name: 'Name',
      company: 'Company',
      phone: 'Phone',
      email: 'Email',
      description: 'Description',
    },
    whatsappGreeting: 'Hi, {person}! I found LZdev through the website and would like to talk about a project.',
  },
  whatsappFab: {
    message: 'Hi! I found LZdev through the website and would like to talk.',
    label: 'Chat on WhatsApp (opens in a new tab)',
    title: 'Chat on WhatsApp',
  },
  footer: { label: 'Footer links' },
  notFound: {
    home: 'LZdev — back to the home page',
    title: 'Oops! This page doesn’t exist.',
    text: 'The address may have changed or be incomplete. You can go back to the home page and continue from there.',
    back: 'Back to the home page',
    contact: 'Talk to our team',
  },
}
