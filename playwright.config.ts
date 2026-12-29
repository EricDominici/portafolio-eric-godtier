import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const CHROMIUM_WEBGL_ARGS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
];

export default defineConfig({
  testDir: './e2e',
  retries: 0,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 12_000,
  },
  reporter: [['list']],
  use: {
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    // 1. Desktop Chromium (1344x756 — frame canónico kv01 + CDP + A11y + Plan B)
    {
      name: 'desktop-chromium',
      testMatch: [
        '03-sanctuary-zero-raf.spec.ts',
        '04-leaks.spec.ts',
        '05-context-loss.spec.ts',
        '06-a11y-apca.spec.ts',
        '12-xray-lazy.spec.ts',
        '13-explorer-journey.spec.ts',
      ],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1344, height: 756 },
        launchOptions: { args: CHROMIUM_WEBGL_ARGS },
      },
    },
    // 2. Desktop WebKit (Safari engine real)
    {
      name: 'desktop-webkit',
      testMatch: ['03-sanctuary-zero-raf.spec.ts'],
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1344, height: 756 },
      },
    },
    // 3. Desktop Firefox (Gecko engine real)
    {
      name: 'desktop-firefox',
      testMatch: ['03-sanctuary-zero-raf.spec.ts'],
      use: {
        ...devices['Desktop Firefox'],
        viewport: { width: 1344, height: 756 },
      },
    },
    // 4. iPhone 14 (WebKit real — móvil < 768px)
    {
      name: 'iphone-14-webkit',
      testMatch: [
        '01-mobile-zero-3d.spec.ts',
        '06-a11y-apca.spec.ts',
        '11-cmdk-mobile.spec.ts',
      ],
      use: {
        ...devices['iPhone 14'],
      },
    },
    // 5. LinkedIn In-App WebView (390x680)
    {
      name: 'linkedin-390x680',
      testMatch: ['01-mobile-zero-3d.spec.ts', '02-executive-dossier.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 390, height: 680 },
        hasTouch: true,
        isMobile: true,
        launchOptions: { args: CHROMIUM_WEBGL_ARGS },
      },
    },
    // 6. Reduced Motion (prefers-reduced-motion: reduce)
    {
      name: 'reduced-motion',
      testMatch: ['07-reduced-motion.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1344, height: 756 },
        reducedMotion: 'reduce',
        launchOptions: { args: CHROMIUM_WEBGL_ARGS },
      },
    },
    // 7. WCAG Reflow 320x568
    {
      name: 'reflow-320x568',
      testMatch: ['06-a11y-apca.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 320, height: 568 },
        hasTouch: true,
        isMobile: true,
        launchOptions: { args: CHROMIUM_WEBGL_ARGS },
      },
    },
    // 8. WCAG Zoom 200%
    {
      name: 'zoom-200',
      testMatch: ['06-a11y-apca.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 672, height: 378 },
        deviceScaleFactor: 2,
        launchOptions: { args: CHROMIUM_WEBGL_ARGS },
      },
    },
  ],
});
