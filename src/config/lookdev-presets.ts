import { z } from 'zod';

export const LookdevPresetSchema = z.object({
  exposure: z.number().min(0.5).max(2.0),
  sunAzimuth: z.number().min(-Math.PI).max(Math.PI),
  sunElevation: z.number().min(0.05).max(1.2),
  sunIntensity: z.number().min(0.5).max(8.0),
  ambientIntensity: z.number().min(0.1).max(3.0),
  fogDensity: z.number().min(0.0).max(0.08),
  fogHeightFalloff: z.number().min(0.05).max(2.0),
  waterRippleStrength: z.number().min(0.0).max(0.08),
  waterFresnelPower: z.number().min(1.0).max(8.0),
  grainStrength: z.number().min(0.0).max(0.06),
  vignetteStrength: z.number().min(0.0).max(0.6),
  waveAmplitude: z.number().min(0.0).max(1.0),
});

export type LookdevPreset = z.infer<typeof LookdevPresetSchema>;

/**
 * Preset canónico calibrado contra kv01_el_mirador_1798535265568.jpg
 * (AgXToneMapping, luz rasante Monet #D9B682, basalto volcánico #1B1917).
 */
export const CANONICAL_LOOKDEV_PRESET: LookdevPreset =
  LookdevPresetSchema.parse({
    exposure: 1.12,
    sunAzimuth: 0.82, // Sol rasante desde derecha-horizonte (como kv01)
    sunElevation: 0.22,
    sunIntensity: 4.5,
    ambientIntensity: 0.92,
    fogDensity: 0.018,
    fogHeightFalloff: 0.45,
    waterRippleStrength: 0.011,
    waterFresnelPower: 3.1,
    grainStrength: 0.014,
    vignetteStrength: 0.2,
    waveAmplitude: 0.32,
  });
