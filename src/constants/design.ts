export const COLORS = {
  primary: '#0052CC',
  primaryLight: '#2684FF',
  primaryDark: '#003D99',
  neutral: '#8993A4',
  background: '#FFFFFF',
  surface: '#F4F5F7',
  text: '#172B4D',
  positive: '#36B37E',
  negative: '#FF5630',
} as const;

export const RADIUS = {
  sm: '6px',
  md: '10px',
  lg: '14px',
  full: '9999px',
} as const;

export const SENTIMENT_COLORS = {
  positive: COLORS.positive,
  negative: COLORS.negative,
  neutral: COLORS.neutral,
} as const;
