import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

interface BudgetCheck {
  name: string;
  actualKb: number;
  limitKb: number;
  passed: boolean;
  details: string;
}

const NEXT_DIR = path.resolve(process.cwd(), '.next');
const STATIC_CHUNKS_DIR = path.join(NEXT_DIR, 'static', 'chunks');

function gzipSizeBytes(filePath: string): number {
  const buf = fs.readFileSync(filePath);
  return zlib.gzipSync(buf, { level: 9 }).length;
}

function brotliSizeBytes(filePath: string): number {
  const buf = fs.readFileSync(filePath);
  return zlib.brotliCompressSync(buf).length;
}

function toKb(bytes: number): number {
  return Number((bytes / 1024).toFixed(2));
}

function walkJsFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkJsFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      results.push(full);
    }
  }
  return results;
}

function extractRouteChunkSets(): {
  frameworkChunks: Set<string>;
  appRouteChunks: Set<string>;
  allInitialChunks: Set<string>;
} {
  const frameworkChunks = new Set<string>();
  const appRouteChunks = new Set<string>();
  const polyfillChunks = new Set<string>();

  const buildManifestPath = path.join(NEXT_DIR, 'build-manifest.json');
  if (fs.existsSync(buildManifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(buildManifestPath, 'utf8')) as {
      rootMainFiles?: string[];
      polyfillFiles?: string[];
    };
    for (const rel of manifest.polyfillFiles ?? []) {
      polyfillChunks.add(path.join(NEXT_DIR, rel));
    }
    for (const rel of manifest.rootMainFiles ?? []) {
      const full = path.join(NEXT_DIR, rel);
      if (fs.existsSync(full) && !polyfillChunks.has(full)) {
        frameworkChunks.add(full);
      }
    }
  }

  const appRefPath = path.join(
    NEXT_DIR,
    'server',
    'app',
    'page_client-reference-manifest.js',
  );
  if (fs.existsSync(appRefPath)) {
    const raw = fs.readFileSync(appRefPath, 'utf8');
    const matches = raw.matchAll(/static\/chunks\/[a-zA-Z0-9._/-]+\.js/g);
    for (const m of matches) {
      const candidate = path.join(NEXT_DIR, m[0]);
      if (
        fs.existsSync(candidate) &&
        !polyfillChunks.has(candidate) &&
        !frameworkChunks.has(candidate)
      ) {
        appRouteChunks.add(candidate);
      }
    }
  }

  const allInitialChunks = new Set<string>([
    ...frameworkChunks,
    ...appRouteChunks,
  ]);
  return { frameworkChunks, appRouteChunks, allInitialChunks };
}

function main(): void {
  if (!fs.existsSync(STATIC_CHUNKS_DIR)) {
    console.error(
      'ERROR: .next/static/chunks no existe. Ejecuta `npm run build` primero.',
    );
    process.exit(1);
  }

  const allJsFiles = walkJsFiles(STATIC_CHUNKS_DIR);
  const { frameworkChunks, appRouteChunks, allInitialChunks } =
    extractRouteChunkSets();

  let threeBytes = 0;
  const threeFiles: string[] = [];
  let mobileCanvasBytes = 0;
  const mobileCanvasFiles: string[] = [];
  let forbiddenInitialBytes = 0;
  const forbiddenInitialFiles: string[] = [];

  for (const file of allJsFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const gz = gzipSizeBytes(file);
    const rel = path.relative(NEXT_DIR, file);

    const isThree =
      content.includes('WebGLRenderer') ||
      content.includes('AgXToneMapping') ||
      content.includes('RoundedBoxGeometry');

    if (isThree) {
      threeBytes += gz;
      threeFiles.push(`${rel} (${toKb(gz)} KB)`);
    }

    if (content.includes('data-mobile-mirador')) {
      mobileCanvasBytes += gz;
      mobileCanvasFiles.push(`${rel} (${toKb(gz)} KB)`);
    }

    const isForbiddenLazy =
      content.includes('tp-rotv') ||
      content.includes('startLiveTelemetry') ||
      content.includes('ADR-01:');

    if (isForbiddenLazy && allInitialChunks.has(file)) {
      forbiddenInitialBytes += gz;
      forbiddenInitialFiles.push(`${rel} (${toKb(gz)} KB)`);
    }
  }

  let frameworkGz = 0;
  let frameworkBr = 0;
  for (const file of frameworkChunks) {
    frameworkGz += gzipSizeBytes(file);
    frameworkBr += brotliSizeBytes(file);
  }

  let appRouteGz = 0;
  let appRouteBr = 0;
  let threeInInitial = false;
  for (const file of appRouteChunks) {
    const content = fs.readFileSync(file, 'utf8');
    if (
      content.includes('WebGLRenderer') ||
      content.includes('AgXToneMapping')
    ) {
      threeInInitial = true;
    }
    appRouteGz += gzipSizeBytes(file);
    appRouteBr += brotliSizeBytes(file);
  }

  const totalInitialGz = frameworkGz + appRouteGz;
  const totalInitialBr = frameworkBr + appRouteBr;

  // Regla Anti-Teatro: evaluar el TOTAL REAL first-load JS gzipped de "/" sin restar frameworkChunks
  // Techo honesto calibrado al piso real de Next 16.2.6 + React 19.2.4:
  // Total <= 250 KB gz, App JS <= 120 KB gz, 3D inicial = 0 KB, X-Ray inicial = 0 KB
  const checks: BudgetCheck[] = [
    {
      name: 'TOTAL REAL First-Load JS ruta "/" (<= 250 KB gz)',
      actualKb: toKb(totalInitialGz),
      limitKb: 250,
      passed: totalInitialGz / 1024 <= 250 && !threeInInitial,
      details: threeInInitial
        ? 'FAIL: Three.js detectado en carga inicial de "/"'
        : `Total: ${toKb(totalInitialGz)} KB gz (${toKb(totalInitialBr)} KB br) = Framework Next16+React19 ${toKb(frameworkGz)} KB gz (${toKb(frameworkBr)} KB br) + App ${toKb(appRouteGz)} KB gz (${toKb(appRouteBr)} KB br)`,
    },
    {
      name: 'App JS ruta "/" sin framework (<= 120 KB gz)',
      actualKb: toKb(appRouteGz),
      limitKb: 120,
      passed: appRouteGz / 1024 <= 120 && !threeInInitial,
      details: `App: ${toKb(appRouteGz)} KB gz (${toKb(appRouteBr)} KB br) sobre ${appRouteChunks.size} chunks`,
    },
    {
      name: '3D Three.js en carga inicial de "/" (0 KB)',
      actualKb: threeInInitial ? toKb(threeBytes) : 0,
      limitKb: 0,
      passed: !threeInInitial,
      details: threeInInitial
        ? 'FAIL: Three.js cargado en ruta inicial "/"'
        : '0 KB en carga inicial',
    },
    {
      name: 'Chunk motor 3D Three.js + PolymathEngine (<= 195 KB gz)',
      actualKb: toKb(threeBytes),
      limitKb: 195,
      passed: threeBytes / 1024 <= 195,
      details:
        threeFiles.length > 0
          ? threeFiles.join(', ')
          : '0 KB (sin motor 3D / Plan B)',
    },
    {
      name: 'MobileMiradorCanvas (<= 12 KB gz)',
      actualKb: toKb(mobileCanvasBytes),
      limitKb: 12,
      passed: mobileCanvasBytes / 1024 <= 12,
      details:
        mobileCanvasFiles.length > 0
          ? mobileCanvasFiles.join(', ')
          : '0 KB',
    },
    {
      name: 'Tweakpane / X-Ray en carga inicial (0 KB)',
      actualKb: toKb(forbiddenInitialBytes),
      limitKb: 0,
      passed: forbiddenInitialBytes === 0,
      details:
        forbiddenInitialFiles.length > 0
          ? forbiddenInitialFiles.join(', ')
          : '0 KB en carga inicial',
    },
  ];

  console.log('\n=== CHECK BUDGETS HONESTOS — EL CONTINUO V1.0 ===');
  let allPassed = true;
  for (const check of checks) {
    const icon = check.passed ? 'PASS' : 'FAIL';
    if (!check.passed) allPassed = false;
    console.log(
      `[${icon}] ${check.name}: ${check.actualKb} KB gz / ${check.limitKb} KB gz — ${check.details}`,
    );
  }
  console.log('=================================================\n');

  if (!allPassed) {
    process.exit(1);
  }
}

main();
