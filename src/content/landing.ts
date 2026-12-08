import { PUBLIC_CATALOG_STATS } from './models-catalog';

export type ShowcaseTabId = 'chat' | 'images' | 'video' | 'audio' | 'minds';

export interface ShowcaseTabContent {
  id: ShowcaseTabId;
  label: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  mockupCaption: string;
}

export const LANDING_CONTENT = {
  hero: {
    eyebrow: 'Espacio de trabajo de IA centrado en privacidad',
    headline: 'Tu espacio de IA privado, con tus propias claves.',
    subtitle:
      'Chat agéntico, imágenes, video, audio y asistentes en un solo lugar. Tu historial se guarda en tu navegador y tú eliges el proveedor que prefieras.',
    primaryCta: 'Abrir el chat',
    primaryHref: '/chat',
    secondaryCta: 'Ver cómo funciona',
    secondaryHref: '#como-funciona',
    trustSignals: [
      'Sin registro',
      'Tus datos en tu navegador',
      'Trae tu propia API key',
    ],
    mockupCaption:
      'Vista de referencia de la interfaz de trabajo. [REEMPLAZAR por captura real]',
  },

  providers: {
    label: 'Compatible con proveedores de IA y servidores propios',
    note: `Más de ${Math.floor(PUBLIC_CATALOG_STATS.total / 10) * 10} modelos configurados en catálogo (${PUBLIC_CATALOG_STATS.total} exactos), además de modelos en vivo de tu proveedor.`,
    items: [
      { name: 'OpenRouter', detail: 'Enrutador multimodelo y opciones gratuitas' },
      { name: 'Venice', detail: 'Texto, imagen, video y audio' },
      { name: 'RunPod', detail: 'Servidores dedicados con vLLM' },
      { name: 'Ollama', detail: 'Modelos ejecutados en tu equipo local' },
      { name: 'Pollinations', detail: 'Generación visual gratuita sin clave' },
      { name: 'API compatible con OpenAI', detail: 'Cualquier servidor estándar' },
    ],
  },

  benefits: {
    eyebrow: 'Por qué UnboundAI',
    title: 'Control real sobre tus datos, tus modelos y tu gasto.',
    subtitle:
      'Una sola interfaz sobria para trabajar con inteligencia artificial sin entregar tu historial ni atarte a un único proveedor.',
    items: [
      {
        title: 'Privacidad por diseño',
        description:
          'Tu historial de conversaciones se guarda en la base de datos local de tu navegador, no en nuestros servidores. Puedes exportarlo en JSON, borrarlo en un clic o trabajar en Modo Incógnito solo en memoria.',
      },
      {
        title: 'Un solo espacio para todos tus modelos',
        description:
          'Alterna entre modelos de texto, imagen, video y audio sin cambiar de herramienta. Usa la paleta de comandos (Ctrl+K) para saltar entre conversaciones, estudios y asistentes en segundos.',
      },
      {
        title: 'Tú controlas los costos con tu propia clave',
        description:
          'Empieza gratis con modelos sin costo o conecta tu propia API key para pagar directamente la tarifa del proveedor, sin márgenes ocultos ni suscripciones obligatorias hoy.',
      },
    ],
  },

  showcase: {
    eyebrow: 'Demostración del producto',
    title: 'Cinco herramientas coordinadas en una misma interfaz.',
    subtitle:
      'Cambia de modalidad sin perder contexto ni abrir múltiples pestañas.',
    tabs: [
      {
        id: 'chat',
        label: 'Chat agéntico',
        headline: 'Conversación con búsqueda web y razonamiento visible.',
        description:
          'Consulta fuentes en tiempo real, inspecciona los pasos de razonamiento del modelo y genera imágenes o diagramas dentro del mismo hilo.',
        ctaLabel: 'Probar el chat',
        ctaHref: '/chat',
        mockupCaption: 'Maqueta de Chat agéntico. [REEMPLAZAR por captura real]',
      },
      {
        id: 'images',
        label: 'Studio de imágenes',
        headline: 'Control técnico para generar y refinar imágenes.',
        description:
          'Ajusta preajustes de estilo, semilla (seed), prompt negativo, variaciones y ampliación 2x local desde un panel ordenado.',
        ctaLabel: 'Abrir Studio de imágenes',
        ctaHref: '/chat?tab=images',
        mockupCaption: 'Maqueta de Studio de imágenes. [REEMPLAZAR por captura real]',
      },
      {
        id: 'video',
        label: 'Video',
        headline: 'Generación de texto a video e imagen a video.',
        description:
          'Crea secuencias a partir de descripciones o imágenes de referencia seleccionando el modelo de video de tu proveedor.',
        ctaLabel: 'Abrir Video Studio',
        ctaHref: '/chat?tab=video',
        mockupCaption: 'Maqueta de Video Studio. [REEMPLAZAR por captura real]',
      },
      {
        id: 'audio',
        label: 'Audio',
        headline: 'Dictado por voz y lectura clara de respuestas.',
        description:
          'Dicta tus instrucciones sin teclado y escucha las respuestas con síntesis local en el navegador o voces de tu proveedor.',
        ctaLabel: 'Abrir Audio',
        ctaHref: '/chat?tab=audio',
        mockupCaption: 'Maqueta de Audio. [REEMPLAZAR por captura real]',
      },
      {
        id: 'minds',
        label: 'Minds',
        headline: 'Asistentes reutilizables y portables en formato JSON.',
        description:
          'Define instrucciones, tono y parámetros para cada tarea recurrente. Expórtalos o compártelos como archivos JSON estándar.',
        ctaLabel: 'Explorar Minds',
        ctaHref: '/chat?tab=characters',
        mockupCaption: 'Maqueta de Minds. [REEMPLAZAR por captura real]',
      },
    ] as readonly ShowcaseTabContent[],
  },

  howItWorks: {
    eyebrow: 'Cómo funciona',
    title: 'Empieza en tres pasos con tu propia API key.',
    subtitle:
      'Una API key es una credencial personal que te entrega tu proveedor de IA para autorizar y facturar directamente tu consumo.',
    steps: [
      {
        step: 'Paso 1',
        title: 'Elige un proveedor',
        description:
          'Crea una cuenta en OpenRouter, Venice, RunPod o usa Ollama en tu propio equipo. También puedes probar de inmediato con los modelos gratuitos incluidos.',
      },
      {
        step: 'Paso 2',
        title: 'Pega tu API key en Ajustes',
        description:
          'Abre el menú de Ajustes dentro del espacio de trabajo e introduce tu clave. Puedes fijar límites de gasto directamente en el panel de tu proveedor.',
      },
      {
        step: 'Paso 3',
        title: 'Empieza a trabajar',
        description:
          'Selecciona el modelo adecuado para cada tarea y cambia de proveedor cuando quieras, conservando todo tu historial en tu navegador.',
      },
    ],
    keyStorageNotice: {
      title: 'Dónde se guarda tu API key',
      body: 'Tu clave se almacena localmente en tu navegador (almacenamiento local del cliente) para que no tengas que pegarla en cada sesión. Al enviar una petición, se transmite cifrada por HTTPS a través de nuestro proxy sin estado únicamente para reenviarla al proveedor que elegiste y no se guarda en bases de datos del servidor. Si usas un equipo compartido, puedes borrar tus claves en un clic al terminar.',
    },
  },

  security: {
    eyebrow: 'Seguridad y privacidad',
    title: 'Arquitectura diseñada para minimizar la exposición de tus datos.',
    subtitle:
      'Explicamos con claridad qué ocurre con cada mensaje y qué depende del proveedor de IA que selecciones.',
    ctaLabel: 'Leer arquitectura completa de seguridad',
    ctaHref: '/seguridad',
    flow: [
      {
        label: 'Tu dispositivo',
        detail:
          'Historial en IndexedDB del navegador, claves locales y opción de Modo Incógnito en RAM.',
      },
      {
        label: 'Proxy sin estado',
        detail:
          'Reenvía la petición por HTTPS con validación de destinos, protección de red y límite de tasa.',
      },
      {
        label: 'Proveedor de IA elegido',
        detail:
          'Procesa el prompt y devuelve la respuesta según la política de privacidad de ese proveedor.',
      },
    ],
    stored: [
      'En tu navegador: historial de conversaciones, asistentes Minds, preferencias y claves que decidas guardar localmente.',
      'En registros técnicos de infraestructura del alojamiento: metadatos operativos básicos de red (como códigos de estado HTTP o dirección IP transitoria para limitar abuso), según la configuración del proveedor de hosting.',
      'En el proveedor de IA que elijas: el contenido de los prompts y archivos que envíes, regido por los términos y política de retención de ese proveedor.',
    ],
    notStored: [
      'No mantenemos una base de datos en nuestros servidores con tus conversaciones ni tus archivos generados.',
      'No guardamos tus claves de API en bases de datos del servidor.',
      'No vendemos perfiles de usuario ni incluimos rastreadores publicitarios de terceros en la aplicación.',
    ],
  },

  useCases: {
    eyebrow: 'Casos de uso',
    title: 'Adaptado a distintos flujos de trabajo profesionales.',
    subtitle:
      'Cada perfil puede elegir el modelo más conveniente y abrir el ejemplo directamente en el chat.',
    items: [
      {
        role: 'Creativos',
        summary: 'Dirección de arte, guiones gráficos y variaciones de producto en un solo panel.',
        prompt:
          'Propón tres conceptos visuales para la identidad fotográfica de una lámpara minimalista de aluminio anodizado, indicando iluminación y encuadre.',
      },
      {
        role: 'Desarrolladores',
        summary: 'Revisión de arquitectura, depuración y generación de pruebas con modelos de código.',
        prompt:
          'Revisa esta estructura de caché en TypeScript para evitar condiciones de carrera bajo alta concurrencia y propón una implementación limpia.',
      },
      {
        role: 'Escritores',
        summary: 'Edición de estilo, investigación con fuentes y asistentes editoriales reutilizables.',
        prompt:
          'Edita el siguiente borrador de artículo técnico para mejorar la claridad en español neutro, reducir frases largas y mantener el rigor.',
      },
      {
        role: 'Investigadores',
        summary: 'Síntesis documental, búsqueda web en modo agente y comparación entre modelos.',
        prompt:
          'Compara las diferencias prácticas entre almacenamiento local en IndexedDB y cifrado en servidor para aplicaciones web de productividad.',
      },
      {
        role: 'Equipos',
        summary: 'Asistentes estandarizados exportables en JSON para procesos internos consistentes.',
        prompt:
          'Redacta las instrucciones base de un asistente interno para revisar propuestas comerciales según criterios de alcance, riesgos y plazos.',
      },
    ],
  },

  pricingPreview: {
    eyebrow: 'Precios y lista de espera',
    title: 'Hoy gratis con tu API key. Mañana, planes adaptados a cada escala.',
    subtitle:
      'Puedes usar UnboundAI hoy sin costo de plataforma. Estamos preparando planes de suscripción opcionales manteniendo siempre la opción de traer tu propia clave.',
    waitlistTitle: 'Recibe aviso cuando lancemos los planes de pago',
    waitlistDescription:
      'Déjanos tu correo para conocer las tarifas finales y acceder de forma anticipada. Sin correos comerciales innecesarios.',
  },

  faqs: [
    {
      id: 'costos',
      question: '¿Cuánto cuesta usar UnboundAI?',
      answer:
        'El uso de la plataforma UnboundAI es gratuito hoy. Incluye modelos gratuitos (como el modo de prueba, generación visual básica, voz local y modelos gratuitos de OpenRouter) y también permite conectar modelos de pago mediante tu propia API key. En ese caso, pagas el consumo directamente al proveedor elegido según sus tarifas públicas.',
    },
    {
      id: 'datos',
      question: '¿Dónde se guardan mis conversaciones y archivos?',
      answer:
        'Tu historial se guarda localmente en tu navegador mediante IndexedDB, no en nuestros servidores. Puedes exportarlo en cualquier momento en formato JSON, importarlo en otro equipo, borrarlo en un clic o activar el Modo Incógnito para que la sesión viva únicamente en la memoria RAM temporal de la pestaña.',
    },
    {
      id: 'apikey',
      question: '¿Qué es una API key y es seguro pegarla aquí?',
      answer:
        'Una API key es una clave personal emitida por un proveedor de IA (como OpenRouter o Venice) que autoriza tus peticiones. En UnboundAI tu clave se guarda en el almacenamiento local de tu navegador y se envía cifrada por HTTPS en cada consulta a través de un proxy sin estado que no la escribe en bases de datos. Recomendamos crear claves con límite de gasto en tu proveedor y borrarlas si utilizas un dispositivo compartido.',
    },
    {
      id: 'proveedores',
      question: '¿Qué proveedores de modelos son compatibles?',
      answer:
        'Actualmente puedes conectar OpenRouter, Venice, Pollinations (para generación visual gratuita) y cualquier servidor compatible con la API de OpenAI, incluyendo instancias propias en RunPod o modelos locales mediante Ollama.',
    },
    {
      id: 'agente',
      question: '¿Cuál es la diferencia entre el modo agente y el chat clásico?',
      answer:
        'En el chat clásico el modelo responde únicamente con su conocimiento interno y el contexto que pegues. En el modo agente puede planificar pasos, consultar búsqueda web privada para traer información actualizada y combinar resultados antes de redactar la respuesta final.',
    },
    {
      id: 'planes-futuros',
      question: '¿Qué pasará con mi acceso gratuito cuando existan planes de pago?',
      answer:
        'El modelo de traer tu propia API key seguirá disponible como opción permanente. Los futuros planes Pro y Equipos añadirán capacidades gestionadas como créditos incluidos, sincronización opcional y funciones de colaboración, sin obligarte a migrar si prefieres operar con tus propias claves.',
    },
    {
      id: 'uso-comercial',
      question: '¿Puedo usar comercialmente el texto, imágenes o video que genero?',
      answer:
        'UnboundAI no reclama derechos sobre el contenido que creas. Sin embargo, los derechos de uso comercial dependen de la licencia del modelo y de los términos del proveedor de IA que hayas elegido para generar cada resultado. Revisa siempre las condiciones del proveedor correspondiente antes de publicar material comercial.',
    },
    {
      id: 'politicas-contenido',
      question: '¿Cómo funcionan las políticas de contenido de los modelos?',
      answer:
        'Cada proveedor y cada modelo define sus propias reglas de moderación. En el catálogo de UnboundAI indicamos de forma neutral si un modelo aplica moderación estándar o moderación mínima del proveedor, para que elijas según tu caso de uso dentro del marco legal y nuestra política de uso aceptable.',
    },
    {
      id: 'respaldo',
      question: '¿Cómo puedo respaldar o mover mi historial a otro navegador?',
      answer:
        'Desde Ajustes puedes descargar una copia completa de tus conversaciones y asistentes Minds en un archivo JSON y volver a importarla en otro dispositivo. Como los datos viven en tu navegador, limpiar el almacenamiento del sitio eliminará el historial si no hiciste una copia previa.',
    },
    {
      id: 'cuenta',
      question: '¿Necesito crear una cuenta para empezar?',
      answer:
        'No. Puedes abrir el espacio de trabajo y empezar de inmediato sin correo ni contraseña. El registro de cuenta será opcional y solo se habilitará cuando lancemos los planes de suscripción y funciones sincronizadas.',
    },
  ],

  finalCta: {
    eyebrow: 'Listo para probar',
    title: 'Abre el espacio de trabajo y escribe tu primera consulta.',
    subtitle:
      'Sin formularios de registro. Escribe un prompt para iniciar una sesión directa en el chat.',
    placeholder: 'Ejemplo: Resume los riesgos técnicos de migrar una API REST a GraphQL...',
    buttonLabel: 'Iniciar en el chat',
    chips: [
      'Compara arquitectura local vs. en la nube para una app de notas',
      'Redacta un checklist de seguridad para una API en Next.js',
      'Crea un esquema de lanzamiento para un producto SaaS B2B',
    ],
  },
} as const;
