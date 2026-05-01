"use client";
import { useState, useEffect, createContext, useContext } from "react";

type Theme = "light" | "dark";

const DEFAULT_THEME: Theme = "light";
const THEME_VERSION_KEY = "theme_version";
const CURRENT_VERSION = "3";

const ThemeContext = createContext<{
  theme: Theme;
  toggleTheme: () => void;
}>({
  theme: DEFAULT_THEME,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

  useEffect(() => {
    const storedVersion = localStorage.getItem(THEME_VERSION_KEY);
    if (storedVersion !== CURRENT_VERSION) {
      localStorage.setItem(THEME_VERSION_KEY, CURRENT_VERSION);
      localStorage.setItem("theme", DEFAULT_THEME);
      setTheme(DEFAULT_THEME);
    } else {
      const stored = localStorage.getItem("theme") as Theme;
      if (stored === "dark" || stored === "light") {
        setTheme(stored);
      }
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
