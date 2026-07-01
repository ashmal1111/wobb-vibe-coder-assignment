import { memo, useEffect } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "@/store/useTheme";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export const Layout = memo(function Layout({ children, title }: LayoutProps) {
  const theme = useTheme((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  return (
    <div className="relative isolate min-h-screen bg-slate-50/50 text-slate-800 transition-colors duration-500 dark:bg-slate-950 dark:text-slate-200">
      {/* Background Animated Gradient Mesh */}
      <div className="motion-background" aria-hidden="true">
        <span className="motion-background__mesh" />
      </div>

      {/* Floating Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/50 bg-white/70 backdrop-blur-md transition-colors duration-500 dark:border-slate-800/40 dark:bg-slate-900/65">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group inline-flex items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg group-hover:shadow-blue-500/30">
              <Sparkles size={18} aria-hidden="true" />
            </span>
            <span className="text-left">
              <span className="block text-[10px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                Wobb Assignment
              </span>
              <span className="block text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-950 via-slate-800 to-blue-600 bg-clip-text text-transparent transition dark:from-white dark:via-slate-200 dark:to-blue-400">
                VibeCoder
              </span>
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {title && (
          <div className="mb-8 text-left">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
              {title}
            </h1>
            <div className="mt-2 h-1.5 w-16 rounded-full bg-blue-600"></div>
          </div>
        )}
        {children}
      </main>
    </div>
  );
});
