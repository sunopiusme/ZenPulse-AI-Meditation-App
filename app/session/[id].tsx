import { router, Stack, useLocalSearchParams } from "expo-router";
import { GlassView, isGlassEffectAPIAvailable } from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { meditationSessions } from "../../src/content/meditations";
import { MeditationCoverArt } from "../../src/features/meditation-catalog/meditation-cover-art";
import { useSubscription } from "../../src/features/subscription/subscription-context";
import { AccentRole, Theme } from "../../src/theme/contracts";
import { useTheme } from "../../src/theme/native";
import { radii, spacing, typeScale } from "../../src/theme/tokens";

const dockHeight = 170;

const accentGradients: Record<AccentRole, [string, string, string]> = {
  calm: ["#EDF5F0", "#DCE9E4", "#F9F6F1"],
  focus: ["#EEF2F4", "#DCE5E9", "#F8F6F2"],
  sleep: ["#F2EEE8", "#D9DED9", "#FBF8F3"],
  premium: ["#F5EAD8", "#EADFC7", "#FFF8EC"],
  recovery: ["#E2EEE8", "#BFD8CF", "#F7FAF8"],
};

const accentGlow: Record<AccentRole, string> = {
  calm: "rgba(15, 118, 110, 0.10)",
  focus: "rgba(84, 117, 143, 0.10)",
  sleep: "rgba(123, 132, 126, 0.12)",
  premium: "rgba(176, 138, 69, 0.16)",
  recovery: "rgba(46, 125, 91, 0.14)",
};

export default function SessionDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { isSubscribed } = useSubscription();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const supportsGlass = Platform.OS === "ios" && isGlassEffectAPIAvailable();
  const styles = createStyles(theme);
  const [isActive, setIsActive] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const session = meditationSessions.find((item) => item.id === id);
  const dockBottom = insets.bottom + spacing.sm;
  const contentBottom = dockHeight + dockBottom + spacing.xl;

  useEffect(() => {
    setIsActive(false);
    setCompleted(false);
    setStepIndex(0);
  }, [id]);

  if (!session) {
    return (
      <ScrollView
        contentContainerStyle={styles.content}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={styles.screen}
      >
        <Stack.Screen
          options={{
            title: "Практика",
          }}
        />
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Практика не найдена</Text>
          <Text style={styles.emptyBody}>Вернитесь в библиотеку и выберите доступную практику.</Text>
        </View>
      </ScrollView>
    );
  }

  const locked = session.premium && !isSubscribed;
  const activeStep = session.steps[stepIndex];
  const isLastStep = stepIndex === session.steps.length - 1;
  const completionRatio = (stepIndex + (completed ? 1 : 0)) / session.steps.length;

  const handlePrimaryAction = () => {
    if (locked) {
      router.push("/paywall");
      return;
    }

    if (!isActive) {
      setCompleted(false);
      setIsActive(true);
      setStepIndex(0);
      return;
    }

    if (!isLastStep) {
      setStepIndex((current) => current + 1);
      return;
    }

    setIsActive(false);
    setCompleted(true);
  };

  const primaryLabel = locked
    ? "Открыть доступ"
    : !isActive
      ? completed
        ? "Начать заново"
        : "Начать практику"
      : isLastStep
        ? "Завершить"
        : "Следующий шаг";

  const stateTitle = locked
    ? "Доступ к практике закрыт"
    : completed
      ? "Практика завершена"
      : isActive
        ? `Сейчас шаг ${stepIndex + 1} из ${session.steps.length}`
        : "Практика готова к запуску";

  const stateBody = locked
    ? "Эта практика входит в premium-каталог. После подписки можно пройти её без ограничений."
    : completed
      ? "Сессия завершена. Можно вернуться в библиотеку или открыть настрой дня для следующего мягкого шага."
      : isActive
        ? activeStep
        : "Нажмите кнопку ниже, чтобы пройти шаги по порядку в спокойном темпе.";

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          title: "",
        }}
      />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: contentBottom }]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        style={styles.screen}
      >
        <View style={styles.heroCard}>
          <LinearGradient
            colors={accentGradients[session.accentRole]}
            end={{ x: 1, y: 1 }}
            start={{ x: 0, y: 0 }}
            style={styles.heroArt}
          >
            <View style={[styles.heroGlow, { backgroundColor: accentGlow[session.accentRole] }]} />
            <View style={styles.heroTopRow}>
              <View style={[styles.statusPill, locked ? styles.statusPillPremium : styles.statusPillOpen]}>
                <Text style={[styles.statusPillText, locked ? styles.statusPillTextPremium : styles.statusPillTextOpen]}>
                  {locked ? "Premium" : "Доступно"}
                </Text>
              </View>
              <Text style={styles.heroMeta}>
                {session.durationMin} мин • {session.category}
              </Text>
            </View>

            <MeditationCoverArt accentRole={session.accentRole} title={session.title} variant="hero" />
          </LinearGradient>

          <View style={styles.heroBody}>
            <Text style={styles.heroEyebrow}>Guided session</Text>
            <Text style={styles.heroTitle}>{session.title}</Text>
            <Text style={styles.heroTagline}>{session.tagline}</Text>
            <Text style={styles.heroDescription}>{session.description}</Text>

            <View style={styles.metaGrid}>
              <View style={styles.metaCard}>
                <Text style={styles.metaLabel}>Ведущий</Text>
                <Text style={styles.metaValue}>{session.guideName}</Text>
              </View>
              <View style={styles.metaCard}>
                <Text style={styles.metaLabel}>Формат</Text>
                <Text numberOfLines={1} style={styles.metaValue}>
                  {locked ? "Premium" : "Открыто"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Что получите</Text>
            <Text style={styles.sectionHint}>Короткий эффект от практики</Text>
          </View>

          <View style={styles.benefitCard}>
            <Text style={styles.benefitText}>{session.benefit}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Ход практики</Text>
            <Text style={styles.sectionHint}>{session.steps.length} шага</Text>
          </View>

          <View style={styles.stepStack}>
            {session.steps.map((step, index) => {
              const isCurrent = isActive && stepIndex === index;
              const isDone = completed || (isActive && stepIndex > index);

              return (
                <View key={step} style={[styles.stepCard, isCurrent ? styles.stepCardCurrent : null]}>
                  <View style={[styles.stepIndexWrap, isDone ? styles.stepIndexWrapDone : isCurrent ? styles.stepIndexWrapCurrent : null]}>
                    <Text style={[styles.stepIndex, isDone ? styles.stepIndexDone : isCurrent ? styles.stepIndexCurrent : null]}>
                      {index + 1}
                    </Text>
                  </View>

                  <View style={styles.stepCopy}>
                    <Text style={styles.stepState}>
                      {isDone ? "Пройдено" : isCurrent ? "Сейчас" : `Шаг ${index + 1}`}
                    </Text>
                    <Text style={styles.stepText}>{step}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Состояние</Text>
            <Text style={styles.sectionHint}>
              {locked ? "Нужен premium" : completed ? "Завершено" : isActive ? "В процессе" : "Готово к старту"}
            </Text>
          </View>

          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>{stateTitle}</Text>
            <Text style={styles.stateBody}>{stateBody}</Text>

            {!locked ? (
              <>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${Math.max(completed ? 100 : completionRatio * 100, isActive ? 20 : 8)}%` }]} />
                </View>
                <Text style={styles.progressCaption}>
                  {completed
                    ? "Сессия завершена"
                    : isActive
                      ? `${stepIndex + 1} из ${session.steps.length} шагов`
                      : "Старт по нажатию"}
                </Text>
              </>
            ) : null}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.dockWrap, { bottom: dockBottom }]}>
        {supportsGlass ? (
          <GlassView glassEffectStyle="regular" style={styles.dockGlass}>
            <View style={styles.dockContent}>
              <Text style={styles.dockLabel}>
                {locked ? "Premium practice" : completed ? "Практика завершена" : isActive ? "Практика идёт" : "Готово к запуску"}
              </Text>
              <Text style={styles.dockMeta}>{locked ? "Откройте доступ, чтобы пройти эту сессию" : session.title}</Text>

              <Pressable accessibilityRole="button" onPress={handlePrimaryAction} style={styles.primaryCta}>
                <Text style={styles.primaryCtaLabel}>{primaryLabel}</Text>
              </Pressable>

              {!locked ? (
                <Pressable accessibilityRole="button" onPress={() => router.push("/ai-mood")} style={styles.secondaryCta}>
                  <Text style={styles.secondaryCtaLabel}>Открыть настрой дня</Text>
                </Pressable>
              ) : null}
            </View>
          </GlassView>
        ) : (
          <LinearGradient
            colors={["rgba(255,255,255,0.94)", "rgba(255,255,255,0.76)"]}
            end={{ x: 1, y: 1 }}
            start={{ x: 0, y: 0 }}
            style={styles.dockFallback}
          >
            <View style={styles.dockHighlight} />
            <View style={styles.dockContent}>
              <Text style={styles.dockLabel}>
                {locked ? "Premium practice" : completed ? "Практика завершена" : isActive ? "Практика идёт" : "Готово к запуску"}
              </Text>
              <Text style={styles.dockMeta}>{locked ? "Откройте доступ, чтобы пройти эту сессию" : session.title}</Text>

              <Pressable accessibilityRole="button" onPress={handlePrimaryAction} style={styles.primaryCta}>
                <Text style={styles.primaryCtaLabel}>{primaryLabel}</Text>
              </Pressable>

              {!locked ? (
                <Pressable accessibilityRole="button" onPress={() => router.push("/ai-mood")} style={styles.secondaryCta}>
                  <Text style={styles.secondaryCtaLabel}>Открыть настрой дня</Text>
                </Pressable>
              ) : null}
            </View>
          </LinearGradient>
        )}
      </View>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    content: {
      gap: spacing.xl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    emptyCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
    },
    emptyTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.h2,
      fontWeight: "700",
      lineHeight: 32,
    },
    emptyBody: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.body,
      lineHeight: 22,
      marginTop: spacing.sm,
    },
    heroCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.separator,
      borderRadius: radii["3xl"],
      borderWidth: StyleSheet.hairlineWidth,
      overflow: "hidden",
      ...theme.shadows.card,
    },
    heroArt: {
      height: 210,
      overflow: "hidden",
      padding: spacing.lg,
      position: "relative",
    },
    heroGlow: {
      borderRadius: 180,
      height: 180,
      position: "absolute",
      right: -30,
      top: 18,
      width: 180,
    },
    heroTopRow: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    statusPill: {
      alignSelf: "flex-start",
      borderRadius: radii.round,
      paddingHorizontal: spacing.sm,
      paddingVertical: 6,
    },
    statusPillOpen: {
      backgroundColor: "rgba(255,255,255,0.72)",
      borderColor: "rgba(255,255,255,0.84)",
      borderWidth: StyleSheet.hairlineWidth,
    },
    statusPillPremium: {
      backgroundColor: "rgba(176, 138, 69, 0.14)",
      borderColor: "rgba(176, 138, 69, 0.22)",
      borderWidth: StyleSheet.hairlineWidth,
    },
    statusPillText: {
      fontSize: 12,
      fontWeight: "700",
    },
    statusPillTextOpen: {
      color: theme.colors.textPrimary,
    },
    statusPillTextPremium: {
      color: theme.colors.premiumAccent,
    },
    heroMeta: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: "600",
    },
    heroBody: {
      gap: spacing.sm,
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.lg,
      paddingTop: spacing.lg,
    },
    heroEyebrow: {
      color: theme.colors.premiumAccent,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.7,
      textTransform: "uppercase",
    },
    heroTitle: {
      color: theme.colors.textPrimary,
      fontSize: 34,
      fontWeight: "700",
      letterSpacing: -1,
      lineHeight: 38,
    },
    heroTagline: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.h3,
      fontWeight: "700",
      letterSpacing: -0.3,
      lineHeight: 28,
    },
    heroDescription: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.body,
      lineHeight: 23,
    },
    metaGrid: {
      flexDirection: "row",
      gap: spacing.sm,
      marginTop: spacing.sm,
    },
    metaCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii.xl,
      borderWidth: StyleSheet.hairlineWidth,
      flex: 1,
      gap: 4,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    metaLabel: {
      color: theme.colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      textTransform: "uppercase",
    },
    metaValue: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.body,
      fontWeight: "600",
      lineHeight: 22,
    },
    section: {
      gap: spacing.sm,
    },
    sectionHeader: {
      alignItems: "baseline",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    sectionLabel: {
      color: theme.colors.textPrimary,
      fontSize: 13,
      fontWeight: "700",
      letterSpacing: 0.7,
      textTransform: "uppercase",
    },
    sectionHint: {
      color: theme.colors.textMuted,
      fontSize: 13,
    },
    benefitCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      ...theme.shadows.card,
    },
    benefitText: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.bodyLg,
      lineHeight: 27,
    },
    stepStack: {
      gap: spacing.sm,
    },
    stepCard: {
      alignItems: "flex-start",
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      ...theme.shadows.card,
    },
    stepCardCurrent: {
      borderColor: theme.colors.accent,
    },
    stepIndexWrap: {
      alignItems: "center",
      backgroundColor: theme.colors.backgroundSubtle,
      borderRadius: 18,
      height: 36,
      justifyContent: "center",
      marginRight: spacing.md,
      width: 36,
    },
    stepIndexWrapCurrent: {
      backgroundColor: theme.colors.overlaySoft,
    },
    stepIndexWrapDone: {
      backgroundColor: "rgba(46, 125, 91, 0.14)",
    },
    stepIndex: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      fontWeight: "700",
    },
    stepIndexCurrent: {
      color: theme.colors.accent,
    },
    stepIndexDone: {
      color: theme.colors.success,
    },
    stepCopy: {
      flex: 1,
      gap: 4,
    },
    stepState: {
      color: theme.colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.6,
      textTransform: "uppercase",
    },
    stepText: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.body,
      lineHeight: 23,
    },
    stateCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      ...theme.shadows.card,
    },
    stateTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.h3,
      fontWeight: "700",
      lineHeight: 27,
    },
    stateBody: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.body,
      lineHeight: 23,
      marginTop: spacing.sm,
    },
    progressTrack: {
      backgroundColor: theme.colors.surfaceMuted,
      borderRadius: radii.round,
      height: 8,
      marginTop: spacing.md,
      overflow: "hidden",
    },
    progressFill: {
      backgroundColor: theme.colors.accent,
      borderRadius: radii.round,
      height: 8,
    },
    progressCaption: {
      color: theme.colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
      marginTop: spacing.sm,
    },
    dockWrap: {
      left: spacing.lg,
      position: "absolute",
      right: spacing.lg,
    },
    dockGlass: {
      borderRadius: 30,
      overflow: "hidden",
    },
    dockFallback: {
      borderColor: "rgba(255,255,255,0.82)",
      borderRadius: 30,
      borderWidth: StyleSheet.hairlineWidth,
      overflow: "hidden",
      position: "relative",
    },
    dockHighlight: {
      backgroundColor: "rgba(255,255,255,0.34)",
      borderRadius: 100,
      height: 80,
      left: 14,
      position: "absolute",
      top: -22,
      width: 190,
    },
    dockContent: {
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      paddingTop: spacing.md,
    },
    dockLabel: {
      color: theme.colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 0.7,
      textTransform: "uppercase",
    },
    dockMeta: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.bodyLg,
      fontWeight: "700",
      marginTop: 4,
    },
    primaryCta: {
      alignItems: "center",
      backgroundColor: theme.colors.accent,
      borderRadius: radii.round,
      justifyContent: "center",
      marginTop: spacing.md,
      minHeight: 54,
      paddingHorizontal: spacing.lg,
    },
    primaryCtaLabel: {
      color: theme.colors.onAccent,
      fontSize: typeScale.body,
      fontWeight: "700",
    },
    secondaryCta: {
      alignItems: "center",
      backgroundColor: "rgba(255,255,255,0.56)",
      borderColor: "rgba(255,255,255,0.84)",
      borderRadius: radii.round,
      borderWidth: StyleSheet.hairlineWidth,
      justifyContent: "center",
      marginTop: spacing.sm,
      minHeight: 50,
      paddingHorizontal: spacing.lg,
    },
    secondaryCtaLabel: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.body,
      fontWeight: "600",
    },
  });
