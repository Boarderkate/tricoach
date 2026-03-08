export const BORDER_RADIUS = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '24px',
  full: '9999px',
} as const;

export const SPACING = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
} as const;

export const FONTS = {
  sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  heading: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
} as const;

export const FONT_SIZES = {
  xs: '12px',
  sm: '14px',
  md: '16px',
  lg: '18px',
  xl: '20px',
  '2xl': '24px',
  '3xl': '30px',
  '4xl': '36px',
} as const;

export const FONT_WEIGHTS = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export const SHADOWS = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  card: '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06)',
  dropdown: '0 10px 15px -3px rgba(0, 0, 0, 0.12), 0 4px 6px -4px rgba(0, 0, 0, 0.08)',
} as const;

export const SPORT_COLORS = {
  swimming: {
    primary: '#06B6D4',
    light: '#67E8F9',
    dark: '#0891B2',
    bg: '#ECFEFF',
  },
  cycling: {
    primary: '#F59E0B',
    light: '#FCD34D',
    dark: '#D97706',
    bg: '#FFFBEB',
  },
  running: {
    primary: '#10B981',
    light: '#6EE7B7',
    dark: '#059669',
    bg: '#ECFDF5',
  },
} as const;

export const ZONE_COLORS = {
  z1: '#94A3B8',
  z2: '#3B82F6',
  z3: '#22C55E',
  z4: '#F59E0B',
  z5: '#F97316',
  z6: '#EF4444',
  z7: '#7C3AED',
} as const;

export const INTENSITY_COLORS = {
  easy: '#22C55E',
  moderate: '#3B82F6',
  hard: '#F59E0B',
  very_hard: '#F97316',
  max: '#EF4444',
} as const;

export const COLORS = {
  background: '#FFFFFF',
  surface: '#F8FAFC',
  surfaceHover: '#F1F5F9',
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  text: {
    primary: '#0F172A',
    secondary: '#475569',
    muted: '#94A3B8',
    inverse: '#FFFFFF',
  },
  primary: {
    main: '#2563EB',
    light: '#DBEAFE',
    dark: '#1D4ED8',
  },
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
} as const;
