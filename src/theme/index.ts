/**
 * Chakra UI Theme Configuration
 * Warm, emotional design with stained-glass transparency effects
 * Like light filtering through cathedral windows
 */

import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const config = defineConfig({
  theme: {
    tokens: {
      colors: {
        // Warm dark theme - like a candlelit sanctuary
        sanctuary: {
          deep: { value: '#0c0a0f' },
          base: { value: '#12101a' },
          surface: { value: 'rgba(255, 248, 240, 0.03)' },
          elevated: { value: 'rgba(255, 248, 240, 0.06)' },
          muted: { value: 'rgba(255, 248, 240, 0.08)' },
        },
        // Warm text colors
        cream: {
          primary: { value: '#f5f0eb' },
          secondary: { value: '#c4b8aa' },
          muted: { value: '#8a7f72' },
        },
        // Accent-tinted glass borders (uses CSS vars set by church branding)
        accentGlass: {
          subtle: { value: 'var(--glass-accent-subtle)' },
          default: { value: 'var(--glass-accent-border)' },
          strong: { value: 'var(--glass-accent-strong)' },
        },
        // Warm accent palette - stained glass colors
        stained: {
          amber: { value: '#d4a574' },
          rose: { value: '#e8a0a0' },
          gold: { value: '#f0c987' },
          purple: { value: '#b8a0d4' },
          sage: { value: '#a0c4a0' },
        },
      },
      fonts: {
        heading: { value: 'Inter, system-ui, -apple-system, sans-serif' },
        body: { value: 'Inter, system-ui, -apple-system, sans-serif' },
      },
      radii: {
        sm: { value: '0.75rem' },
        md: { value: '1rem' },
        lg: { value: '1.25rem' },
        xl: { value: '1.75rem' },
        '2xl': { value: '2.5rem' },
        full: { value: '9999px' },
      },
      shadows: {
        sm: { value: '0 2px 12px rgba(0, 0, 0, 0.2)' },
        md: { value: '0 4px 20px rgba(0, 0, 0, 0.25)' },
        lg: { value: '0 8px 40px rgba(0, 0, 0, 0.3)' },
        xl: { value: '0 20px 60px rgba(0, 0, 0, 0.4)' },
        glow: { value: '0 0 30px var(--shadow-glow-primary)' },
        'glow-lg': { value: '0 0 60px var(--shadow-glow-primary)' },
        'inner-glow': { value: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)' },
      },
    },
    semanticTokens: {
      colors: {
        // Background colors - Warm sanctuary
        'bg.canvas': { value: '{colors.sanctuary.base}' },
        'bg.surface': { value: '{colors.sanctuary.surface}' },
        'bg.elevated': { value: '{colors.sanctuary.elevated}' },
        'bg.muted': { value: '{colors.sanctuary.muted}' },
        // Text colors - Warm cream tones
        'text.primary': { value: '{colors.cream.primary}' },
        'text.secondary': { value: '{colors.cream.secondary}' },
        'text.muted': { value: '{colors.cream.muted}' },
        // Border colors - Accent-tinted glass
        'border.subtle': { value: '{colors.accentGlass.subtle}' },
        'border.default': { value: '{colors.accentGlass.default}' },
        'border.strong': { value: '{colors.accentGlass.strong}' },
      },
    },
  },
  globalCss: {
    'html, body': {
      bg: 'bg.canvas',
      color: 'text.primary',
      minHeight: '100vh',
    },
  },
});

export const system = createSystem(defaultConfig, config);

