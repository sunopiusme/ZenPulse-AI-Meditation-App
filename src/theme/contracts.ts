import { StatusBarStyle } from "expo-status-bar";

export type ThemeId = "warm" | "monochrome" | "premiumVivid";

export type AccentRole =
  | "calm"
  | "focus"
  | "sleep"
  | "premium"
  | "recovery";

export type ThemeColors = {
  background: string;
  backgroundSubtle: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  separator: string;
  separatorStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textSoft: string;
  accent: string;
  accentStrong: string;
  premiumAccent: string;
  success: string;
  warning: string;
  destructive: string;
  onAccent: string;
  onAccentMuted: string;
  onPremiumAccent: string;
  overlaySoft: string;
  overlayStrong: string;
  tabInactive: string;
  shadowCard: string;
};

export type ThemeShadows = {
  card: {
    shadowColor: string;
    shadowOpacity: number;
    shadowRadius: number;
    shadowOffset: { width: number; height: number };
    elevation: number;
  };
};

export type Theme = {
  id: ThemeId;
  colors: ThemeColors;
  accents: Record<AccentRole, string>;
  statusBarStyle: StatusBarStyle;
  systemBackground: string;
  shadows: ThemeShadows;
};
