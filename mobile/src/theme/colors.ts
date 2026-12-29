export interface ThemeColors {
  dark: boolean;
  bg: string;
  card: string;
  surface: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  danger: string;
  white: string;
}

export const LIGHT_THEME: ThemeColors = {
  dark: false,
  bg: '#F4F7FB',
  card: '#FFFFFF',
  surface: '#EFF4F9',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  primary: '#0284C7',
  primarySoft: '#E0F2FE',
  accent: '#7C3AED',
  accentSoft: '#EDE9FE',
  success: '#059669',
  successSoft: '#D1FAE5',
  warning: '#D97706',
  danger: '#E11D48',
  white: '#FFFFFF',
};

export const DARK_THEME: ThemeColors = {
  dark: true,
  bg: '#090F1D',
  card: '#111827',
  surface: '#1E293B',
  border: '#1F2937',
  text: '#F8FAFC',
  textMuted: '#94A3B8',
  primary: '#38BDF8',
  primarySoft: '#0C4A6E',
  accent: '#A78BFA',
  accentSoft: '#2E1065',
  success: '#34D399',
  successSoft: '#064E3B',
  warning: '#FBBF24',
  danger: '#FB7185',
  white: '#FFFFFF',
};
