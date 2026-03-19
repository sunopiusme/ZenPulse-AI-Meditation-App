import { router } from "expo-router";
import { GlassView, isGlassEffectAPIAvailable } from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { useSubscription } from "../src/features/subscription/subscription-context";
import { SubscriptionPlan } from "../src/features/subscription/types";
import { Theme } from "../src/theme/contracts";
import { useTheme } from "../src/theme/native";
import { radii, spacing, typeScale } from "../src/theme/tokens";

const premiumBenefits = [
  {
    title: "Вся библиотека без ограничений",
    body: "Откроются все premium-сессии и более длинные ритуалы из каталога.",
  },
  {
    title: "Подбор под состояние",
    body: "Быстрый вход через AI-настрой и спокойная навигация по нужному сценарию.",
  },
  {
    title: "Более редкий ритм практик",
    body: "Подборки с мягкой глубиной, когда нужен не только быстрый reset, но и объём.",
  },
];

const plans: Record<
  SubscriptionPlan,
  { title: string; price: string; priceNote: string; hint: string; badge?: string; accent: string }
> = {
  monthly: {
    title: "На месяц",
    price: "299 ₽",
    priceNote: "в месяц",
    hint: "Гибкий вариант без длинного обязательства",
    accent: "rgba(15, 118, 110, 0.10)",
  },
  yearly: {
    title: "На год",
    price: "1 990 ₽",
    priceNote: "в год",
    hint: "Лучший баланс цены и глубины использования",
    badge: "Лучший выбор",
    accent: "rgba(176, 138, 69, 0.14)",
  },
};

const dockHeight = 182;

export default function PaywallScreen() {
  const { selectedPlan, selectPlan, unlockPremium, isSubscribed } = useSubscription();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const supportsGlass = Platform.OS === "ios" && isGlassEffectAPIAvailable();
  const styles = createStyles(theme);
  const bottomInset = insets.bottom + spacing.sm;
  const contentBottom = dockHeight + bottomInset + spacing.xl;

  const close = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/");
  };

  const confirmAccess = () => {
    unlockPremium();
    close();
  };

  const planEntries = Object.entries(plans) as [SubscriptionPlan, (typeof plans)[SubscriptionPlan]][];

  return (
    <View style={styles.screen}>
      <LinearGradient
        colors={["rgba(176, 138, 69, 0.10)", "rgba(15, 118, 110, 0.06)", "rgba(255,255,255,0)"]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.backdropGlowTop}
      />
      <LinearGradient
        colors={["rgba(15, 118, 110, 0.08)", "rgba(255,255,255,0)", "rgba(176, 138, 69, 0.06)"]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0.12, y: 0 }}
        style={styles.backdropGlowBottom}
      />

      <SafeAreaView edges={["bottom", "left", "right"]} style={styles.safeArea}>
        <ScrollView
          automaticallyAdjustContentInsets={Platform.OS === "ios"}
          contentContainerStyle={[styles.content, { paddingBottom: contentBottom }]}
          contentInsetAdjustmentBehavior={Platform.OS === "ios" ? "automatic" : "never"}
          scrollIndicatorInsets={Platform.OS === "ios" ? { top: 0, bottom: contentBottom } : undefined}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <LinearGradient
              colors={["rgba(255,255,255,0.72)", "rgba(255,248,239,0.18)", "rgba(255,255,255,0)"]}
              end={{ x: 1, y: 1 }}
              start={{ x: 0, y: 0 }}
              style={styles.heroHighlight}
            />
            <Text style={styles.heroEyebrow}>Premium Access</Text>
            <Text style={styles.heroTitle}>Откройте весь каталог в том же спокойном, дорогом ритме.</Text>
            <Text style={styles.heroBody}>
              Подписка убирает lock-state, открывает весь каталог и сохраняет сценарий приложения цельным: от AI-настроя до длинной практики.
            </Text>

            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>∞</Text>
                <Text style={styles.heroStatLabel}>практик без блокировок</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>1</Text>
                <Text style={styles.heroStatLabel}>единый premium-поток</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Что входит</Text>
              <Text style={styles.sectionHint}>Сильнее, чем просто unlock</Text>
            </View>

            <View style={styles.benefitStack}>
              {premiumBenefits.map((benefit) => (
                <View key={benefit.title} style={styles.benefitCard}>
                  <View style={styles.benefitIcon}>
                    <Text style={styles.benefitIconText}>+</Text>
                  </View>
                  <View style={styles.benefitCopy}>
                    <Text style={styles.benefitTitle}>{benefit.title}</Text>
                    <Text style={styles.benefitBody}>{benefit.body}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionLabel}>Тариф</Text>
              <Text style={styles.sectionHint}>Выберите сценарий доступа</Text>
            </View>

            <View style={styles.planStack}>
              {planEntries.map(([plan, item]) => {
                const active = selectedPlan === plan;

                return (
                  <Pressable
                    key={plan}
                    accessibilityRole="button"
                    onPress={() => selectPlan(plan)}
                    style={[styles.planCard, active ? styles.planCardActive : null]}
                  >
                    <View style={[styles.planAccent, { backgroundColor: item.accent }]} />
                    <View style={styles.planTopRow}>
                      <View style={styles.planLead}>
                        <View style={styles.planTitleRow}>
                          <Text style={styles.planTitle}>{item.title}</Text>
                          {item.badge ? <Text style={styles.planBadge}>{item.badge}</Text> : null}
                        </View>
                        <Text style={styles.planHint}>{item.hint}</Text>
                      </View>

                      <View style={[styles.planSelector, active ? styles.planSelectorActive : null]}>
                        {active ? <View style={styles.planSelectorDot} /> : null}
                      </View>
                    </View>

                    <View style={styles.planPriceRow}>
                      <Text style={styles.planPrice}>{item.price}</Text>
                      <Text style={styles.planPriceNote}>{item.priceNote}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.disclosureCard}>
            <Text style={styles.disclosureLabel}>Для ревью</Text>
            <Text style={styles.disclosureBody}>
              Это демонстрационный paywall. После подтверждения premium-доступ включается локально внутри приложения, без реального списания.
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.dockWrap, { bottom: bottomInset }]}>
          {supportsGlass ? (
            <GlassView glassEffectStyle="regular" style={styles.dockGlass}>
              <View style={styles.dockContent}>
                <Text style={styles.dockPlanLabel}>
                  {selectedPlan === "yearly" ? "Выбран годовой доступ" : "Выбран месячный доступ"}
                </Text>
                <Text style={styles.dockPlanMeta}>
                  {selectedPlan === "yearly" ? "1 990 ₽ в год" : "299 ₽ в месяц"}
                </Text>

                <Pressable accessibilityRole="button" onPress={confirmAccess} style={styles.primaryButton}>
                  <Text style={styles.primaryLabel}>{isSubscribed ? "Продолжить" : "Попробовать бесплатно"}</Text>
                </Pressable>

                {!isSubscribed ? (
                  <Pressable accessibilityRole="button" onPress={close} style={styles.secondaryButton}>
                    <Text style={styles.secondaryLabel}>Не сейчас</Text>
                  </Pressable>
                ) : null}
              </View>
            </GlassView>
          ) : (
            <LinearGradient
              colors={["rgba(255,255,255,0.94)", "rgba(255,255,255,0.78)"]}
              end={{ x: 1, y: 1 }}
              start={{ x: 0, y: 0 }}
              style={styles.dockFallback}
            >
              <View style={styles.dockFallbackGlow} />
              <View style={styles.dockContent}>
                <Text style={styles.dockPlanLabel}>
                  {selectedPlan === "yearly" ? "Выбран годовой доступ" : "Выбран месячный доступ"}
                </Text>
                <Text style={styles.dockPlanMeta}>
                  {selectedPlan === "yearly" ? "1 990 ₽ в год" : "299 ₽ в месяц"}
                </Text>

                <Pressable accessibilityRole="button" onPress={confirmAccess} style={styles.primaryButton}>
                  <Text style={styles.primaryLabel}>{isSubscribed ? "Продолжить" : "Попробовать бесплатно"}</Text>
                </Pressable>

                {!isSubscribed ? (
                  <Pressable accessibilityRole="button" onPress={close} style={styles.secondaryButton}>
                    <Text style={styles.secondaryLabel}>Не сейчас</Text>
                  </Pressable>
                ) : null}
              </View>
            </LinearGradient>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    safeArea: {
      flex: 1,
    },
    backdropGlowTop: {
      borderRadius: 260,
      height: 260,
      left: -80,
      position: "absolute",
      top: 10,
      width: 260,
    },
    backdropGlowBottom: {
      borderRadius: 300,
      bottom: 40,
      height: 280,
      position: "absolute",
      right: -96,
      width: 280,
    },
    content: {
      gap: spacing.xl,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    heroCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: "rgba(255,255,255,0.72)",
      borderRadius: radii["3xl"],
      borderWidth: StyleSheet.hairlineWidth,
      overflow: "hidden",
      paddingHorizontal: spacing.xl,
      paddingBottom: spacing.xl,
      paddingTop: spacing.xl,
      position: "relative",
      ...theme.shadows.card,
    },
    heroHighlight: {
      borderRadius: 220,
      height: 220,
      position: "absolute",
      right: -24,
      top: -12,
      width: 220,
    },
    heroEyebrow: {
      color: theme.colors.premiumAccent,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.8,
      textTransform: "uppercase",
    },
    heroTitle: {
      color: theme.colors.textPrimary,
      fontSize: 34,
      fontWeight: "700",
      letterSpacing: -1,
      lineHeight: 39,
      marginTop: spacing.sm,
    },
    heroBody: {
      color: theme.colors.textSecondary,
      fontSize: 17,
      lineHeight: 24,
      marginTop: spacing.sm,
    },
    heroStats: {
      alignItems: "stretch",
      backgroundColor: "rgba(255,255,255,0.58)",
      borderColor: "rgba(255,255,255,0.76)",
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      marginTop: spacing.xl,
      overflow: "hidden",
    },
    heroStat: {
      flex: 1,
      gap: 4,
      minHeight: 92,
      justifyContent: "center",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    heroStatDivider: {
      backgroundColor: "rgba(255,255,255,0.76)",
      width: StyleSheet.hairlineWidth,
    },
    heroStatValue: {
      color: theme.colors.textPrimary,
      fontSize: 30,
      fontWeight: "700",
      letterSpacing: -0.8,
    },
    heroStatLabel: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      lineHeight: 18,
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
    benefitStack: {
      gap: spacing.sm,
    },
    benefitCard: {
      alignItems: "flex-start",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii.xl,
      borderWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      ...theme.shadows.card,
    },
    benefitIcon: {
      alignItems: "center",
      backgroundColor: theme.colors.backgroundSubtle,
      borderRadius: 15,
      height: 30,
      justifyContent: "center",
      marginRight: spacing.sm,
      width: 30,
    },
    benefitIconText: {
      color: theme.colors.accent,
      fontSize: 18,
      fontWeight: "600",
      lineHeight: 18,
    },
    benefitCopy: {
      flex: 1,
      gap: 4,
    },
    benefitTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.body,
      fontWeight: "600",
      lineHeight: 22,
    },
    benefitBody: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
    },
    planStack: {
      gap: spacing.sm,
    },
    planCard: {
      backgroundColor: theme.colors.surfaceElevated,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: 1.5,
      overflow: "hidden",
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      position: "relative",
      ...theme.shadows.card,
    },
    planCardActive: {
      borderColor: theme.colors.accent,
      backgroundColor: theme.colors.overlaySoft,
    },
    planAccent: {
      borderRadius: 120,
      height: 120,
      position: "absolute",
      right: -18,
      top: -18,
      width: 120,
    },
    planTopRow: {
      alignItems: "flex-start",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    planLead: {
      flex: 1,
      gap: 4,
      marginRight: spacing.md,
    },
    planTitleRow: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
    },
    planTitle: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.h3,
      fontWeight: "700",
      letterSpacing: -0.4,
    },
    planBadge: {
      backgroundColor: theme.colors.premiumAccent,
      borderRadius: radii.round,
      color: theme.colors.onPremiumAccent,
      fontSize: 11,
      fontWeight: "700",
      overflow: "hidden",
      paddingHorizontal: spacing.sm,
      paddingVertical: 4,
    },
    planHint: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
    },
    planSelector: {
      alignItems: "center",
      borderColor: theme.colors.separatorStrong,
      borderRadius: radii.round,
      borderWidth: 1.5,
      height: 24,
      justifyContent: "center",
      width: 24,
    },
    planSelectorActive: {
      borderColor: theme.colors.accent,
    },
    planSelectorDot: {
      backgroundColor: theme.colors.accent,
      borderRadius: radii.round,
      height: 10,
      width: 10,
    },
    planPriceRow: {
      alignItems: "baseline",
      flexDirection: "row",
      gap: 6,
      marginTop: spacing.lg,
    },
    planPrice: {
      color: theme.colors.textPrimary,
      fontSize: 30,
      fontWeight: "700",
      letterSpacing: -0.8,
    },
    planPriceNote: {
      color: theme.colors.textMuted,
      fontSize: 14,
      fontWeight: "600",
    },
    disclosureCard: {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii.xl,
      borderWidth: StyleSheet.hairlineWidth,
      gap: 6,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    disclosureLabel: {
      color: theme.colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.7,
      textTransform: "uppercase",
    },
    disclosureBody: {
      color: theme.colors.textSecondary,
      fontSize: 14,
      lineHeight: 20,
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
    dockFallbackGlow: {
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
    dockPlanLabel: {
      color: theme.colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
      letterSpacing: 0.7,
      textTransform: "uppercase",
    },
    dockPlanMeta: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.bodyLg,
      fontWeight: "700",
      lineHeight: 24,
      marginTop: 4,
    },
    primaryButton: {
      alignItems: "center",
      backgroundColor: theme.colors.accent,
      borderRadius: radii.round,
      justifyContent: "center",
      marginTop: spacing.md,
      minHeight: 54,
      paddingHorizontal: spacing.lg,
    },
    primaryLabel: {
      color: theme.colors.onAccent,
      fontSize: typeScale.body,
      fontWeight: "700",
    },
    secondaryButton: {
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
    secondaryLabel: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.body,
      fontWeight: "600",
    },
  });
