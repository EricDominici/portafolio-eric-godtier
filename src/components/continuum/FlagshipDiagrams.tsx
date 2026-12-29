interface FlagshipDiagramProps {
  slug: string;
}

interface FlagshipTechBrief {
  title: string;
  tradeOff: string;
  nodes: readonly [string, string, string, string];
  invariant: string;
}

const FLAGSHIP_BRIEFS: Record<string, FlagshipTechBrief> = {
  citizenaudit: {
    title: 'Pipeline Idempotente IRS (15+ años)',
    tradeOff:
      'Sacrificar velocidad bruta de carga paralela en favor de staging inmutable, cuarentena de filas corruptas y reconciliación matemática estricta (delta = 0.00) por lote anual.',
    nodes: ['Staging IRS', 'Cuarentena UTF-8', 'Hash Idempotente', 'Commit Atómico'],
    invariant: 'Invariante: sum(esperado) - sum(comprometido) === 0 en 100% de corridas.',
  },
  'datahub-judicial': {
    title: 'Núcleo Inmutable Multi-Rol (Poder Judicial)',
    tradeOff:
      'Separar almacenamiento canónico inmutable de vistas analíticas por dirección institucional, eliminando ETLs duplicados y cuellos de botella en auditorías.',
    nodes: ['Fuentes Judiciales', 'Esquema Canónico', 'Protocolo Migración', 'Vistas Power BI'],
    invariant: 'Invariante: una sola fuente de verdad auditable para múltiples direcciones.',
  },
  'citi-bot-dusa': {
    title: 'Orquestación Conversacional con Guardrails',
    tradeOff:
      'Usar máquinas de estado deterministas (Dialogflow CX) para pasos legales críticos y reservar LLM (Gemini) solo para comprensión controlada, evitando alucinaciones.',
    nodes: ['WhatsApp API', 'Dialogflow CX', 'Guardrails + Gemini', 'Salesforce CRM'],
    invariant: 'Invariante: cero respuestas legales fuera de flujo validado bajo stress test.',
  },
  'ptd-cincinnatus': {
    title: 'Sistema Operativo de Mentoría SDLC',
    tradeOff:
      'Exigir estándares reales de producción (PR reviews, Jira, definición de terminado) desde la primera semana en lugar de proyectos académicos simulados.',
    nodes: ['Discovery + Jira', 'Sprints + PR Review', 'Criterios Producción', '100% Inserción'],
    invariant: 'Invariante: cada graduado entrega software auditable antes de entrevistas.',
  },
};

/**
 * Diagrama técnico SVG propio + trade-off de ingeniería para las 4 Obras Bandera.
 */
export function FlagshipArchitectureDiagram({ slug }: FlagshipDiagramProps) {
  const brief = FLAGSHIP_BRIEFS[slug];
  if (!brief) return null;

  return (
    <section
      aria-label={`Arquitectura técnica de ${brief.title}`}
      className="border border-[var(--surface-border-strong)] bg-[var(--surface-elevated)] p-4 sm:p-5 space-y-4"
    >
      <div className="space-y-1">
        <p className="mono-tabular text-[11px] uppercase tracking-[0.18em] text-monet">
          Arquitectura &amp; Trade-off Real
        </p>
        <h2 className="font-serif text-2xl text-ink">{brief.title}</h2>
      </div>

      <svg
        viewBox="0 0 680 96"
        role="img"
        aria-label={`Flujo técnico: ${brief.nodes.join(' hacia ')}`}
        className="w-full h-auto"
      >
        {brief.nodes.map((label, idx) => {
          const x = 12 + idx * 170;
          return (
            <g key={label}>
              <rect
                x={x}
                y={18}
                width={142}
                height={52}
                fill="none"
                stroke="currentColor"
                strokeOpacity={idx === 3 ? 0.85 : 0.38}
                strokeWidth={idx === 3 ? 1.5 : 1}
              />
              <text
                x={x + 71}
                y={39}
                textAnchor="middle"
                fill="currentColor"
                fontSize="10"
                opacity="0.65"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                0{idx + 1}
              </text>
              <text
                x={x + 71}
                y={56}
                textAnchor="middle"
                fill="currentColor"
                fontSize="11.5"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {label}
              </text>
              {idx < 3 && (
                <path
                  d={`M ${x + 144} 44 L ${x + 166} 44 M ${x + 161} 39 L ${x + 166} 44 L ${x + 161} 49`}
                  stroke="currentColor"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                  fill="none"
                />
              )}
            </g>
          );
        })}
      </svg>

      <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
        <strong className="text-ink font-medium">Trade-off asumido:</strong>{' '}
        {brief.tradeOff}
      </p>
      <p className="mono-tabular text-xs text-monet">{brief.invariant}</p>
    </section>
  );
}
