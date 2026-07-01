import { memo, useCallback } from "react";
import type { LucideIcon } from "lucide-react";
import { Camera, Globe2, Music2, PlayCircle, Search, X } from "lucide-react";
import type { Platform } from "@/types";
import { PLATFORMS, getPlatformLabel } from "@/utils/dataHelpers";

interface PlatformFilterProps {
  selected: Platform;
  onChange: (platform: Platform) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

interface PlatformButtonProps {
  platform: Platform;
  selected: boolean;
  onChange: (platform: Platform) => void;
}

const platformIcons: Record<Platform, LucideIcon> = {
  all: Globe2,
  instagram: Camera,
  youtube: PlayCircle,
  tiktok: Music2,
};

const platformButtonStyles: Record<Platform, { active: string; inactive: string }> = {
  all: {
    active: "bg-slate-950 text-white dark:bg-white dark:text-slate-950 all-glow",
    inactive: "bg-white/80 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300",
  },
  instagram: {
    active: "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white insta-glow",
    inactive: "bg-white/80 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 hover:bg-pink-50/50 dark:hover:bg-pink-950/15 hover:text-pink-600 dark:hover:text-pink-400 text-slate-700 dark:text-slate-300",
  },
  youtube: {
    active: "bg-red-600 text-white yt-glow",
    inactive: "bg-white/80 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 hover:bg-red-50/50 dark:hover:bg-red-950/15 hover:text-red-600 dark:hover:text-red-400 text-slate-700 dark:text-slate-300",
  },
  tiktok: {
    active: "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950 tiktok-glow",
    inactive: "bg-white/80 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 hover:bg-teal-50/50 dark:hover:bg-teal-950/15 hover:text-teal-600 dark:hover:text-teal-400 text-slate-700 dark:text-slate-300",
  },
};

const PlatformButton = memo(function PlatformButton({
  platform,
  selected,
  onChange,
}: PlatformButtonProps) {
  const Icon = platformIcons[platform];
  const styles = platformButtonStyles[platform];

  const handleClick = useCallback(() => {
    onChange(platform);
  }, [onChange, platform]);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={selected}
      className={[
        "inline-flex items-center gap-2 rounded-full px-4.5 py-1.5 text-xs sm:text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 hover:-translate-y-0.5 active:translate-y-0 shadow-sm",
        selected ? styles.active : styles.inactive,
      ].join(" ")}
    >
      <Icon size={14} aria-hidden="true" />
      {getPlatformLabel(platform)}
    </button>
  );
});

export const PlatformFilter = memo(function PlatformFilter({
  selected,
  onChange,
  searchQuery,
  onSearchChange,
}: PlatformFilterProps) {
  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onSearchChange(event.target.value);
    },
    [onSearchChange]
  );

  const handleClearSearch = useCallback(() => {
    onSearchChange("");
  }, [onSearchChange]);

  return (
    <section className="glass-panel mb-6 rounded-2xl p-5 shadow-sm">
      <div
        className="mb-4.5 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter profiles by platform"
      >
        {PLATFORMS.map((platform) => (
          <PlatformButton
            key={platform}
            platform={platform}
            selected={selected === platform}
            onChange={onChange}
          />
        ))}
      </div>

      <div className="relative">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search by username, handle, or full name..."
          aria-label="Search by username or full name"
          className="w-full rounded-xl border border-slate-200/80 bg-white/50 dark:border-slate-800/40 dark:bg-slate-900/30 py-3.5 pl-11 pr-11 text-sm sm:text-base text-slate-800 dark:text-slate-100 transition-all duration-300 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900/90 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
});
