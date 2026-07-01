import { memo } from "react";
import { SearchX } from "lucide-react";
import type { SearchProfileSummary } from "@/utils/dataHelpers";
import { ProfileCard } from "./ProfileCard";

interface ProfileListProps {
  profiles: SearchProfileSummary[];
  searchQuery: string;
  isLoading?: boolean;
  onProfileClick: (username: string) => void;
}

function ProfileCardSkeleton() {
  return (
    <div className="flex w-full animate-pulse flex-col gap-4 rounded-2xl border border-slate-200/50 bg-white/70 dark:border-slate-800/40 dark:bg-slate-900/45 p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <div className="h-14 w-14 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="flex-1 space-y-2.5">
          <div className="h-4.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
      <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-7 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
        <div className="h-7 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
      </div>
      <div className="mt-2 h-9 rounded-xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export const ProfileList = memo(function ProfileList({
  profiles,
  searchQuery,
  isLoading = false,
  onProfileClick,
}: ProfileListProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full" aria-label="Loading profiles">
        {Array.from({ length: 6 }, (_, index) => (
          <ProfileCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/35 p-12 text-center shadow-sm backdrop-blur-sm">
        <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400">
          <SearchX size={26} aria-hidden="true" />
        </span>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">No creators found</h2>
        <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          We couldn't find any profiles matching your search query. Try typing something else or check your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 w-full">
      {profiles.map((profile) => (
        <ProfileCard
          key={profile.user_id}
          profile={profile}
          searchQuery={searchQuery}
          onProfileClick={onProfileClick}
        />
      ))}
    </div>
  );
});
