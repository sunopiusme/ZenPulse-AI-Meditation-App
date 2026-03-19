import { PropsWithChildren, createContext, useContext, useState } from "react";

import { Theme, ThemeId } from "./contracts";
import { themeRegistry } from "./palettes";

type ThemeContextValue = {
  theme: Theme;
  themeId: ThemeId;
  setThemeId: (themeId: ThemeId) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const DEFAULT_THEME_ID: ThemeId = "premiumVivid";

export function ThemeProvider({ children }: PropsWithChildren) {
  const [themeId, setThemeId] = useState<ThemeId>(DEFAULT_THEME_ID);

  return (
    <ThemeContext.Provider
      value={{
        theme: themeRegistry[themeId],
        themeId,
        setThemeId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return value;
}
