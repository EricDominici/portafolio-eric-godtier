import { z } from 'zod';

export const ContentStatusSchema = z.enum(['verified', 'pending']);
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

export const ContentKindSchema = z.enum([
  'Producción',
  'Producto',
  'Investigación',
  'Ensayo',
  'Lente',
]);
export type ContentKind = z.infer<typeof ContentKindSchema>;

export const PlateauIdSchema = z.enum(['M1', 'M2', 'M3', 'M4']);
export type PlateauId = z.infer<typeof PlateauIdSchema>;

export const ProjectSectorSchema = z.enum([
  'Público',
  'ONG',
  'Educación',
  'Privado',
  'Startups',
  'Personal',
  'Liderazgo',
]);
export type ProjectSector = z.infer<typeof ProjectSectorSchema>;

export const PROJECT_SECTORS: readonly ProjectSector[] = [
  'Público',
  'ONG',
  'Educación',
  'Privado',
  'Startups',
  'Personal',
  'Liderazgo',
] as const;

export const PlateauMetaSchema = z.object({
  id: PlateauIdSchema,
  code: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  pigmentHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  description: z.string().min(1),
});
export type PlateauMeta = z.infer<typeof PlateauMetaSchema>;

export const WorkItemSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  year: z.string().regex(/^\d{4}$/),
  role: z.string().min(1),
  sector: ProjectSectorSchema,
  plateau: PlateauIdSchema,
  kind: ContentKindSchema,
  tech: z.array(z.string().min(1)).min(1),
  impact: z.string().min(1),
  summary: z.string().min(1),
  challenge: z.string().min(1),
  decision: z.string().min(1),
  result: z.string().min(1),
  flagship: z.boolean(),
  proofUrl: z.string().url().optional(),
  proofStatus: ContentStatusSchema,
  resonances: z.array(z.string().min(1)),
  source: z.string().min(1),
  verifiedAt: z.string().min(1),
  status: ContentStatusSchema,
});
export type WorkItem = z.infer<typeof WorkItemSchema>;

export const InfluenceItemSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  subtitle: z.string().min(1),
  plateau: z.literal('M4'),
  kind: z.literal('Lente'),
  summary: z.string().min(1),
  connectionToCraft: z.string().min(1),
  resonances: z.array(z.string().min(1)),
  source: z.string().min(1),
  verifiedAt: z.string().min(1),
  status: ContentStatusSchema,
});
export type InfluenceItem = z.infer<typeof InfluenceItemSchema>;

export const ResonanceThreadSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  synthesis: z.string().min(1),
  nodeSlugs: z.array(z.string().min(1)).min(2),
});
export type ResonanceThread = z.infer<typeof ResonanceThreadSchema>;

export const AssetGroupSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  roles: z.array(z.string().min(1)).min(1),
  stack: z.array(z.string().min(1)).min(1),
  capabilities: z.array(z.string().min(1)).min(1),
  validation: z.array(z.string().min(1)).min(1),
  source: z.string().min(1),
  verifiedAt: z.string().min(1),
  status: ContentStatusSchema,
});
export type AssetGroup = z.infer<typeof AssetGroupSchema>;

export const ContactChannelSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  display: z.string().min(1),
  href: z
    .string()
    .refine(
      (value) => value.startsWith('https://') || value.startsWith('mailto:'),
      'La URL debe usar https:// o mailto:',
    ),
  primary: z.boolean(),
  source: z.string().min(1),
  verifiedAt: z.string().min(1),
  status: ContentStatusSchema,
});
export type ContactChannel = z.infer<typeof ContactChannelSchema>;

export const PLATEAUS: readonly PlateauMeta[] = z.array(PlateauMetaSchema).parse([
  {
    id: 'M1',
    code: '01',
    title: 'Obras & Sistemas Críticos',
    subtitle: 'Arquitectura que resiste auditoría, escala y plazos reales',
    pigmentHex: '#C87D55',
    description:
      'Sistemas en producción para sector público, ONGs, educación y banca fiduciaria: migraciones sin pérdida, centralización de datos e IA aplicada bajo estrés.',
  },
  {
    id: 'M2',
    code: '02',
    title: 'Frontera, IA & Creación',
    subtitle: 'Productos propios, automatización cuantitativa e investigación activa',
    pigmentHex: '#5E8FC9',
    description:
      'Construcción 0→1 de productos, agentes conversacionales y exploración cuantitativa con rigor ontológico: lo que está en producción y lo que sigue en formación.',
  },
  {
    id: 'M3',
    code: '03',
    title: 'Humano, Mentoría & Palabra',
    subtitle: 'Liderazgo técnico, formación de talento y ensayos en primera persona',
    pigmentHex: '#C98B4B',
    description:
      'Orquestación de equipos, mentoría con inserción laboral verificada y escritura editorial directa desde Substack.',
  },
  {
    id: 'M4',
    code: '04',
    title: 'Arte, Filosofía & Mundos',
    subtitle: 'Los lentes estructurales detrás del criterio técnico',
    pigmentHex: '#9A85B8',
    description:
      'Pintura, perspectiva, sistemas emergentes y filosofía lúcida: cómo la mirada estética y existencial afina las decisiones de producto e ingeniería.',
  },
]);

const LEDGER_DATE = '2026-12-29';
const REPO_SOURCE = 'src/data/portfolio.ts + CONTEXTO_COMPLETO_PORTAFOLIO_ERIC.md';

export const WORKS: readonly WorkItem[] = z.array(WorkItemSchema).parse([
  {
    slug: 'citizenaudit',
    name: 'CitizenAudit',
    year: '2023',
    role: 'Data Architect',
    sector: 'ONG',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Python', 'NLP', 'PostgreSQL', 'ETL'],
    impact: '0 pérdida en 15+ años de datos IRS',
    summary:
      'Migración y modernización de una plataforma analítica con más de 15 años de registros históricos del IRS.',
    challenge:
      'Migrar más de una década y media de registros fiscales heterogéneos sin pérdida de integridad ni interrupciones operativas.',
    decision:
      'Diseño híbrido con auditoría previa de bordes corruptos, aislamiento idempotente de anomalías y reconciliación estricta por lote.',
    result:
      'Migración completada con cero pérdida de datos verificable y reducción sustancial del riesgo operativo.',
    flagship: true,
    proofStatus: 'pending',
    resonances: ['filosofia-lucida', 'datahub-judicial'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'datahub-judicial',
    name: 'DataHub Judicial',
    year: '2024',
    role: 'PM / Data Engineer',
    sector: 'Público',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Python', 'PostgreSQL', 'Power BI', 'Kanban'],
    impact: 'Cero cuellos de botella en entrega',
    summary:
      'Centralización de datos del Poder Judicial bajo protocolos formales de migración y flujo Kanban.',
    challenge:
      'Unificar fuentes institucionales dispersas con múltiples actores y requisitos estrictos de trazabilidad.',
    decision:
      'Núcleo de datos inmutable con vistas operativas diferenciadas por rol y protocolos formales de migración continua.',
    result:
      'Aceleración crítica de entregas institucionales y eliminación de cuellos de botella en el pipeline analítico.',
    flagship: true,
    proofStatus: 'pending',
    resonances: ['monet', 'rafael', 'citizenaudit'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'citi-bot-dusa',
    name: 'Citi Bot — DUSA',
    year: '2023',
    role: 'Arquitecto AI',
    sector: 'ONG',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Node.js', 'Dialogflow CX', 'Gemini', 'Salesforce'],
    impact: 'Stress test superado en WhatsApp',
    summary:
      'Automatización conversacional en WhatsApp para trámites de ciudadanía de EE. UU. integrada con Salesforce.',
    challenge:
      'Sostener conversaciones críticas de trámites legales con alta concurrencia y cero tolerancia a alucinaciones.',
    decision:
      'Flujos deterministas en Dialogflow CX con guardrails de validación y respaldo estructurado hacia Salesforce.',
    result:
      'Superación de pruebas de estrés en producción y reducción sostenida de errores manuales en el proceso.',
    flagship: true,
    proofStatus: 'pending',
    resonances: ['trafu-algo', 'salome-ai'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'ptd-cincinnatus',
    name: 'PTD Cincinnatus & IPL',
    year: '2024',
    role: 'Agile Coach & Mentor',
    sector: 'Liderazgo',
    plateau: 'M3',
    kind: 'Producción',
    tech: ['Jira', 'GitHub Projects', 'SDLC', 'Scrum'],
    impact: '100% inserción laboral en cohortes',
    summary:
      'Mentoría técnica, formación en SDLC y coaching ágil para cohortes de talento en el Instituto PTD Cincinnatus e IPL.',
    challenge:
      'Cerrar la brecha entre formación académica y la exigencia real de equipos de ingeniería en producción.',
    decision:
      'Entrenamiento práctico en flujos reales de Jira, GitHub Projects, revisiones de código y estándares de entrega sin excusas.',
    result:
      '100% de inserción laboral en las cohortes mentorizadas con transición directa a roles de industria.',
    flagship: true,
    proofStatus: 'pending',
    resonances: ['filosofia-lucida', 'talentflow'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'mopc-portal',
    name: 'MOPC Portal Institucional',
    year: '2024',
    role: 'Arquitecto / PM',
    sector: 'Público',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['React', 'Tailwind CSS', 'Strapi', 'PostgreSQL', 'Looker Studio'],
    impact: '-20% tiempo de desarrollo',
    summary:
      'Rediseño completo del portal institucional del Ministerio de Obras Públicas con arquitectura desacoplada.',
    challenge:
      'Alinear múltiples direcciones internas y modernizar un portal institucional de alto tráfico sin retrasar la publicación.',
    decision:
      'Frontend modular en React + CMS headless Strapi y tablero de seguimiento operativo en Looker Studio.',
    result:
      'Reducción del 20% en tiempos de desarrollo y publicación autónoma para los equipos editoriales.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['rafael', 'ipl-intranet'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'mopc-cubicacion',
    name: 'MOPC Cubicación',
    year: '2024',
    role: 'Product Manager',
    sector: 'Público',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Angular', 'Spring Boot', 'Document AI'],
    impact: 'Procesamiento OCR automático',
    summary:
      'Sistema de gestión documental y procesamiento OCR masivo con Document AI para cubicaciones de obra.',
    challenge:
      'Eliminar el cuello de botella de revisión manual en expedientes masivos de infraestructura.',
    decision:
      'Pipeline de extracción documental automática integrado al flujo de aprobación institucional.',
    result:
      'Procesamiento continuo de documentación masiva sin cuellos de botella manuales.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['doc-ai-expedientes', 'fidu-doc'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'adn-residuos',
    name: 'ADN Gestión de Residuos',
    year: '2024',
    role: 'Scrum Master',
    sector: 'Público',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['AppSheet', 'Scrum'],
    impact: 'Digitalización operativa municipal',
    summary:
      'Aplicación web operativa para la Alcaldía del Distrito Nacional orientada a consulta y seguimiento de residuos.',
    challenge:
      'Digitalizar consultas operativas de campo en tiempos acotados sin fricción de adopción.',
    decision:
      'Entrega iterativa con AppSheet priorizando velocidad de consulta y adopción inmediata por el equipo municipal.',
    result:
      'Reducción directa del tiempo de consulta operativa en la gestión diaria.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['rafael'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'conep-etl',
    name: 'CONEP ETL e Indicadores',
    year: '2023',
    role: 'Data Engineer',
    sector: 'ONG',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Python', 'Cloud', 'ETL'],
    impact: 'Automatización total y ahorro cloud',
    summary:
      'Arquitectura de flujos ETL para automatizar reportes e indicadores institucionales del CONEP.',
    challenge:
      'Sustituir procesos manuales repetitivos y contener costos de infraestructura en la nube.',
    decision:
      'Pipelines ETL en Python orientados a ejecución eficiente y bajo costo operativo.',
    result:
      'Automatización completa de reportes manuales y optimización sostenida de costos cloud.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['fidu-doc', 'citizenaudit'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'conep-practicas',
    name: 'CONEP Prácticas Prometedoras',
    year: '2023',
    role: 'Scrum Master',
    sector: 'ONG',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Next.js', 'Scrum'],
    impact: 'Entrega bajo fecha límite rígida',
    summary:
      'Módulo web para postulación de Empresas Sostenibles con generación documental automatizada.',
    challenge:
      'Implementar lógica compleja de evaluación y generación documental con fecha de cierre inamovible.',
    decision:
      'Gestión estricta de alcance y cadencia Scrum enfocada en ruta crítica de entrega.',
    result:
      'Lanzamiento completo cumpliendo el hard deadline institucional.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['rafael'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'ipl-intranet',
    name: 'IPL Intranet',
    year: '2024',
    role: 'Architect / Dev',
    sector: 'Educación',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Next.js', 'React 19', 'Strapi 5', 'TypeScript'],
    impact: 'Arquitectura modular institucional',
    summary:
      'Intranet institucional moderna para el Instituto Politécnico Loyola sobre Next.js y Strapi 5.',
    challenge:
      'Construir una base interna escalable para distintos perfiles académicos y administrativos.',
    decision:
      'Arquitectura modular con separación estricta entre modelo de contenido y vistas por rol.',
    result:
      'Plataforma interna extensible, mantenible y alineada al estándar moderno de React/Next.js.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['monet', 'mopc-portal'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'lxp-plataforma',
    name: 'LXP Plataforma',
    year: '2023',
    role: 'Product Owner',
    sector: 'Educación',
    plateau: 'M1',
    kind: 'Producto',
    tech: ['Node.js', 'React'],
    impact: '+30% eficiencia de consumo',
    summary:
      'Hub centralizado de aprendizaje diseñado para estructurar y acelerar el consumo de materiales.',
    challenge:
      'Dispersión de contenidos educativos y baja trazabilidad de avance en estudiantes.',
    decision:
      'Priorización de arquitectura de información clara y rutas de consumo sin fricción.',
    result:
      'Incremento del 30% en eficiencia de consumo de materiales educativos.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['ptd-cincinnatus'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'doc-ai-expedientes',
    name: 'Doc AI Expedientes',
    year: '2023',
    role: 'Ingeniero',
    sector: 'Educación',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Python', 'OCR', 'Document AI'],
    impact: '-50% tiempo de búsqueda',
    summary:
      'Mapeo y extracción automatizada de expedientes académicos masivos mediante OCR.',
    challenge:
      'Localizar registros dentro de archivos físicos digitalizados sin indexación estructurada.',
    decision:
      'Extracción OCR en Python con normalización de campos clave para consulta inmediata.',
    result:
      'Reducción del 50% en tiempos de búsqueda sobre expedientes históricos.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['mopc-cubicacion', 'fidu-doc'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'radar-x-cic',
    name: 'Radar X CIC',
    year: '2023',
    role: 'Data Lead',
    sector: 'Educación',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Tableau', 'Analítica'],
    impact: 'Analítica estudiantil centralizada',
    summary:
      'Plataforma de analítica estudiantil orientada a visibilidad temprana de desempeño académico.',
    challenge:
      'Convertir datos dispersos en indicadores accionables para coordinación académica.',
    decision:
      'Modelado de tableros ejecutivos claros enfocados en señales tempranas de riesgo.',
    result:
      'Visibilidad consolidada del rendimiento estudiantil en tiempo oportuno.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['datahub-judicial'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'fidu-doc',
    name: 'Fidu-Doc',
    year: '2024',
    role: 'Developer',
    sector: 'Privado',
    plateau: 'M1',
    kind: 'Producción',
    tech: ['Python', 'ETL'],
    impact: '-45 min diarios por documento',
    summary:
      'Automatización de flujos ETL para Rendición de Cuentas en Fiduciaria Reservas.',
    challenge:
      'Procesos documentales financieros repetitivos y propensos a error manual diario.',
    decision:
      'Pipeline ETL determinista en Python eliminando pasos manuales redundantes.',
    result:
      'Ahorro verificado de 45 minutos diarios por documento procesado.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['minecraft', 'conep-etl'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'salome-ai',
    name: 'Salome AI',
    year: '2023',
    role: 'Creador',
    sector: 'Educación',
    plateau: 'M2',
    kind: 'Producto',
    tech: ['GenAI', 'LLM'],
    impact: 'MVP entregado a tiempo',
    summary:
      'Chatbot institucional educativo potenciado por IA generativa con enfoque de iteración continua.',
    challenge:
      'Desplegar un asistente generativo útil dentro de un calendario académico acotado.',
    decision:
      'Alcance enfocado en preguntas frecuentes de alto impacto y ciclo de mejora continua.',
    result:
      'MVP entregado a tiempo y adoptado para iteración institucional.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['citi-bot-dusa'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'trafu-algo',
    name: 'TrafU Algo',
    year: '2022',
    role: 'Quant Dev',
    sector: 'Personal',
    plateau: 'M2',
    kind: 'Producto',
    tech: ['Python', 'Matemática Aplicada', 'Automatización'],
    impact: 'Automatización cuantitativa propia',
    summary:
      'Motor personal de lógica cuantitativa y automatización matemática construido en Python.',
    challenge:
      'Traducir criterios de riesgo/retorno asimétrico en reglas ejecutables y verificables.',
    decision:
      'Separación estricta entre cálculo determinista, gestión de riesgo y ejecución automatizada.',
    result:
      'Sistema cuantitativo propio que consolidó el rigor probabilístico aplicado luego a IA.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['citi-bot-dusa', 'minecraft'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'club-10',
    name: 'Club del 10%',
    year: '2023',
    role: 'Creator',
    sector: 'Startups',
    plateau: 'M2',
    kind: 'Producto',
    tech: ['React Native', 'Gamificación'],
    impact: 'Lanzamiento superando bloqueos críticos',
    summary:
      'Aplicación móvil gamificada enfocada en formación de hábitos y disciplina personal.',
    challenge:
      'Destrabar bloqueos técnicos críticos en la recta final hacia el lanzamiento móvil.',
    decision:
      'Enfoque pragmático de resolución de bloqueos y priorización del bucle central de hábitos.',
    result:
      'Lanzamiento efectivo de la aplicación móvil.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['talentflow'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'talentflow',
    name: 'TalentFlow',
    year: '2024',
    role: 'Creator',
    sector: 'Startups',
    plateau: 'M3',
    kind: 'Producto',
    tech: ['Next.js', 'TypeScript'],
    impact: 'Ecosistema de crecimiento de talento',
    summary:
      'Plataforma propia de gestión y desarrollo de talento profesional construida con Next.js.',
    challenge:
      'Estructurar el crecimiento técnico y profesional de talento emergente en un ecosistema cohesionado.',
    decision:
      'Diseño de producto propio conectando habilidades, seguimiento y ruta de evolución.',
    result:
      'Ecosistema base para seguimiento de talento y mentoría.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['ptd-cincinnatus', 'club-10'],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  // Entradas explícitamente en estado 'pending' (NO se muestran como evidencia verificada en UI)
  {
    slug: 'daily-intel',
    name: 'Daily Intel',
    year: '2026',
    role: 'Creador',
    sector: 'Personal',
    plateau: 'M2',
    kind: 'Producto',
    tech: ['En formación'],
    impact: 'En formación',
    summary: 'Ficha pendiente de verificación de Eric antes de publicación en F3.',
    challenge: 'Pendiente de confirmación en CONTENT_LEDGER.md.',
    decision: 'Pendiente de confirmación en CONTENT_LEDGER.md.',
    result: 'Pendiente de confirmación en CONTENT_LEDGER.md.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['minecraft'],
    source: 'CONTENT_LEDGER.md',
    verifiedAt: 'pending',
    status: 'pending',
  },
  {
    slug: 'anit-cuantica',
    name: 'ANIT / Investigación Cuántica',
    year: '2026',
    role: 'Investigador',
    sector: 'Personal',
    plateau: 'M2',
    kind: 'Investigación',
    tech: ['En formación'],
    impact: 'En formación',
    summary: 'Ficha pendiente de verificación de Eric antes de publicación en F3.',
    challenge: 'Pendiente de confirmación en CONTENT_LEDGER.md.',
    decision: 'Pendiente de confirmación en CONTENT_LEDGER.md.',
    result: 'Pendiente de confirmación en CONTENT_LEDGER.md.',
    flagship: false,
    proofStatus: 'pending',
    resonances: ['trafu-algo'],
    source: 'CONTENT_LEDGER.md',
    verifiedAt: 'pending',
    status: 'pending',
  },
]);

export const INFLUENCES: readonly InfluenceItem[] = z.array(InfluenceItemSchema).parse([
  {
    slug: 'monet',
    name: 'Claude Monet',
    subtitle: 'La Catedral de Rouen · Un núcleo, múltiples lecturas',
    plateau: 'M4',
    kind: 'Lente',
    summary:
      'Monet pintó la misma fachada bajo luces radicalmente distintas para revelar que la percepción depende de la atmósfera, no solo de la piedra.',
    connectionToCraft:
      'En arquitectura de datos (DataHub Judicial, IPL Intranet), un mismo núcleo inmutable debe entregar lecturas precisas y distintas según el rol operativo que lo observa.',
    resonances: ['datahub-judicial', 'ipl-intranet'],
    source: 'CONTEXTO_COMPLETO_PORTAFOLIO_ERIC.md + propuesta_definitiva_el_continuo.md',
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'rafael',
    name: 'Rafael Sanzio',
    subtitle: 'La Escuela de Atenas · Composición y punto de fuga',
    plateau: 'M4',
    kind: 'Lente',
    summary:
      'La maestría de Rafael reside en ordenar decenas de figuras con agendas propias hacia un único punto de fuga arquitectónico sin perder claridad.',
    connectionToCraft:
      'En gestión de producto y sistemas institucionales (MOPC, CONEP, Poder Judicial), orquestar negocio, política institucional e ingeniería exige una composición espacial igual de rigurosa.',
    resonances: ['datahub-judicial', 'mopc-portal', 'conep-practicas'],
    source: 'propuesta_definitiva_el_continuo.md',
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'minecraft',
    name: 'Minecraft',
    subtitle: 'Sistemas complejos emergiendo de reglas simples',
    plateau: 'M4',
    kind: 'Lente',
    summary:
      'Un bloque elemental con física consistente permite construir desde refugios mínimos hasta circuitos lógicos completos sin sobre-diseño.',
    connectionToCraft:
      'La construcción 0→1 de productos y automatizaciones (Fidu-Doc, TrafU Algo) escala mejor cuando parte de primitivas simples, componibles y verificables.',
    resonances: ['fidu-doc', 'trafu-algo'],
    source: 'propuesta_definitiva_el_continuo.md',
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'filosofia-lucida',
    name: 'Filosofía Lúcida',
    subtitle: 'Schopenhauer · Nietzsche · José Ingenieros',
    plateau: 'M4',
    kind: 'Lente',
    summary:
      'El orden no es herencia pasiva: es una arquitectura interna deliberada que exige lucidez frente al caos y rechazo al autoengaño.',
    connectionToCraft:
      'Antes de migrar 15 años del IRS (CitizenAudit) o mentorizar una cohorte (PTD Cincinnatus), el rigor empieza por diagnosticar riesgos reales sin optimismo ingenuo.',
    resonances: ['citizenaudit', 'ptd-cincinnatus'],
    source: 'CONTEXTO_COMPLETO_PORTAFOLIO_ERIC.md + propuesta_definitiva_el_continuo.md',
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    slug: 'biblioteca-viva',
    name: 'Biblioteca Viva',
    subtitle: 'Robert Greene · Historia · Anime · Series',
    plateau: 'M4',
    kind: 'Lente',
    summary: 'Notas personales de Eric pendientes de verificación antes de F3.',
    connectionToCraft: 'En formación — pendiente de notas reales de Eric en CONTENT_LEDGER.md.',
    resonances: ['filosofia-lucida'],
    source: 'CONTENT_LEDGER.md',
    verifiedAt: 'pending',
    status: 'pending',
  },
]);

export const RESONANCE_THREADS: readonly ResonanceThread[] = z
  .array(ResonanceThreadSchema)
  .parse([
    {
      id: 'monet-data',
      title: 'Monet ↔ DataHub Judicial / IPL',
      synthesis:
        'Un mismo núcleo de datos inmutable que entrega lecturas distintas según la luz operativa de cada rol.',
      nodeSlugs: ['monet', 'datahub-judicial', 'ipl-intranet'],
    },
    {
      id: 'rafael-orquestacion',
      title: 'Rafael ↔ MOPC / CONEP / Judicial',
      synthesis:
        'Composición multi-actor donde negocio, política institucional e ingeniería convergen a un único punto de entrega.',
      nodeSlugs: ['rafael', 'datahub-judicial', 'mopc-portal', 'conep-practicas'],
    },
    {
      id: 'minecraft-modular',
      title: 'Minecraft ↔ Fidu-Doc / TrafU',
      synthesis:
        'Construcción modular 0→1 y automatización pragmática desde reglas simples, sin sobre-ingeniería.',
      nodeSlugs: ['minecraft', 'fidu-doc', 'trafu-algo'],
    },
    {
      id: 'filosofia-rigor',
      title: 'Filosofía Lúcida ↔ CitizenAudit / Mentoría PTD',
      synthesis:
        'Diagnóstico de riesgos sin autoengaño antes de migrar 15 años del IRS y estándar exigente que acompaña al 100% de inserción.',
      nodeSlugs: ['filosofia-lucida', 'citizenaudit', 'ptd-cincinnatus'],
    },
    {
      id: 'probabilidad-ia',
      title: 'Finanzas Cuantitativas ↔ Citi Bot DUSA / IA Aplicada',
      synthesis:
        'Razonamiento probabilístico, asimetría riesgo/retorno y guardrails reales frente a incertidumbre.',
      nodeSlugs: ['trafu-algo', 'citi-bot-dusa', 'salome-ai'],
    },
  ]);

/**
 * Inventario de capacidades migrado de portfolio.ts.
 * Higiene F0: eliminada la mención a freeCodeCamp de ASSET_LEDGER[1].validation.
 */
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
      'Software Product Management Specialization (University of Alberta)',
      '100% inserción laboral en cohortes mentorizadas (PTD / IPL)',
      'Gestión multi-equipo en sector público, ONG y privado',
    ],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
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
      'Auditoría y migración de 15+ años de datos IRS (0 pérdida)',
      'Diseño algorítmico y pipelines automatizados en producción',
    ],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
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
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
  {
    id: '04',
    title: 'Interfaz & Experiencia',
    roles: ['Frontend Engineer', 'UI/UX Designer'],
    stack: ['React 19', 'Next.js 16', 'TypeScript', 'Tailwind CSS v4', 'Three.js WebGL2'],
    capabilities: [
      'Sistemas de Diseño',
      'Interfaces Paramétricas',
      'Accesibilidad WCAG 2.2 / APCA',
      'WebGL2 / GLSL',
      'Arquitectura SSR',
    ],
    validation: [
      'Arquitecturas frontend modulares y accesibles',
      'Optimización estricta de Core Web Vitals y presupuestos de carga',
    ],
    source: REPO_SOURCE,
    verifiedAt: LEDGER_DATE,
    status: 'verified',
  },
]);

export const CONTACT_CHANNELS: readonly ContactChannel[] = z
  .array(ContactChannelSchema)
  .parse([
    {
      id: 'email',
      label: 'Email directo',
      display: 'ericdominici54@gmail.com',
      href: 'mailto:ericdominici54@gmail.com',
      primary: true,
      source: 'src/data/portfolio.ts',
      verifiedAt: LEDGER_DATE,
      status: 'verified',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      display: 'linkedin.com/in/eric-dominici',
      href: 'https://www.linkedin.com/in/eric-dominici-7643791a9/',
      primary: true,
      source: 'src/data/portfolio.ts',
      verifiedAt: LEDGER_DATE,
      status: 'verified',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      display: 'Mensaje directo',
      href: 'https://wa.me/18298576561',
      primary: false,
      source: 'src/data/portfolio.ts',
      verifiedAt: LEDGER_DATE,
      status: 'verified',
    },
    {
      id: 'github',
      label: 'GitHub',
      display: 'github.com/EricDominici',
      href: 'https://github.com/EricDominici',
      primary: false,
      source: 'src/data/portfolio.ts',
      verifiedAt: LEDGER_DATE,
      status: 'verified',
    },
  ]);

export const SUBSTACK_FEED_URL = 'https://ericdominici18.substack.com/feed';
export const SUBSTACK_HOME_URL = 'https://ericdominici18.substack.com';

export function getVerifiedWorks(): WorkItem[] {
  return WORKS.filter((item) => item.status === 'verified');
}

export function getFlagshipWorks(): WorkItem[] {
  return WORKS.filter((item) => item.status === 'verified' && item.flagship);
}

export function getWorkBySlug(slug: string): WorkItem | undefined {
  return WORKS.find((item) => item.slug === slug && item.status === 'verified');
}

export function getVerifiedInfluences(): InfluenceItem[] {
  return INFLUENCES.filter((item) => item.status === 'verified');
}

export function getInfluenceBySlug(slug: string): InfluenceItem | undefined {
  return INFLUENCES.find((item) => item.slug === slug && item.status === 'verified');
}

export function getResonancesForSlug(slug: string): ResonanceThread[] {
  return RESONANCE_THREADS.filter((thread) => thread.nodeSlugs.includes(slug));
}

export function getPendingItems(): Array<{ slug: string; name: string; kind: ContentKind }> {
  const pendingWorks = WORKS.filter((item) => item.status === 'pending').map((item) => ({
    slug: item.slug,
    name: item.name,
    kind: item.kind,
  }));
  const pendingInfluences = INFLUENCES.filter((item) => item.status === 'pending').map(
    (item) => ({
      slug: item.slug,
      name: item.name,
      kind: item.kind,
    }),
  );
  return [...pendingWorks, ...pendingInfluences];
}
