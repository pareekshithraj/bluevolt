"use server";

import { headers } from "next/headers";
import { getEmployeeSession } from "@/lib/employee/session";
import { isAdsOwner } from "@/lib/ads/access";
import { facebookPosts, instagramPosts, listMetaPages, primaryPage, type PostStat } from "@/lib/social/meta";
import { PROVIDERS, providerConfigured } from "@/lib/social/oauth";
import { linkedinStats, startYoutubeUpload, xStats, youtubeStats } from "@/lib/social/platforms";
import { preScheduleNative, publishDuePosts, publishNow } from "@/lib/social/publisher";
import {
  cancelPost,
  createPost,
  deleteConnection,
  getConnection,
  listPosts,
  type OAuthProvider,
  type SocialPlatform,
  type SocialPostRecord,
} from "@/lib/social/store";

async function requireOwner() {
  const session = await getEmployeeSession();
  if (!session) throw new Error("Please sign in again.");
  if (!isAdsOwner(session.email)) throw new Error("Social is only available to the owner account.");
  return session;
}

function message(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export type AccountCard = {
  platform: SocialPlatform;
  label: string;
  connected: boolean;
  /** False when the platform's app keys aren't set on the server yet. */
  configured: boolean;
  account?: string;
  followers?: number;
  posts: PostStat[];
  error?: string;
};

async function oauthCard(provider: OAuthProvider, load: () => Promise<{ account: string; followers: number; posts: PostStat[] }>): Promise<AccountCard> {
  const base = { platform: provider, label: PROVIDERS[provider].label, configured: providerConfigured(provider), posts: [] as PostStat[] };
  const connection = await getConnection(provider).catch(() => null);
  if (!connection) return { ...base, connected: false };
  try {
    const stats = await load();
    return { ...base, connected: true, account: stats.account, followers: stats.followers, posts: stats.posts };
  } catch (error) {
    return { ...base, connected: true, account: connection.accountName, error: message(error, "Could not load stats.") };
  }
}

async function metaCards(): Promise<AccountCard[]> {
  const configured = Boolean(process.env.META_ACCESS_TOKEN || process.env.META_ADS_ACCESS_TOKEN);
  const empty = (platform: SocialPlatform, label: string, error?: string): AccountCard => ({ platform, label, configured, connected: false, posts: [], error });
  if (!configured) return [empty("facebook", "Facebook"), empty("instagram", "Instagram")];
  try {
    const page = await primaryPage();
    if (!page) return [empty("facebook", "Facebook", "The Meta token can't see any Facebook Page."), empty("instagram", "Instagram")];
    const [fb, ig] = await Promise.allSettled([facebookPosts(page), instagramPosts(page)]);
    return [
      {
        platform: "facebook", label: "Facebook", configured, connected: true, account: page.name, followers: page.followers,
        posts: fb.status === "fulfilled" ? fb.value : [], error: fb.status === "rejected" ? message(fb.reason, "Could not load posts.") : undefined,
      },
      page.instagram
        ? {
          platform: "instagram", label: "Instagram", configured, connected: true, account: `@${page.instagram.username}`, followers: page.instagram.followers,
          posts: ig.status === "fulfilled" ? ig.value : [], error: ig.status === "rejected" ? message(ig.reason, "Could not load posts.") : undefined,
        }
        : empty("instagram", "Instagram", `No Instagram professional account is linked to the ${page.name} Page.`),
    ];
  } catch (error) {
    const reason = message(error, "Meta request failed.");
    return [empty("facebook", "Facebook", reason), empty("instagram", "Instagram", reason)];
  }
}

export async function getSocialDashboard() {
  try {
    await requireOwner();
    // Opening the tab also publishes anything overdue, as a backstop for the scheduler.
    await publishDuePosts().catch(() => []);
    const [meta, linkedin, x, youtube, posts] = await Promise.all([
      metaCards(),
      oauthCard("linkedin", linkedinStats),
      oauthCard("x", xStats),
      oauthCard("youtube", youtubeStats),
      listPosts(40).catch(() => [] as SocialPostRecord[]),
    ]);
    return {
      ok: true as const,
      accounts: [...meta, linkedin, x, youtube],
      posts,
      schedulerReady: Boolean(process.env.CRON_SECRET),
    };
  } catch (error) {
    return { ok: false as const, error: message(error, "Could not load social accounts.") };
  }
}

const POSTABLE: SocialPlatform[] = ["facebook", "instagram", "linkedin", "x"];

function cleanUrl(value: string | undefined | null): string | null {
  const text = (value || "").trim();
  if (!text) return null;
  try {
    const url = new URL(text);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export async function createSocialPost(input: {
  body: string;
  link?: string;
  mediaUrl?: string;
  mediaType?: "image" | "video" | "";
  platforms: string[];
  scheduledAt?: string;
}) {
  try {
    const session = await requireOwner();
    const platforms = [...new Set(input.platforms)].filter((p): p is SocialPlatform => POSTABLE.includes(p as SocialPlatform));
    if (platforms.length === 0) return { success: false, error: "Pick at least one platform." };
    const body = (input.body || "").trim().slice(0, 5000);
    const link = cleanUrl(input.link);
    const mediaUrl = cleanUrl(input.mediaUrl);
    const mediaType = mediaUrl && (input.mediaType === "image" || input.mediaType === "video") ? input.mediaType : null;
    if (!body && !mediaUrl) return { success: false, error: "Write something or add a photo." };
    if (platforms.includes("instagram") && !mediaUrl) return { success: false, error: "Instagram needs a photo or video." };
    if (input.mediaUrl && !mediaUrl) return { success: false, error: "The media link isn't a valid URL." };

    let scheduledAt = new Date();
    const later = Boolean(input.scheduledAt);
    if (later) {
      scheduledAt = new Date(input.scheduledAt as string);
      if (Number.isNaN(scheduledAt.getTime())) return { success: false, error: "Pick a valid date and time." };
      if (scheduledAt.getTime() < Date.now() + 60_000) return { success: false, error: "Pick a time at least a minute from now." };
    }

    const post = await createPost({ body, link, mediaUrl, mediaType, platforms, scheduledAt, createdBy: session.email });
    if (later) {
      await preScheduleNative(post);
      return { success: true, scheduled: true };
    }
    const results = await publishNow(post.id);
    const failed = Object.entries(results).filter(([, result]) => result?.status === "failed");
    return {
      success: true,
      scheduled: false,
      warnings: failed.map(([platform, result]) => `${platform}: ${result?.error}`),
    };
  } catch (error) {
    return { success: false, error: message(error, "Could not create the post.") };
  }
}

export async function cancelSocialPost(id: number) {
  try {
    await requireOwner();
    const ok = await cancelPost(Number(id));
    return ok ? { success: true } : { success: false, error: "Only posts still waiting can be cancelled." };
  } catch (error) {
    return { success: false, error: message(error, "Could not cancel.") };
  }
}

export async function disconnectSocial(provider: string) {
  try {
    await requireOwner();
    if (provider !== "linkedin" && provider !== "x" && provider !== "youtube") return { success: false, error: "Unknown platform." };
    await deleteConnection(provider);
    return { success: true };
  } catch (error) {
    return { success: false, error: message(error, "Could not disconnect.") };
  }
}

export async function startYoutubeVideoUpload(input: {
  title: string;
  description: string;
  privacy: "public" | "unlisted" | "private";
  publishAt?: string;
  size: number;
  mimeType: string;
}) {
  try {
    await requireOwner();
    const title = (input.title || "").trim();
    if (!title) return { success: false, error: "Give the video a title." };
    if (!input.mimeType.startsWith("video/")) return { success: false, error: "Choose a video file." };
    let publishAt: Date | undefined;
    if (input.publishAt) {
      publishAt = new Date(input.publishAt);
      if (Number.isNaN(publishAt.getTime()) || publishAt.getTime() < Date.now() + 5 * 60_000) {
        return { success: false, error: "Schedule at least 5 minutes ahead." };
      }
    }
    const headerList = await headers();
    const origin = headerList.get("origin") || `https://${headerList.get("host")}`;
    const uploadUrl = await startYoutubeUpload({
      title,
      description: input.description || "",
      privacy: ["public", "unlisted", "private"].includes(input.privacy) ? input.privacy : "public",
      publishAt,
      size: Number(input.size),
      mimeType: input.mimeType,
      origin,
    });
    return { success: true, uploadUrl };
  } catch (error) {
    return { success: false, error: message(error, "Could not start the upload.") };
  }
}

/** Lists Pages the Meta token sees, for the setup checklist. */
export async function listConnectedPages() {
  try {
    await requireOwner();
    const pages = await listMetaPages();
    return { success: true, pages: pages.map((page) => ({ id: page.id, name: page.name, instagram: page.instagram?.username || null })) };
  } catch (error) {
    return { success: false, error: message(error, "Could not read Pages."), pages: [] };
  }
}
