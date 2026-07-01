import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, RefreshCw, UsersRound } from "lucide-react";
import type { Platform } from "@/types";
import { Layout } from "@/components/Layout";
import { PlatformFilter } from "@/components/PlatformFilter";
import { ProfileList } from "@/components/ProfileList";
import { SelectedProfilesBar } from "@/components/SelectedProfilesBar";
import { useDebounce } from "@/hooks/useDebounce";
import {
  extractProfiles,
  filterProfiles,
  getPlatformLabel,
} from "@/utils/dataHelpers";
import type { SearchProfileSummary } from "@/utils/dataHelpers";

export function SearchPage() {
  const [platform, setPlatform] = useState<Platform>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [profiles, setProfiles] = useState<SearchProfileSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const debouncedQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    let isActive = true;

    const timeoutId = window.setTimeout(() => {
      try {
        const nextProfiles = extractProfiles(platform);

        if (isActive) {
          setProfiles(nextProfiles);
        }
      } catch (loadError) {
        if (import.meta.env.DEV) {
          console.error("Failed to load search profiles", loadError);
        }

        if (isActive) {
          setError("We could not load influencer results. Please try again.");
          setProfiles([]);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }, 120);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [platform, reloadKey]);

  const filteredProfiles = useMemo(
    () => filterProfiles(profiles, debouncedQuery),
    [debouncedQuery, profiles]
  );

  const isSearching = searchQuery.trim() !== debouncedQuery.trim();

  const handlePlatformChange = useCallback((nextPlatform: Platform) => {
    setIsLoading(true);
    setError(null);
    setPlatform(nextPlatform);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
  }, []);

  const handleProfileClick = useCallback((username: string) => {
    if (import.meta.env.DEV) {
      console.debug("Profile opened", username);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return (
    <Layout title="Find Influencers">
      {/* Modern Hero Showcase */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-tr from-slate-900 via-slate-800 to-blue-900 p-6 text-left text-white shadow-lg mb-8">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-2xl font-bold sm:text-3xl tracking-tight">Discover Top Creators</h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed font-light">
            Search, filter, and shortlist influencers across Instagram, YouTube, and TikTok. 
            Curate custom campaigns and save your list securely.
          </p>
        </div>
        {/* Decorative ambient blobs */}
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 right-20 h-28 w-28 rounded-full bg-teal-500/10 blur-2xl pointer-events-none"></div>
        <div className="absolute right-4 bottom-4 text-slate-700/35 dark:text-slate-600/35">
          <UsersRound size={120} strokeWidth={1} />
        </div>
      </section>

      <PlatformFilter
        selected={platform}
        onChange={handlePlatformChange}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {/* Persistent Dock Manager is handled inside SelectedProfilesBar */}
      <SelectedProfilesBar />

      {error ? (
        <div
          role="alert"
          className="mx-auto flex max-w-2xl flex-col gap-4 rounded-xl border border-red-200 bg-red-50 dark:border-red-950/40 dark:bg-red-950/25 p-6 text-left text-red-900 dark:text-red-200"
        >
          <div className="flex items-start gap-3">
            <AlertCircle size={22} aria-hidden="true" className="mt-0.5 text-red-600" />
            <div>
              <h2 className="text-lg font-bold">Something went wrong</h2>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex w-fit items-center gap-2 rounded-lg bg-blue-600 px-4.5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {/* Metadata Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-900 px-2 py-1 font-semibold text-slate-700 dark:text-slate-300">
                {filteredProfiles.length} results
              </span>
              <span>of</span>
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {profiles.length} total
              </span>
              <span>on</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {getPlatformLabel(platform)}
              </span>
            </div>
            {searchQuery && (
              <p aria-live="polite" className="italic">
                Searching for "
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {searchQuery.trim()}
                </span>
                "
              </p>
            )}
          </div>

          <ProfileList
            profiles={filteredProfiles}
            searchQuery={searchQuery}
            isLoading={isLoading || isSearching}
            onProfileClick={handleProfileClick}
          />
        </>
      )}
    </Layout>
  );
}
