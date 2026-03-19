import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import type { AccentRole } from "../../theme/contracts";
import { radii, spacing } from "../../theme/tokens";

type MeditationCoverArtProps = {
  accentRole: AccentRole;
  title: string;
  variant?: "card" | "hero";
};

const coverPalette: Record<
  AccentRole,
  {
    gradient: [string, string];
    orbPrimary: string;
    orbSecondary: string;
    frame: string;
    accent: string;
  }
> = {
  calm: {
    gradient: ["#EDF5F0", "#DCE9E4"],
    orbPrimary: "rgba(15, 118, 110, 0.14)",
    orbSecondary: "rgba(15, 118, 110, 0.08)",
    frame: "rgba(15, 118, 110, 0.16)",
    accent: "#0F766E",
  },
  focus: {
    gradient: ["#EEF2F4", "#DCE5E9"],
    orbPrimary: "rgba(84, 117, 143, 0.16)",
    orbSecondary: "rgba(84, 117, 143, 0.09)",
    frame: "rgba(84, 117, 143, 0.16)",
    accent: "#54758F",
  },
  sleep: {
    gradient: ["#F2EEE8", "#D9DED9"],
    orbPrimary: "rgba(123, 132, 126, 0.16)",
    orbSecondary: "rgba(123, 132, 126, 0.09)",
    frame: "rgba(123, 132, 126, 0.16)",
    accent: "#6F7771",
  },
  premium: {
    gradient: ["#F5EAD8", "#EADFC7"],
    orbPrimary: "rgba(176, 138, 69, 0.18)",
    orbSecondary: "rgba(176, 138, 69, 0.10)",
    frame: "rgba(176, 138, 69, 0.18)",
    accent: "#A6782F",
  },
  recovery: {
    gradient: ["#E2EEE8", "#BFD8CF"],
    orbPrimary: "rgba(46, 125, 91, 0.18)",
    orbSecondary: "rgba(46, 125, 91, 0.10)",
    frame: "rgba(46, 125, 91, 0.18)",
    accent: "#2E7D5B",
  },
};

const coverMetrics = {
  card: {
    badgeHeight: 44,
    badgeWidth: 44,
    borderRadius: radii.xl,
    fontSize: 22,
    lineHeight: 24,
    orbPrimarySize: 40,
    orbSecondarySize: 24,
    padding: spacing.sm,
    railHeight: 4,
    railWidth: 26,
    ringSize: 52,
  },
  hero: {
    badgeHeight: 76,
    badgeWidth: 76,
    borderRadius: radii["2xl"],
    fontSize: 34,
    lineHeight: 36,
    orbPrimarySize: 84,
    orbSecondarySize: 46,
    padding: spacing.md,
    railHeight: 6,
    railWidth: 48,
    ringSize: 96,
  },
} as const;

const getInitials = (title: string) => {
  const parts = title
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "ZP";
  }

  if (parts.length === 1) {
    return (parts[0] ?? "ZP").slice(0, 2).toUpperCase();
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
};

export function MeditationCoverArt({
  accentRole,
  title,
  variant = "card",
}: MeditationCoverArtProps) {
  const palette = coverPalette[accentRole];
  const metrics = coverMetrics[variant];

  return (
    <LinearGradient
      colors={palette.gradient}
      end={{ x: 1, y: 1 }}
      start={{ x: 0, y: 0 }}
      style={[
        styles.root,
        {
          borderRadius: metrics.borderRadius,
          padding: metrics.padding,
        },
        variant === "hero" ? styles.heroRoot : null,
      ]}
    >
      <View
        style={[
          styles.orb,
          styles.orbTopRight,
          {
            backgroundColor: palette.orbPrimary,
            height: metrics.orbPrimarySize,
            width: metrics.orbPrimarySize,
          },
        ]}
      />
      <View
        style={[
          styles.orb,
          styles.orbBottomLeft,
          {
            backgroundColor: palette.orbSecondary,
            height: metrics.orbSecondarySize,
            width: metrics.orbSecondarySize,
          },
        ]}
      />
      <View
        style={[
          styles.ring,
          {
            borderColor: palette.frame,
            height: metrics.ringSize,
            width: metrics.ringSize,
          },
        ]}
      />

      <View
        style={[
          styles.badge,
          {
            borderColor: palette.frame,
            height: metrics.badgeHeight,
            width: metrics.badgeWidth,
          },
        ]}
      >
        <Text
          style={[
            styles.initials,
            {
              color: palette.accent,
              fontSize: metrics.fontSize,
              lineHeight: metrics.lineHeight,
            },
          ]}
        >
          {getInitials(title)}
        </Text>
      </View>

      <View
        style={[
          styles.rail,
          {
            backgroundColor: palette.frame,
            height: metrics.railHeight,
            width: metrics.railWidth,
          },
        ]}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  heroRoot: {
    alignSelf: "center",
    height: 126,
    marginTop: spacing.lg,
    width: 156,
  },
  orb: {
    borderRadius: 999,
    position: "absolute",
  },
  orbTopRight: {
    right: -10,
    top: -10,
  },
  orbBottomLeft: {
    bottom: 14,
    left: 12,
  },
  ring: {
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    position: "absolute",
  },
  badge: {
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.34)",
    borderRadius: radii.xl,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  initials: {
    fontWeight: "700",
    letterSpacing: -0.8,
  },
  rail: {
    borderRadius: 999,
    marginTop: spacing.sm,
  },
});
