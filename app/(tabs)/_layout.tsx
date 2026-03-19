import { NativeTabs } from "expo-router/unstable-native-tabs";

import { useTheme } from "../../src/theme/native";
import { typeScale } from "../../src/theme/tokens";

export default function TabsLayout() {
  const { theme } = useTheme();

  return (
    <NativeTabs
      iconColor={{ default: theme.colors.tabInactive, selected: theme.colors.accent }}
      labelStyle={{
        default: { color: theme.colors.tabInactive, fontSize: typeScale.caption, fontWeight: "600" },
        selected: { color: theme.colors.accent, fontSize: typeScale.caption, fontWeight: "700" },
      }}
      tintColor={theme.colors.accent}
    >
      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Icon sf={{ default: "books.vertical", selected: "books.vertical.fill" }} md="library_books" />
        <NativeTabs.Trigger.Label>Медитации</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
