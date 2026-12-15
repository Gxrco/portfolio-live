import { en } from './en.ts'
export const es: typeof en = {
  ...en,
  seoTitle: 'Gerson Ramírez — Ingeniero de software | GERCO',
  seoDescription:
    'Ingeniero de software en backend, integraciones y nube, especializado en ciberseguridad. APIs, microservicios y herramientas MCP para telecomunicaciones y salud.',
  nav: ['Sobre mí', 'Experiencia', 'Proyectos', 'Habilidades', 'Contacto'],
  aboutTitle: 'Sobre mí',
  skip: 'Saltar intro',
  scroll: 'Desliza',
  role: 'Ingeniero de software · Backend, nube y seguridad',
  cv: 'Currículum',
  menu: 'Menú',
  close: 'Cerrar',
  top: 'Volver al inicio',
  copied: 'Copiado',
  copy: 'Copiar correo',
  send: 'Enviar correo',
  cert: 'Certificaciones',
  education: 'Formación y docencia',
  cta: '¿Qué parte de tu sistema te está costando más resolver?',
  about: [
    'Soy Gerson Ramírez, también me dicen Gerco. Desarrollo APIs para Tigo Guatemala y diseño infraestructura en la nube para proyectos de salud. Aplico mi formación en ciberseguridad al decidir quién puede consultar un expediente clínico o qué necesita saber un banco sobre un cambio de SIM.',
    'Me gusta ver cómo se usa el software que escribo. Con CONGENIA viajé a Cobán para probar la herramienta con el personal del hospital. A veces el usuario soy yo. Así terminé programando mi propio temporizador Pomodoro.',
  ],
  stats: [
    'clientes en los canales digitales de Tigo',
    'altas durante la migración de CRM',
    'ventanas de mantenimiento en producción',
    'certificaciones de AWS',
  ],
  career: [
    ['IT Digital Engineer', 'Jul 2026 – Actualidad'],
    ['IT Analyst', 'May 2025 – Jul 2026'],
    ['Engineering Apprentice', 'Feb – May 2025'],
  ],
  summary:
    'Trabajo con los equipos comerciales y de ingeniería en los servicios que conectan Mi Tigo, WhatsApp, el chatbot y la atención telefónica automatizada. Acompaño cada cambio hasta el despliegue y monitoreo su comportamiento en producción.',
  achievements: [
    'Durante la migración de CRM diseñé la API que permitió **operar ambos sistemas en paralelo**. Activamos a **más de 100,000 clientes nuevos** sin interrumpir los canales digitales.',
    'Entregué **8 iniciativas para Mi Tigo**. Conecté interfaces de Angular y Drupal con servicios REST y XML.',
    'Migré **18 APIs a Node.js 26**. Al actualizar dependencias y refactorizar el código, el indicador de cobertura de seguridad mejoró un **2%**.',
    'Automaticé **controles de seguridad en GitLab** con SonarQube, Semgrep y Trivy para detectar vulnerabilidades de severidad alta y crítica antes del despliegue.',
    'Gestioné **más de 80 ventanas de mantenimiento**, desde la solicitud del cambio y el plan de reversión hasta el despliegue y el monitoreo.',
  ],
  codeTitle: 'Código público',
  viewProject: 'Ver proyecto',
  repository: 'Ver en GitHub',
  projects: {
    congenia: {
      title: 'CONGENIA',
      tag: 'Arquitecto de software y backend · 2026',
      intro:
        '¿Cómo detectar enfermedades congénitas que podrían quedar sin reportar? Desarrollé el backend de una herramienta de apoyo clínico y la probé con el personal del Hospital Regional de Cobán.',
      sections: [
        [
          'Expedientes clínicos',
          'Modelé los datos clínicos con FHIR y configuré la gestión de identidades, los permisos de acceso y el cifrado siguiendo las pautas de HIPAA. La herramienta apoya al personal médico en la revisión de casos.',
        ],
        [
          'Análisis en AWS',
          'Definí la infraestructura como código. Los servicios de Node.js usan S3, bases de datos, Redis y colas de procesamiento asíncrono. Integré informes asistidos por IA y un proceso de análisis para identificar posibles subregistros de enfermedades genéticas.',
        ],
        [
          'De Cobán a Antigua',
          'En septiembre de 2026 trabajé con la dirección del hospital para incorporar las observaciones del piloto presencial. También presenté CONGENIA ante representantes de instituciones nacionales de salud en el Congreso de Enfermedades Raras de CEPCAL en Antigua.',
        ],
      ],
    },
    biovant: {
      title: 'Atención a afiliados',
      tag: 'ASI/Biovant · Arquitecto de software · 2026',
      intro:
        'Reuní el chat web y WhatsApp en una bandeja para que una asociación de salud pudiera seguir cada consulta desde el primer mensaje.',
      sections: [
        [
          '¿Cuándo debe intervenir una persona?',
          'Trabajé directamente con la asociación para priorizar las entregas de cada iteración. Distinguimos las preguntas frecuentes de los casos que requerían la atención de un agente.',
        ],
        [
          'El historial en un solo lugar',
          'Conecté WhatsApp Business y el chat web con Chatwoot. Un flujo automatizado responde las consultas recurrentes y deriva el resto al equipo de atención con el historial de la conversación.',
        ],
        [
          'Costos de operación',
          'Desplegué la solución en la infraestructura que la asociación ya administraba, sin costos adicionales de plataforma ni licencias.',
        ],
      ],
    },
    sim: {
      title: 'Consulta de cambios de SIM',
      tag: 'Tigo · Prevención de fraude',
      intro:
        'Desarrollé una API para que las entidades financieras puedan consultar si una línea cambió de SIM recientemente.',
      sections: [
        [
          'Una señal para evaluar el riesgo',
          'Un cambio reciente de SIM puede ser legítimo. A las entidades financieras les sirve conocer ese dato para evaluarlo junto con sus propios controles al revisar una transacción.',
        ],
        [
          'El contrato de la API',
          'Implementé el servicio del lado de la operadora y adapté la interfaz a las especificaciones de TM Forum Open APIs. Cada entidad puede consultar la señal y aplicar sus propias políticas de riesgo.',
        ],
      ],
    },
    crm: {
      title: 'Dos CRM, un solo proceso de alta',
      tag: 'Tigo · Integración',
      intro:
        'Durante la migración de CRM pudimos dar de alta a más de 100,000 clientes sin interrumpir los canales digitales.',
      sections: [
        [
          'La transición',
          'Tigo necesitaba seguir dando de alta a clientes mientras el CRM anterior y su reemplazo operaban en paralelo. Los canales digitales debían seguir funcionando durante toda la migración.',
        ],
        [
          'Dónde integrar los sistemas',
          'Diseñé una API intermedia entre los canales y los dos CRM. Así, los canales tuvieron una sola vía para gestionar las activaciones mientras ambos sistemas seguían en uso.',
        ],
      ],
    },
    mcp: {
      title: 'Herramientas de autogestión',
      tag: 'Tigo · Agentes de IA',
      intro:
        'Diseñé APIs y herramientas MCP para quienes hacen gestiones en Mi Tigo, WhatsApp, el chatbot o la línea telefónica automatizada.',
      sections: [
        [
          'Cuatro puntos de entrada',
          'Un cliente puede solicitar el mismo servicio por teléfono, en una conversación o desde una app. Cada interfaz necesita acceder a la operación que resuelve la solicitud.',
        ],
        [
          'APIs y herramientas',
          'Diseñé las APIs de servicio y las herramientas que permiten a los agentes de IA acceder a las operaciones mediante el protocolo MCP. Ambas piezas forman parte del programa de autogestión de Tigo.',
        ],
      ],
    },
    ngtv: {
      title: 'NGTV',
      tag: 'Tigo · Trabajo de campo',
      intro:
        'Desarrollé y mantuve una aplicación de apoyo en campo para los técnicos instaladores de Tigo.',
      sections: [
        [
          'Durante una instalación',
          'Cuando un técnico está en casa de un cliente, usa NGTV como apoyo durante la instalación. Un problema en su pantalla puede originarse en el teléfono o en uno de los servicios que consulta la app.',
        ],
        [
          'Mi responsabilidad',
          'Desarrollé y mantuve la aplicación, su backend y los microservicios asociados. Eso me permitía seguir un problema reportado en campo desde la pantalla del técnico hasta el servicio que procesaba la solicitud.',
        ],
      ],
    },
    peek: {
      title: 'screen-peek',
      tag: 'Desarrollo · Claude Code',
      intro:
        'Un panel lateral que muestra en vivo las capturas que recibe Claude Code, incluso si el navegador está en otra máquina.',
      sections: [
        [
          'Lo que faltaba ver',
          'Al trabajar por SSH, el navegador puede estar en un servidor remoto. Quería ver la misma página que estaba viendo el modelo sin salir de la terminal.',
        ],
        [
          'Dentro del panel',
          'Escribí un complemento en TypeScript que reúne imágenes de Playwright, Chrome DevTools, otras herramientas MCP y lecturas de archivos. En terminales compatibles muestra las capturas PNG junto al registro de acciones del navegador.',
        ],
        [
          'Volver sobre los pasos',
          'La galería local conserva hasta 30 imágenes por sesión para las cinco sesiones más recientes. Así puedo recorrer una secuencia de clics y ver en qué momento cambió la página.',
        ],
      ],
    },
    timer: {
      title: 'TimerApp',
      tag: 'Proyecto personal · iPhone',
      intro:
        'Uso Pomodoro a diario. Como los temporizadores que encontraba ofrecían compras dentro de la app, programé uno gratuito en Swift.',
      sections: [
        [
          'Una rutina diaria',
          'Quería definir mis propios intervalos de trabajo y descanso y volver a usarlos sin configurar el temporizador cada mañana.',
        ],
        [
          'Durante la sesión',
          'Añadí ajustes personalizados, una vista de pantalla completa y respuesta háptica en el iPhone. La interfaz cambia según el intervalo en curso.',
        ],
      ],
    },
    shop: {
      title: 'UVShop',
      tag: 'UVG · Plataformas móviles',
      intro:
        'Un mercado universitario que desarrollé con Sebastian Huertas para estudiantes y emprendedores de la Universidad del Valle de Guatemala.',
      sections: [
        [
          'Los dos lados de una compra',
          'Creamos un espacio para que los vendedores publiquen y actualicen sus productos. Los estudiantes pueden buscar en el catálogo, revisar los detalles de un artículo y agregarlo al carrito.',
        ],
        [
          'Desarrollo en Android',
          'Usamos Kotlin y Jetpack Compose para las pantallas, Google para iniciar sesión y Firebase Storage y Firestore para las imágenes y la actualización del catálogo en tiempo real.',
        ],
      ],
    },
  },
  skills: [
    ['Arquitectura e IA', 'Nube nativa', 'Microservicios', 'APIs REST', 'MCP', 'Agentes de IA'],
    ...['Desarrollo', 'AWS e infraestructura', 'Seguridad', 'Datos'].map((n, i) => [
      n,
      ...en.skills[i + 1].slice(1),
    ]),
    ['Idiomas', 'Español nativo', 'Inglés B2+'],
  ],
  edu: [
    [
      'Universidad del Valle de Guatemala',
      '2022 – Nov 2026',
      'Ingeniería en Ciencias de la Computación y Tecnologías de la Información con especialización en Ciberseguridad · Promedio superior a 90/100 y distinciones académicas de 2022 a 2026.',
    ],
    [
      'Auxiliar de cátedra, UVG',
      '2024 – Nov 2026',
      'Di tutorías y califiqué trabajos de Interacción Humano-Computador, Algoritmos, Redes, Teoría de la Computación y Física I y II.',
    ],
  ],
}
