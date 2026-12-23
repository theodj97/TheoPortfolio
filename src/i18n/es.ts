import type { Dictionary } from './en';

export const es: Dictionary = {
  meta: {
    title: 'Theo Delvas, ingeniero backend sénior que trabaja con agentes',
    description:
      'Portfolio de Theo Delvas, ingeniero backend sénior y arquitecto .NET: sistemas orientados a eventos en Azure y una forma disciplinada de trabajar con agentes de IA.',
  },
  a11y: {
    skip: 'Ir al contenido',
    language: 'Idioma',
    nav: 'Principal',
  },
  nav: {
    role: 'Ingeniero backend sénior, arquitecto',
    agents: 'Agentes',
    experience: 'Experiencia',
    contact: 'Contacto',
  },
  hero: {
    lines: ['Ingeniero', 'Backend', 'Sénior'],
    left: ['Albacete, España', 'Trabajo en español, francés e inglés'],
    right: ['Ahora en Wizeline, para ClearBank', 'Antes en TMC, para Gestamp'],
    lead: 'Esta cosa amarilla es un mensaje. Haz scroll y síguelo, desde un servidor Linux en 2021 hasta los agentes que diseño hoy.',
    hint: 'Haz clic en él. Le gusta.',
  },
  start: {
    lines: ['Todo empezó', 'en un servidor', 'Linux'],
    jobs: [
      {
        company: 'Minerva Holding',
        when: 'De abril de 2021 a marzo de 2022',
        text: 'Aplicaciones de gestión en C#, ASP.NET Core y Xamarin.Forms sobre SQL Server. También llevaba los servidores Linux que las sostenían, con Nginx y Apache.',
      },
      {
        company: 'Conquer Crypto',
        when: 'De octubre de 2021 a septiembre de 2022',
        text: 'Aplicaciones web y herramientas internas en React, WordPress y Odoo. Las metí en contenedores Docker para que todos los entornos se comportaran igual.',
      },
    ],
  },
  talk: {
    lines: ['Luego los sistemas', 'empezaron a hablar'],
    beats: [
      {
        company: 'TMC, para Gestamp',
        when: 'De febrero de 2023 a marzo de 2026',
        text: 'Tres años de servicios .NET hablando por Kafka, gRPC y REST. Clean Architecture por dentro y pruebas de integración con Testcontainers alrededor.',
      },
      {
        company: 'Wizeline, para ClearBank',
        when: 'De marzo de 2026 a hoy',
        text: 'Flujos asíncronos sobre Azure Service Bus con el patrón Outbox: un mensaje solo sale cuando sus datos están confirmados. Con pruebas de carga e infraestructura en Terraform.',
      },
    ],
    outbox: 'Outbox',
  },
  prompt: {
    lines: ['Un día, el', 'mensaje fue', 'un prompt'],
    caption: 'Un prompt real de las pruebas que escribí para mi propia skill (en inglés, como el original).',
    statement:
      'Pasé años haciendo que los servicios se fiaran de los mensajes de otros. Un agente es un servicio más que los lee, así que necesita lo mismo: contratos, límites y pruebas.',
  },
  method: {
    lines: ['Cómo trabajo', 'con agentes'],
    text: 'Uso Claude Code y opencode CLI. El modelo importa, pero importa más lo que lo rodea. Estas son las seis piezas que le pongo alrededor, con fragmentos de mis propios repositorios.',
  },
  sheets: {
    rules: {
      word: 'Reglas',
      title: 'Diez cosas que no se discuten',
      text: 'Mi plantilla de API empieza con un AGENTS.md. Es corto a propósito: solo lo que el agente no puede romper nunca. El detalle vive en la skill.',
    },
    skills: {
      word: 'Skills',
      title: 'Las reglas no escritas, por escrito',
      text: 'Escribí clean-webapi, una skill que enseña al agente dónde va cada tipo, cómo se llama y qué prueba lo demuestra. Una funcionalidad, una carpeta en cada capa.',
    },
    limits: {
      word: 'Límites',
      title: 'Él propone el commit. Yo lo hago.',
      text: 'En mi configuración de opencode el agente puede leer git, pero no puede hacer add, commit ni push. Los archivos de CI tampoco se tocan.',
    },
    review: {
      word: 'Revisión',
      title: 'Un segundo agente que no puede tocar nada',
      text: 'El revisor lee el cambio con una lista de comprobación y cita archivo y línea. No tiene permiso para editar ni ejecutar comandos, así que solo puede señalar.',
    },
    gates: {
      word: 'Controles',
      title: 'Terminado es que todo esté en verde',
      text: 'Un comando, /verify, los pasa todos y cuenta lo que ha ocurrido de verdad. El agente no puede dar por bueno un comando que no haya ejecutado y terminado en 0.',
      note: 'Resultados registrados el 3 de noviembre de 2026.',
      results: ['0 avisos', '0 avisos', '324 superadas', 'Superado', '98,1 % de líneas'],
    },
    evals: {
      word: 'Evals',
      title: 'Pruebo la skill como pruebo el código',
      text: 'Seis prompts y sesenta expectativas, cada uno lanzado a mano en una sesión limpia. Cuando uno falla arreglo la skill, nunca la expectativa.',
      items: [
        'Añadir una funcionalidad',
        'Probar que un duplicado da 409',
        'Añadir una columna',
        'Añadir un rol',
        'Revisar un árbol roto',
        'Quitar el ejemplo',
      ],
      unit: 'expectativas',
    },
  },
  discipline: {
    lines: ['Otras herramientas,', 'misma disciplina'],
    service: 'Para un servicio',
    agent: 'Para un agente',
    rows: [
      ['Contrato de API', 'Skill'],
      ['Política de acceso', 'Permisos'],
      ['Revisión de código', 'Subagente de solo lectura'],
      ['Pipeline de CI', '/verify'],
      ['Pruebas de integración', 'Evals'],
    ],
    closing: 'Me adapté a las nuevas herramientas llevándome conmigo mis hábitos de ingeniería.',
  },
  experience: {
    lines: ['Experiencia'],
    role: { backend: 'Ingeniero de software backend', developer: 'Desarrollador de software' },
    jobs: {
      clearbank: {
        when: 'De marzo de 2026 a hoy',
        points: [
          'Servicios ASP.NET Core con Clean Architecture, CQRS y SOLID.',
          'Flujos asíncronos con el patrón Outbox, validados con pruebas de carga.',
          'Refactorización de componentes heredados y más cobertura con xUnit y Testcontainers.',
          'Infraestructura en Terraform y entrega con Azure DevOps.',
        ],
      },
      gestamp: {
        when: 'De febrero de 2023 a marzo de 2026',
        points: [
          'Servicios backend, API REST y endpoints gRPC en .NET 6 a 9.',
          'Integraciones orientadas a eventos con Apache Kafka y refactorización de código heredado.',
          'Pipelines en Azure DevOps y recursos en Azure VMs y Key Vault.',
          'Flujos de integración complejos cubiertos con xUnit y Testcontainers.',
        ],
      },
      conquer: {
        when: 'De octubre de 2021 a septiembre de 2022',
        points: [
          'Aplicaciones web y software interno en React, WordPress y Odoo.',
          'Servidores Linux configurados y mantenidos con Nginx y Apache.',
          'Aplicaciones y entornos de desarrollo en contenedores con Docker Compose.',
        ],
      },
      minerva: {
        when: 'De abril de 2021 a marzo de 2022',
        points: [
          'Aplicaciones de gestión y web en C#, ASP.NET Core, Xamarin.Forms y DevExtreme.',
          'Servidores Linux y alojamiento web con Nginx, Apache y LAMP.',
          'Software con base de datos en SQL Server.',
        ],
      },
    },
    toolbox: 'Herramientas',
    groups: {
      agents: 'Agentes',
      backend: 'Backend',
      messaging: 'Mensajería',
      cloud: 'Nube y entrega',
      data: 'Datos',
      testing: 'Pruebas',
      education: 'Formación',
      languages: 'Idiomas',
    },
    agentTools: [
      'Claude Code',
      'opencode CLI',
      'Skills para agentes',
      'Subagentes',
      'Servidores MCP',
      'Permisos',
      'Evals',
    ],
    loadTesting: 'Pruebas de carga',
    education: ['Desarrollo de Aplicaciones Multiplataforma (DAM), IES Leonardo Da Vinci, 2018 a 2020'],
    languages: ['Español, nativo', 'Francés, nativo', 'Inglés, profesional'],
  },
  contact: {
    lines: ['Envíame', 'un mensaje'],
    text: 'Si tu equipo está viendo cómo construir con agentes, hablemos.',
    poke: 'Tocar el mensaje',
    replies: [
      'Entregado. Sin reintentos.',
      'Exactamente una vez, lo prometo.',
      'Intenté hacer push a main. Denegado.',
      'Español, francés o inglés. Tú eliges.',
      'El correo de Theo está a un clic.',
    ],
    email: 'Correo',
  },
};
