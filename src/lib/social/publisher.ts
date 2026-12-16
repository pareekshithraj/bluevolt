import { primaryPage, publishToFacebook, publishToInstagram, type MetaPage } from "./meta";
import { publishToLinkedIn, publishToX } from "./platforms";
import {
  claimDuePosts,
  claimPost,
  finishPost,
  type PlatformResult,
  type SocialPlatform,
  type SocialPostRecord,
} from "./store";

const DONE = new Set(["published", "scheduled"]);

function overallStatus(post: SocialPostRecord, results: SocialPostRecord["results"], due: boolean): string {
  const states = post.platforms.map((platform) => results[platform]?.status);
  if (!due && states.some((state) => !state)) return "queued";
  if (states.some((state) => state === "processing")) return "processing";
  const ok = states.filter((state) => state && DONE.has(state)).length;
  if (ok === states.length) return "published";
  if (ok === 0) return "failed";
  return "partial";
}

async function publishOne(platform: SocialPlatform, post: SocialPostRecord, page: () => Promise<MetaPage | null>, previous?: PlatformResult): Promise<PlatformResult> {
  const draft = { body: post.body, link: post.link, mediaUrl: post.mediaUrl, mediaType: post.mediaType };
  try {
    switch (platform) {
      case "facebook": {
        const p = await page();
        if (!p) return { status: "failed", error: "No Facebook Page is connected to the Meta token." };
        return await publishToFacebook(p, draft);
      }
      case "instagram": {
        const p = await page();
        if (!p) return { status: "failed", error: "No Facebook Page is connected to the Meta token." };
        return await publishToInstagram(p, draft, previous?.containerId);
      }
      case "linkedin":
        return await publishToLinkedIn(draft);
      case "x":
        return await publishToX(draft);
      default:
        return { status: "failed", error: `${platform} is published from its own panel.` };
    }
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message : "Publishing failed." };
  }
}

/** Publishes every platform of a post that isn't done yet. */
async function run(post: SocialPostRecord): Promise<SocialPostRecord["results"]> {
  let cachedPage: Promise<MetaPage | null> | null = null;
  const page = () => (cachedPage ??= primaryPage());
  const results = { ...post.results };
  for (const platform of post.platforms) {
    const previous = results[platform];
    if (previous && (DONE.has(previous.status) || previous.status === "failed")) continue;
    results[platform] = await publishOne(platform, post, page, previous);
  }
  await finishPost(post.id, overallStatus(post, results, true), results);
  return results;
}

export async function publishNow(id: number) {
  const post = await claimPost(id);
  if (!post) throw new Error("That post is already being published or was cancelled.");
  return run(post);
}

/**
 * For a scheduled post, hand Facebook its own scheduler straight away
 * (allowed 10 minutes to 30 days ahead). Other platforms wait in the queue.
 */
export async function preScheduleNative(post: SocialPostRecord) {
  if (!post.platforms.includes("facebook")) return;
  const when = new Date(post.scheduledAt);
  const ahead = when.getTime() - Date.now();
  if (ahead < 11 * 60_000 || ahead > 29 * 24 * 3600_000) return;
  const results = { ...post.results };
  try {
    const page = await primaryPage();
    if (!page) return;
    results.facebook = await publishToFacebook(page, { body: post.body, link: post.link, mediaUrl: post.mediaUrl, mediaType: post.mediaType }, when);
  } catch (error) {
    results.facebook = { status: "failed", error: error instanceof Error ? error.message : "Facebook scheduling failed." };
  }
  await finishPost(post.id, "queued", results);
}

/** Called by the scheduler endpoint and when the Social tab opens. */
export async function publishDuePosts() {
  const due = await claimDuePosts();
  const summary: { id: number; status: string }[] = [];
  for (const post of due) {
    await run(post);
    summary.push({ id: post.id, status: "done" });
  }
  return summary;
}
