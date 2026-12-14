/**
 * Conteúdo do site em ESPANHOL — servido em /es.
 *
 * Mesma forma de src/data/site.js, campo a campo; o porquê de cada texto está
 * documentado lá. Espanhol neutro da América Latina, tratando o visitante por
 * "tú" — o equivalente ao "você" do português, e não o "usted" formal.
 * Vocabulário latino-americano onde a Espanha diria outra coisa: "cotización"
 * (não "presupuesto"), "celular" (não "móvil"), "a la medida".
 *
 * Só o que é TEXTO mora aqui; o resto vem de site.js por `translate()` (ver
 * site.en.js).
 */
import * as pt from './site.js'

/** Funde a tradução com o item português de mesma posição — ver site.en.js. */
const translate = (items, texts) => items.map((item, i) => ({ ...item, ...texts[i] }))

export { contact, primaryWhatsapp, whatsappLink, emailLink, activeSocials, socialsByPerson } from './site.js'

export const navLinks = translate(pt.navLinks, [
  { label: 'Servicios' },
  { label: 'Proyectos' },
  { label: 'Tecnologías' },
  { label: 'Equipo' },
  { label: 'FAQ' },
])

export const primaryCta = 'Solicitar cotización'

export const hero = {
  title: [
    [{ text: 'Desarrollamos' }],
    [{ text: 'sitios', accent: true }, { text: ' y ' }, { text: 'sistemas web', accent: true }],
    [{ text: 'a la medida.' }],
  ],
  /** Ver `hero.titleFit` em site.en.js. */
  titleFit: '9.2cqw',
  subtitle:
    'LZdev crea landing pages, sitios web y sistemas de gestión desde cero para tu proceso — de la interfaz a la base de datos, con alcance cerrado antes de empezar.',
  secondaryCta: 'Ver proyectos',
  dragHint: 'Arrastra para girar',
}

export const services = {
  title: 'Lo que desarrollamos',
  subtitle: 'Tres formatos, una forma de trabajar: alcance cerrado y el código a tu nombre.',
  idealFor: 'Ideal para',
  items: translate(pt.services.items, [
    {
      name: 'Landing page',
      what: 'Una página, un objetivo.',
      audience: 'promocionar un servicio, producto o campaña',
      includes: ['La decisión en un solo scroll', 'Atajo a WhatsApp', 'Lista para anuncios'],
    },
    {
      name: 'Sitio web corporativo',
      what: 'La presencia completa de tu empresa en internet.',
      audience: 'ser encontrado y transmitir confianza',
      includes: ['Servicios, portafolio y contacto', 'Estructura para Google', 'Fácil de ampliar después'],
    },
    {
      name: 'Sistema web a la medida',
      what: 'El software de tu operación, hecho para tu proceso.',
      audience: 'operaciones que viven en hojas de cálculo, papel o WhatsApp',
      includes: ['Login con permisos por perfil', 'Registros e informes en un panel', 'Tus reglas, no las de un software genérico'],
    },
  ]),
  closing: {
    text: '¿No sabes qué formato encaja? Cuéntanos cómo funciona tu operación y te lo indicamos.',
    note: 'Atención remota en todo Brasil, por videollamada, WhatsApp y correo electrónico.',
  },
}

export const projects = {
  title: 'Resultados entregados',
  subtitle: 'Lo que ya está publicado — ábrelo y compruébalo en línea.',
  hint: 'Desliza hacia el lado para ver los demás proyectos',
  items: translate(pt.projects.items, [
    {
      category: 'Plataforma online',
      text: 'Fileosophy reúne más de 70 herramientas para convertir, comprimir y editar videos, audios, imágenes, PDF y documentos. Casi todo funciona en el navegador: gratis, sin registro y sin enviar tus archivos a nadie.',
    },
    {
      category: 'Herramienta online',
      text: 'Global Time muestra la hora exacta sincronizada con tu zona horaria y reúne cronómetro, temporizador, calendario, husos horarios y clima, en 13 idiomas, con una interfaz moderna, responsiva e intuitiva.',
    },
  ]),
  cta: 'Abrir el sitio en línea',
  soon: 'Publicación próximamente',
}

const [frontEnd, backEnd, workflow] = pt.tools.groups

export const tools = {
  title: 'El stack detrás de cada entrega',
  subtitle: 'Elegir la tecnología correcta es nuestro trabajo. Esta es la base de cada entrega.',
  hint: 'Pasa el mouse sobre un logo para ver por qué',
  groups: [
    {
      ...frontEnd,
      label: 'Front-end',
      caption: 'Lo que tu cliente ve y usa',
      items: translate(frontEnd.items, [
        { text: 'Interfaces por componentes, rápidas y fáciles de evolucionar.' },
        { text: 'Tipado que revela el error antes de que llegue a producción.' },
        { text: 'Diseño consistente y un CSS que no crece sin control.' },
        { text: 'Base responsiva madura para pantallas administrativas.' },
      ]),
      extrasLabel: 'Base de todo proyecto',
      extras: translate(frontEnd.extras, [
        { text: 'La estructura de toda página: títulos, textos, enlaces y formularios.' },
        { text: 'El aspecto: colores, espacios, diseño y adaptación a cada pantalla.' },
        { text: 'La interacción: menús, formularios y todo lo que responde al clic.' },
      ]),
    },
    {
      ...backEnd,
      label: 'Back-end y datos',
      caption: 'La regla de negocio y la información',
      items: translate(backEnd.items, [
        { text: 'Madurez y hosting accesible para reglas de negocio.' },
        { text: 'Estructura robusta con seguridad y autenticación listas.' },
        { text: 'APIs y automatizaciones de alto rendimiento en tiempo real.' },
        { text: 'Datos íntegros, consultas rápidas y respaldos confiables.' },
      ]),
    },
    {
      ...workflow,
      label: 'Diseño, build y control de versiones',
      caption: 'Cómo nace el proyecto, se arma y queda rastreable',
      items: translate(workflow.items, [
        { text: 'Prototipo navegable aprobado antes de la primera línea de código.' },
        { text: 'Historial completo: cualquier cambio es reversible.' },
        { text: 'Código alojado y revisado: el proyecto nunca vive en una sola máquina.' },
        { text: 'Dependencias PHP con versión fija: el mismo entorno en todas partes.' },
      ]),
    },
  ],
}

export const invisibleCost = {
  title: 'No tener un sitio web profesional no aparece en la cuenta — pero lo pagas',
  subtitle: 'Ninguna de estas pérdidas llega con factura. Ocurren en silencio, todos los días.',
  heard: {
    label: 'Frases que ya escuchaste',
    quotes: [
      '¿Tienen sitio web? Busqué y no encontré nada.',
      'Mándame todo por WhatsApp y después lo veo.',
      'Cerré con la otra empresa — su presentación me dio más confianza.',
    ],
  },
  columns: {
    now: 'Hoy, sin sitio web',
    after: 'Con el sitio en línea',
  },
  toggle: {
    open: 'Ver la solución',
    close: 'Cerrar',
  },
  items: translate(pt.invisibleCost.items, [
    {
      title: 'Credibilidad en duda',
      text: 'Antes de llamar, el cliente investiga. Sin sitio web, no sabe el tamaño ni la seriedad de tu operación.',
      consequence: 'El contacto muere antes de existir',
      fix: 'Quien busca encuentra estructura, trabajos entregados y un canal de contacto — y llama con la decisión medio tomada.',
    },
    {
      title: 'Ventas perdidas fuera de horario',
      text: 'La decisión de compra rara vez ocurre de lunes a viernes, de 8:00 a 18:00. La intención se enfría hasta que alguien responde.',
      consequence: 'Demanda que llega cuando nadie atiende',
      fix: 'El sitio presenta, responde las dudas comunes y recibe el pedido a las 23:00 de un domingo, sin nadie de guardia.',
    },
    {
      title: 'Presencia alquilada en redes',
      text: 'Perfil suspendido, alcance reducido por el algoritmo o cuenta perdida — y todo el historial comercial se va con ella.',
      consequence: 'Las reglas son de otro dueño',
      fix: 'Dominio, contenido y contactos a tu nombre. La red social vuelve a ser vitrina, y no tu dirección.',
    },
    {
      title: 'La competencia adelante',
      text: 'En la comparación lado a lado, gana quien presenta mejor la propuesta — no siempre quien entrega mejor.',
      consequence: 'Pierdes antes de poder argumentar',
      fix: 'Llegas a la reunión ya presentado, al mismo nivel de quien invirtió en estructura hace años.',
    },
    {
      title: 'Invisible en Google',
      text: 'Quien busca tu servicio hoy encuentra a quien invirtió en contenido. Tú no estás entre las opciones.',
      consequence: 'Demanda lista yéndose a otro lugar',
      fix: 'Páginas indexables, SEO y datos estructurados desde la primera entrega: apareces para quien ya quiere comprar.',
    },
  ]),
  closing: {
    title: 'Cada mes sin sitio web es un mes pagando esta cuenta',
    text: 'La buena noticia: ninguno de estos puntos es difícil de resolver. Es estructura, no suerte.',
  },
}

export const why = {
  title: 'Hecho bien ahora cuesta menos que rehecho después',
  subtitle: 'Nuestro estándar de ingeniería existe para que nunca tengas que empezar de nuevo.',
  items: translate(pt.why.items, [
    {
      title: 'Desarrollo a la medida',
      text: 'Nada de plantillas: tus reglas, tu flujo.',
    },
    {
      title: 'Rendimiento y velocidad',
      text: 'Una página rápida retiene al cliente.',
    },
    {
      title: 'Diseño moderno',
      text: 'Agradable a la vista, fácil de usar.',
    },
    {
      title: 'SEO optimizado',
      text: 'Listo para Google desde la primera entrega.',
    },
    {
      title: 'Código limpio',
      text: 'Cualquier dev lo asume sin reescribir.',
    },
    {
      title: 'Soporte continuo',
      text: 'La entrega no es una despedida.',
    },
    {
      title: 'Responsividad completa',
      text: 'Probado del celular a la pantalla grande.',
    },
  ]),
}

export const team = {
  title: 'Hablas directo con quien escribe el código',
  subtitle: 'Sin intermediarios ni recados: equipo reducido, contacto directo.',
  members: translate(pt.team.members, [
    {
      role: 'Desarrollador',
      headline: 'Hablas con él desde el primer contacto hasta la entrega',
    },
    {
      role: 'Desarrollador',
      headline: 'De lo acordado al sitio en línea, sin intermediarios',
    },
  ]),
}

export const faq = {
  title: 'Las dudas que llegan antes del primer contacto',
  subtitle: 'Respuestas cortas, directo al punto. Si la tuya no está aquí, solo pregunta.',
  helper: {
    title: 'Habla con quien desarrolla',
    text: '¿Tu duda no está aquí? Pregúntanos directo — respuesta rápida, sin compromiso.',
    cta: 'Hacer una pregunta',
  },
  search: {
    label: 'Buscar en las dudas',
    placeholder: 'Busca presupuesto, soporte, celular…',
    results: '{n} de {total} dudas',
    empty: 'Ninguna duda con ese término — pero respondemos la tuya.',
    clear: 'Limpiar búsqueda',
  },
  answerBy: 'LZdev respondió',
  items: translate(pt.faq.items, [
    {
      q: '¿Cómo funciona la cotización?',
      tag: 'Cotización',
      a: 'La primera conversación sirve para entender lo que necesitas: qué tiene que hacer el sitio o el sistema, quién lo va a usar y qué existe hoy. Con eso recibes una propuesta de alcance cerrado, y nada cambia en el camino sin tu aprobación previa.',
    },
    {
      q: '¿Cómo es el proceso del primer contacto a la entrega?',
      tag: 'Proceso',
      a: 'Conversación, propuesta con alcance cerrado, prototipo aprobado en Figma, desarrollo en un entorno de pruebas que puedes seguir, entrega y soporte. Cada etapa se aprueba antes de que empiece la siguiente.',
    },
    {
      q: '¿Puedo solicitar cambios?',
      tag: 'Alcance',
      a: 'Sí, y es lo esperado. Los ajustes previstos en el alcance no tienen costo extra; lo que amplía el alcance original se cotiza antes de cualquier ejecución, así ninguna factura te sorprende.',
    },
    {
      q: '¿El sitio funciona en el celular?',
      tag: 'Responsivo',
      a: 'Sí, y es la prioridad — la mayor parte de las visitas viene del celular. Todo proyecto nace pensado para la pantalla pequeña y se prueba de verdad en celular, tablet, notebook y monitor grande.',
    },
    {
      q: '¿Desarrollan sistemas personalizados?',
      tag: 'A la medida',
      a: 'Es exactamente nuestro foco. Nada de plantillas ni de encajar tu operación en un software genérico: mapeamos tu proceso y construimos las reglas, permisos y flujos sobre él. El código es tuyo.',
    },
    {
      q: '¿Ofrecen soporte?',
      tag: 'Soporte',
      a: 'Sí, la entrega no es una despedida. Nos encargamos de correcciones, actualizaciones de seguridad, rendimiento y nuevas funcionalidades a medida que el negocio evoluciona — de forma puntual o con un plan mensual.',
    },
    {
      q: '¿Atienden empresas de otras regiones?',
      tag: 'Atención',
      a: 'Atendemos todo Brasil de forma remota: reuniones por video, seguimiento en línea y contacto por WhatsApp y correo electrónico. La distancia no cambia el estándar de entrega ni el tiempo de respuesta.',
    },
  ]),
}

export const contactSection = {
  title: 'Describe el desafío. Nosotros diseñamos la solución.',
  subtitle:
    'Cuatro campos y te respondemos con los próximos pasos. Si quieres adelantar el diagnóstico, cuenta el desafío en la descripción — el campo es opcional.',
  reassurance: ['Diagnóstico inicial sin costo', 'Tus datos no se comparten'],
  submitNote: 'Al enviar, abrimos WhatsApp con tu solicitud ya escrita. La lees, la ajustas si quieres y la envías.',
  sent: 'Todo listo — abrimos WhatsApp con tu solicitud completa. Si la pestaña no se abrió, revisa el bloqueador de ventanas emergentes o usa uno de los canales de al lado.',
  direct: {
    title: '¿Prefieres hablar directo?',
    text: 'Elige el canal que prefieras. Respondemos rápido en todos.',
    socialsLabel: 'También estamos aquí',
    email: {
      openLabel: 'Enviar un correo',
      panelTitle: 'Enviar a',
      subject: 'Solicitud de proyecto — sitio LZdev',
      body: 'Hola, equipo LZdev:\n\nLlegué por el sitio web y me gustaría conversar sobre un proyecto.\n\nNombre:\nEmpresa:\nTeléfono:\nLo que necesito:\n',
      gmail: 'Abrir en Gmail',
      app: 'Abrir mi app de correo',
      copy: 'Copiar dirección',
      copied: 'Dirección copiada',
      note: 'El asunto y el texto inicial ya van completos. Lo revisas antes de enviar.',
    },
  },
}

export const footer = {
  tagline: 'Desarrollo de sitios web, landing pages y sistemas web a la medida — de la interfaz a la base de datos.',
  columns: [
    {
      title: 'Navegación',
      links: translate(pt.footer.columns[0].links, [
        { label: 'Servicios' },
        { label: 'Proyectos' },
        { label: 'Tecnologías' },
        { label: 'Costo invisible' },
      ]),
    },
    {
      title: 'Empresa',
      links: translate(pt.footer.columns[1].links, [
        { label: 'Diferenciales' },
        { label: 'Equipo' },
        { label: 'Preguntas frecuentes' },
        { label: 'Habla con nosotros' },
      ]),
    },
  ],
  rights: 'Todos los derechos reservados.',
  madeBy: 'Desarrollado por la propia LZdev — como todo proyecto que entregamos.',
}

export const ui = {
  skipLink: 'Ir al contenido',
  newTab: '(se abre en una pestaña nueva)',
  nav: {
    label: 'Navegación principal',
    home: 'LZdev — volver al inicio de la página',
    open: 'Abrir menú de navegación',
    close: 'Cerrar menú de navegación',
  },
  language: {
    label: 'Idioma del sitio: {name}. Cambiar idioma',
    menu: 'Elige el idioma',
  },
  carousel: {
    role: 'carrusel',
    slide: 'diapositiva',
    position: '{n} de {total}',
    prev: 'Elemento anterior',
    next: 'Elemento siguiente',
    goTo: 'Ir al elemento {n} de {total}',
    status: 'Elemento {n} de {total}',
    hint: 'Desliza hacia el lado o usa las flechas',
  },
  projects: {
    carousel: 'Proyectos destacados',
    shotAlt: 'Interfaz del proyecto {name}',
    shotSoon: 'Captura próximamente',
    stack: 'Tecnologías',
    schemaName: 'Proyectos desarrollados por LZdev',
  },
  team: { photoAlt: 'Foto de {name}', portfolio: 'Portafolio' },
  contact: {
    form: 'Solicitud de cotización',
    optional: '(opcional)',
    privacy: 'Tu información se usa solo para responder a tu mensaje.',
    phoneFormat: 'intl',
    fields: {
      name: { label: 'Nombre', placeholder: 'Tu nombre completo' },
      company: { label: 'Empresa', placeholder: 'Nombre de tu empresa' },
      phone: { label: 'Teléfono', placeholder: '+52 55 1234 5678' },
      email: { label: 'Correo electrónico', placeholder: 'tu@empresa.com' },
      message: {
        label: 'Descripción del proyecto',
        hint: 'Cuanto más contexto, más preciso el diagnóstico — pero podemos conversar sin eso.',
        placeholder:
          'Ej.: hoy controlamos los pedidos en una hoja de cálculo y perdemos información cada semana. Necesitamos un sistema donde el equipo registre todo en un solo lugar.',
      },
    },
    errors: {
      name: 'Escribe tu nombre completo.',
      email: 'Escribe un correo electrónico válido.',
      phone: 'Escribe un teléfono con código de país.',
    },
    message: {
      title: '*Nueva solicitud de proyecto — sitio LZdev (ES)*',
      name: 'Nombre',
      company: 'Empresa',
      phone: 'Teléfono',
      email: 'Correo',
      description: 'Descripción',
    },
    whatsappGreeting: '¡Hola, {person}! Llegué por el sitio de LZdev y me gustaría conversar sobre un proyecto.',
  },
  whatsappFab: {
    message: '¡Hola! Llegué por el sitio de LZdev y me gustaría conversar.',
    label: 'Conversar por WhatsApp (se abre en una pestaña nueva)',
    title: 'Conversar por WhatsApp',
  },
  footer: { label: 'Enlaces del pie de página' },
  notFound: {
    home: 'LZdev — volver al inicio',
    title: '¡Ups! Esta página no existe.',
    text: 'La dirección puede haber cambiado o estar incompleta. Puedes volver a la página de inicio y seguir desde allí.',
    back: 'Volver a la página de inicio',
    contact: 'Hablar con nuestro equipo',
  },
}
