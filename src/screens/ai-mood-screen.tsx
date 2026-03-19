import { Stack } from "expo-router";
import { GlassView, isGlassEffectAPIAvailable } from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MoodOption } from "../features/affirmation/types";
import { mockAffirmationProvider } from "../features/affirmation/mock-affirmation-provider";
import { useTheme } from "../theme/native";
import { radii, spacing, typeScale } from "../theme/tokens";

const moodChoices: { emoji: string; label: string; note: string; value: MoodOption }[] = [
  { emoji: "😌", label: "Спокойно", note: "Хорошо. Возьмём мягкий и устойчивый темп.", value: "calm" },
  { emoji: "😣", label: "Тревожно", note: "Поняла. Сначала уберём внутренний шум и вернём опору.", value: "anxious" },
  { emoji: "😴", label: "Устал", note: "Хорошо. Сделаем короткую паузу и мягкую перезагрузку.", value: "tired" },
];

const COMPOSER_HEIGHT = 126;
const TYPING_INTERVAL_MS = 18;
const TOOLBAR_ICON_SIZE = 25;
const ABSOLUTE_FILL = StyleSheet.absoluteFillObject;

type AppTheme = ReturnType<typeof useTheme>["theme"];
type OrbPalette = ReturnType<typeof createOrbPalette>;

const hexToRgba = (hex: string, alpha: number) => {
  const normalized = hex.replace("#", "");
  const expanded = normalized.length === 3 ? normalized.split("").map((value) => value + value).join("") : normalized;
  const int = Number.parseInt(expanded, 16);

  if (Number.isNaN(int)) {
    return hex;
  }

  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const createOrbPalette = (theme: AppTheme) => ({
  shellBase: theme.id === "monochrome" ? "#F5F1EA" : "#F7F1E7",
  shellLift: theme.id === "monochrome" ? "#FBF9F4" : "#FDF8F1",
  sphereBase: theme.id === "monochrome" ? "#F8F5EF" : "#F7F1E8",
  sphereShadow: theme.id === "monochrome" ? "rgba(106, 101, 94, 0.12)" : "rgba(111, 95, 78, 0.14)",
  warmMesh: theme.id === "monochrome" ? "rgba(225, 212, 192, 0.68)" : "rgba(233, 205, 171, 0.78)",
  blushMesh: theme.id === "monochrome" ? "rgba(235, 227, 217, 0.72)" : "rgba(236, 213, 198, 0.74)",
  coolMesh: theme.id === "monochrome" ? "rgba(208, 216, 210, 0.7)" : "rgba(181, 213, 202, 0.78)",
  deepMesh: theme.id === "monochrome" ? "rgba(188, 199, 194, 0.56)" : "rgba(145, 175, 167, 0.56)",
  edgeLight: "rgba(255,255,255,0.72)",
  innerLight: "rgba(255,255,255,0.82)",
  gloss: "rgba(255,255,255,0.52)",
  glossFade: "rgba(255,255,255,0.02)",
  shadow: theme.id === "monochrome" ? "rgba(79, 77, 71, 0.14)" : hexToRgba(theme.colors.shadowCard, 0.16),
  auraWarm: hexToRgba(theme.colors.premiumAccent, theme.id === "monochrome" ? 0.08 : 0.16),
  auraCool: hexToRgba(theme.colors.accent, theme.id === "monochrome" ? 0.06 : 0.12),
  ring: theme.id === "monochrome" ? "rgba(255,255,255,0.66)" : "rgba(255, 252, 247, 0.72)",
  rim: theme.id === "monochrome" ? "rgba(255,255,255,0.54)" : "rgba(255,255,255,0.64)",
  specular: theme.id === "monochrome" ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.82)",
  depthShade: theme.id === "monochrome" ? "rgba(120, 124, 119, 0.18)" : "rgba(88, 118, 110, 0.16)",
});

export default function AiMoodScreen() {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const orbSize = Math.min(156, Math.max(120, width * 0.34));
  const composerBottom = insets.bottom + spacing.sm;
  const composerReserve = COMPOSER_HEIGHT + composerBottom + spacing.xl;
  const supportsGlass = Platform.OS === "ios" && isGlassEffectAPIAvailable();
  const orbPalette = createOrbPalette(theme);
  const orbGradients = {
    sphere: [orbPalette.shellLift, orbPalette.sphereBase, "#E8EEE9"] as const,
    wash: [orbPalette.innerLight, "rgba(255,255,255,0.34)", "rgba(255,255,255,0.02)"] as const,
    warm: [orbPalette.warmMesh, "rgba(255,255,255,0.02)"] as const,
    blush: [orbPalette.blushMesh, "rgba(255,255,255,0.02)"] as const,
    cool: [orbPalette.coolMesh, "rgba(255,255,255,0.02)"] as const,
    depth: [orbPalette.deepMesh, "rgba(255,255,255,0.02)"] as const,
    innerGlow: [orbPalette.edgeLight, "rgba(255,255,255,0.2)", "rgba(255,255,255,0)"] as const,
    depthShade: ["rgba(255,255,255,0)", orbPalette.depthShade] as const,
    gloss: [orbPalette.gloss, orbPalette.glossFade, "rgba(255,255,255,0)"] as const,
  };
  const styles = createStyles(theme, orbSize, orbPalette);

  const scrollRef = useRef<ScrollView | null>(null);
  const actionVersionRef = useRef(0);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [selectedMood, setSelectedMood] = useState<MoodOption | null>(null);
  const [previewText, setPreviewText] = useState("");
  const [affirmation, setAffirmation] = useState("");
  const [tone, setTone] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userName, setUserName] = useState("");

  const activeMood = moodChoices.find((item) => item.value === selectedMood) ?? null;
  const hasConversation = Boolean(selectedMood);

  const clearScheduledTyping = () => {
    timeoutsRef.current.forEach((timeout) => clearTimeout(timeout));
    timeoutsRef.current = [];
  };

  const clearGeneratedMessage = () => {
    actionVersionRef.current += 1;
    clearScheduledTyping();
    setLoading(false);
    setTone(null);
    setAffirmation("");
  };

  useEffect(() => () => clearScheduledTyping(), []);

  useEffect(() => {
    if (!hasConversation) {
      return;
    }

    const timeout = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 60);

    return () => clearTimeout(timeout);
  }, [affirmation, hasConversation, loading, previewText]);

  const typeText = (
    fullText: string,
    version: number,
    onUpdate: (value: string) => void,
    onComplete?: () => void,
  ) => {
    clearScheduledTyping();
    onUpdate("");

    const step = (index: number) => {
      if (actionVersionRef.current !== version) {
        return;
      }

      onUpdate(fullText.slice(0, index));

      if (index >= fullText.length) {
        onComplete?.();
        return;
      }

      const timeout = setTimeout(() => step(index + 1), TYPING_INTERVAL_MS);
      timeoutsRef.current.push(timeout);
    };

    const timeout = setTimeout(() => step(1), 80);
    timeoutsRef.current.push(timeout);
  };

  const resetChat = () => {
    actionVersionRef.current += 1;
    clearScheduledTyping();
    setSelectedMood(null);
    setPreviewText("");
    setAffirmation("");
    setTone(null);
    setLoading(false);
    setUserName("");
  };

  const handleMoodSelect = (mood: MoodOption) => {
    const moodConfig = moodChoices.find((item) => item.value === mood);
    if (!moodConfig) {
      return;
    }

    const version = actionVersionRef.current + 1;
    actionVersionRef.current = version;

    setSelectedMood(mood);
    setLoading(false);
    setTone(null);
    setAffirmation("");
    typeText(moodConfig.note, version, setPreviewText);
  };

  const handleUserNameChange = (value: string) => {
    setUserName(value);

    if (!loading && !affirmation && !tone) {
      return;
    }

    clearGeneratedMessage();
    setPreviewText(activeMood?.note ?? "");
  };

  const generateAffirmation = async () => {
    if (!selectedMood || !activeMood) {
      return;
    }

    const version = actionVersionRef.current + 1;
    actionVersionRef.current = version;

    clearScheduledTyping();
    setPreviewText(activeMood.note);
    setLoading(true);
    setTone(null);
    setAffirmation("");

    try {
      const trimmedName = userName.trim();
      const result = await mockAffirmationProvider.generate({
        mood: selectedMood,
        ...(trimmedName ? { userName: trimmedName } : {}),
      });

      if (actionVersionRef.current !== version) {
        return;
      }

      setLoading(false);
      setTone(result.tone);
      setUserName((currentValue) => (currentValue.trim() === trimmedName ? "" : currentValue));
      typeText(result.text, version, setAffirmation);
    } finally {
      if (actionVersionRef.current === version) {
        setLoading(false);
      }
    }
  };

  const heroContent = (
    <View style={[styles.hero, !hasConversation ? styles.heroCentered : null]}>
      <LinearGradient
        colors={[hexToRgba(theme.colors.premiumAccent, 0.12), hexToRgba(theme.colors.accent, 0.05), "rgba(255, 255, 255, 0)"]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.heroGlowTop}
      />
      <LinearGradient
        colors={[hexToRgba(theme.colors.accent, 0.1), hexToRgba(theme.colors.premiumAccent, 0.04), "rgba(255, 255, 255, 0)"]}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.heroGlowBottom}
      />

      <View style={styles.orbShell}>
        <View style={styles.orbBackdrop} />
        <View style={styles.orbAuraWarm} />
        <View style={styles.orbAuraCool} />
        <View style={styles.orbHalo} />
        <LinearGradient
          colors={orbGradients.sphere}
          end={{ x: 1, y: 1 }}
          start={{ x: 0.12, y: 0.08 }}
          style={styles.orb}
        >
          <LinearGradient
            colors={orbGradients.wash}
            end={{ x: 0.98, y: 0.96 }}
            start={{ x: 0.08, y: 0.04 }}
            style={styles.orbBaseWash}
          />
          <LinearGradient
            colors={orbGradients.warm}
            end={{ x: 0.98, y: 0.88 }}
            start={{ x: 0.06, y: 0.08 }}
            style={styles.orbMeshWarm}
          />
          <LinearGradient
            colors={orbGradients.blush}
            end={{ x: 0.88, y: 0.82 }}
            start={{ x: 0.1, y: 0.06 }}
            style={styles.orbMeshBlush}
          />
          <LinearGradient
            colors={orbGradients.cool}
            end={{ x: 0.82, y: 0.9 }}
            start={{ x: 0.1, y: 0.08 }}
            style={styles.orbMeshCool}
          />
          <LinearGradient
            colors={orbGradients.depth}
            end={{ x: 0.8, y: 0.92 }}
            start={{ x: 0.18, y: 0.18 }}
            style={styles.orbMeshDepth}
          />
          <LinearGradient
            colors={orbGradients.innerGlow}
            end={{ x: 0.88, y: 0.96 }}
            start={{ x: 0.1, y: 0.08 }}
            style={styles.orbInnerGlow}
          />
          <LinearGradient
            colors={orbGradients.depthShade}
            end={{ x: 0.7, y: 0.92 }}
            start={{ x: 0.22, y: 0.16 }}
            style={styles.orbDepthShade}
          />
          <LinearGradient
            colors={orbGradients.gloss}
            end={{ x: 0.94, y: 0.94 }}
            start={{ x: 0.08, y: 0.08 }}
            style={styles.orbGloss}
          />
          <View style={styles.orbEdgeRing} />
          <View style={styles.orbSpecular} />
        </LinearGradient>
      </View>

      <Text style={styles.heroTitle}>Что поддержит вас сейчас?</Text>
      <Text style={styles.heroBody}>
        Выберите состояние, и мы подберём короткий текст для этого момента.
      </Text>

      <View style={styles.choiceRow}>
        {moodChoices.map((item) => {
          const active = item.value === selectedMood;

          return (
            <Pressable
              key={item.value}
              accessibilityRole="button"
              onPress={() => handleMoodSelect(item.value)}
              style={[styles.choiceChip, active ? styles.choiceChipActive : null]}
            >
              <Text style={styles.choiceEmoji}>{item.emoji}</Text>
              <Text style={[styles.choiceLabel, active ? styles.choiceLabelActive : null]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      style={styles.screen}
    >
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable accessibilityRole="button" hitSlop={10} onPress={resetChat} style={styles.headerAction}>
              <Text style={styles.headerActionText}>＋</Text>
            </Pressable>
          ),
        }}
      />

      <View style={styles.screen}>
        {hasConversation ? (
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.content, { paddingBottom: composerReserve }]}
            contentInsetAdjustmentBehavior="automatic"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.screen}
          >
            {heroContent}
            <View style={styles.dialogStack}>
              <View style={styles.contextPill}>
                <Text style={styles.contextPillText}>
                  {activeMood?.emoji} {activeMood?.label}
                </Text>
              </View>

              <View style={styles.assistantBubble}>
                <Text style={styles.assistantBubbleText}>{previewText || "..."}</Text>
              </View>

              {loading ? (
                <View style={styles.resultLoadingBubble}>
                  <ActivityIndicator color={theme.colors.accent} />
                  <Text style={styles.resultLoadingText}>Пишу текст для этого состояния.</Text>
                </View>
              ) : affirmation ? (
                <View style={styles.resultBubble}>
                  <View style={styles.resultHeader}>
                    <Text style={styles.resultLabel}>Текст на сейчас</Text>
                    {tone ? <Text style={styles.resultTone}>{tone}</Text> : null}
                  </View>
                  <Text style={styles.resultText}>{affirmation}</Text>
                </View>
              ) : null}
            </View>
          </ScrollView>
        ) : (
          <View style={[styles.content, styles.idleContent, { paddingBottom: composerReserve }]}>
            {heroContent}
          </View>
        )}

        <View style={[styles.composerDock, { bottom: composerBottom }]}>
          <View style={styles.composerFrame}>
            {supportsGlass ? (
              <GlassView glassEffectStyle="regular" style={styles.composerShell}>
                <View style={styles.composerContent}>
                  <View style={styles.composerMetaRow}>
                    {selectedMood ? (
                      <View style={styles.selectionPill}>
                        <Text style={styles.selectionPillText}>
                          {activeMood?.emoji} {activeMood?.label}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.composerHint}>Сначала выберите состояние</Text>
                    )}
                    <Text style={styles.composerMode}>Текст поддержки</Text>
                  </View>

                  <View style={styles.composerDivider} />

                  <View style={styles.composerInputRow}>
                    <TextInput
                      autoCapitalize="words"
                      onChangeText={handleUserNameChange}
                      placeholder={selectedMood ? "Добавьте имя, если хотите" : "Добавьте имя позже"}
                      placeholderTextColor={theme.colors.textMuted}
                      style={styles.input}
                      value={userName}
                    />
                    <Pressable
                      accessibilityRole="button"
                      disabled={!selectedMood || loading}
                      onPress={() => void generateAffirmation()}
                      style={[styles.sendButton, !selectedMood ? styles.sendButtonDisabled : null]}
                    >
                      {loading ? (
                        <ActivityIndicator color={theme.colors.onAccent} />
                      ) : (
                        <View style={styles.sendIcon} >
                          <View style={[styles.sendIconHead, styles.sendIconHeadLeft, { backgroundColor: theme.colors.onAccent }]} />
                          <View style={[styles.sendIconHead, styles.sendIconHeadRight, { backgroundColor: theme.colors.onAccent }]} />
                          <View style={[styles.sendIconStem, { backgroundColor: theme.colors.onAccent }]} />
                        </View>
                      )}
                    </Pressable>
                  </View>
                </View>
              </GlassView>
            ) : (
              <LinearGradient
                colors={["rgba(255,255,255,0.92)", "rgba(255,255,255,0.72)"]}
                end={{ x: 1, y: 1 }}
                start={{ x: 0, y: 0 }}
                style={styles.composerShellFallback}
              >
                <View style={styles.composerGlassHighlight} />
                <View style={styles.composerContent}>
                  <View style={styles.composerMetaRow}>
                    {selectedMood ? (
                      <View style={styles.selectionPill}>
                        <Text style={styles.selectionPillText}>
                          {activeMood?.emoji} {activeMood?.label}
                        </Text>
                      </View>
                    ) : (
                      <Text style={styles.composerHint}>Сначала выберите состояние</Text>
                    )}
                    <Text style={styles.composerMode}>Текст поддержки</Text>
                  </View>

                  <View style={styles.composerDivider} />

                  <View style={styles.composerInputRow}>
                    <TextInput
                      autoCapitalize="words"
                      onChangeText={handleUserNameChange}
                      placeholder={selectedMood ? "Добавьте имя, если хотите" : "Добавьте имя позже"}
                      placeholderTextColor={theme.colors.textMuted}
                      style={styles.input}
                      value={userName}
                    />
                    <Pressable
                      accessibilityRole="button"
                      disabled={!selectedMood || loading}
                      onPress={() => void generateAffirmation()}
                      style={[styles.sendButton, !selectedMood ? styles.sendButtonDisabled : null]}
                    >
                      {loading ? (
                        <ActivityIndicator color={theme.colors.onAccent} />
                      ) : (
                        <View style={styles.sendIcon} >
                          <View style={[styles.sendIconHead, styles.sendIconHeadLeft, { backgroundColor: theme.colors.onAccent }]} />
                          <View style={[styles.sendIconHead, styles.sendIconHeadRight, { backgroundColor: theme.colors.onAccent }]} />
                          <View style={[styles.sendIconStem, { backgroundColor: theme.colors.onAccent }]} />
                        </View>
                      )}
                    </Pressable>
                  </View>
                </View>
              </LinearGradient>
            )}
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const createStyles = (theme: AppTheme, orbSize: number, orbPalette: OrbPalette) =>
  StyleSheet.create({
    screen: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
    content: {
      flexGrow: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    idleContent: {
      justifyContent: "center",
    },
    headerAction: {
      alignItems: "center",
      height: 32,
      justifyContent: "center",
      width: 32,
    },
    headerActionText: {
      color: theme.colors.textPrimary,
      fontSize: TOOLBAR_ICON_SIZE,
      fontWeight: "400",
      lineHeight: TOOLBAR_ICON_SIZE,
    },
    hero: {
      alignItems: "center",
      marginHorizontal: -spacing.lg,
      overflow: "hidden",
      paddingBottom: spacing.xl,
      paddingHorizontal: spacing.xl,
      paddingTop: spacing.md,
      position: "relative",
    },
    heroCentered: {
      justifyContent: "center",
    },
    heroGlowTop: {
      borderRadius: 180,
      height: 220,
      left: -44,
      position: "absolute",
      top: 6,
      width: 220,
    },
    heroGlowBottom: {
      borderRadius: 220,
      height: 240,
      position: "absolute",
      right: -52,
      top: 96,
      width: 240,
    },
    orbShell: {
      alignItems: "center",
      height: orbSize + 34,
      justifyContent: "center",
      marginBottom: spacing.lg,
      position: "relative",
      width: orbSize + 34,
    },
    orbBackdrop: {
      backgroundColor: orbPalette.shellBase,
      borderRadius: (orbSize * 1.3) / 2,
      height: orbSize * 1.3,
      opacity: 0.92,
      position: "absolute",
      transform: [{ translateY: 8 }],
      width: orbSize * 1.3,
    },
    orbAuraWarm: {
      backgroundColor: orbPalette.auraWarm,
      borderRadius: (orbSize * 1.36) / 2,
      height: orbSize * 1.16,
      left: orbSize * 0.02,
      opacity: 0.95,
      position: "absolute",
      top: orbSize * 0.04,
      transform: [{ rotate: "-14deg" }],
      width: orbSize * 1.36,
    },
    orbAuraCool: {
      backgroundColor: orbPalette.auraCool,
      borderRadius: (orbSize * 1.42) / 2,
      bottom: orbSize * 0.02,
      height: orbSize * 1.08,
      opacity: 0.84,
      position: "absolute",
      right: -orbSize * 0.06,
      transform: [{ rotate: "18deg" }],
      width: orbSize * 1.42,
    },
    orbHalo: {
      backgroundColor: orbPalette.ring,
      borderRadius: (orbSize * 1.1) / 2,
      height: orbSize * 1.1,
      position: "absolute",
      width: orbSize * 1.1,
    },
    orb: {
      alignItems: "center",
      borderRadius: orbSize / 2,
      height: orbSize,
      justifyContent: "center",
      overflow: "hidden",
      shadowColor: orbPalette.shadow,
      shadowOffset: { width: 0, height: 18 },
      shadowOpacity: 1,
      shadowRadius: 30,
      width: orbSize,
    },
    orbBaseWash: {
      ...ABSOLUTE_FILL,
    },
    orbMeshWarm: {
      borderRadius: (orbSize * 0.92) / 2,
      height: orbSize * 0.92,
      left: -orbSize * 0.08,
      position: "absolute",
      top: -orbSize * 0.02,
      transform: [{ rotate: "-22deg" }],
      width: orbSize * 0.9,
    },
    orbMeshBlush: {
      borderRadius: (orbSize * 0.72) / 2,
      height: orbSize * 0.72,
      left: orbSize * 0.12,
      position: "absolute",
      top: -orbSize * 0.04,
      transform: [{ rotate: "18deg" }],
      width: orbSize * 0.68,
    },
    orbMeshCool: {
      borderRadius: (orbSize * 0.86) / 2,
      bottom: -orbSize * 0.02,
      height: orbSize * 0.86,
      position: "absolute",
      right: -orbSize * 0.04,
      transform: [{ rotate: "24deg" }],
      width: orbSize * 0.84,
    },
    orbMeshDepth: {
      borderRadius: (orbSize * 0.64) / 2,
      bottom: orbSize * 0.08,
      height: orbSize * 0.64,
      left: orbSize * 0.18,
      position: "absolute",
      transform: [{ rotate: "-8deg" }],
      width: orbSize * 0.54,
    },
    orbInnerGlow: {
      ...ABSOLUTE_FILL,
    },
    orbDepthShade: {
      ...ABSOLUTE_FILL,
      transform: [{ rotate: "12deg" }],
    },
    orbGloss: {
      borderRadius: (orbSize * 0.76) / 2,
      height: orbSize * 0.76,
      left: orbSize * 0.04,
      position: "absolute",
      top: orbSize * 0.04,
      transform: [{ rotate: "-18deg" }],
      width: orbSize * 0.76,
    },
    orbEdgeRing: {
      ...ABSOLUTE_FILL,
      borderColor: orbPalette.rim,
      borderRadius: orbSize / 2,
      borderWidth: 1,
      bottom: 1,
      left: 1,
      position: "absolute",
      right: 1,
      top: 1,
    },
    orbSpecular: {
      backgroundColor: orbPalette.specular,
      borderRadius: (orbSize * 0.1) / 2,
      height: orbSize * 0.1,
      position: "absolute",
      right: orbSize * 0.19,
      top: orbSize * 0.16,
      width: orbSize * 0.1,
    },
    heroTitle: {
      color: theme.colors.textPrimary,
      fontSize: 36,
      fontWeight: "700",
      letterSpacing: -1,
      lineHeight: 40,
      maxWidth: 320,
      textAlign: "center",
    },
    heroBody: {
      color: theme.colors.textSecondary,
      fontSize: 17,
      lineHeight: 24,
      marginTop: spacing.sm,
      maxWidth: 320,
      textAlign: "center",
    },
    choiceRow: {
      flexDirection: "row",
      gap: spacing.sm,
      marginTop: spacing.xl,
      width: "100%",
    },
    choiceChip: {
      alignItems: "center",
      backgroundColor: "rgba(255,255,255,0.92)",
      borderColor: theme.colors.separator,
      borderRadius: radii.round,
      borderWidth: StyleSheet.hairlineWidth,
      flex: 1,
      gap: 4,
      minHeight: 52,
      justifyContent: "center",
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.sm,
    },
    choiceChipActive: {
      backgroundColor: theme.colors.backgroundSubtle,
      borderColor: theme.colors.accent,
    },
    choiceEmoji: {
      fontSize: 18,
    },
    choiceLabel: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
      textAlign: "center",
    },
    choiceLabelActive: {
      color: theme.colors.textPrimary,
    },
    dialogStack: {
      gap: spacing.sm,
      paddingTop: spacing.md,
    },
    contextPill: {
      alignSelf: "center",
      backgroundColor: theme.colors.backgroundSubtle,
      borderColor: theme.colors.separator,
      borderRadius: radii.round,
      borderWidth: StyleSheet.hairlineWidth,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
    },
    contextPillText: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.caption,
      fontWeight: "600",
    },
    assistantBubble: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii.xl,
      borderWidth: StyleSheet.hairlineWidth,
      gap: 4,
      maxWidth: "82%",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    assistantBubbleText: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.bodyLg,
      lineHeight: 26,
    },
    resultLoadingBubble: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii.xl,
      borderWidth: StyleSheet.hairlineWidth,
      flexDirection: "row",
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    resultLoadingText: {
      color: theme.colors.textSecondary,
      fontSize: typeScale.body,
    },
    resultBubble: {
      alignSelf: "flex-start",
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.separator,
      borderRadius: radii["2xl"],
      borderWidth: StyleSheet.hairlineWidth,
      gap: spacing.sm,
      maxWidth: "88%",
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
    },
    resultHeader: {
      alignItems: "center",
      flexDirection: "row",
      justifyContent: "space-between",
    },
    resultLabel: {
      color: theme.colors.textMuted,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.4,
      textTransform: "uppercase",
    },
    resultTone: {
      color: theme.colors.accent,
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.2,
    },
    resultText: {
      color: theme.colors.textPrimary,
      fontSize: typeScale.bodyLg,
      lineHeight: 28,
    },
    composerDock: {
      left: spacing.lg,
      position: "absolute",
      right: spacing.lg,
    },
    composerFrame: {
      borderRadius: 28,
      overflow: "hidden",
      shadowColor: "rgba(110, 97, 84, 0.12)",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 1,
      shadowRadius: 24,
    },
    composerShell: {
      borderRadius: 28,
      minHeight: 92,
      overflow: "hidden",
    },
    composerShellFallback: {
      borderColor: "rgba(255,255,255,0.78)",
      borderRadius: 28,
      borderWidth: StyleSheet.hairlineWidth,
      minHeight: 92,
      overflow: "hidden",
      position: "relative",
    },
    composerGlassHighlight: {
      backgroundColor: "rgba(255,255,255,0.34)",
      borderRadius: 80,
      height: 72,
      left: 12,
      position: "absolute",
      top: -18,
      width: 180,
    },
    composerMetaRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 10,
      zIndex: 1,
    },
    composerContent: {
      paddingBottom: 6,
      paddingTop: 2,
    },
    composerDivider: {
      backgroundColor: "rgba(255,255,255,0.42)",
      height: StyleSheet.hairlineWidth,
      marginHorizontal: 16,
    },
    composerHint: {
      color: theme.colors.textMuted,
      fontSize: 12,
      fontWeight: "600",
    },
    composerMode: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    selectionPill: {
      alignItems: "center",
      backgroundColor: "rgba(255,255,255,0.72)",
      borderColor: "rgba(255,255,255,0.86)",
      borderRadius: 16,
      borderWidth: StyleSheet.hairlineWidth,
      justifyContent: "center",
      minHeight: 28,
      paddingHorizontal: spacing.sm,
    },
    selectionPillText: {
      color: theme.colors.textPrimary,
      fontSize: 12,
      fontWeight: "600",
    },
    composerInputRow: {
      alignItems: "center",
      flexDirection: "row",
      gap: spacing.sm,
      minHeight: 58,
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 6,
      zIndex: 1,
    },
    input: {
      color: theme.colors.textPrimary,
      flex: 1,
      fontSize: typeScale.body,
      minHeight: 40,
    },
    sendButton: {
      alignItems: "center",
      backgroundColor: theme.colors.accent,
      borderRadius: 20,
      height: 40,
      justifyContent: "center",
      width: 40,
    },
    sendButtonDisabled: {
      backgroundColor: theme.colors.textSoft,
    },
    sendIcon: {
      alignItems: "center",
      height: TOOLBAR_ICON_SIZE,
      justifyContent: "center",
      position: "relative",
      width: TOOLBAR_ICON_SIZE,
    },
    sendIconHead: {
      borderRadius: 999,
      height: 2.5,
      position: "absolute",
      top: 6,
      width: 9,
    },
    sendIconHeadLeft: {
      transform: [{ translateX: -3.25 }, { rotate: "-45deg" }],
    },
    sendIconHeadRight: {
      transform: [{ translateX: 3.25 }, { rotate: "45deg" }],
    },
    sendIconStem: {
      borderRadius: 999,
      height: 12,
      position: "absolute",
      top: 7,
      width: 2.5,
    },
  });
