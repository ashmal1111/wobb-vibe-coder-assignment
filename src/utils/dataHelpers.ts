import instagramData from "@/assets/data/search/instagram.json";
import youtubeData from "@/assets/data/search/youtube.json";
import tiktokData from "@/assets/data/search/tiktok.json";
import type {
  Platform,
  SearchData,
  SocialPlatform,
  UserProfileSummary,
} from "@/types";

export interface SearchProfileSummary extends UserProfileSummary {
  username: string;
  platform: SocialPlatform;
}

const platformData: Record<SocialPlatform, SearchData> = {
  instagram: instagramData as SearchData,
  youtube: youtubeData as SearchData,
  tiktok: tiktokData as SearchData,
};

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  "instagram",
  "youtube",
  "tiktok",
];

export const PLATFORMS: Platform[] = ["all", ...SOCIAL_PLATFORMS];

export function normalizeUsername(value: string | undefined | null): string {
  return (value ?? "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function getDisplayUsername(profile: UserProfileSummary): string {
  return (
    profile.username?.trim() ||
    profile.handle?.trim() ||
    profile.custom_name?.trim() ||
    profile.user_id
  );
}

export function getSearchData(platform: SocialPlatform): SearchData {
  return platformData[platform];
}

function withPlatform(
  profile: UserProfileSummary,
  platform: SocialPlatform
): SearchProfileSummary {
  return {
    ...profile,
    username: getDisplayUsername(profile),
    platform,
  };
}

function dedupeProfiles(
  profiles: SearchProfileSummary[]
): SearchProfileSummary[] {
  const seen = new Set<string>();
  const unique: SearchProfileSummary[] = [];

  for (const profile of profiles) {
    const normalizedUsername = normalizeUsername(getDisplayUsername(profile));
    const key = normalizedUsername || profile.user_id;

    if (!seen.has(key)) {
      seen.add(key);
      unique.push(profile);
    }
  }

  return unique;
}

export function extractProfiles(platform: Platform): SearchProfileSummary[] {
  if (platform === "all") {
    return dedupeProfiles(
      SOCIAL_PLATFORMS.flatMap((item) => extractProfiles(item))
    );
  }

  const data = getSearchData(platform);
  return data.accounts.map((item) =>
    withPlatform(item.account.user_profile, platform)
  );
}

export function filterProfiles(
  profiles: SearchProfileSummary[],
  query: string
): SearchProfileSummary[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedUsernameQuery = normalizeUsername(query);

  if (!normalizedQuery) return profiles;

  return profiles.filter((profile) => {
    const username = getDisplayUsername(profile);
    const searchableFields = [
      username,
      profile.fullname,
      profile.handle,
      profile.custom_name,
    ]
      .filter((field): field is string => Boolean(field))
      .map((field) => field.toLowerCase());

    return (
      searchableFields.some((field) => field.includes(normalizedQuery)) ||
      normalizeUsername(username).includes(normalizedUsernameQuery)
    );
  });
}

export function getPlatformLabel(platform: Platform): string {
  if (platform === "all") return "All";
  if (platform === "instagram") return "Instagram";
  if (platform === "youtube") return "YouTube";
  return "TikTok";
}

export function isSocialPlatform(
  platform: string | null | undefined
): platform is SocialPlatform {
  return (
    platform === "instagram" || platform === "youtube" || platform === "tiktok"
  );
}
