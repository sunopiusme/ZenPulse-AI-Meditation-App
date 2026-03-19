import { DefaultTheme, ThemeProvider as NavigationThemeProvider } from "@react-navigation/native";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import * as SystemUI from "expo-system-ui";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { SubscriptionProvider } from "../src/features/subscription/subscription-context";
import { ThemeProvider, useTheme } from "../src/theme/native";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SubscriptionProvider>
          <RootNavigator />
        </SubscriptionProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { theme } = useTheme();
  const dismissPaywall = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/");
  };
  const navigationTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: theme.colors.background,
      border: theme.colors.separator,
      card: theme.colors.background,
      notification: theme.colors.accentStrong,
      primary: theme.colors.accent,
      text: theme.colors.textPrimary,
    },
  };

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.systemBackground);
  }, [theme.systemBackground]);

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <StatusBar style={theme.statusBarStyle} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
          animation: "default",
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="ai-mood"
          options={{
            headerShown: true,
            headerLargeTitle: false,
            headerBackButtonDisplayMode: "minimal",
            headerTransparent: true,
            headerShadowVisible: false,
            headerStyle: { backgroundColor: "transparent" },
            headerTintColor: theme.colors.textPrimary,
            headerTitleStyle: { color: theme.colors.textPrimary, fontWeight: "600" },
            title: "Настрой дня",
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        />
        <Stack.Screen
          name="session/[id]"
          options={{
            headerShown: true,
            headerBackButtonDisplayMode: "minimal",
            headerTransparent: true,
            headerShadowVisible: false,
            headerStyle: { backgroundColor: "transparent" },
            headerTintColor: theme.colors.textPrimary,
            headerTitleStyle: { color: theme.colors.textPrimary, fontWeight: "600" },
            title: "",
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        />
        <Stack.Screen
          name="paywall"
          options={{
            presentation: Platform.OS === "ios" ? "formSheet" : "transparentModal",
            animation: Platform.OS === "ios" ? "default" : "slide_from_bottom",
            headerShown: Platform.OS === "ios",
            title: "Подписка",
            headerTitleAlign: "center",
            ...(Platform.OS === "ios"
              ? {
                  unstable_headerRightItems: ({ tintColor }) => [
                    {
                      type: "button",
                      label: "Закрыть",
                      accessibilityLabel: "Закрыть",
                      icon: {
                        type: "sfSymbol",
                        name: "xmark",
                      },
                      tintColor: tintColor ?? theme.colors.textPrimary,
                      onPress: dismissPaywall,
                    },
                  ],
                  contentStyle: { backgroundColor: theme.colors.background },
                  sheetAllowedDetents: [1.0],
                  sheetInitialDetentIndex: 0,
                  sheetGrabberVisible: true,
                  sheetExpandsWhenScrolledToEdge: false,
                }
              : {
                  contentStyle: { backgroundColor: "transparent" },
                }),
          }}
        />
      </Stack>
    </NavigationThemeProvider>
  );
}
