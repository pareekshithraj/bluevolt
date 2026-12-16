// Facebook Pages and Instagram professional accounts, through the same Meta
// System User token as the ads dashboard. The Pages and Instagram accounts
// assigned to that system user are discovered automatically.
//
// Token permissions needed: pages_show_list, pages_read_engagement,
// pages_manage_posts, read_insights, instagram_basic,
// instagram_content_publish, instagram_manage_insights, business_management.

import type { PlatformResult } from "./store";

const VERSION = () => (process.env.META_GRAPH_VERSION || "v23.0").trim();

function systemToken(): string | null {
  return (process.env.META_ACCESS_TOKEN || process.env.META_ADS_ACCESS_TOKEN || "").trim() || null;
}

async function call<T>(token: string, path: string, params: Record<string, string> = {}, method: "GET" | "POST" = "GET"): Promise<T> {
  const url = new URL(`https://graph.facebook.com/${VERSION()}/${path}`);
  if (method === "GET") for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    body: method === "POST" ? new URLSearchParams(params) : undefined,
    cache: "no-store",
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body?.error) throw new Error(body?.error?.error_user_msg || body?.error?.message || `Meta request failed (${response.status})`);
  return body as T;
}

export type MetaPage = {
  id: string;
  name: string;
  followers: number;
  pageToken: string;
  instagram: { id: string; username: string; followers: number; mediaCount: number; picture?: string } | null;
};

type RawPage = {
  id: string;
  name: string;
  access_token?: string;
  followers_count?: number;
  fan_count?: number;
  instagram_business_account?: { id: string; username?: string; followers_count?: number; media_count?: number; profile_picture_url?: string };
};

export async function listMetaPages(): Promise<MetaPage[]> {
  const token = systemToken();
  if (!token) return [];
  const body = await call<{ data?: RawPage[] }>(token, "me/accounts", {
    fields: "id,name,access_token,followers_count,fan_count,instagram_business_account{id,username,followers_count,media_count,profile_picture_url}",
    limit: "50",
  });
  return (body.data || []).map((page) => ({
    id: page.id,
    name: page.name,
    followers: page.followers_count ?? page.fan_count ?? 0,
    pageToken: page.access_token || token,
    instagram: page.instagram_business_account
      ? {
        id: page.instagram_business_account.id,
        username: page.instagram_business_account.username || "",
        followers: page.instagram_business_account.followers_count || 0,
        mediaCount: page.instagram_business_account.media_count || 0,
        picture: page.instagram_business_account.profile_picture_url,
      }
      : null,
  }));
}

/** The Page posts go to: META_PAGE_ID if set, otherwise the first Page found. */
export async function primaryPage(): Promise<MetaPage | null> {
  const pages = await listMetaPages();
  const wanted = (process.env.META_PAGE_ID || "").trim();
  return pages.find((page) => page.id === wanted) || pages[0] || null;
}

export type PostStat = {
  id: string;
  text: string;
  date: string;
  url: string;
  thumbnail?: string;
  type?: string;
  likes: number;
  comments: number;
  shares: number;
  saves?: number;
  reach?: number;
  views?: number;
};

export async function facebookPosts(page: MetaPage, limit = 12): Promise<PostStat[]> {
  const body = await call<{
    data?: { id: string; message?: string; created_time: string; permalink_url?: string; full_picture?: string; shares?: { count: number }; reactions?: { summary?: { total_count: number } }; comments?: { summary?: { total_count: number } } }[];
  }>(page.pageToken, `${page.id}/posts`, {
    fields: "id,message,created_time,permalink_url,full_picture,shares,reactions.summary(true).limit(0),comments.summary(true).limit(0)",
    limit: String(limit),
  });
  return (body.data || []).map((post) => ({
    id: post.id,
    text: post.message || "",
    date: post.created_time,
    url: post.permalink_url || `https://facebook.com/${post.id}`,
    thumbnail: post.full_picture,
    likes: post.reactions?.summary?.total_count || 0,
    comments: post.comments?.summary?.total_count || 0,
    shares: post.shares?.count || 0,
  }));
}

export async function instagramPosts(page: MetaPage, limit = 12): Promise<PostStat[]> {
  if (!page.instagram) return [];
  const body = await call<{
    data?: { id: string; caption?: string; media_type?: string; media_product_type?: string; media_url?: string; thumbnail_url?: string; permalink?: string; timestamp: string; like_count?: number; comments_count?: number }[];
  }>(page.pageToken, `${page.instagram.id}/media`, {
    fields: "id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count",
    limit: String(limit),
  });
  const media = body.data || [];
  // Per-post insights: one call each; a failure just leaves the numbers blank.
  const insights = await Promise.allSettled(
    media.map((item) =>
      call<{ data?: { name: string; values?: { value: number }[]; total_value?: { value: number } }[] }>(
        page.pageToken,
        `${item.id}/insights`,
        { metric: "reach,saved,shares,views" },
      ),
    ),
  );
  return media.map((item, index) => {
    const result = insights[index];
    const metric = (name: string) => {
      if (result.status !== "fulfilled") return undefined;
      const hit = result.value.data?.find((entry) => entry.name === name);
      return hit?.total_value?.value ?? hit?.values?.[0]?.value;
    };
    return {
      id: item.id,
      text: item.caption || "",
      date: item.timestamp,
      url: item.permalink || "",
      thumbnail: item.thumbnail_url || (item.media_type === "VIDEO" ? undefined : item.media_url),
      type: item.media_product_type === "REELS" ? "Reel" : item.media_type === "CAROUSEL_ALBUM" ? "Carousel" : item.media_type === "VIDEO" ? "Video" : "Photo",
      likes: item.like_count || 0,
      comments: item.comments_count || 0,
      shares: metric("shares") || 0,
      saves: metric("saved"),
      reach: metric("reach"),
      views: metric("views"),
    };
  });
}

/* ---------- Publishing ---------- */

type Draft = { body: string; link: string | null; mediaUrl: string | null; mediaType: "image" | "video" | null };

function withLink(draft: Draft) {
  return draft.link ? `${draft.body}\n\n${draft.link}`.trim() : draft.body;
}

export async function publishToFacebook(page: MetaPage, draft: Draft, publishAt?: Date): Promise<PlatformResult> {
  // Facebook schedules natively (10 minutes to 30 days ahead).
  const schedule: Record<string, string> = publishAt
    ? { published: "false", scheduled_publish_time: String(Math.floor(publishAt.getTime() / 1000)) }
    : {};
  let created: { id?: string; post_id?: string };
  if (draft.mediaType === "image" && draft.mediaUrl) {
    created = await call(page.pageToken, `${page.id}/photos`, { url: draft.mediaUrl, message: withLink(draft), ...schedule }, "POST");
  } else if (draft.mediaType === "video" && draft.mediaUrl) {
    created = await call(page.pageToken, `${page.id}/videos`, { file_url: draft.mediaUrl, description: withLink(draft), ...schedule }, "POST");
  } else {
    created = await call(page.pageToken, `${page.id}/feed`, { message: draft.body, ...(draft.link ? { link: draft.link } : {}), ...schedule }, "POST");
  }
  const id = created.post_id || created.id || "";
  return {
    status: publishAt ? "scheduled" : "published",
    id,
    url: id ? `https://facebook.com/${id}` : undefined,
  };
}

/**
 * Instagram has no native scheduling in the API, so scheduled posts wait in
 * the queue. Videos are processed by Instagram first; if that takes longer
 * than ~40s the post is left "processing" and the next run finishes it.
 */
export async function publishToInstagram(page: MetaPage, draft: Draft, containerId?: string): Promise<PlatformResult> {
  if (!page.instagram) return { status: "failed", error: "This Facebook Page has no Instagram professional account linked." };
  if (!draft.mediaUrl || !draft.mediaType) return { status: "failed", error: "Instagram posts need a photo or video." };
  const igId = page.instagram.id;
  let container = containerId;
  if (!container) {
    const params: Record<string, string> = { caption: withLink(draft) };
    if (draft.mediaType === "image") params.image_url = draft.mediaUrl;
    else {
      params.media_type = "REELS";
      params.video_url = draft.mediaUrl;
    }
    container = (await call<{ id: string }>(page.pageToken, `${igId}/media`, params, "POST")).id;
  }
  const deadline = Date.now() + (draft.mediaType === "video" ? 40_000 : 15_000);
  for (;;) {
    const state = await call<{ status_code?: string; status?: string }>(page.pageToken, container, { fields: "status_code,status" });
    if (state.status_code === "FINISHED" || state.status_code === "PUBLISHED" || !state.status_code) break;
    if (state.status_code === "ERROR" || state.status_code === "EXPIRED") {
      return { status: "failed", error: `Instagram could not process the media (${state.status || state.status_code}).` };
    }
    if (Date.now() > deadline) return { status: "processing", containerId: container };
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  const published = await call<{ id: string }>(page.pageToken, `${igId}/media_publish`, { creation_id: container }, "POST");
  const permalink = await call<{ permalink?: string }>(page.pageToken, published.id, { fields: "permalink" }).catch(() => ({ permalink: undefined }));
  return { status: "published", id: published.id, url: permalink.permalink };
}
