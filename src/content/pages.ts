import { SITE_CONFIG } from './site';

export const SECURITY_PAGE_CONTENT = {
  eyebrow: 'Seguridad y privacidad',
  title: 'Cómo protegemos tus datos y tus claves de API.',
  subtitle:
    'UnboundAI está diseñado para que tu información permanezca bajo tu control. Aquí explicamos nuestra arquitectura, sus protecciones y sus límites con lenguaje claro.',
  sections: [
    {
      id: 'arquitectura',
      title: 'Arquitectura de flujo de datos',
      body: [
        'Cuando escribes en UnboundAI, tu historial de conversaciones, tus asistentes Minds y tu configuración se almacenan directamente en IndexedDB dentro de tu propio navegador. No existe una base de datos centralizada de conversaciones en nuestros servidores.',
        'Para comunicarte con los proveedores de IA sin exponer restricciones de navegador ni filtrar credenciales en la URL, cada solicitud viaja cifrada por HTTPS hacia un proxy sin estado. Ese proxy valida la petición, la reenvía al proveedor que elegiste y transmite la respuesta de vuelta en tiempo real sin guardarla en disco.',
      ],
    },
    {
      id: 'claves',
      title: 'Manejo de tus claves de API (BYOK)',
      body: [
        'Las claves que introduces en Ajustes se guardan en el almacenamiento local de tu navegador. Esto implica que cualquier extensión maliciosa o persona con acceso físico a tu perfil de navegador podría leerlas si el equipo no está protegido.',
        'Recomendaciones prácticas: utiliza claves dedicadas con límite de gasto mensual en tu proveedor, revócalas periódicamente y usa el botón de borrado total en Ajustes si accedes desde un equipo compartido.',
      ],
    },
    {
      id: 'protecciones-red',
      title: 'Protección contra abusos y peticiones indebidas',
      body: [
        'Validación de destinos (anti-SSRF): cuando conectas un servidor propio o usas la lectura de enlaces en modo agente, el proxy comprueba que la dirección no apunte a redes internas del servidor ni a servicios internos de infraestructura en la nube.',
        'Límite de tasa (rate limit): el proxy aplica cuotas por minuto y tamaño máximo por solicitud para evitar saturación del servicio y usos automatizados abusivos.',
        'Saneamiento de errores: antes de devolver un mensaje de error del proveedor externo, el proxy redacta patrones de tokens o claves para evitar que queden expuestos en pantalla.',
      ],
    },
    {
      id: 'modelo-amenazas',
      title: 'Qué protege UnboundAI y qué depende de terceros',
      body: [
        'Qué mitigamos: evitamos la acumulación de historiales en un servidor central, bloqueamos la carga de la aplicación dentro de marcos de terceros (clickjacking), aplicamos cabeceras estrictas de seguridad (CSP, HSTS, Referrer-Policy) y reducimos scripts externos.',
        'Qué depende de terceros: una vez que el proxy reenvía tu consulta al proveedor de IA (por ejemplo OpenRouter o Venice), el tratamiento y retención de ese prompt queda sujeto a la política de privacidad del proveedor y del modelo elegido. Asimismo, la seguridad física y de extensiones de tu navegador depende de tu dispositivo.',
      ],
    },
    {
      id: 'borrado',
      title: 'Cómo exportar o borrar tus datos',
      body: [
        'En cualquier momento puedes abrir Ajustes dentro del chat para exportar tu historial y tus asistentes en un archivo JSON, o ejecutar un borrado local completo en un solo clic.',
        'Si prefieres que una sesión no se escriba en IndexedDB, activa el Modo Incógnito: los mensajes se mantienen solo en memoria temporal y desaparecen al cerrar o recargar la pestaña.',
      ],
    },
  ],
  vulnerabilityChannel: {
    title: 'Reporte responsable de vulnerabilidades',
    description:
      'Si detectas un problema de seguridad en la aplicación o en el proxy, escríbenos antes de divulgarlo públicamente. Revisaremos el informe y coordinaremos la corrección.',
    email: SITE_CONFIG.contactEmails.security,
    pgpNote: '[COMPLETAR: clave PGP o política de divulgación security.txt si aplica]',
  },
} as const;

export const PRICING_PAGE_CONTENT = {
  eyebrow: 'Precios',
  title: 'Hoy gratis con tu clave. Preparado para escalar con tu equipo.',
  subtitle:
    'Empieza hoy sin suscripción trayendo tu propia API key. Los planes Pro y Equipos se encuentran en preparación con precios por confirmar.',
  placeholderNotice:
    'Aviso: Los importes y cuotas de los planes Pro y Equipos están marcados como [COMPLETAR precios] mientras se define la oferta comercial.',
  comparisonRows: [
    { feature: 'Chat con modo agente y búsqueda web', free: 'Incluido', pro: 'Incluido', teams: 'Incluido' },
    { feature: 'Studio de imágenes, Video, Audio y Minds', free: 'Incluido', pro: 'Incluido', teams: 'Incluido' },
    { feature: 'Historial local en navegador y Modo Incógnito', free: 'Incluido', pro: 'Incluido', teams: 'Incluido' },
    { feature: 'Traer tu propia API key (BYOK)', free: 'Incluido', pro: 'Incluido', teams: 'Incluido' },
    { feature: 'Créditos gestionados incluidos', free: 'No (solo modelos gratis)', pro: '[COMPLETAR cuota]', teams: '[COMPLETAR cuota]' },
    { feature: 'Sincronización cifrada entre dispositivos', free: 'Manual (JSON)', pro: 'Opcional [COMPLETAR]', teams: 'Opcional [COMPLETAR]' },
    { feature: 'Gestión de miembros y biblioteca compartida', free: 'No', pro: 'No', teams: 'Incluido' },
    { feature: 'Facturación centralizada y soporte prioritario', free: 'Comunidad / Docs', pro: 'Correo [COMPLETAR]', teams: 'Prioritario [COMPLETAR]' },
  ],
  billingFaqs: [
    {
      id: 'cambio-plan',
      question: '¿Debo ingresar una tarjeta de crédito para usar UnboundAI hoy?',
      answer:
        'No. Hoy no existe cobro de suscripción en UnboundAI. Solo pagas a tu proveedor de IA si decides usar modelos de pago con tu propia API key.',
    },
    {
      id: 'como-se-cobrara',
      question: '¿Cómo funcionará la facturación cuando salgan los planes de pago?',
      answer:
        'La facturación se procesará mediante un procesador especializado externo ([COMPLETAR: Stripe o Paddle]), con recibos automáticos, opción mensual o anual y cancelación en cualquier momento desde el panel de cuenta.',
    },
    {
      id: 'byok-en-pro',
      question: '¿Podré seguir usando mis propias claves si contrato un plan de pago?',
      answer:
        'Sí. El soporte para claves propias seguirá activo en todos los planes para que combines créditos gestionados con tus propios proveedores o servidores locales.',
    },
  ],
} as const;

export const DOCS_PAGE_CONTENT = {
  eyebrow: 'Documentación',
  title: 'Guía rápida para configurar UnboundAI.',
  subtitle:
    'Todo lo necesario para conectar tus claves, dominar los atajos de teclado y respaldar tu información local.',
  quickStart: [
    {
      step: '1',
      title: 'Abre el espacio de trabajo',
      text: 'Entra a /chat. Puedes comenzar inmediatamente con el modo de prueba o con los modelos gratuitos de imagen y voz local sin configurar ninguna clave.',
    },
    {
      step: '2',
      title: 'Conecta tu proveedor preferido',
      text: 'Haz clic en Ajustes, elige la pestaña de proveedores y pega tu API key. La configuración queda guardada en tu navegador.',
    },
    {
      step: '3',
      title: 'Selecciona modalidad y modelo',
      text: 'Alterna entre Chat, Studio de imágenes, Video, Audio y Minds desde la barra lateral o con la paleta de comandos (Ctrl+K).',
    },
  ],
  providerGuides: [
    {
      name: 'OpenRouter',
      steps: [
        'Crea una cuenta en openrouter.ai y abre la sección Keys en tu panel.',
        'Genera una clave nueva y establece un límite de crédito mensual recomendado.',
        'Copia la clave y pégala en UnboundAI → Ajustes → OpenRouter.',
      ],
      note: 'Incluye varios modelos gratuitos identificados con :free además de modelos de pago.',
    },
    {
      name: 'Venice',
      steps: [
        'Inicia sesión en venice.ai y accede a la configuración de API.',
        'Crea una API key con los permisos necesarios para texto, imagen, video o audio.',
        'Pégala en UnboundAI → Ajustes → Venice.',
      ],
      note: 'Permite acceder a modelos de texto, generación de imágenes, video y audio desde una sola clave.',
    },
    {
      name: 'RunPod, vLLM u Ollama (Servidor propio)',
      steps: [
        'Asegúrate de exponer un endpoint compatible con la API de OpenAI (/v1/chat/completions) usando HTTPS en producción.',
        'En UnboundAI → Ajustes → Endpoint personalizado, ingresa la URL base, el nombre del modelo y tu token si aplica.',
        'Verifica que la dirección sea pública si accedes desde la versión web alojada.',
      ],
      note: 'Por seguridad (anti-SSRF), en producción las direcciones privadas locales solo funcionan en despliegues locales propios.',
    },
  ],
  shortcuts: [
    { keys: 'Ctrl + K / Cmd + K', action: 'Abrir la paleta de comandos para buscar historial, modelos y estudios' },
    { keys: 'Enter', action: 'Enviar mensaje en el compositor del chat' },
    { keys: 'Shift + Enter', action: 'Insertar un salto de línea sin enviar el mensaje' },
    { keys: 'Esc', action: 'Cerrar modales, paneles laterales o la paleta de comandos' },
  ],
  backupSteps: [
    'Para exportar: abre Ajustes → Datos locales y selecciona Exportar JSON. Se descargará un archivo con tus conversaciones y asistentes Minds.',
    'Para importar: en otro navegador o equipo, abre Ajustes → Datos locales → Importar JSON y selecciona tu respaldo.',
    'Para borrar: utiliza el botón de borrado total en Ajustes para eliminar el almacenamiento local del navegador en un clic.',
  ],
} as const;

export const CHANGELOG_ENTRIES = [
  {
    version: 'v0.3.0',
    date: '[EJEMPLO · Fecha por confirmar]',
    tag: 'EJEMPLO',
    title: 'Nueva arquitectura web, catálogo filtrable y documentación pública',
    changes: [
      'Rediseño completo de la portada con enfoque en privacidad verificable y control de modelos.',
      'Nueva página de catálogo en /modelos con filtros por modalidad, acceso y proveedor.',
      'Publicación de guías de seguridad (/seguridad), documentación (/docs) y borradores legales.',
    ],
  },
  {
    version: 'v0.2.0',
    date: '[EJEMPLO · Fecha por confirmar]',
    tag: 'EJEMPLO',
    title: 'Protección anti-SSRF, límites de tasa y mejoras en Video y Audio Studio',
    changes: [
      'Validación estricta de direcciones en el proxy para servidores personalizados y lectura de URLs.',
      'Soporte ampliado de modelos de imagen a video y síntesis de voz local en el navegador.',
      'Exportación e importación de asistentes Minds en formato JSON.',
    ],
  },
  {
    version: 'v0.1.0',
    date: '[EJEMPLO · Fecha por confirmar]',
    tag: 'EJEMPLO',
    title: 'Lanzamiento inicial del espacio de trabajo local en el navegador',
    changes: [
      'Chat con modo agente, búsqueda web y razonamiento visible.',
      'Almacenamiento de historial en IndexedDB y Modo Incógnito en memoria RAM.',
      'Paleta de comandos (Ctrl+K) y conexión inicial con OpenRouter y Venice.',
    ],
  },
] as const;

export const STATUS_COMPONENTS = [
  {
    name: 'Aplicación web (chat.ccut.app)',
    detail: 'Interfaz principal, páginas públicas y carga de activos estáticos.',
    status: 'Operativo (maqueta)',
  },
  {
    name: 'Proxy sin estado de chat y búsqueda',
    detail: 'Enrutamiento HTTPS hacia proveedores externos con validación y límite de tasa.',
    status: 'Operativo (maqueta)',
  },
  {
    name: 'Pasarela de generación multimedia',
    detail: 'Conexión para Studio de imágenes, Video Studio y síntesis de audio.',
    status: 'Operativo (maqueta)',
  },
  {
    name: 'Proveedores externos de IA (OpenRouter, Venice, otros)',
    detail: 'Disponibilidad dependiente de cada proveedor de terceros configurado por el usuario.',
    status: 'Monitorización externa [COMPLETAR]',
  },
] as const;

export const ABOUT_PAGE_CONTENT = {
  eyebrow: 'Acerca de UnboundAI',
  title: 'Software de IA claro, privado y sin ataduras a un solo proveedor.',
  subtitle:
    'Construimos un espacio de trabajo único para aprovechar los mejores modelos de inteligencia artificial manteniendo el control de tu historial y de tus costos.',
  mission:
    'Nuestra misión es ofrecer una interfaz profesional y duradera para trabajar con inteligencia artificial sin obligar a las personas ni a los equipos a entregar sus conversaciones a una base de datos centralizada ni a depender de un único proveedor.',
  principles: [
    {
      title: 'Tus datos primero en tu dispositivo',
      description:
        'Diseñamos la aplicación para que el almacenamiento principal ocurra en tu navegador, con exportación abierta en JSON y borrado inmediato.',
    },
    {
      title: 'Transparencia sobre promesas vacías',
      description:
        'Explicamos con precisión qué hace nuestro proxy y qué depende del proveedor de IA que eliges, evitando afirmaciones absolutas que no se puedan verificar.',
    },
    {
      title: 'Libertad de elección técnica',
      description:
        'Los modelos evolucionan cada mes. UnboundAI te permite cambiar entre proveedores en segundos conservando tus flujos de trabajo y asistentes.',
    },
    {
      title: 'Sobriedad y rendimiento',
      description:
        'Priorizamos velocidad, accesibilidad y claridad visual sobre adornos innecesarios para que la herramienta acompañe jornadas reales de trabajo.',
    },
  ],
  companyDetailsNote:
    '[COMPLETAR: Razón social, país de registro y breve nota sobre el equipo fundador cuando corresponda publicar datos corporativos.]',
} as const;

export const LEGAL_DRAFT_BANNER =
  'Borrador informativo: este documento debe ser revisado y adaptado por asesoría legal antes de su publicación definitiva y antes de activar pagos comerciales.';

export const LEGAL_DOCUMENTS = {
  terminos: {
    title: 'Términos de servicio',
    description: 'Condiciones generales de uso de la plataforma web UnboundAI.',
    updatedAt: '[COMPLETAR: fecha de última actualización]',
    sections: [
      {
        heading: '1. Objeto y alcance',
        paragraphs: [
          'Estos Términos regulan el acceso y uso de la aplicación web UnboundAI disponible en chat.ccut.app, operada por [COMPLETAR: nombre legal de la empresa o titular, domicilio y registro].',
          'UnboundAI proporciona una interfaz web para interactuar con modelos de inteligencia artificial provistos por terceros o por servidores propios configurados por el usuario.',
        ],
      },
      {
        heading: '2. Claves de API y servicios de terceros',
        paragraphs: [
          'Cuando conectas una clave de API de un proveedor externo (como OpenRouter, Venice u otros), la relación contractual, la facturación del consumo y las políticas de tratamiento de datos de ese consumo corresponden exclusivamente a dicho proveedor.',
          'Eres responsable de custodiar tus claves, establecer límites de gasto y cumplir los términos de los proveedores que utilices.',
        ],
      },
      {
        heading: '3. Uso permitido y contenido generado',
        paragraphs: [
          'Te comprometes a utilizar el servicio conforme a la ley aplicable y a nuestra Política de uso aceptable.',
          'UnboundAI no reclama propiedad sobre los prompts ni sobre los resultados que generes. La titularidad y licencias de uso comercial dependen de las condiciones del modelo y del proveedor seleccionado.',
        ],
      },
      {
        heading: '4. Disponibilidad y planes futuros',
        paragraphs: [
          'El servicio se ofrece actualmente de forma gratuita tal como está disponible, sin garantía de disponibilidad ininterrumpida. Cualquier plan de pago futuro se regirá por condiciones comerciales y de facturación específicas comunicadas antes de la contratación.',
        ],
      },
      {
        heading: '5. Limitación de responsabilidad y contacto',
        paragraphs: [
          'En la máxima medida permitida por la legislación aplicable, [COMPLETAR: titular] no será responsable por pérdidas de datos locales derivadas de la limpieza del navegador, interrupciones de proveedores externos o decisiones tomadas a partir de respuestas generadas por modelos de IA.',
          `Para consultas legales escribe a ${SITE_CONFIG.contactEmails.legal}.`,
        ],
      },
    ],
  },
  privacidad: {
    title: 'Política de privacidad',
    description: 'Información transparente sobre el tratamiento de datos en UnboundAI.',
    updatedAt: '[COMPLETAR: fecha de última actualización]',
    sections: [
      {
        heading: '1. Responsable del tratamiento',
        paragraphs: [
          'Responsable: [COMPLETAR: nombre legal, dirección postal y correo de contacto de privacidad].',
          `Correo de contacto: ${SITE_CONFIG.contactEmails.legal}.`,
        ],
      },
      {
        heading: '2. Datos almacenados en tu dispositivo',
        paragraphs: [
          'Tu historial de conversaciones, tus asistentes Minds, tus preferencias y las claves de API que introduzcas se almacenan localmente en tu navegador (IndexedDB y almacenamiento local). UnboundAI no sincroniza ni almacena ese historial en bases de datos propias.',
        ],
      },
      {
        heading: '3. Datos que transitan por el proxy sin estado',
        paragraphs: [
          'Al enviar una consulta desde el espacio de trabajo, la petición pasa cifrada por HTTPS a través de nuestro proxy sin estado para ser reenviada al proveedor de IA que elegiste. El proxy está diseñado para no almacenar el contenido de tus conversaciones ni tus claves de API.',
          'La infraestructura de alojamiento puede registrar metadatos técnicos transitorios necesarios para seguridad, prevención de abuso y operación de red (como dirección IP, marca de tiempo y código de respuesta).',
        ],
      },
      {
        heading: '4. Proveedores de inteligencia artificial de terceros',
        paragraphs: [
          'Cada proveedor de IA al que envíes consultas (por ejemplo OpenRouter, Venice, Pollinations o un servidor personalizado) procesa tus prompts bajo su propia política de privacidad y retención. Te recomendamos revisar sus políticas antes de enviar información confidencial.',
        ],
      },
      {
        heading: '5. Formularios de lista de espera y contacto',
        paragraphs: [
          'Si te registras voluntariamente en la lista de espera o envías un mensaje mediante el formulario de contacto, trataremos tu correo y mensaje únicamente para responder tu consulta o avisarte del lanzamiento de planes. Puedes solicitar la eliminación de esos datos escribiendo a nuestro correo de contacto.',
        ],
      },
      {
        heading: '6. Derechos del usuario',
        paragraphs: [
          'Puedes exportar o eliminar tus datos locales en cualquier momento desde Ajustes dentro de la aplicación. Para ejercer derechos de acceso, rectificación o supresión respecto a datos enviados por formularios, contáctanos en el correo indicado.',
        ],
      },
    ],
  },
  'uso-aceptable': {
    title: 'Política de uso aceptable',
    description: 'Normas de conducta y usos prohibidos en la infraestructura de UnboundAI.',
    updatedAt: '[COMPLETAR: fecha de última actualización]',
    sections: [
      {
        heading: '1. Principio general',
        paragraphs: [
          'UnboundAI está orientado al trabajo creativo, técnico, editorial y de investigación. Al utilizar la aplicación y su proxy, aceptas respetar la legislación vigente y los derechos de terceros.',
        ],
      },
      {
        heading: '2. Usos prohibidos',
        paragraphs: [
          'Está prohibido utilizar UnboundAI para generar, facilitar o distribuir material ilegal, incluyendo explotación o abuso infantil, violencia extrema ilegal, fraude, suplantación maliciosa, ataques informáticos o vulneración de infraestructura.',
          'Está prohibido intentar eludir los límites de tasa, sondear redes internas a través del proxy (ataques SSRF) o automatizar tráfico abusivo contra chat.ccut.app.',
        ],
      },
      {
        heading: '3. Cumplimiento con proveedores externos',
        paragraphs: [
          'Además de esta política, cada petición enviada mediante tu propia API key debe cumplir las políticas de uso aceptable del proveedor y del modelo seleccionado.',
        ],
      },
      {
        heading: '4. Medidas ante incumplimientos',
        paragraphs: [
          'Nos reservamos el derecho de bloquear tráfico abusivo, limitar direcciones IP que comprometan la estabilidad del servicio o cooperar ante requerimientos legales válidos.',
        ],
      },
    ],
  },
  cookies: {
    title: 'Política de cookies y almacenamiento local',
    description: 'Detalle sobre cookies y almacenamiento en el navegador utilizado por UnboundAI.',
    updatedAt: '[COMPLETAR: fecha de última actualización]',
    sections: [
      {
        heading: '1. Uso de cookies',
        paragraphs: [
          'Actualmente UnboundAI no utiliza cookies publicitarias ni cookies de rastreo de terceros. Por este motivo no mostramos un aviso invasivo de consentimiento publicitario.',
          'Si en el futuro incorporamos cookies de sesión estrictamente necesarias para cuentas de usuario o facturación, actualizaremos esta política antes de activarlas.',
        ],
      },
      {
        heading: '2. Almacenamiento local del navegador (IndexedDB y localStorage)',
        paragraphs: [
          'La aplicación utiliza almacenamiento técnico local en tu navegador únicamente para funciones solicitadas por ti: guardar tu historial de conversaciones, tus asistentes Minds, tus preferencias de interfaz y las claves de API que decidas conservar en tu dispositivo.',
        ],
      },
      {
        heading: '3. Analítica respetuosa con la privacidad',
        paragraphs: [
          'UnboundAI no incluye scripts de analítica invasiva. En caso de habilitar métricas agregadas de rendimiento sin cookies en el futuro (por ejemplo, una instancia autoalojada sin identificación personal), se documentará expresamente en esta página.',
        ],
      },
      {
        heading: '4. Cómo gestionar o borrar el almacenamiento',
        paragraphs: [
          'Puedes eliminar todos los datos locales en cualquier momento desde Ajustes dentro del espacio de trabajo o desde la configuración de privacidad de tu navegador.',
        ],
      },
    ],
  },
} as const;
