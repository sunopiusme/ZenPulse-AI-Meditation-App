import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { meditationSessions } from "../content/meditations";
import { MeditationCoverArt } from "../features/meditation-catalog/meditation-cover-art";
import { useSubscription } from "../features/subscription/subscription-context";
import { useTheme } from "../theme/native";
import { radii, spacing, typeScale } from "../theme/tokens";

export default function MeditationsScreen() {
  const { theme } = useTheme();
  const { isSubscribed } = useSubscription();
  const styles = createStyles(theme);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
      style={styles.screen}
    >
      <View style={styles.moodSection}>
        <Text style={styles.sectionEyebrow}>Настрой дня</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push("/ai-mood")} style={styles.moodCard}>
          <View style={styles.moodCardHeader}>
            <Text style={styles.moodCardTitle}>Слова на сейчас</Text>
            <Text style={styles.moodCardAction}>Открыть</Text>
          </View>
          <Text style={styles.moodCardBody}>Короткий текст поддержки под текущее состояние.</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Открытые практики</Text>
          <Text style={styles.sectionMeta}>{isSubscribed ? "Premium открыт" : "Часть по подписке"}</Text>
        </View>

        <View style={styles.sessionList}>
          {meditationSessions.map((session) => {
            const locked = session.premium && !isSubscribed;

            return (
              <Pressable
                key={session.id}
                accessibilityRole="button"
                onPress={() => router.push(locked ? "/paywall" : `/session/${session.id}`)}
                style={[styles.sessionCard, locked ? styles.sessionCardLocked : null]}
              >
                <View style={styles.coverWrap}>
                  <MeditationCoverArt accentRole={session.accentRole} title={session.title} />
                </View>

                <View style={styles.sessionBody}>
                  <View style={styles.sessionTopRow}>
                    <Text style={styles.sessionCategory}>{session.category}</Text>
                    <Text style={styles.sessionMetaText}>{session.durationMin} мин</Text>
                  </View>

                  <Text style={styles.sessionTitle}>{session.title}</Text>
                  <Text numberOfLines={2} style={styles.sessionTagline}>
                    {session.tagline}
                  </Text>

                  <View style={styles.sessionFooter}>
                    {locked ? (
                      <View style={styles.lockBadge}>
                        <Text style={styles.lockBadgeText}>🔒 По подписке</Text>
                      </View>
                    ) : (
                      <Text style={styles.openLabel}>Открыто</Text>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (theme: ReturnType<typeof useTheme>["theme"]) =>
  StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    content: {
      gap: spacing.xl,
      paddingBottom: spacing["3xl"],
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    moodSection: {
      gap: spacing.sm,
    },
    sectionEyebrow: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
      letterSpacing: 0.3,
      textTransform: "uppercase",
    },
    moodCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      minHeight: 118,
      padding: spacing.lg,
    },
    moodCardHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    moodCardTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.h3,
      fontWeight: "700",
    },
    moodCardAction: {
      color: theme.colors.accent,
      fontSize: typeScale.body,
      fontWeight: "600",
    },
    moodCardBody: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.bodyLg,
      lineHeight: 26,
      marginTop: spacing.sm,
      maxWidth: 280,
    },
    section: {
      gap: spacing.md,
    },
    sectionHeader: {
      alignItems: "baseline",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    sectionTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.h3,
      fontWeight: "700",
    },
    sectionMeta: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.caption,
      fontWeight: "600",
    },
    sessionList: {
      gap: spacing.md,
    },
    sessionCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      overflow: "hidden",
      padding: spacing.sm,
    },
    sessionCardLocked: {
      opacity: 0.72,
    },
    coverWrap: {
      borderRadius: radii["2xl"],
      height: 92,
      overflow: "hidden",
      width: 92,
    },
    sessionBody: {
      flex: 1,
      justifyContent: "space-between",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
    },
    sessionTopRow: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    sessionCategory: {
      color: theme.colors.textMuted,
      fontSize: typeScale.caption,
      fontWeight: "700",
      textTransform: "uppercase",
    },
    sessionMetaText: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.caption,
      fontWeight: "600",
    },
    sessionTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.bodyLg,
      fontWeight: "700",
      marginTop: spacing.xs,
    },
    sessionTagline: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.body,
      lineHeight: 22,
      marginTop: 6,
    },
    sessionFooter: {
      marginTop: spacing.sm,
    },
    lockBadge: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.backgroundSubtle,
      borderRadius: radii.round,
      paddingHorizontal: spacing.sm,
      paddingVertical: 7,
    },
    lockBadgeText: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.caption,
      fontWeight: "700",
    },
    openLabel: {
      color: theme.colors.accent,
      fontSize: typeScale.caption,
      fontWeight: "700",
    },
  });
