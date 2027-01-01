import type { ThemeId, ThemePreset } from '../types/profile';

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'aurora',
    name: 'Aurora Obsidian',
    subtitle: 'Teal & emerald dark',
    mode: 'dark',
    previewImage: '/src/assets/images/theme_aurora_obsidian_1798820025695.jpg',
    swatchGradient: 'linear-gradient(135deg, #060c0e 0%, #0f766e 55%, #38bdf8 100%)',
    particleColors: ['45, 212, 191', '52, 211, 153', '56, 189, 248', '167, 243, 208'],
    linkColor: '45, 212, 191',
    lineOpacity: 0.16,
  },
  {
    id: 'ember',
    name: 'Solar Ember',
    subtitle: 'Amber & copper dark',
    mode: 'dark',
    previewImage: '/src/assets/images/theme_solar_ember_1798820025450.jpg',
    swatchGradient: 'linear-gradient(135deg, #0d0806 0%, #b45309 55%, #f59e0b 100%)',
    particleColors: ['245, 158, 11', '251, 146, 60', '252, 211, 77', '239, 68, 68'],
    linkColor: '245, 158, 11',
    lineOpacity: 0.15,
  },
  {
    id: 'prism',
    name: 'Arctic Prism',
    subtitle: 'Frosted glacier light',
    mode: 'light',
    previewImage: '/src/assets/images/theme_arctic_prism_1798820026506.jpg',
    swatchGradient: 'linear-gradient(135deg, #e0f2fe 0%, #7dd3fc 52%, #a5b4fc 100%)',
    particleColors: ['2, 132, 199', '13, 148, 136', '99, 102, 241', '56, 189, 248'],
    linkColor: '2, 132, 199',
    lineOpacity: 0.14,
  },
  {
    id: 'cosmic',
    name: 'Cosmic Indigo',
    subtitle: 'Violet & cobalt dark',
    mode: 'dark',
    previewImage: '/src/assets/images/theme_cosmic_indigo_1798820027236.jpg',
    swatchGradient: 'linear-gradient(135deg, #070816 0%, #6d28d9 55%, #60a5fa 100%)',
    particleColors: ['167, 139, 250', '96, 165, 250', '232, 121, 249', '196, 181, 253'],
    linkColor: '167, 139, 250',
    lineOpacity: 0.16,
  },
];

export const THEME_MAP: Record<ThemeId, ThemePreset> = THEME_PRESETS.reduce(
  (acc, preset) => {
    acc[preset.id] = preset;
    return acc;
  },
  {} as Record<ThemeId, ThemePreset>
);
