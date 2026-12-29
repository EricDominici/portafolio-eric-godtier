import { z } from 'zod';

export const EssaySchema = z.object({
  title: z.string().min(1),
  link: z.string().url(),
  pubDate: z.string().min(1),
  contentSnippet: z.string().min(1),
});

export type Essay = z.infer<typeof EssaySchema>;

export const AssetGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  roles: z.array(z.string().min(1)).min(1),
  stack: z.array(z.string().min(1)).min(1),
  capabilities: z.array(z.string().min(1)).min(1),
  validation: z.array(z.string().min(1)).min(1),
  color: z.string().min(1),
});

export type AssetGroup = z.infer<typeof AssetGroupSchema>;

export const TimelineEraSchema = z.object({
  year: z.string().min(1),
  title: z.string().min(1),
  desc: z.string().min(1),
  tech: z.string().min(1),
  color: z.string().min(1),
  borderColor: z.string().min(1),
});

export type TimelineEra = z.infer<typeof TimelineEraSchema>;

export const PROJECT_CATEGORIES = [
  'Todos',
  'Público',
  'ONG',
  'Educación',
  'Privado',
  'Startups',
  'Personal',
  'Liderazgo',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
export type ProjectSector = Exclude<ProjectCategory, 'Todos'>;

export const ProjectSchema = z.object({
  id: z.string().min(1),
  year: z.string().regex(/^\d{4}$/),
  name: z.string().min(1),
  role: z.string().min(1),
  sector: z.enum([
    'Público',
    'ONG',
    'Educación',
    'Privado',
    'Startups',
    'Personal',
    'Liderazgo',
  ]),
  tech: z.string().min(1),
  impact: z.string().min(1),
});

export type Project = z.infer<typeof ProjectSchema>;

export const SocialLinkSchema = z.object({
  label: z.string().min(1),
  url: z
    .string()
    .refine(
      (value) =>
        value.startsWith('https://') || value.startsWith('mailto:'),
      'La URL debe usar https:// o mailto:',
    ),
  color: z.string().min(1),
});

export type SocialLink = z.infer<typeof SocialLinkSchema>;

export const CertificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().min(1),
  url: z.string().url(),
});

export type Certification = z.infer<typeof CertificationSchema>;

export const HERO_ROLES = [
  'SOFTWARE ENGINEER',
  'PRODUCT MANAGER',
  'AGILE COACH',
  'SCRUM MASTER',
  'PRODUCT CREATOR',
  'ESCRITOR',
] as const;

export const PROJECTS: readonly Project[] = z.array(ProjectSchema).parse([
  { id: 'mopc-portal', year: '2024', name: 'MOPC Portal', role: 'Arquitecto / PM', sector: 'Público', tech: 'React, Strapi, Looker', impact: '-20% Tiempo Dev' },
  { id: 'datahub-judicial', year: '2024', name: 'DataHub Judicial', role: 'PM / Data Eng', sector: 'Público', tech: 'Python, Power BI', impact: 'Cero cuellos botella' },
  { id: 'adn-residuos', year: '2024', name: 'ADN Residuos', role: 'Scrum Master', sector: 'Público', tech: 'AppSheet', impact: 'Digitalización' },
  { id: 'mopc-cubicacion', year: '2024', name: 'MOPC Cubicación', role: 'Product Manager', sector: 'Público', tech: 'Angular, Spring', impact: 'Doc AI Automático' },
  { id: 'citi-bot-dusa', year: '2023', name: 'Citi Bot DUSA', role: 'Arquitecto AI', sector: 'ONG', tech: 'Dialogflow, Node', impact: 'Stress Test Pasado' },
  { id: 'citizenaudit', year: '2023', name: 'CitizenAudit', role: 'Data Architect', sector: 'ONG', tech: 'Python, NLP', impact: '0 Pérdida Datos' },
  { id: 'conep-etl', year: '2023', name: 'CONEP ETL', role: 'Data Engineer', sector: 'ONG', tech: 'Python, Cloud', impact: 'Ahorro Costos' },
  { id: 'conep-practicas', year: '2023', name: 'CONEP Prácticas', role: 'Scrum Master', sector: 'ONG', tech: 'Next.js', impact: 'Hard Deadline Hit' },
  { id: 'lxp-plataforma', year: '2023', name: 'LXP Plataforma', role: 'Product Owner', sector: 'Educación', tech: 'Node, React', impact: '+30% Eficiencia' },
  { id: 'salome-ai', year: '2023', name: 'Salome AI', role: 'Creador', sector: 'Educación', tech: 'GenAI', impact: 'MVP a tiempo' },
  { id: 'ipl-intranet', year: '2024', name: 'IPL Intranet', role: 'Architect / Dev', sector: 'Educación', tech: 'Next.js, Strapi 5', impact: 'Modularidad' },
  { id: 'radar-x-cic', year: '2023', name: 'Radar X CIC', role: 'Data Lead', sector: 'Educación', tech: 'Tableau', impact: 'Analítica' },
  { id: 'doc-ai-expedientes', year: '2023', name: 'Doc AI Expedientes', role: 'Ingeniero', sector: 'Educación', tech: 'Python, OCR', impact: '-50% Búsqueda' },
  { id: 'fidu-doc', year: '2024', name: 'Fidu-Doc', role: 'Developer', sector: 'Privado', tech: 'Python ETL', impact: '-45min/doc' },
  { id: 'club-10', year: '2023', name: 'Club del 10%', role: 'Creator', sector: 'Startups', tech: 'React Native', impact: 'Gamificación' },
  { id: 'talentflow', year: '2024', name: 'TalentFlow', role: 'Creator', sector: 'Startups', tech: 'Next.js', impact: 'Ecosistema' },
  { id: 'trafu-algo', year: '2022', name: 'TrafU Algo', role: 'Quant Dev', sector: 'Personal', tech: 'Python Math', impact: 'Automatización' },
  { id: 'ptd-cincinnatus', year: '2024', name: 'PTD Cincinnatus', role: 'Agile Coach', sector: 'Liderazgo', tech: 'Jira, SDLC', impact: '100% Inserción' },
]);

export const HERO_METRICS = [
  `[ ${PROJECTS.length} PROYECTOS EN ARCHIVO ]`,
  '[ 4+ ROLES ]',
  '[ 5+ AÑOS IMPACTO ]',
] as const;

export const ASSET_LEDGER: readonly AssetGroup[] = z.array(AssetGroupSchema).parse([
  {
    id: '01',
    title: 'Producto & Orquestación',
    roles: ['Product Manager', 'Product Owner', 'Agile Coach', 'Scrum Master'],
    stack: ['Jira', 'Confluence', 'Miro', 'Figma', 'SDLC Tools'],
    capabilities: [
      'Scrum a Escala',
      'Kanban',
      'Product Discovery',
      'Design Thinking',
      'OKRs & KPIs',
      'Métricas de Flujo',
    ],
    validation: [
      'Software Product Management Specialization (U of Alberta)',
      '100% inserción laboral en cohortes mentorizadas (PTD / IPL)',
      'Gestión multi-equipo en sector público, ONG y privado',
    ],
    color: 'text-brand-orange',
  },
  {
    id: '02',
    title: 'Ingeniería & Arquitectura',
    roles: ['Arquitecto de Software', 'Data Engineer', 'Quant Dev'],
    stack: ['Python', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'GraphQL', 'REST APIs'],
    capabilities: [
      'ETL Pipelines',
      'Arquitectura Cloud',
      'Microservicios',
      'Sistemas Distribuidos',
      'Mitigación de Riesgos',
      'Automatización Cuantitativa',
    ],
    validation: [
      'JavaScript Algorithms & Data Structures (freeCodeCamp)',
      'Auditoría y migración de 15+ años de datos IRS (0 pérdida)',
      'Diseño algorítmico y pipelines automatizados en producción',
    ],
    color: 'text-green-500',
  },
  {
    id: '03',
    title: 'Inteligencia & Lógica',
    roles: ['Arquitecto AI', 'ML Engineer'],
    stack: ['TensorFlow', 'LangChain', 'Dialogflow CX', 'Python', 'Gemini'],
    capabilities: [
      'Modelos LLM',
      'Prompt Engineering',
      'Sistemas de Recomendación',
      'IA Conversacional',
      'Análisis Predictivo',
    ],
    validation: [
      'Stress Testing superado en chatbots conversacionales críticos',
      'Implementación de modelos GenAI y Document AI en producción',
    ],
    color: 'text-brand-magenta',
  },
  {
    id: '04',
    title: 'Interfaz & Experiencia',
    roles: ['Frontend Engineer', 'UI/UX Designer'],
    stack: ['React 19', 'Next.js 16', 'TypeScript', 'Tailwind CSS v4', 'Zustand'],
    capabilities: [
      'Sistemas de Diseño',
      'Interfaces Paramétricas',
      'State Management',
      'Framer Motion',
      'Three.js',
      'WebGL',
      'GSAP',
    ],
    validation: [
      'Arquitecturas frontend modulares y accesibles',
      'Experiencias interactivas 3D y alta fidelidad visual',
      'Optimización estricta de Core Web Vitals',
    ],
    color: 'text-brand-cyan',
  },
]);

export const TIMELINE_ERAS: readonly TimelineEra[] = z.array(TimelineEraSchema).parse([
  {
    year: '2021',
    title: 'EL INICIO DEL CÓDIGO',
    desc: 'Los primeros pasos en el ecosistema tecnológico. Inmersión profunda en JavaScript, React y las bases del desarrollo de software que cimentaron mi lógica.',
    tech: 'JavaScript, React, Frontend',
    color: 'text-brand-magenta',
    borderColor: 'border-brand-magenta',
  },
  {
    year: '2023',
    title: 'EL PIVOT AL MANAGEMENT',
    desc: 'El descubrimiento de la gestión ágil. Transición de escribir código aislado a orquestar equipos, adoptando el Project Management para destrabar el caos operativo.',
    tech: 'Scrum Master, Agile, Project Management',
    color: 'text-brand-orange',
    borderColor: 'border-brand-orange',
  },
  {
    year: '2024',
    title: 'PRODUCTO, DISEÑO Y MENTORÍA',
    desc: "Evolución natural hacia Product Owner. Definiendo no solo el 'cómo', sino el 'qué' y el 'por qué'. Inicio de mi etapa como mentor, ayudando a otros talentos a crecer.",
    tech: 'Product Owner, UX/UI, Mentoría',
    color: 'text-brand-cyan',
    borderColor: 'border-brand-cyan',
  },
  {
    year: '2025—26',
    title: 'CREACIÓN DE ECOSISTEMAS',
    desc: 'La integración total. Creación de productos complejos e IA aplicada desde cero uniendo ingeniería, gestión, diseño y estrategia bajo un mismo estándar.',
    tech: 'Product Engineer, AI Systems, Estrategia',
    color: 'text-white',
    borderColor: 'border-white',
  },
]);

export const SOCIAL_LINKS: readonly SocialLink[] = z.array(SocialLinkSchema).parse([
  {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/eric-dominici-7643791a9/',
    color: 'hover:text-brand-cyan',
  },
  {
    label: 'GitHub',
    url: 'https://github.com/EricDominici',
    color: 'hover:text-white',
  },
  {
    label: 'Email',
    url: 'mailto:ericdominici54@gmail.com',
    color: 'hover:text-brand-magenta',
  },
  {
    label: 'WhatsApp',
    url: 'https://wa.me/18298576561',
    color: 'hover:text-brand-orange',
  },
]);

export const CERTIFICATIONS: readonly Certification[] = z.array(CertificationSchema).parse([
  {
    name: 'Agile Planning for Software Products',
    issuer: 'University of Alberta',
    url: 'https://coursera.org/share/10905fe2276e1ff98ff7dbaed6e631e8',
  },
  {
    name: 'Reviews & Metrics for Software Improvements',
    issuer: 'University of Alberta',
    url: 'https://coursera.org/share/9dd161fb494137f2a92a9e03ddd23308',
  },
  {
    name: 'Client Needs and Software Requirements',
    issuer: 'University of Alberta',
    url: 'https://coursera.org/share/13fd3638dd6e9e1209f9bf3a0d3670e0',
  },
  {
    name: 'JavaScript Algorithms & Data Structures',
    issuer: 'freeCodeCamp',
    url: 'https://www.freecodecamp.org/certification/fccf5582527-cf4f-480a-8445-3bbaf1a2767a/javascript-algorithms-and-data-structures-v8',
  },
  {
    name: 'Software Processes and Agile Practices',
    issuer: 'University of Alberta',
    url: 'https://coursera.org/share/778deea64af0f2d59c9e97fcddd6512e',
  },
  {
    name: 'Introduction to Software Product Management',
    issuer: 'University of Alberta',
    url: 'https://coursera.org/share/db127aa20fa22c3dac51ba0f63f08a72',
  },
  {
    name: 'Software Product Management Capstone',
    issuer: 'University of Alberta',
    url: 'https://coursera.org/share/3c8e5f27521412c111c3f7818271f7ce',
  },
]);

export const SUBSTACK_FEED_URL = 'https://ericdominici18.substack.com/feed';
export const SUBSTACK_HOME_URL = 'https://ericdominici18.substack.com';

export const FALLBACK_ESSAYS: readonly Essay[] = z.array(EssaySchema).parse([
  {
    title: 'Arquitecto de sí mismo',
    link: SUBSTACK_HOME_URL,
    pubDate: 'Archivo Local',
    contentSnippet:
      'El caos es el estado natural de la experiencia subjetiva, es la inercia social. El orden, por el contrario, es una arquitectura interna deliberada, un acto de rebeldía extraordinaria.',
  },
  {
    title: 'El Vínculo Desechable',
    link: SUBSTACK_HOME_URL,
    pubDate: 'Archivo Local',
    contentSnippet:
      'La tecnología nos ahoga en dopamina instantánea. Perfiles curados, rapidez de descarte. La verdadera disonancia ocurre cuando detienes el tiempo, cuando eliges arder en lugar de solo durar.',
  },
]);
