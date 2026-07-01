import { memo, useCallback } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/store/useTheme";

export const ThemeToggle = memo(function ThemeToggle() {
  const theme = useTheme((state) => state.theme);
  const toggleTheme = useTheme((state) => state.toggleTheme);
  const isDark = theme === "dark";

  const handleToggle = useCallback(() => {
    toggleTheme();
  }, [toggleTheme]);

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-pressed={isDark}
      className="group relative inline-flex h-9 items-center gap-2 rounded-full border border-slate-200/60 bg-white/40 px-3.5 text-sm font-medium text-slate-600 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-slate-300 hover:bg-white/60 dark:border-slate-800/60 dark:bg-slate-950/40 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-950/60"
    >
      <span className="relative inline-flex h-4 w-4 items-center justify-center overflow-hidden">
        <Sun
          size={14}
          aria-hidden="true"
          className={`absolute transition-all duration-500 ease-out ${
            isDark ? "translate-y-5 rotate-90 opacity-0" : "translate-y-0 opacity-100"
          }`}
        />
        <Moon
          size={14}
          aria-hidden="true"
          className={`absolute transition-all duration-500 ease-out ${
            isDark ? "translate-y-0 opacity-100" : "-translate-y-5 -rotate-90 opacity-0"
          }`}
        />
      </span>
      <span className="text-[10px] font-bold tracking-wider uppercase select-none">
        {isDark ? "Dark" : "Light"}
      </span>
    </button>
  );
});
