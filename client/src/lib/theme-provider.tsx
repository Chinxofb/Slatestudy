import { createContext, useContext, useEffect } from "react";
import { useAuth } from "./auth-context";
import type { Theme } from "@shared/schema";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { userProfile, updateTheme } = useAuth();
  const theme = userProfile?.theme || "dark";

  useEffect(() => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove("dark", "light", "midnight", "neon", "minimal");
    
    // Add current theme class
    root.classList.add(theme);
  }, [theme]);

  const setTheme = async (newTheme: Theme) => {
    await updateTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
