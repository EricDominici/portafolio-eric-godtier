# CONTENT_LEDGER.md — Registro de Verdad de Contenido («El Continuo» V1.0)

> **Regla de hierro:** Ningún dato inventado ni placeholder entra a producción. Toda entidad en `src/data/continuum.ts` declara `source`, `verifiedAt`, `status: 'verified' | 'pending'` y `kind`. Solo los registros `status: 'verified'` se renderizan como evidencia en UI; los `pending` permanecen ocultos o en estado honesto `"En formación"`.

- **Idioma V1.0:** Español (`es`) — confirmado en Gate 0.
- **Fecha de corte F0:** `2026-12-29`
- **Higiene aplicada:** Eliminada referencia a `freeCodeCamp` de `ASSET_LEDGER[1].validation`.

## 1. Identidad y Contacto Ejecutivo Directo

| Campo | Valor | Fuente | Estado |
| :--- | :--- | :--- | :--- |
| Nombre | Eric Dominici | `src/data/portfolio.ts` | `verified` |
| Email directo | `ericdominici54@gmail.com` | `src/data/portfolio.ts` (`SOCIAL_LINKS`) | `verified` |
| LinkedIn | `https://www.linkedin.com/in/eric-dominici-7643791a9/` | `src/data/portfolio.ts` (`SOCIAL_LINKS`) | `verified` |
| GitHub | `https://github.com/EricDominici` | `src/data/portfolio.ts` (`SOCIAL_LINKS`) | `verified` |
| WhatsApp | `https://wa.me/18298576561` | `src/data/portfolio.ts` (`SOCIAL_LINKS`) | `verified` |
| Substack RSS | `https://ericdominici18.substack.com/feed` | `src/data/portfolio.ts` (verificado en vivo) | `verified` |

## 2. Obras Verificadas (18 Sistemas en Archivo — 4 Mesetas)

| Slug | Obra | Kind | Meseta | Fuente | Estado | Prueba externa pública |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `citizenaudit` | CitizenAudit (NPSS) | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` (sin URL pública aún) |
| `datahub-judicial` | DataHub Judicial | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` (sistema institucional interno) |
| `citi-bot-dusa` | Citi Bot — DUSA | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` (bot WhatsApp privado) |
| `fidu-doc` | Fidu-Doc (Fiduciaria Reservas) | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `mopc-portal` | MOPC Portal Institucional | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `mopc-cubicacion` | MOPC Cubicación | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `adn-residuos` | ADN Gestión de Residuos | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `conep-etl` | CONEP ETL e Indicadores | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `conep-practicas` | CONEP Prácticas Prometedoras | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `ipl-intranet` | IPL Intranet | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `lxp-plataforma` | LXP Plataforma de Aprendizaje | `Producto` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `doc-ai-expedientes` | Doc AI Expedientes | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `radar-x-cic` | Radar X CIC | `Producción` | M1 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `salome-ai` | Salome AI | `Producto` | M2 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `trafu-algo` | TrafU Algo | `Producto` | M2 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `club-10` | Club del 10% | `Producto` | M2 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `talentflow` | TalentFlow | `Producto` | M3 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |
| `ptd-cincinnatus` | PTD Cincinnatus & IPL | `Producción` | M3 | `portfolio.ts` + `CONTEXTO_COMPLETO` | `verified` | `pending` |

## 3. Entradas Pendientes (Bloqueadas para completar antes de F3 — NO se inventan en UI)

| Slug | Elemento | Kind | Meseta | Qué falta de Eric | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `daily-intel` | Daily Intel | `Producto` | M2 | Resumen real 2–3 líneas, rol exacto y prueba verificable | `pending` |
| `anit-cuantica` | ANIT / Investigación Cuántica | `Investigación` | M2 | Resumen real 2–3 líneas, alcance y enlace/evidencia | `pending` |
| `citas-clientes` | Citas de clientes / mentees | `Lente` | M3 | 2–3 citas reales con nombre, cargo y permiso explícito | `pending` |
| `biblioteca-viva` | Biblioteca Viva (Robert Greene, Historia, Anime, Series) | `Lente` | M4 | 4–6 notas breves en voz real de Eric | `pending` |

## 4. Lentes Verificados (Base Narrativa M4)

| Slug | Lente | Kind | Fuente | Estado |
| :--- | :--- | :--- | :--- | :--- |
| `monet` | Claude Monet — La luz sobre el mismo núcleo | `Lente` | `CONTEXTO_COMPLETO` + `propuesta_definitiva` | `verified` |
| `rafael` | Rafael Sanzio — Composición y punto de fuga | `Lente` | `propuesta_definitiva` | `verified` |
| `minecraft` | Minecraft — Sistemas desde reglas simples | `Lente` | `propuesta_definitiva` | `verified` |
| `filosofia-lucida` | Filosofía Lúcida (Schopenhauer, Nietzsche, José Ingenieros) | `Lente` | `CONTEXTO_COMPLETO` + `propuesta_definitiva` | `verified` |
