import type { ProfileDetailResponse, FullUserProfile } from "@/types";
import { normalizeUsername, extractProfiles } from "@/utils/dataHelpers";

type ProfileModule = ProfileDetailResponse | { default: ProfileDetailResponse };

const profileModules = import.meta.glob<ProfileModule>(
  "../assets/data/profiles/*.json"
);

function getProfileBaseName(path: string): string {
  return path.split("/").pop()?.replace(/\.json$/i, "") ?? "";
}

function unwrapProfileModule(module: ProfileModule): ProfileDetailResponse {
  return "default" in module ? module.default : module;
}

export async function loadProfileByUsername(
  username: string
): Promise<ProfileDetailResponse | null> {
  const requestedUsername = decodeURIComponent(username).trim();
  const requestedLowercase = requestedUsername.toLowerCase();
  const requestedNormalized = normalizeUsername(requestedUsername);
  const profilePaths = Object.keys(profileModules);

  const exactPath =
    profilePaths.find((path) => getProfileBaseName(path) === requestedUsername) ??
    profilePaths.find(
      (path) => getProfileBaseName(path).toLowerCase() === requestedLowercase
    );

  const fuzzyPath =
    exactPath ??
    profilePaths.find(
      (path) => normalizeUsername(getProfileBaseName(path)) === requestedNormalized
    );

  if (fuzzyPath) {
    const loader = profileModules[fuzzyPath];
    if (loader) {
      try {
        const result = await loader();
        return unwrapProfileModule(result);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error("Failed to load profile details, falling back to search index", error);
        }
      }
    }
  }

  // Fallback to search index summaries if JSON file is missing or failed to load
  const summaryProfiles = extractProfiles("all");
  const foundSummary = summaryProfiles.find(
    (p) =>
      normalizeUsername(p.username) === requestedNormalized ||
      normalizeUsername(p.fullname) === requestedNormalized ||
      p.user_id === requestedUsername
  );

  if (foundSummary) {
    const user_profile: FullUserProfile = {
      ...foundSummary,
      username: foundSummary.username,
      type: foundSummary.platform,
      description: `Introducing @${foundSummary.username}. Discover their metrics, engagement statistics, and verified account information powered by our cross-platform search index.`,
      is_business: false,
    };
    return {
      cached: true,
      data: {
        success: true,
        user_profile,
      },
    };
  }

  return null;
}
