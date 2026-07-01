import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  ArrowLeft,
  ExternalLink,
  Eye,
  FileText,
  Heart,
  MessageCircle,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { AddProfileButton } from "@/components/AddProfileButton";
import { Layout } from "@/components/Layout";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { FALLBACK_AVATAR, handleImageFallback } from "@/constants/images";
import type { FullUserProfile, ProfileDetailResponse, SocialPlatform } from "@/types";
import type { Influencer } from "@/types/influencer";
import {
  getDisplayUsername,
  getPlatformLabel,
  isSocialPlatform,
} from "@/utils/dataHelpers";
import { formatFollowers } from "@/utils/formatters";
import { loadProfileByUsername } from "@/utils/profileLoader";

type LoadStatus = "loading" | "success" | "not-found" | "error";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
}

function formatRate(rate: number | undefined): string {
  if (rate === undefined) {
    return "N/A";
  }

  return `${(rate * 100).toFixed(2)}%`;
}

const StatCard = memo(function StatCard({
  label,
  value,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/60 bg-slate-50/50 p-4.5 transition-all duration-300 hover:scale-102 hover:shadow-sm dark:border-slate-800/40 dark:bg-slate-950/20">
      <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-blue-400">
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">{label}</div>
      <div className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
});

function ProfileDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200/50 bg-white/70 dark:border-slate-800/40 dark:bg-slate-900/45 p-6 shadow-xl backdrop-blur-sm animate-pulse">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="h-28 w-28 rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="flex-1 space-y-4">
          <div className="h-6 w-56 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-40 rounded bg-slate-100 dark:bg-slate-800/50" />
          <div className="h-16 rounded bg-slate-100 dark:bg-slate-800/50" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800/50" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ProfileStateMessageProps {
  title: string;
  message: string;
  onRetry: () => void;
}

function ProfileStateMessage({
  title,
  message,
  onRetry,
}: ProfileStateMessageProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white/80 dark:border-slate-850 dark:bg-slate-900/70 p-6 text-left shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600">
          <AlertCircle size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{message}</p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Retry
        </button>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition cursor-pointer"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to search
        </Link>
      </div>
    </div>
  );
}

const platformBannerGradients: Record<string, string> = {
  instagram: "bg-gradient-to-tr from-purple-600/90 via-pink-600/90 to-orange-500/90",
  youtube: "bg-gradient-to-tr from-red-750 via-red-600 to-red-500",
  tiktok: "bg-gradient-to-tr from-slate-900 via-slate-800 to-teal-900",
  all: "bg-gradient-to-tr from-blue-600 to-indigo-600",
};

const platformBadgeStyles: Record<SocialPlatform, string> = {
  instagram: "text-pink-600 bg-pink-50 border-pink-200 dark:bg-pink-950/30 dark:border-pink-900/40",
  youtube: "text-red-600 bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900/40",
  tiktok: "text-slate-800 bg-slate-100 border-slate-200 dark:bg-teal-950/30 dark:text-teal-400 dark:border-teal-900/40",
};

const platformButtonStyles: Record<SocialPlatform, string> = {
  instagram: "bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white hover:opacity-95 shadow-md shadow-pink-500/10 insta-glow cursor-pointer",
  youtube: "bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-500/10 yt-glow cursor-pointer",
  tiktok: "bg-slate-900 text-white dark:bg-teal-500 dark:text-slate-950 hover:opacity-95 shadow-md shadow-teal-500/10 tiktok-glow cursor-pointer",
};

export function ProfileDetailPage() {
  const { username } = useParams<{ username: string }>();
  const [searchParams] = useSearchParams();
  const platformParam = searchParams.get("platform");
  const routePlatform = isSocialPlatform(platformParam) ? platformParam : undefined;
  const [profileData, setProfileData] = useState<ProfileDetailResponse | null>(
    null
  );
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!username) {
      return;
    }

    let isActive = true;

    const timeoutId = window.setTimeout(() => {
      setStatus("loading");
      setProfileData(null);

      loadProfileByUsername(username)
        .then((data) => {
          if (!isActive) return;

          if (data?.data.success && data.data.user_profile) {
            setProfileData(data);
            setStatus("success");
            return;
          }

          setStatus("not-found");
        })
        .catch((loadError) => {
          if (import.meta.env.DEV) {
            console.error("Failed to render profile details", loadError);
          }

          if (isActive) {
            setStatus("error");
          }
        });
    }, 0);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [reloadKey, username]);

  const handleRetry = useCallback(() => {
    setStatus("loading");
    setProfileData(null);
    setReloadKey((current) => current + 1);
  }, []);

  const user: FullUserProfile | undefined = profileData?.data.user_profile;
  const selectedProfile = useMemo<Influencer | null>(() => {
    if (!user) {
      return null;
    }

    const inferredPlatform = isSocialPlatform(user.type) ? user.type : undefined;

    return {
      ...user,
      platform: routePlatform ?? inferredPlatform,
    };
  }, [routePlatform, user]);

  const displayUsername = selectedProfile
    ? getDisplayUsername(selectedProfile)
    : username ?? "";

  const platformLabel = selectedProfile?.platform
    ? getPlatformLabel(selectedProfile.platform)
    : "Unknown";

  const stats = useMemo<StatCardProps[]>(() => {
    if (!user) {
      return [];
    }

    const items: StatCardProps[] = [
      {
        label: "Followers",
        value: formatFollowers(user.followers),
        icon: Users,
      },
      {
        label: "Engagement Rate",
        value: formatRate(user.engagement_rate),
        icon: TrendingUp,
      },
    ];

    if (user.posts_count !== undefined) {
      items.push({
        label: "Posts",
        value: formatFollowers(user.posts_count),
        icon: FileText,
      });
    }

    if (user.avg_likes !== undefined) {
      items.push({
        label: "Avg Likes",
        value: formatFollowers(user.avg_likes),
        icon: Heart,
      });
    }

    if (user.avg_comments !== undefined) {
      items.push({
        label: "Avg Comments",
        value: formatFollowers(user.avg_comments),
        icon: MessageCircle,
      });
    }

    if (user.avg_views !== undefined && user.avg_views > 0) {
      items.push({
        label: "Avg Views",
        value: formatFollowers(user.avg_views),
        icon: Eye,
      });
    }

    if (user.engagements !== undefined) {
      items.push({
        label: "Engagements",
        value: formatFollowers(user.engagements),
        icon: TrendingUp,
      });
    }

    return items;
  }, [user]);

  if (!username) {
    return (
      <Layout title="Invalid Profile">
        <ProfileStateMessage
          title="Invalid profile"
          message="This profile URL is missing a username."
          onRetry={handleRetry}
        />
      </Layout>
    );
  }

  if (status === "loading") {
    return (
      <Layout>
        <div className="mb-5 flex items-center justify-center gap-3 text-blue-600 py-12">
          <RefreshCw size={20} aria-hidden="true" className="animate-spin" />
          <span className="font-semibold">Loading profile details...</span>
        </div>
        <ProfileDetailSkeleton />
      </Layout>
    );
  }

  if (status === "error") {
    return (
      <Layout title={`@${username}`}>
        <ProfileStateMessage
          title="Could not load this profile"
          message="Something interrupted the profile detail request."
          onRetry={handleRetry}
        />
      </Layout>
    );
  }

  if (status === "not-found" || !profileData || !user || !selectedProfile) {
    return (
      <Layout title={`@${username}`}>
        <ProfileStateMessage
          title="Profile not found"
          message={`We could not find local profile details for @${username}. You can still return to search and keep browsing available creators.`}
          onRetry={handleRetry}
        />
      </Layout>
    );
  }

  const platformKey = selectedProfile.platform || "instagram";

  return (
    <Layout>
      {/* Sticky Glass Back Button Header */}
      <div className="mb-6 flex text-left">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/60 bg-white/60 dark:border-slate-800/60 dark:bg-slate-950/40 px-4 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition shadow-sm cursor-pointer"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          Back to search
        </Link>
      </div>

      {/* Banner Canvas */}
      <div className={`h-40 sm:h-52 w-full rounded-t-3xl shadow-inner ${platformBannerGradients[platformKey] || platformBannerGradients.all}`}></div>

      {/* Main Glass Panel Card Container */}
      <section className="mx-auto rounded-b-3xl border border-slate-200/50 dark:border-slate-850/40 bg-white/70 dark:bg-slate-900/40 p-6 sm:p-8 text-left shadow-lg backdrop-blur-md relative z-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:-mt-22">
          {/* Avatar and Shortlist Button Area */}
          <div className="flex flex-col items-center sm:items-start gap-4 sm:w-40 flex-none relative z-20">
            <img
              src={user.picture || FALLBACK_AVATAR}
              alt={`${user.fullname} avatar`}
              onError={handleImageFallback}
              className="h-28 w-28 rounded-full object-cover ring-4 ring-white dark:ring-slate-900 shadow-md"
            />
            <AddProfileButton
              profile={selectedProfile}
              size="md"
              className="w-full shadow-sm"
            />
          </div>

          {/* User Profile Information Area */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                @{displayUsername}
              </h2>
              <VerifiedBadge verified={user.is_verified} />
              <span className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-bold ${platformBadgeStyles[platformKey]}`}>
                {platformLabel}
              </span>
            </div>

            <p className="mt-1 text-center sm:text-left text-base font-semibold text-slate-500 dark:text-slate-400">
              {user.fullname}
            </p>

            {user.description && (
              <div className="mt-5 rounded-2xl bg-slate-50/60 dark:bg-slate-950/20 border border-slate-100/50 dark:border-slate-800/35 p-4.5 text-sm leading-relaxed text-slate-600 dark:text-slate-350">
                {user.description}
              </div>
            )}

            {/* Performance Statistics Grid */}
            <div className="mt-7">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3.5">
                Key Performance Analytics
              </h3>
              <div className="grid gap-4.5 grid-cols-2 lg:grid-cols-3">
                {stats.map((stat) => (
                  <StatCard
                    key={stat.label}
                    label={stat.label}
                    value={stat.value}
                    icon={stat.icon}
                  />
                ))}
              </div>
            </div>

            {/* Action Buttons (External social redirect link) */}
            {user.url && (
              <div className="mt-7 text-center sm:text-left">
                <a
                  href={user.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 ${platformButtonStyles[platformKey]}`}
                >
                  View on {platformLabel}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}
