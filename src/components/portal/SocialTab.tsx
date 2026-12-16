"use client";

// Social: every account, the composer, the queue and per-post stats, in the
// Schools24 admin-dashboard layout. The composer lives in the side panel.

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { CalendarClock, CalendarDays, ExternalLink, ImagePlus, Link2, Loader2, RotateCw, Send, Share2, Upload, Users, X as XIcon } from "lucide-react";
import { toast } from "sonner";
import { cancelSocialPost, createSocialPost, disconnectSocial, getSocialDashboard, startYoutubeVideoUpload } from "@/app/actions/social";
import type { AccountCard } from "@/app/actions/social";
import type { SocialPlatform, SocialPostRecord } from "@/lib/social/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/portal-ui/forms";
import { ActivityRow, DashedEmpty, DashHeader, DateChip, FeatureCard, Glow, SectionHead, SidePanel } from "@/components/portal-ui/dashboard-parts";
import { Segmented, StatusBadge, type Tone } from "@/components/portal-ui/scaffold";

type Dashboard = Awaited<ReturnType<typeof getSocialDashboard>>;

const LABEL: Record<SocialPlatform, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", x: "X", youtube: "YouTube" };
const BRAND: Record<SocialPlatform, { color: string; mark: string }> = {
  facebook: { color: "#1877f2", mark: "f" },
  instagram: { color: "#d62976", mark: "IG" },
  linkedin: { color: "#0a66c2", mark: "in" },
  x: { color: "#0a0a0a", mark: "X" },
  youtube: { color: "#e62117", mark: "YT" },
};
const OAUTH = new Set<SocialPlatform>(["linkedin", "x", "youtube"]);
const SETUP: Record<SocialPlatform, string> = {
  facebook: "Set META_ACCESS_TOKEN (Meta system user with page permissions).",
  instagram: "Uses the same Meta token. The Instagram account must be a professional account linked to the Facebook Page.",
  linkedin: "Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET from a LinkedIn developer app with Community Management API access.",
  x: "Set X_CLIENT_ID and X_CLIENT_SECRET from an X developer app (OAuth 2.0, read and write).",
  youtube: "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from a Google Cloud OAuth client with the YouTube Data API enabled.",
};

const count = (value: number | undefined) => (value === undefined ? "–" : new Intl.NumberFormat("en-IN", { notation: value >= 100000 ? "compact" : "standard" }).format(value));
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const xLength = (text: string) => text.replace(/https?:\/\/\S+/g, "x".repeat(23)).length;

function BrandTile({ platform, size = "md" }: { platform: SocialPlatform; size?: "sm" | "md" }) {
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center font-bold text-white", size === "sm" ? "h-5 w-5 rounded-[6px] text-[9px]" : "h-11 w-11 rounded-[10px] text-sm")}
      style={{ backgroundColor: BRAND[platform].color }}
      aria-hidden
    >
      {BRAND[platform].mark}
    </span>
  );
}

/* ---------------- Accounts ---------------- */

function Accounts({ accounts, onChanged, onUploadVideo }: { accounts: AccountCard[]; onChanged: () => void; onUploadVideo: () => void }) {
  const [busy, setBusy] = useState("");
  const [confirming, setConfirming] = useState("");

  const disconnect = async (platform: SocialPlatform) => {
    setBusy(platform);
    await disconnectSocial(platform);
    setBusy("");
    setConfirming("");
    toast.success(`${LABEL[platform]} disconnected.`);
    onChanged();
  };

  return (
    <section className="min-w-0">
      <SectionHead title="Accounts" />
      <p className="mt-2 text-sm font-medium text-[#71717a]">Followers, connection status and setup for each network</p>
      <div className="mt-4 space-y-2">
        {accounts.map((card, i) => {
          const status = card.connected ? (card.error ? card.error : `${count(card.followers)} ${card.platform === "youtube" ? "subscribers" : "followers"}`) : card.configured ? "Not connected" : SETUP[card.platform];
          return (
            <ActivityRow
              key={card.platform}
              first={i === 0}
              tile={<BrandTile platform={card.platform} />}
              title={
                <span className="flex items-center gap-2">
                  {card.label}
                  {card.connected && card.account && <span className="truncate font-normal text-[#71717a]">· {card.account}</span>}
                </span>
              }
              detail={<span className={cn(card.error && "text-red-600", !card.configured && "whitespace-normal text-xs")}>{status}</span>}
              aside={
                <div className="flex shrink-0 items-center gap-1.5">
                  {card.connected && !card.error && <StatusBadge tone="green">Connected</StatusBadge>}
                  {!card.connected && <StatusBadge tone={card.configured ? "gray" : "amber"}>{card.configured ? "Off" : "Needs setup"}</StatusBadge>}
                  {card.platform === "youtube" && card.connected && (
                    <Button size="sm" variant="outline" onClick={onUploadVideo}>
                      <Upload /> Upload
                    </Button>
                  )}
                  {OAUTH.has(card.platform) &&
                    card.configured &&
                    (confirming === card.platform ? (
                      <>
                        <Button size="sm" variant="destructive" disabled={busy === card.platform} onClick={() => disconnect(card.platform)}>
                          {busy === card.platform && <Loader2 className="animate-spin" />} Disconnect
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setConfirming("")}>
                          Keep
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button size="sm" variant={card.connected ? "ghost" : "default"} asChild>
                          <a href={`/api/social/oauth/${card.platform}/start`}>{card.connected ? "Reconnect" : "Connect"}</a>
                        </Button>
                        {card.connected && (
                          <Button size="sm" variant="ghost" className="hidden text-red-600 hover:text-red-700 sm:inline-flex" onClick={() => setConfirming(card.platform)}>
                            Disconnect
                          </Button>
                        )}
                      </>
                    ))}
                </div>
              }
            />
          );
        })}
      </div>
    </section>
  );
}

/* ---------------- Composer (side panel) ---------------- */

function Composer({ accounts, onPosted }: { accounts: AccountCard[]; onPosted: () => void }) {
  const postable = accounts.filter((card) => card.platform !== "youtube" && card.connected && !(card.platform === "instagram" && !card.account));
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [media, setMedia] = useState<{ url: string; type: "image" | "video"; preview?: string } | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [targets, setTargets] = useState<SocialPlatform[]>([]);
  const [later, setLater] = useState(false);
  const [at, setAt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [sending, startSending] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTargets((current) => current.filter((platform) => postable.some((card) => card.platform === platform)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  const toggle = (platform: SocialPlatform) => setTargets((current) => (current.includes(platform) ? current.filter((p) => p !== platform) : [...current, platform]));

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/social/media", { method: "POST", body: form });
    const result = await response.json().catch(() => ({ error: "Upload failed." }));
    setUploading(false);
    if (!response.ok) {
      toast.error(result.error || "Upload failed.");
      return;
    }
    setVideoUrl("");
    setMedia({ url: result.url, type: "image", preview: URL.createObjectURL(file) });
  };

  const textForX = link ? `${body}\n\n${link}` : body;
  const xCount = xLength(textForX.trim());
  const igWithoutMedia = targets.includes("instagram") && !media;
  const xTooLong = targets.includes("x") && xCount > 280;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    startSending(async () => {
      const result = await createSocialPost({
        body,
        link,
        mediaUrl: media?.url,
        mediaType: media?.type || "",
        platforms: targets,
        scheduledAt: later && at ? new Date(at).toISOString() : undefined,
      });
      if (!result.success) {
        toast.error(result.error || "Could not post.");
        return;
      }
      const warnings = "warnings" in result && result.warnings?.length ? ` Some failed: ${result.warnings.join(" · ")}` : "";
      const text = (result.scheduled ? `Scheduled for ${when(new Date(at).toISOString())}.` : "Posted.") + warnings;
      if (warnings) toast.warning(text);
      else toast.success(text);
      setBody("");
      setLink("");
      setMedia(null);
      setVideoUrl("");
      setLater(false);
      setAt("");
      onPosted();
    });
  };

  const blocked = sending || uploading || targets.length === 0 || (!body.trim() && !media) || igWithoutMedia || xTooLong || (later && !at);

  return (
    <SidePanel className="mt-10 self-start xl:sticky xl:top-0 xl:mt-0">
      <h2 className="text-2xl font-bold tracking-tight text-[#0a0a0a] dark:text-foreground">Create a post</h2>
      <p className="mt-2 text-sm font-medium text-[#0a0a0a]/80 dark:text-muted-foreground">One post, sent to every account you tick.</p>

      {postable.length === 0 ? (
        <div className="mt-6 rounded-[12px] bg-white p-4 text-sm text-[#71717a] shadow-sm dark:bg-white/[0.05]">Connect at least one account to start posting.</div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {postable.map((card) => {
              const on = targets.includes(card.platform);
              return (
                <button
                  key={card.platform}
                  type="button"
                  onClick={() => toggle(card.platform)}
                  aria-pressed={on}
                  title={card.account}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-xs font-semibold shadow-sm transition-colors",
                    on ? "bg-[#2563eb] text-white" : "bg-white text-[#0a0a0a] hover:text-[#2563eb] dark:bg-white/[0.06] dark:text-foreground",
                  )}
                >
                  <BrandTile platform={card.platform} size="sm" />
                  {card.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-[12px] bg-white shadow-sm dark:bg-white/[0.05]">
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What do you want to say?"
              rows={5}
              maxLength={5000}
              aria-label="Post text"
              className="block w-full resize-none rounded-t-[12px] bg-transparent px-3.5 pt-3 text-sm outline-none placeholder:text-[#a1a1aa]"
            />
            <div className="flex justify-between px-3.5 pb-2 text-[11px] text-[#71717a]">
              <span>{body.length} characters</span>
              {targets.includes("x") && <span className={cn(xTooLong && "font-semibold text-red-600")}>X: {xCount}/280</span>}
            </div>
            <label className="flex items-center gap-2 border-t border-black/[0.06] px-3.5 py-2 dark:border-white/10">
              <Link2 className="h-4 w-4 shrink-0 text-[#71717a]" />
              <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link (optional)" inputMode="url" aria-label="Link" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a1a1aa]" />
            </label>
          </div>

          {media ? (
            <div className="flex items-center gap-3 rounded-[12px] bg-white p-2 shadow-sm dark:bg-white/[0.05]">
              {media.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={media.preview} alt="" className="h-14 w-14 rounded-[8px] object-cover" />
              ) : (
                <span className="min-w-0 flex-1 truncate px-1 text-xs text-[#71717a]">Video: {media.url}</span>
              )}
              <span className="flex-1" />
              <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={() => setMedia(null)} aria-label="Remove media">
                <XIcon />
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              <Button type="button" variant="outline" className="w-full bg-white dark:bg-white/[0.05]" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 className="animate-spin" /> : <ImagePlus />} {uploading ? "Uploading…" : "Add photo"}
              </Button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png" hidden onChange={upload} />
              <div className="flex gap-1.5">
                <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="or public .mp4 link for Reels" aria-label="Video link" className="h-9 bg-white text-xs dark:bg-white/[0.05]" />
                <Button type="button" size="sm" variant="outline" className="h-9 bg-white dark:bg-white/[0.05]" disabled={!videoUrl.trim()} onClick={() => setMedia({ url: videoUrl.trim(), type: "video" })}>
                  Use
                </Button>
              </div>
            </div>
          )}
          {igWithoutMedia && <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Instagram needs a photo or video.</p>}
          {media?.type === "image" && targets.includes("instagram") && media.url.endsWith(".png") && (
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400">Instagram only takes JPG photos. Use a JPG, or untick Instagram.</p>
          )}

          <Segmented
            value={later ? "later" : "now"}
            onChange={(v) => setLater(v === "later")}
            options={[
              { value: "now", label: "Post now" },
              { value: "later", label: "Schedule" },
            ]}
            className="w-full bg-white/70 dark:bg-white/[0.05] [&>button]:flex-1"
          />
          {later && <Input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Schedule time" className="bg-white dark:bg-white/[0.05]" />}

          <Button type="submit" disabled={blocked} className="h-11 w-full rounded-full">
            {sending ? <Loader2 className="animate-spin" /> : later ? <CalendarClock /> : <Send />}
            {sending ? "Sending…" : later ? "Schedule" : `Post to ${targets.length || 0}`}
          </Button>
        </form>
      )}
    </SidePanel>
  );
}

/* ---------------- YouTube upload ---------------- */

function YoutubeUpload({ open, onOpenChange, onDone }: { open: boolean; onOpenChange: (o: boolean) => void; onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<"public" | "unlisted" | "private">("public");
  const [at, setAt] = useState("");
  const [progress, setProgress] = useState<number | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) return;
    const start = await startYoutubeVideoUpload({
      title,
      description,
      privacy,
      publishAt: at ? new Date(at).toISOString() : undefined,
      size: file.size,
      mimeType: file.type || "video/mp4",
    });
    if (!start.success || !start.uploadUrl) {
      toast.error(start.error || "Could not start the upload.");
      return;
    }
    // The file goes straight from this browser to YouTube.
    setProgress(0);
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", start.uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type || "video/mp4");
    xhr.upload.onprogress = (e) => e.lengthComputable && setProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      setProgress(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        toast.success(at ? `Uploaded. It goes public on ${when(new Date(at).toISOString())}.` : "Uploaded to YouTube. It may take a few minutes to process.");
        setFile(null);
        setTitle("");
        setDescription("");
        setAt("");
        onOpenChange(false);
        onDone();
      } else toast.error(`YouTube rejected the upload (${xhr.status}).`);
    };
    xhr.onerror = () => {
      setProgress(null);
      toast.error("Upload interrupted. Check your connection and try again.");
    };
    xhr.send(file);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => progress === null && onOpenChange(o)}>
      <DialogContent className="no-scrollbar max-w-2xl rounded-[18px] p-0 sm:p-0">
        <form onSubmit={submit}>
          <DialogHeader className="px-6 pb-2 pt-6 text-left">
            <DialogTitle className="text-lg font-semibold">Upload to YouTube</DialogTitle>
            <DialogDescription>The video goes straight from your computer to YouTube.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 px-6 py-4 sm:grid-cols-2">
            <Field label="Video file" htmlFor="yt-file">
              <Input id="yt-file" type="file" accept="video/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </Field>
            <Field label="Title" htmlFor="yt-title">
              <Input id="yt-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={100} required />
            </Field>
            <Field label="Description" htmlFor="yt-desc" wide>
              <Textarea id="yt-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </Field>
            <Field label="Visibility" hint={at ? "Scheduled videos stay private until the publish time." : undefined}>
              <Select value={privacy} onValueChange={(v) => setPrivacy(v as typeof privacy)} disabled={Boolean(at)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="unlisted">Unlisted</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Publish at (optional)" htmlFor="yt-at">
              <Input id="yt-at" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} />
            </Field>
            {progress !== null && (
              <div className="grid gap-1.5 sm:col-span-2">
                <Progress value={progress} />
                <span className="text-xs tabular-nums text-[#71717a]">{progress}% uploaded</span>
              </div>
            )}
          </div>
          <DialogFooter className="items-center gap-2 border-t bg-muted/40 px-6 py-4 sm:gap-2">
            <span className="mr-auto truncate text-xs text-[#71717a]">{file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` : "No file chosen"}</span>
            <Button type="button" variant="outline" disabled={progress !== null} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!file || !title.trim() || progress !== null}>
              {progress !== null ? <Loader2 className="animate-spin" /> : <Upload />} {progress !== null ? "Uploading…" : at ? "Upload & schedule" : "Upload"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Queue ---------------- */

const STATUS_TONE: Record<string, Tone> = { published: "green", scheduled: "green", queued: "amber", processing: "amber", publishing: "amber", partial: "amber", failed: "red", cancelled: "gray" };
const TH = "px-4 py-3 font-medium";
const TD = "px-4 py-3 align-top";

function Queue({ posts, schedulerReady, onChanged }: { posts: SocialPostRecord[]; schedulerReady: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState<number | null>(null);
  const waiting = posts.some((post) => post.status === "queued");

  const cancel = async (id: number) => {
    setBusy(id);
    await cancelSocialPost(id);
    setBusy(null);
    toast.success("Post cancelled.");
    onChanged();
  };

  return (
    <section className="mt-8 min-w-0">
      <SectionHead title="Scheduled & sent" />
      <p className="mt-1 text-sm font-medium text-[#71717a]">Everything posted from the portal.</p>
      {waiting && !schedulerReady && (
        <div className="mt-3 rounded-[15px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          The scheduler isn&apos;t set up yet, so Instagram, LinkedIn and X posts only go out when this page is open after their time. Facebook schedules on its own.
        </div>
      )}
      <div className="mt-4">
        {posts.length === 0 ? (
          <DashedEmpty icon={CalendarDays}>Nothing posted from here yet.</DashedEmpty>
        ) : (
          <div className="no-scrollbar overflow-x-auto rounded-[15px] ring-1 ring-black/[0.06] dark:ring-white/10">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="bg-[#fafafa] text-left text-xs text-[#71717a] dark:bg-white/[0.03]">
                  <th className={TH}>Post</th>
                  <th className={TH}>When</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Accounts</th>
                  <th className={TH} />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/10">
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td className={cn(TD, "max-w-[280px]")}>
                      <span className="block font-semibold text-[#0a0a0a] dark:text-foreground">
                        {post.body.slice(0, 90) || "(media only)"}
                        {post.body.length > 90 ? "…" : ""}
                      </span>
                      {post.mediaType && <span className="block text-xs text-[#71717a]">{post.mediaType === "image" ? "Photo" : "Video"}</span>}
                    </td>
                    <td className={cn(TD, "whitespace-nowrap text-[#71717a]")}>{when(post.scheduledAt)}</td>
                    <td className={TD}>
                      <StatusBadge tone={STATUS_TONE[post.status] || "gray"}>{post.status}</StatusBadge>
                    </td>
                    <td className={TD}>
                      <div className="flex flex-col gap-1 text-xs">
                        {post.platforms.map((platform) => {
                          const result = post.results[platform];
                          const label = `${LABEL[platform]}: ${result?.status || (post.status === "cancelled" ? "cancelled" : "waiting")}`;
                          return result?.url ? (
                            <a key={platform} href={result.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-medium text-[#2563eb] hover:underline">
                              {label} <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span key={platform} className={result?.status === "failed" ? "text-red-600" : "text-[#71717a]"} title={result?.error}>
                              {label}
                              {result?.error ? ` — ${result.error}` : ""}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className={cn(TD, "text-right")}>
                      {post.status === "queued" && (
                        <Button size="sm" variant="outline" disabled={busy === post.id} onClick={() => cancel(post.id)}>
                          Cancel
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Stats per post ---------------- */

function PostStats({ accounts }: { accounts: AccountCard[] }) {
  const withPosts = accounts.filter((card) => card.connected);
  const [platform, setPlatform] = useState<SocialPlatform | "">("");
  const current = withPosts.find((card) => card.platform === platform) || withPosts[0];
  if (!current) return null;
  const hasSaves = current.posts.some((p) => p.saves !== undefined);
  const hasReach = current.posts.some((p) => p.reach !== undefined);
  const hasViews = current.posts.some((p) => p.views !== undefined);
  const numCols = [hasViews && "Views", hasReach && "Reach", current.platform === "facebook" ? "Reactions" : "Likes", "Comments", "Shares", hasSaves && "Saves"].filter(Boolean) as string[];

  return (
    <section className="mt-8 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#0a0a0a] dark:text-foreground">How each post did</h2>
          <p className="mt-1 text-sm font-medium text-[#71717a]">Latest posts on each account.</p>
        </div>
        <Segmented value={current.platform} onChange={setPlatform} options={withPosts.map((c) => ({ value: c.platform, label: `${c.label} · ${c.posts.length}` }))} />
      </div>
      <div className="mt-4">
        {current.posts.length === 0 ? (
          <DashedEmpty icon={Share2}>{current.error || "No posts found."}</DashedEmpty>
        ) : (
          <div className="no-scrollbar overflow-x-auto rounded-[15px] ring-1 ring-black/[0.06] dark:ring-white/10">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="bg-[#fafafa] text-left text-xs text-[#71717a] dark:bg-white/[0.03]">
                  <th className={TH}>Post</th>
                  <th className={TH}>Date</th>
                  {numCols.map((h) => (
                    <th key={h} className={cn(TH, "text-right")}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] dark:divide-white/10">
                {current.posts.map((post) => (
                  <tr key={post.id}>
                    <td className={cn(TD, "max-w-[320px]")}>
                      <a href={post.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 hover:text-[#2563eb]">
                        {post.thumbnail && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={post.thumbnail} alt="" className="h-10 w-10 shrink-0 rounded-[8px] object-cover" />
                        )}
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">
                            {post.text.slice(0, 80) || "(no caption)"}
                            {post.text.length > 80 ? "…" : ""}
                          </span>
                          {post.type && <span className="block text-xs text-[#71717a]">{post.type}</span>}
                        </span>
                      </a>
                    </td>
                    <td className={cn(TD, "whitespace-nowrap text-[#71717a]")}>{new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                    {hasViews && <td className={cn(TD, "text-right tabular-nums")}>{count(post.views)}</td>}
                    {hasReach && <td className={cn(TD, "text-right tabular-nums")}>{count(post.reach)}</td>}
                    <td className={cn(TD, "text-right tabular-nums")}>{count(post.likes)}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{count(post.comments)}</td>
                    <td className={cn(TD, "text-right tabular-nums")}>{count(post.shares)}</td>
                    {hasSaves && <td className={cn(TD, "text-right tabular-nums")}>{count(post.saves)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------------- Page ---------------- */

export default function SocialTab() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, startLoading] = useTransition();
  const [ytOpen, setYtOpen] = useState(false);

  const load = useCallback(() => {
    startLoading(async () => setDashboard(await getSocialDashboard()));
  }, []);

  useEffect(() => {
    load();
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("social_connected");
    const error = params.get("social_error");
    if (connected) toast.success(`${LABEL[connected as SocialPlatform] || connected} connected.`);
    if (error) toast.error(error);
    if (connected || error) {
      params.delete("social_connected");
      params.delete("social_error");
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
    }
  }, [load]);

  const accounts = useMemo(() => (dashboard?.ok ? dashboard.accounts : []), [dashboard]);
  const totalFollowers = accounts.reduce((sum, card) => sum + (card.followers || 0), 0);
  const connected = accounts.filter((card) => card.connected).length;
  const posts = dashboard?.ok ? dashboard.posts : [];
  const queued = posts.filter((p) => p.status === "queued" || p.status === "scheduled").length;
  const nextUp = posts.filter((p) => p.status === "queued" || p.status === "scheduled").sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))[0];

  return (
    <div className="relative space-y-4 pb-6">
      <Glow />
      <DashHeader
        title="Social"
        subtitle="Post, schedule and track every account from one place."
        actions={
          <>
            <DateChip />
            <Button variant="outline" size="icon" onClick={load} disabled={loading} aria-label="Refresh" className="h-10 w-10 rounded-[10px]">
              <RotateCw className={cn(loading && "animate-spin")} />
            </Button>
          </>
        }
      />

      {!dashboard && (
        <div className="grid gap-6 pt-2 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="space-y-3">
            <Skeleton className="h-[112px] rounded-[15px]" />
            <Skeleton className="h-[112px] rounded-[15px]" />
          </div>
          <Skeleton className="h-[280px] rounded-[15px]" />
        </div>
      )}
      {dashboard && !dashboard.ok && <div className="rounded-[15px] border border-red-200 bg-red-50 p-4 text-sm text-red-700">{dashboard.error}</div>}

      {dashboard?.ok && (
        <div className="gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <div className="grid gap-6 pt-2 lg:grid-cols-[240px_minmax(0,1fr)] xl:gap-10">
              <div className="grid content-start gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <FeatureCard variant="blue" label="Followers in total" value={count(totalFollowers)} icon={Users} footLeft="Across connected accounts" />
                <FeatureCard variant="teal" label="Accounts connected" value={`${connected}/${accounts.length}`} icon={Share2} footLeft={connected === accounts.length ? "All set" : `${accounts.length - connected} still off`} />
                <FeatureCard variant="amber" label="Waiting to post" value={String(queued)} icon={CalendarClock} footLeft={nextUp ? `Next ${when(nextUp.scheduledAt)}` : "Nothing scheduled"} />
              </div>
              <Accounts accounts={accounts} onChanged={load} onUploadVideo={() => setYtOpen(true)} />
            </div>
            <Queue posts={posts} schedulerReady={dashboard.schedulerReady} onChanged={load} />
            <PostStats accounts={accounts} />
          </div>
          <Composer accounts={accounts} onPosted={load} />
        </div>
      )}

      <YoutubeUpload open={ytOpen} onOpenChange={setYtOpen} onDone={load} />
    </div>
  );
}
