import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Theme = "light" | "dark";

interface ThemeState {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

function getPreferredTheme(): Theme {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

export const useTheme = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: getPreferredTheme(),
      toggleTheme: () =>
        set({
          theme: get().theme === "dark" ? "light" : "dark",
        }),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "wobb-theme",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
