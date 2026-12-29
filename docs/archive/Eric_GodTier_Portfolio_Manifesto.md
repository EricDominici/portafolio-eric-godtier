# PORTAFOLIO ERIC DOMINICI - "GOD-TIER" MANIFESTO

Este documento contiene la visión, arquitectura y directrices de diseño para el desarrollo del portafolio personal de Eric Dominici. Cualquier código, diseño o texto generado debe adherirse estrictamente a estos principios.

## 1. IDENTIDAD Y VISIÓN CORE
*   **El Perfil:** Eric es un desarrollador full-stack, arquitecto de sistemas y líder técnico ("T-shaped" / "Comb-shaped"). Domina tanto la ingeniería profunda (código, infra) como la creatividad y gestión (UI/UX, Agile, Producto).
*   **El Mensaje Central:** "El orden no se descubre, se construye. Transformando el caos técnico y operativo en flujos ágiles y precisos."
*   **La Vibra:** Nivel "God-Tier". Altamente técnico, sofisticado, inmersivo. Nada de plantillas genéricas. Es una herramienta de demostración de poder técnico y visión estructurada.

## 2. ESTÉTICA Y DIRECCIÓN DE ARTE
*   **Estilo:** Tech-Brutalism fusionado con Minimalismo Premium y Glassmorphism sutil.
*   **Paleta de Colores:**
    *   Fondo Principal: Negro puro/sideral (`#020202` a `#050505`).
    *   Texto Principal: Blanco y Blanco/80% para subtítulos.
    *   Acentos Hemisferio Izquierdo (Lógica): Cyan (`#00ffff`).
    *   Acentos Hemisferio Derecho (Creatividad): Naranja/Ámbar (`#ff5a00`).
    *   Acentos Secundarios: Magenta/Rosa eléctrico.
*   **Tipografía:** 
    *   Contraste extremo entre tipografías `sans-serif` geométricas (para legibilidad técnica), tipografías `mono` (para datos, métricas y etiquetas técnicas) y `serif cursivas` (para conceptos creativos o toques humanos).
*   **Interactividad:** Física magnética suave en botones, animaciones de entrada fluidas (springs), efectos de "Scramble Text" y WebGL 3D profundo. Cero parpadeos rápidos o efectos "discoteca"; todo el movimiento debe sentirse fluido, lánguido y controlado.

## 3. ARQUITECTURA DEL PROYECTO (Tech Stack)
*   **Framework:** Next.js (App Router, v15+).
*   **Lenguaje:** TypeScript Estricto (cero uso de `any`).
*   **Estilos:** Tailwind CSS v4.
*   **Animaciones de UI:** Framer Motion (variantes, `useScroll`, `useTransform`).
*   **Interactividad 3D:** Three.js + React Three Fiber (`@react-three/fiber`, `@react-three/drei`). Custom WebGL Shaders (Vertex/Fragment) para sistemas de partículas.

## 4. ESTRUCTURA NARRATIVA (Las Secciones)
1.  **HERO (La Entrada):** Tipografía brutalista masiva ("ERIC DOMINICI"). Texto Scramble. Métricas duras estilo terminal: `[ 28+ PROYECTOS ]`, `[ 4+ ROLES ]`, `[ 3+ AÑOS IMPACTO ]`. Efecto de *blend-mode difference* sobre fondos en movimiento.
2.  **ECOSISTEMA OPERATIVO (Tech Bento):** En lugar de nubes de palabras caóticas, se usa un **Bento Grid** ordenado de cristal oscuro. Categorías: *Ingeniería & Software*, *Gestión & Producto*, *Datos & IA*, *Infraestructura & Prácticas*. Etiquetas tipo "pill" legibles e iluminadas.
3.  **CREATOR CONSOLE (El Cerebro):** Componente WebGL 3D masivo. Un "Núcleo de Procesamiento" central. Un fondo de **Nebulosa Fluida** (3,500+ orbes de luz) que interactúan magnéticamente con el ratón. Nodos lógicos (Cyan) a la izquierda y nodos creativos (Naranja) a la derecha, unidos por líneas discontinuas (dashLines) en el espacio 3D.
4.  **EL LABERINTO (Línea de Tiempo):** "Crecimiento mediante la Disonancia". Un recorrido por la experiencia.
5.  **CASOS DE ESTUDIO (Proyectos de Impacto):** Listado de proyectos estelares seguidos de un "Project Archive" masivo estilo tabla de base de datos.
6.  **TERMINAL DE CONTACTO:** UI minimalista, técnica y directa para iniciar comunicación.

## 5. REGLAS ESTRICTAS PARA LA IA
1.  **Nunca asumas, clarifica:** Si hay ambigüedad en UX o Arquitectura, propón opciones y pregunta.
2.  **Código de Producción:** Sin placeholders, sin `console.log` residuales. Siempre implementar estados de carga (skeletons) y manejo de errores.
3.  **Animaciones con Propósito:** Si usas Framer Motion o Three.js, prioriza el rendimiento. No uses animaciones que distraigan la lectura del contenido; el diseño es el sirviente del contenido.
4.  **TypeScript Blindado:** Valida todas las props y datos (usar Zod si aplica). Imports absolutos (`@/components/...`). Componentes 100% funcionales.
5.  **Iteración Cuidada:** Si editas un componente complejo (como Shaders WebGL), modifica solo las matemáticas necesarias. Mantén los valores de `uTime` y de ruido simplex estables para evitar parpadeos estridentes.
