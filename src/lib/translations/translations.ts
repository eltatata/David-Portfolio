export const translations = {
  en: {
    nav: {
      about: 'About me',
      experience: 'Experience',
      projects: 'Projects',
      contact: 'Contact',
      ai: 'David AI',
      menu: 'Menu',
      close: 'Close',
    },
    about: {
      description:
        'Full Stack Software Engineer with 3+ years of experience creating scalable, user-focused solutions across enterprise environments. Skilled in TypeScript, JavaScript, Node.js, React, and Python, with proven experience deploying cloud-native solutions on Azure and AWS, and integrating Generative AI into production systems.',
      downloadCV: 'Download CV',
      display: {
        lines: ['Full Stack', 'Software Engineer'],
        accent: 1,
      },
      scroll: 'Scroll',
      stackLabel: 'Working with',
    },
    experience: {
      title: 'Experience',
      label: 'Where I have worked',
      current: 'Current',
      counter: 'Role',
      fullStackDeveloper: 'Full Stack Software Engineer',
      nodeJSDeveloper: 'NodeJS Developer - Software Engineer',
      azureAIEngineer: 'Azure / AI Full Stack Software Engineer',
      appDeveloper: 'Software Engineer - App Developer',
      jobs: {
        job1: {
          company: 'Lovelytics',
          period: '2026/06 - Present',
          description: [
            'Responsible for full-stack development of applications within the Databricks environment, building end-to-end features that connect a React frontend to a backend service.',
            'Integrated core components of the Databricks ecosystem, including Lakebase, Delta Tables, and Reporting, to support scalable data persistence and analytics.',
            'Collaborated with cross-functional, international teams across Latin America and the United States in Agile environments.',
          ],
        },
        job2: {
          company: 'Microsoft',
          period: '2025/08 - 2026/04',
          description: [
            'Developed full-stack features (React + .NET 8) for an AI-driven legal document management platform serving lawyers.',
            'Integrated Azure OpenAI for document summarization, classification, and semantic comparison.',
            'Enhanced AI model traceability with observability changes in Azure Databricks using Python and SQL.',
            'Implemented secure credential management (Azure Key Vault) and real-time monitoring (Azure Application Insights).',
            'Contributed to CI/CD automation with Azure DevOps and participated in Agile/Scrum ceremonies.',
          ],
        },
        job3: {
          company: 'Tres Pi',
          period: '2025/02 - 2026/07',
          description: [
            'Built and maintained features for Stanley Black & Decker platforms, including real-time WebSockets, Cron jobs, and performance optimizations.',
            'Built an OCR pipeline (Python FastAPI + Node.js + Azure OpenAI), improving model accuracy for automated image detection.',
            'Integrated a website with SAP via HTTPS, automating business workflows and cross-system data synchronization.',
            'Drove AI tooling adoption across the development workflow, boosting team productivity.',
            'Collaborated with multiple international client teams in English across Agile environments.',
          ],
        },
        job4: {
          company: 'Globant',
          period: '2024/07 - 2025/01',
          description: [
            'Integrated key functionalities in an enterprise IoT web application serving high-profile clients including Amazon, Netflix, and ByteDance.',
            'Contributed to performance improvements of 40%, optimizing application scalability and maintainability.',
            'Implemented Inngest to orchestrate complex email workflows handling large file attachments.',
            'Developed AWS S3 image upload functionality, enhancing media management within the platform.',
          ],
        },
        job5: {
          company: 'Ingeniería Contable A²G',
          period: '2024/03 - 2024/07',
          description: [
            'Built a software solution to streamline client management and accounting workflows for a financial firm.',
            'Designed and developed a rental management platform from scratch, leading the full development lifecycle.',
            'Normalized, created, and consumed a PostgreSQL database hosted on Azure.',
            'Applied clean architecture and Domain-Driven Design (DDD) principles for a maintainable codebase.',
          ],
        },
        job6: {
          company: 'Institución Universitaria Salazar y Herrera',
          period: '2023/08 - 2024/01',
          description: [
            'Developed REABOT, an AI-powered chatbot using GPT-3.5, LangChain, and Pinecone for institutional knowledge management.',
            'Led the institutional project end-to-end, owning requirements gathering, planning, and the full development lifecycle.',
            'Applied machine learning techniques to process and index institutional data, enabling intelligent semantic retrieval.',
          ],
        },
      },
    },
    projects: {
      title: 'Projects',
      viewProject: 'More projects',
      label: 'Things I have built',
      hint: 'Scroll to browse',
      live: 'Live site',
      code: 'Source code',
      items: {
        felipe: {
          title: 'Felipe',
          description:
            'An AI data structure assistant. It is a RAG whose purpose is only to answer questions related to the information with which it was trained.',
        },
        ecommerce: {
          title: 'E-commerce - Microservices',
          description:
            'E-commerce with microservices architecture. This project explored robust architecture, event handling, and software development with best practices.',
        },
        reume: {
          title: 'Reume',
          description:
            'Scheduling app with calendar integration. In this project, I explored best practices in CI/CD, AWS, software development and user management.',
        },
        tasktraker: {
          title: 'Tasktraker',
          description:
            'Task tracking platform. Built with a dynamic interface, user management with Clerk, and task management using the NextJS API (App router).',
        },
      },
    },
    contact: {
      title: 'Contact me',
      description:
        'If you want to know more about me or talk about new projects, feel free to contact me through any of these channels.',
      label: 'Get in touch',
    },
    footer: {
      copyright: 'Copyright © 2025 David Tabares Seguro. All rights reserved.',
      builtWith: 'Built with Next.js, GSAP and a RAG on my own résumé',
      backToTop: 'Back to top',
    },
    chat: {
      welcomeMessage:
        "Hi! I'm David. Feel free to ask me anything about my work or experience.",
      placeholder: 'Type your message…',
      label: 'Ask, do not scroll',
      title: 'Interrogate my résumé',
      description:
        'This is not a demo. It is a retrieval-augmented assistant running on my actual résumé — LangGraph orchestration, OpenAI embeddings and MongoDB Atlas vector search. Ask it something a CV would not answer.',
      send: 'Send',
      thinkingStages: [
        'Searching my résumé…',
        'Retrieving passages…',
        'Composing an answer…',
      ],
      suggestionsLabel: 'Try asking',
      suggestions: [
        'What did you build at Microsoft?',
        'Do you have production experience with Generative AI?',
        'Which cloud platforms have you deployed to?',
      ],
      disclaimer: 'Answers are generated from my résumé and may be imprecise.',
      reset: 'Clear conversation',
    },
  },
  es: {
    nav: {
      about: 'Acerca de mí',
      experience: 'Experiencia',
      projects: 'Proyectos',
      contact: 'Contacto',
      ai: 'David AI',
      menu: 'Menú',
      close: 'Cerrar',
    },
    about: {
      description:
        'Ingeniero de Software Full Stack con más de 3 años de experiencia creando soluciones escalables y centradas en el usuario en entornos empresariales. Especializado en TypeScript, JavaScript, Node.js, React y Python, con experiencia comprobada desplegando soluciones cloud-native en Azure y AWS, e integrando IA Generativa en sistemas en producción.',
      downloadCV: 'Descargar CV',
      display: {
        lines: ['Ingeniero de Software', 'Full Stack'],
        accent: 0,
      },
      scroll: 'Desplaza',
      stackLabel: 'Trabajo con',
    },
    experience: {
      title: 'Experiencia',
      label: 'Dónde he trabajado',
      current: 'Actual',
      counter: 'Puesto',
      fullStackDeveloper: 'Ingeniero de Software Full Stack',
      nodeJSDeveloper: 'Desarrollador NodeJS - Ingeniero de Software',
      azureAIEngineer: 'Ingeniero Full Stack Azure / IA',
      appDeveloper: 'Ingeniero de Software - Desarrollador de Aplicaciones',
      jobs: {
        job1: {
          company: 'Lovelytics',
          period: '2026/06 - Presente',
          description: [
            'Responsable del desarrollo full-stack de aplicaciones dentro del entorno de Databricks, construyendo funcionalidades de extremo a extremo que conectan un frontend en React con un servicio backend.',
            'Integré componentes clave del ecosistema Databricks, incluyendo Lakebase, Delta Tables y Reporting, para soportar persistencia de datos y analítica escalables.',
            'Colaboré con equipos internacionales y multidisciplinarios de Latinoamérica y Estados Unidos en entornos Agile.',
          ],
        },
        job2: {
          company: 'Microsoft',
          period: '2025/08 - 2026/04',
          description: [
            'Desarrollé funcionalidades full-stack (React + .NET 8) para una plataforma de gestión de documentos legales impulsada por IA.',
            'Integré Azure OpenAI para resumen, clasificación y comparación semántica de documentos.',
            'Mejoré la trazabilidad de modelos de IA implementando cambios de observabilidad en Azure Databricks con Python y SQL.',
            'Implementé gestión segura de credenciales (Azure Key Vault) y monitoreo en tiempo real (Azure Application Insights).',
            'Contribuí a la automatización CI/CD con Azure DevOps y participé en ceremonias Agile/Scrum.',
          ],
        },
        job3: {
          company: 'Tres Pi',
          period: '2025/02 - 2026/07',
          description: [
            'Desarrollé y mantuve funcionalidades para las plataformas de Stanley Black & Decker, incluyendo WebSockets en tiempo real, trabajos Cron y optimizaciones de rendimiento.',
            'Construí un pipeline OCR (Python FastAPI + Node.js + Azure OpenAI), mejorando la precisión del modelo para detección automática de imágenes.',
            'Integré un sitio web con SAP vía HTTPS, automatizando flujos de negocio y sincronización de datos entre sistemas.',
            'Impulsé la adopción de herramientas de IA en el flujo de desarrollo, aumentando la productividad del equipo.',
            'Colaboré con múltiples equipos internacionales en inglés en entornos Agile.',
          ],
        },
        job4: {
          company: 'Globant',
          period: '2024/07 - 2025/01',
          description: [
            'Integré funcionalidades clave en una aplicación web IoT empresarial para clientes de alto perfil como Amazon, Netflix y ByteDance.',
            'Contribuí a mejoras de rendimiento del 40%, optimizando escalabilidad y mantenibilidad en la base de código.',
            'Implementé Inngest para orquestar flujos de correo complejos con archivos adjuntos grandes.',
            'Desarrollé funcionalidad de carga de imágenes en AWS S3, mejorando la gestión de medios en la plataforma.',
          ],
        },
        job5: {
          company: 'Ingeniería Contable A²G',
          period: '2024/03 - 2024/07',
          description: [
            'Construí una solución de software para optimizar la gestión de clientes y flujos contables de una firma financiera.',
            'Diseñé y desarrollé una plataforma de gestión de arriendos desde cero, liderando el ciclo de desarrollo completo.',
            'Normalicé, creé y consumí una base de datos PostgreSQL alojada en Azure.',
            'Apliqué arquitectura limpia y principios de DDD para una base de código mantenible.',
          ],
        },
        job6: {
          company: 'Institución Universitaria Salazar y Herrera',
          period: '2023/08 - 2024/01',
          description: [
            'Desarrollé REABOT, un chatbot con IA usando GPT-3.5, LangChain y Pinecone para gestión del conocimiento institucional.',
            'Lideré el proyecto institucional de inicio a fin, gestionando requerimientos, planificación y el ciclo de desarrollo completo.',
            'Apliqué técnicas de machine learning para procesar e indexar datos institucionales, habilitando recuperación semántica inteligente.',
          ],
        },
      },
    },
    projects: {
      title: 'Proyectos',
      viewProject: 'Mas proyectos',
      label: 'Lo que he construido',
      hint: 'Desplaza para recorrer',
      live: 'Sitio en vivo',
      code: 'Código fuente',
      items: {
        felipe: {
          title: 'Felipe',
          description:
            'Un asistente de estructuras de datos con IA. Es un RAG cuyo propósito es solo responder preguntas relacionadas con la información con la que fue entrenado.',
        },
        ecommerce: {
          title: 'E-commerce - Microservicios',
          description:
            'E-commerce con arquitectura de microservicios. En este proyecto se exploró una arquitectura robusta, manejo de eventos y desarrollo de software con mejores prácticas.',
        },
        reume: {
          title: 'Reume',
          description:
            'Aplicación de agenda con integración de calendario. En este proyecto, exploré mejores prácticas en CI/CD, AWS, desarrollo de software y gestión de usuarios.',
        },
        tasktraker: {
          title: 'Tasktraker',
          description:
            'Plataforma de seguimiento de tareas. Construida con una interfaz dinámica, gestión de usuarios con Clerk y gestión de tareas utilizando la API de NextJS (App router).',
        },
      },
    },
    contact: {
      title: 'Contáctame',
      description:
        'Si quieres saber más sobre mí o hablar sobre nuevos proyectos, no dudes en contactarme por algunos de estos medios.',
      label: 'Hablemos',
    },
    footer: {
      copyright:
        'Copyright © 2025 David Tabares Seguro. Todos los derechos reservados.',
      builtWith: 'Hecho con Next.js, GSAP y un RAG sobre mi propio CV',
      backToTop: 'Volver arriba',
    },
    chat: {
      welcomeMessage:
        '¡Hola! Soy David. Siéntete libre de preguntarme cualquier cosa sobre mi trabajo o experiencia.',
      placeholder: 'Escribe tu mensaje…',
      label: 'Pregunta, no scrollees',
      title: 'Interroga mi CV',
      description:
        'Esto no es una demo. Es un asistente con recuperación aumentada corriendo sobre mi CV real — orquestación con LangGraph, embeddings de OpenAI y búsqueda vectorial en MongoDB Atlas. Pregúntale algo que un CV no respondería.',
      send: 'Enviar',
      thinkingStages: [
        'Buscando en mi CV…',
        'Recuperando fragmentos…',
        'Redactando respuesta…',
      ],
      suggestionsLabel: 'Prueba a preguntar',
      suggestions: [
        '¿Qué construiste en Microsoft?',
        '¿Tienes experiencia con IA Generativa en producción?',
        '¿En qué plataformas cloud has desplegado?',
      ],
      disclaimer:
        'Las respuestas se generan a partir de mi CV y pueden ser imprecisas.',
      reset: 'Limpiar conversación',
    },
  },
};
