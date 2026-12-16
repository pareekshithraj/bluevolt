// LinkedIn company page, X account and YouTube channel: stats and publishing.
// Each uses the OAuth connection saved by the portal's Connect button.

import { accessTokenFor } from "./oauth";
import type { PlatformResult } from "./store";
import type { PostStat } from "./meta";

type Draft = { body: string; link: string | null; mediaUrl: string | null; mediaType: "image" | "video" | null };

async function json<T>(response: Response, label: string): Promise<T> {
  const text = await response.text();
  let body: unknown = {};
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    body = { message: text.slice(0, 200) };
  }
  if (!response.ok) {
    const b = body as { message?: string; detail?: string; title?: string; error?: { message?: string } };
    throw new Error(`${label}: ${b.error?.message || b.detail || b.message || b.title || response.status}`);
  }
  return body as T;
}

async function mediaBytes(url: string): Promise<{ data: ArrayBuffer; type: string }> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Could not read the media file (${response.status}).`);
  return { data: await response.arrayBuffer(), type: response.headers.get("content-type") || "application/octet-stream" };
}

/* ================= LinkedIn ================= */

const LI_VERSION = () => (process.env.LINKEDIN_API_VERSION || "202610").trim();

async function li<T>(path: string, init: RequestInit & { token: string }): Promise<T> {
  const response = await fetch(`https://api.linkedin.com/rest/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${init.token}`,
      "LinkedIn-Version": LI_VERSION(),
      "X-Restli-Protocol-Version": "2.0.0",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (response.status === 201 || response.status === 204) {
    return { id: response.headers.get("x-restli-id") || "" } as T;
  }
  return json<T>(response, "LinkedIn");
}

/** Finds the company page this login administers (LINKEDIN_ORGANIZATION_ID overrides). */
export async function linkedinOrganization(token: string): Promise<{ id: string; name: string }> {
  const forced = (process.env.LINKEDIN_ORGANIZATION_ID || "").trim();
  let id = forced;
  if (!id) {
    const acls = await li<{ elements?: { organization: string }[] }>(
      "organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED",
      { token },
    );
    id = acls.elements?.[0]?.organization?.split(":").pop() || "";
  }
  if (!id) throw new Error("This LinkedIn login is not an admin of any company page.");
  const org = await li<{ localizedName?: string }>(`organizations/${id}`, { token }).catch(() => ({ localizedName: undefined }));
  return { id, name: org.localizedName || `Company ${id}` };
}

export async function linkedinStats(): Promise<{ account: string; followers: number; posts: PostStat[] }> {
  const connection = await accessTokenFor("linkedin");
  const token = connection.accessToken;
  const orgUrn = `urn:li:organization:${connection.accountId}`;
  const encoded = encodeURIComponent(orgUrn);
  const [size, posts] = await Promise.all([
    li<{ firstDegreeSize?: number }>(`networkSizes/${encoded}?edgeType=COMPANY_FOLLOWED_BY_MEMBER`, { token }).catch(() => ({ firstDegreeSize: 0 })),
    li<{ elements?: { id: string; commentary?: string; publishedAt?: number; createdAt?: number }[] }>(
      `posts?author=${encoded}&q=author&count=10&sortBy=LAST_MODIFIED`,
      { token, headers: { "X-RestLi-Method": "FINDER" } },
    ),
  ]);
  const elements = posts.elements || [];
  const shares = elements.filter((post) => post.id.startsWith("urn:li:share:")).map((post) => encodeURIComponent(post.id));
  const ugc = elements.filter((post) => post.id.startsWith("urn:li:ugcPost:")).map((post) => encodeURIComponent(post.id));
  const statsQuery = [
    `q=organizationalEntity&organizationalEntity=${encoded}`,
    shares.length ? `shares=List(${shares.join(",")})` : "",
    ugc.length ? `ugcPosts=List(${ugc.join(",")})` : "",
  ].filter(Boolean).join("&");
  const stats = elements.length
    ? await li<{ elements?: { share?: string; ugcPost?: string; totalShareStatistics?: { likeCount?: number; commentCount?: number; shareCount?: number; impressionCount?: number; uniqueImpressionsCount?: number } }[] }>(
      `organizationalEntityShareStatistics?${statsQuery}`,
      { token },
    ).catch(() => ({ elements: [] }))
    : { elements: [] };
  const byPost = new Map((stats.elements || []).map((entry) => [entry.share || entry.ugcPost || "", entry.totalShareStatistics || {}]));
  return {
    account: connection.accountName,
    followers: size.firstDegreeSize || 0,
    posts: elements.map((post) => {
      const s = byPost.get(post.id) || {};
      return {
        id: post.id,
        text: post.commentary || "",
        date: new Date(post.publishedAt || post.createdAt || Date.now()).toISOString(),
        url: `https://www.linkedin.com/feed/update/${post.id}/`,
        likes: s.likeCount || 0,
        comments: s.commentCount || 0,
        shares: s.shareCount || 0,
        reach: s.uniqueImpressionsCount,
        views: s.impressionCount,
      };
    }),
  };
}

export async function publishToLinkedIn(draft: Draft): Promise<PlatformResult> {
  if (draft.mediaType === "video") return { status: "failed", error: "Video posts to LinkedIn aren't supported from the portal yet; post a photo or text." };
  const connection = await accessTokenFor("linkedin");
  const token = connection.accessToken;
  const author = `urn:li:organization:${connection.accountId}`;
  let content: Record<string, unknown> | undefined;
  if (draft.mediaType === "image" && draft.mediaUrl) {
    const init = await li<{ value: { uploadUrl: string; image: string } }>("images?action=initializeUpload", {
      token,
      method: "POST",
      body: JSON.stringify({ initializeUploadRequest: { owner: author } }),
    });
    const file = await mediaBytes(draft.mediaUrl);
    const upload = await fetch(init.value.uploadUrl, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: file.data });
    if (!upload.ok) throw new Error(`LinkedIn image upload failed (${upload.status}).`);
    content = { media: { id: init.value.image } };
  } else if (draft.link) {
    content = { article: { source: draft.link, title: draft.body.split("\n")[0].slice(0, 200) || draft.link } };
  }
  const commentary = draft.link && draft.mediaType === "image" ? `${draft.body}\n\n${draft.link}` : draft.body;
  const created = await li<{ id: string }>("posts", {
    token,
    method: "POST",
    body: JSON.stringify({
      author,
      commentary,
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
      ...(content ? { content } : {}),
    }),
  });
  return { status: "published", id: created.id, url: created.id ? `https://www.linkedin.com/feed/update/${created.id}/` : undefined };
}

/* ================= X ================= */

async function x<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`https://api.x.com/2/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...(init.headers || {}) },
    cache: "no-store",
  });
  return json<T>(response, "X");
}

export async function xAccount(token: string) {
  const me = await x<{ data: { id: string; username: string; name: string } }>("users/me", token);
  return { id: me.data.id, name: `@${me.data.username}` };
}

export async function xStats(): Promise<{ account: string; followers: number; posts: PostStat[] }> {
  const connection = await accessTokenFor("x");
  const [me, tweets] = await Promise.all([
    x<{ data: { public_metrics?: { followers_count: number } } }>("users/me?user.fields=public_metrics", connection.accessToken),
    x<{ data?: { id: string; text: string; created_at: string; public_metrics?: { like_count: number; reply_count: number; retweet_count: number; quote_count: number; impression_count?: number; bookmark_count?: number } }[] }>(
      `users/${connection.accountId}/tweets?max_results=10&tweet.fields=created_at,public_metrics`,
      connection.accessToken,
    ),
  ]);
  const handle = connection.accountName.replace(/^@/, "");
  return {
    account: connection.accountName,
    followers: me.data.public_metrics?.followers_count || 0,
    posts: (tweets.data || []).map((tweet) => ({
      id: tweet.id,
      text: tweet.text,
      date: tweet.created_at,
      url: `https://x.com/${handle}/status/${tweet.id}`,
      likes: tweet.public_metrics?.like_count || 0,
      comments: tweet.public_metrics?.reply_count || 0,
      shares: (tweet.public_metrics?.retweet_count || 0) + (tweet.public_metrics?.quote_count || 0),
      saves: tweet.public_metrics?.bookmark_count,
      views: tweet.public_metrics?.impression_count,
    })),
  };
}

export async function publishToX(draft: Draft): Promise<PlatformResult> {
  const connection = await accessTokenFor("x");
  const text = draft.link ? `${draft.body}\n\n${draft.link}`.trim() : draft.body;
  // X counts every link as 23 characters; this is a close-enough guard.
  const counted = text.replace(/https?:\/\/\S+/g, "x".repeat(23)).length;
  if (counted > 280) return { status: "failed", error: `Too long for X (${counted}/280 characters).` };
  let mediaIds: string[] | undefined;
  if (draft.mediaType === "image" && draft.mediaUrl) {
    const file = await mediaBytes(draft.mediaUrl);
    const form = new FormData();
    form.set("media", new Blob([file.data], { type: file.type }));
    form.set("media_category", "tweet_image");
    const uploaded = await x<{ data?: { id: string } }>("media/upload", connection.accessToken, { method: "POST", body: form });
    if (uploaded.data?.id) mediaIds = [uploaded.data.id];
  } else if (draft.mediaType === "video") {
    return { status: "failed", error: "Video posts to X aren't supported from the portal yet." };
  }
  const created = await x<{ data: { id: string } }>("tweets", connection.accessToken, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, ...(mediaIds ? { media: { media_ids: mediaIds } } : {}) }),
  });
  const handle = connection.accountName.replace(/^@/, "");
  return { status: "published", id: created.data.id, url: `https://x.com/${handle}/status/${created.data.id}` };
}

/* ================= YouTube ================= */

async function yt<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  return json<T>(response, "YouTube");
}

export async function youtubeChannel(token: string) {
  const channels = await yt<{ items?: { id: string; snippet: { title: string } }[] }>("channels?part=snippet&mine=true", token);
  const channel = channels.items?.[0];
  if (!channel) throw new Error("This Google account has no YouTube channel.");
  return { id: channel.id, name: channel.snippet.title };
}

export async function youtubeStats(): Promise<{ account: string; followers: number; posts: PostStat[] }> {
  const connection = await accessTokenFor("youtube");
  const token = connection.accessToken;
  const channels = await yt<{ items?: { statistics?: { subscriberCount?: string }; contentDetails?: { relatedPlaylists?: { uploads?: string } } }[] }>(
    "channels?part=statistics,contentDetails&mine=true",
    token,
  );
  const channel = channels.items?.[0];
  const uploads = channel?.contentDetails?.relatedPlaylists?.uploads;
  let posts: PostStat[] = [];
  if (uploads) {
    const items = await yt<{ items?: { contentDetails: { videoId: string } }[] }>(`playlistItems?part=contentDetails&maxResults=10&playlistId=${uploads}`, token);
    const ids = (items.items || []).map((item) => item.contentDetails.videoId);
    if (ids.length) {
      const videos = await yt<{ items?: { id: string; snippet: { title: string; publishedAt: string; thumbnails?: { medium?: { url: string } } }; status?: { privacyStatus?: string }; statistics?: { viewCount?: string; likeCount?: string; commentCount?: string } }[] }>(
        `videos?part=snippet,statistics,status&id=${ids.join(",")}`,
        token,
      );
      posts = (videos.items || []).map((video) => ({
        id: video.id,
        text: video.snippet.title,
        date: video.snippet.publishedAt,
        url: `https://www.youtube.com/watch?v=${video.id}`,
        thumbnail: video.snippet.thumbnails?.medium?.url,
        type: video.status?.privacyStatus === "public" ? "Video" : `Video (${video.status?.privacyStatus || "private"})`,
        likes: Number(video.statistics?.likeCount || 0),
        comments: Number(video.statistics?.commentCount || 0),
        shares: 0,
        views: Number(video.statistics?.viewCount || 0),
      }));
    }
  }
  return { account: connection.accountName, followers: Number(channel?.statistics?.subscriberCount || 0), posts };
}

/**
 * Starts a resumable upload. The browser then sends the video file straight
 * to YouTube, so large files never pass through our server.
 * YouTube schedules natively: a future publishAt keeps the video private
 * until that time.
 */
export async function startYoutubeUpload(input: {
  title: string;
  description: string;
  privacy: "public" | "unlisted" | "private";
  publishAt?: Date;
  size: number;
  mimeType: string;
  origin: string;
}): Promise<string> {
  const connection = await accessTokenFor("youtube");
  const response = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${connection.accessToken}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Length": String(input.size),
      "X-Upload-Content-Type": input.mimeType,
      Origin: input.origin,
    },
    body: JSON.stringify({
      snippet: { title: input.title.slice(0, 100), description: input.description.slice(0, 5000), categoryId: "28" },
      status: {
        privacyStatus: input.publishAt ? "private" : input.privacy,
        ...(input.publishAt ? { publishAt: input.publishAt.toISOString() } : {}),
        selfDeclaredMadeForKids: false,
      },
    }),
  });
  if (!response.ok) await json(response, "YouTube");
  const location = response.headers.get("location");
  if (!location) throw new Error("YouTube did not return an upload address.");
  return location;
}
