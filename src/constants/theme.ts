export const colors = {
  background: '#0F0F0F',
  surface: '#1C1C1E',
  card: '#2C2C2E',
  border: '#3A3A3C',

  primary: '#FF5A1F',
  primaryDim: '#FF5A1F33',
  success: '#00C853',
  successDim: '#00C85333',
  error: '#FF453A',
  warning: '#FF9F0A',

  textPrimary: '#FFFFFF',
  textSecondary: '#8E8E93',
  textDisabled: '#48484A',

  white: '#FFFFFF',
  black: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const typography = {
  largeTitle: { fontSize: 34, fontWeight: '700' as const, letterSpacing: 0.37 },
  title1: { fontSize: 28, fontWeight: '700' as const },
  title2: { fontSize: 22, fontWeight: '600' as const },
  title3: { fontSize: 20, fontWeight: '600' as const },
  headline: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 17, fontWeight: '400' as const },
  callout: { fontSize: 16, fontWeight: '400' as const },
  subhead: { fontSize: 15, fontWeight: '400' as const },
  footnote: { fontSize: 13, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },
  // Tabular for numbers (weights, reps, timers)
  numericLarge: { fontSize: 48, fontWeight: '700' as const },
  numericMed: { fontSize: 28, fontWeight: '700' as const },
  numericSmall: { fontSize: 17, fontWeight: '600' as const },
};
