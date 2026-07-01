import { memo, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  CheckCircle2,
  Music2,
  PlayCircle,
  TrendingUp,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AddProfileButton } from "@/components/AddProfileButton";
import { FALLBACK_AVATAR, handleImageFallback } from "@/constants/images";
import { useSelectedProfiles } from "@/store/useSelectedProfiles";
import type { SocialPlatform } from "@/types";
import type { SearchProfileSummary } from "@/utils/dataHelpers";
import { getDisplayUsername, getPlatformLabel } from "@/utils/dataHelpers";
import { formatFollowers } from "@/utils/formatters";
import { VerifiedBadge } from "./VerifiedBadge";

interface ProfileCardProps {
  profile: SearchProfileSummary;
  searchQuery: string;
  onProfileClick?: (username: string) => void;
}

const platformAccentStyles: Record<SocialPlatform, string> = {
  instagram: "border-pink-200/50 dark:border-pink-800/30 hover:border-pink-500/30 hover:bg-pink-50/5 dark:hover:bg-pink-950/5 dark:hover:border-pink-500/30 insta-glow",
  youtube: "border-red-200/50 dark:border-red-800/30 hover:border-red-500/30 hover:bg-red-50/5 dark:hover:bg-red-950/5 dark:hover:border-red-500/30 yt-glow",
  tiktok: "border-teal-200/50 dark:border-teal-800/30 hover:border-teal-500/30 hover:bg-teal-50/5 dark:hover:bg-teal-950/5 dark:hover:border-teal-500/30 tiktok-glow",
};

const platformBadgeStyles: Record<SocialPlatform, string> = {
  instagram: "text-pink-600 bg-pink-50 dark:bg-pink-950/30 border-pink-200 dark:border-pink-900/40",
  youtube: "text-red-600 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900/40",
  tiktok: "text-slate-800 bg-slate-100 dark:bg-teal-950/30 dark:text-teal-400 border-slate-200 dark:border-teal-900/40",
};

const platformIcons: Record<SocialPlatform, LucideIcon> = {
  instagram: Camera,
  youtube: PlayCircle,
  tiktok: Music2,
};

export const ProfileCard = memo(function ProfileCard({
  profile,
  searchQuery,
  onProfileClick,
}: ProfileCardProps) {
  const navigate = useNavigate();
  const lists = useSelectedProfiles((state) => state.lists);
  
  // Check if profile is in any list
  const isInAnyList = useMemo(() => {
    return lists.some((list) => list.profiles.some((p) => p.user_id === profile.user_id));
  }, [lists, profile.user_id]);

  const displayUsername = getDisplayUsername(profile);
  const detailPath = useMemo(
    () => `/profile/${encodeURIComponent(displayUsername)}?platform=${profile.platform}`,
    [displayUsername, profile.platform]
  );
  
  const PlatformIcon = platformIcons[profile.platform];
  const engagementRate =
    profile.engagement_rate !== undefined
      ? `${(profile.engagement_rate * 100).toFixed(2)}%`
      : "N/A";

  const handleOpenProfile = useCallback(() => {
    onProfileClick?.(displayUsername);
    navigate(detailPath);
  }, [detailPath, displayUsername, navigate, onProfileClick]);

  return (
    <article
      className={[
        "group flex flex-col justify-between rounded-2xl border bg-white/70 dark:bg-slate-900/45 p-5 text-left shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
        platformAccentStyles[profile.platform]
      ].join(" ")}
      data-search={searchQuery.trim() || undefined}
    >
      <div className="flex flex-col gap-4">
        {/* Header Info (Avatar + Username) */}
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-14 flex-none">
            <img
              src={profile.picture || FALLBACK_AVATAR}
              alt={`${profile.fullname} avatar`}
              onError={handleImageFallback}
              loading="lazy"
              className="h-14 w-14 rounded-full object-cover ring-4 ring-slate-100/80 dark:ring-slate-800/70"
            />
            {isInAnyList && (
              <span className="absolute -right-1 -top-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-white ring-2 ring-white dark:ring-slate-900">
                <CheckCircle2 size={13} aria-hidden="true" />
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span 
                onClick={handleOpenProfile}
                className="truncate text-base font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
              >
                @{displayUsername}
              </span>
              <VerifiedBadge verified={profile.is_verified} />
            </div>
            
            <span className="block truncate text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              {profile.fullname}
            </span>
          </div>

          {/* Platform Tag */}
          <span
            className={[
              "inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-sm",
              platformBadgeStyles[profile.platform]
            ].join(" ")}
            title={getPlatformLabel(profile.platform)}
          >
            <PlatformIcon size={14} aria-hidden="true" />
          </span>
        </div>

        <div className="h-px bg-slate-100 dark:bg-slate-800/50 my-1" />

        {/* Core Metrics */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-950/20 border border-slate-100/50 dark:border-slate-800/30 p-2.5">
            <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500 font-medium">
              <Users size={13} />
              Followers
            </span>
            <span className="block mt-1 text-sm font-bold text-slate-800 dark:text-slate-200">
              {formatFollowers(profile.followers)}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50/80 dark:bg-slate-950/20 border border-slate-100/50 dark:border-slate-800/30 p-2.5">
            <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500 font-medium">
              <TrendingUp size={13} />
              Engagement
            </span>
            <span className="block mt-1 text-sm font-bold text-slate-800 dark:text-slate-200">
              {engagementRate}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleOpenProfile}
          className="text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition cursor-pointer"
        >
          View Metrics →
        </button>

        <AddProfileButton profile={profile} />
      </div>
    </article>
  );
});
