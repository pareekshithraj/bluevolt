"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { AlertTriangle, CalendarClock, CheckCircle2, ExternalLink, ImagePlus, Link2, RotateCw, Send, Upload, X as XIcon } from "lucide-react";
import { cancelSocialPost, createSocialPost, disconnectSocial, getSocialDashboard, startYoutubeVideoUpload } from "@/app/actions/social";
import type { AccountCard } from "@/app/actions/social";
import type { SocialPlatform, SocialPostRecord } from "@/lib/social/store";
import base from "./AdsTab.module.css";
import css from "./SocialTab.module.css";

type Dashboard = Awaited<ReturnType<typeof getSocialDashboard>>;

const LABEL: Record<SocialPlatform, string> = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", x: "X", youtube: "YouTube" };
const OAUTH = new Set<SocialPlatform>(["linkedin", "x", "youtube"]);
const SETUP: Record<SocialPlatform, string> = {
  facebook: "Set META_ACCESS_TOKEN (Meta system user with page permissions).",
  instagram: "Uses the same Meta token. The Instagram account must be a professional account linked to the Facebook Page.",
  linkedin: "Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET from a LinkedIn developer app with Community Management API access.",
  x: "Set X_CLIENT_ID and X_CLIENT_SECRET from an X developer app (OAuth 2.0, read and write).",
  youtube: "Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET from a Google Cloud OAuth client with the YouTube Data API enabled.",
};

function count(value: number | undefined) {
  return value === undefined ? "–" : new Intl.NumberFormat("en-IN", { notation: value >= 100000 ? "compact" : "standard" }).format(value);
}
function when(iso: string) {
  return new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}
function xLength(text: string) {
  return text.replace(/https?:\/\/\S+/g, "x".repeat(23)).length;
}

/* ---------------- Account cards ---------------- */

function AccountCards({ accounts, onChanged }: { accounts: AccountCard[]; onChanged: () => void }) {
  const [busy, setBusy] = useState<string>("");
  const [confirming, setConfirming] = useState<string>("");

  const disconnect = async (platform: SocialPlatform) => {
    setBusy(platform);
    await disconnectSocial(platform);
    setBusy("");
    setConfirming("");
    onChanged();
  };

  return (
    <div className={css.accountGrid}>
      {accounts.map((card) => (
        <div key={card.platform} className={`${css.account} ${card.connected ? "" : css.accountOff}`}>
          <div className={css.accountTop}>
            <span className={`${css.dot} ${css[card.platform]}`} aria-hidden />
            <strong>{card.label}</strong>
            {card.connected && !card.error && <CheckCircle2 size={14} className={css.ok} aria-label="Connected" />}
          </div>
          {card.connected ? (
            <>
              <span className={css.accountName}>{card.account}</span>
              <span className={css.followers}>{count(card.followers)}</span>
              <span className={base.cellSub}>{card.platform === "youtube" ? "subscribers" : "followers"}</span>
            </>
          ) : (
            <span className={base.cellSub}>{card.configured ? "Not connected" : "Needs setup"}</span>
          )}
          {card.error && <span className={css.cardError}>{card.error}</span>}
          {OAUTH.has(card.platform) && (
            <div className={css.accountActions}>
              {!card.configured ? (
                <span className={css.hint}>{SETUP[card.platform]}</span>
              ) : confirming === card.platform ? (
                <>
                  <button type="button" className={base.iconButton} disabled={busy === card.platform} onClick={() => disconnect(card.platform)}>Disconnect</button>
                  <button type="button" className={base.iconButton} onClick={() => setConfirming("")}>Keep</button>
                </>
              ) : (
                <>
                  <a className={base.iconButton} href={`/api/social/oauth/${card.platform}/start`}>{card.connected ? "Reconnect" : "Connect"}</a>
                  {card.connected && <button type="button" className={base.iconButton} onClick={() => setConfirming(card.platform)}>Disconnect</button>}
                </>
              )}
            </div>
          )}
          {!OAUTH.has(card.platform) && !card.configured && <span className={css.hint}>{SETUP[card.platform]}</span>}
        </div>
      ))}
    </div>
  );
}

/* ---------------- Composer ---------------- */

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
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTargets((current) => current.filter((platform) => postable.some((card) => card.platform === platform)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts]);

  const toggle = (platform: SocialPlatform) =>
    setTargets((current) => (current.includes(platform) ? current.filter((p) => p !== platform) : [...current, platform]));

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setNotice(null);
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/social/media", { method: "POST", body: form });
    const result = await response.json().catch(() => ({ error: "Upload failed." }));
    setUploading(false);
    if (!response.ok) {
      setNotice({ tone: "error", text: result.error || "Upload failed." });
      return;
    }
    setVideoUrl("");
    setMedia({ url: result.url, type: "image", preview: URL.createObjectURL(file) });
  };

  const useVideoLink = () => {
    if (!videoUrl.trim()) return;
    setMedia({ url: videoUrl.trim(), type: "video" });
  };

  const textForX = link ? `${body}\n\n${link}` : body;
  const xCount = xLength(textForX.trim());
  const igWithoutMedia = targets.includes("instagram") && !media;
  const xTooLong = targets.includes("x") && xCount > 280;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setNotice(null);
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
        setNotice({ tone: "error", text: result.error || "Could not post." });
        return;
      }
      const warnings = "warnings" in result && result.warnings?.length ? ` Some failed: ${result.warnings.join(" · ")}` : "";
      setNotice({ tone: warnings ? "error" : "ok", text: (result.scheduled ? `Scheduled for ${when(new Date(at).toISOString())}.` : "Posted.") + warnings });
      setBody("");
      setLink("");
      setMedia(null);
      setVideoUrl("");
      setLater(false);
      setAt("");
      onPosted();
    });
  };

  if (postable.length === 0) {
    return (
      <div className={base.panel}>
        <h3 className={base.panelTitle}>Create a post</h3>
        <p className={base.muted}>Connect at least one account above to start posting.</p>
      </div>
    );
  }

  const blocked = sending || uploading || targets.length === 0 || (!body.trim() && !media) || igWithoutMedia || xTooLong || (later && !at);

  return (
    <form className={base.panel} onSubmit={submit}>
      <div className={base.panelHead}>
        <div>
          <h3 className={base.panelTitle}>Create a post</h3>
          <span className={base.muted}>One post, sent to every account you tick.</span>
        </div>
      </div>

      <div className={css.targets}>
        {postable.map((card) => (
          <label key={card.platform} className={`${css.target} ${targets.includes(card.platform) ? css.targetOn : ""}`}>
            <input type="checkbox" checked={targets.includes(card.platform)} onChange={() => toggle(card.platform)} />
            <span className={`${css.dot} ${css[card.platform]}`} aria-hidden />
            {card.label}
            <span className={css.targetAccount}>{card.account}</span>
          </label>
        ))}
      </div>

      <textarea
        className={css.textarea}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="What do you want to say?"
        rows={5}
        maxLength={5000}
      />
      <div className={css.meta}>
        <span>{body.length} characters</span>
        {targets.includes("x") && <span className={xTooLong ? css.over : ""}>X: {xCount}/280</span>}
      </div>

      <div className={css.row}>
        <label className={css.inline}>
          <Link2 size={14} />
          <input value={link} onChange={(event) => setLink(event.target.value)} placeholder="Link (optional) — e.g. https://schools24.in" inputMode="url" />
        </label>
      </div>

      <div className={css.mediaRow}>
        {media ? (
          <div className={css.mediaChip}>
            {media.preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={media.preview} alt="" />
            ) : (
              <span className={base.cellSub}>Video: {media.url}</span>
            )}
            <button type="button" className={base.iconButton} onClick={() => setMedia(null)} aria-label="Remove media"><XIcon size={13} /></button>
          </div>
        ) : (
          <>
            <button type="button" className={base.iconButton} onClick={() => fileRef.current?.click()} disabled={uploading}>
              <ImagePlus size={14} /> {uploading ? "Uploading…" : "Add photo"}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png" hidden onChange={upload} />
            <span className={base.cellSub}>or</span>
            <input className={css.videoInput} value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="Public video link (.mp4) for Reels / Facebook" />
            <button type="button" className={base.iconButton} onClick={useVideoLink} disabled={!videoUrl.trim()}>Use video</button>
          </>
        )}
      </div>
      {igWithoutMedia && <p className={css.warn}>Instagram needs a photo or video.</p>}
      {media?.type === "image" && targets.includes("instagram") && media.url.endsWith(".png") && (
        <p className={css.warn}>Instagram only takes JPG photos. Use a JPG, or untick Instagram.</p>
      )}

      <div className={css.footer}>
        <div className={css.when}>
          <label className={css.radio}><input type="radio" checked={!later} onChange={() => setLater(false)} /> Post now</label>
          <label className={css.radio}><input type="radio" checked={later} onChange={() => setLater(true)} /> <CalendarClock size={14} /> Schedule</label>
          {later && <input type="datetime-local" className={css.dateInput} value={at} onChange={(event) => setAt(event.target.value)} />}
        </div>
        <button type="submit" className={base.primaryButton} disabled={blocked}>
          <Send size={14} /> {sending ? "Sending…" : later ? "Schedule" : `Post to ${targets.length || 0}`}
        </button>
      </div>
      {notice && <p className={notice.tone === "ok" ? css.success : base.errorText}>{notice.text}</p>}
    </form>
  );
}

/* ---------------- YouTube upload ---------------- */

function YoutubeUpload({ onDone }: { onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [privacy, setPrivacy] = useState<"public" | "unlisted" | "private">("public");
  const [at, setAt] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!file) return;
    setNotice(null);
    const start = await startYoutubeVideoUpload({
      title,
      description,
      privacy,
      publishAt: at ? new Date(at).toISOString() : undefined,
      size: file.size,
      mimeType: file.type || "video/mp4",
    });
    if (!start.success || !start.uploadUrl) {
      setNotice({ tone: "error", text: start.error || "Could not start the upload." });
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
        setNotice({ tone: "ok", text: at ? `Uploaded. It goes public on ${when(new Date(at).toISOString())}.` : "Uploaded to YouTube. It may take a few minutes to process." });
        setFile(null);
        setTitle("");
        setDescription("");
        setAt("");
        onDone();
      } else setNotice({ tone: "error", text: `YouTube rejected the upload (${xhr.status}).` });
    };
    xhr.onerror = () => {
      setProgress(null);
      setNotice({ tone: "error", text: "Upload interrupted. Check your connection and try again." });
    };
    xhr.send(file);
  };

  return (
    <form className={base.panel} onSubmit={submit}>
      <div className={base.panelHead}>
        <div>
          <h3 className={base.panelTitle}>Upload to YouTube</h3>
          <span className={base.muted}>The video goes straight from your computer to YouTube.</span>
        </div>
      </div>
      <div className={css.ytGrid}>
        <label className={base.field}><span>Video file</span><input type="file" accept="video/*" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
        <label className={base.field}><span>Title</span><input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} required /></label>
        <label className={`${base.field} ${css.span2}`}><span>Description</span><textarea className={css.textarea} rows={3} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <label className={base.field}>
          <span>Visibility</span>
          <select value={privacy} onChange={(event) => setPrivacy(event.target.value as typeof privacy)} disabled={Boolean(at)}>
            <option value="public">Public</option>
            <option value="unlisted">Unlisted</option>
            <option value="private">Private</option>
          </select>
        </label>
        <label className={base.field}><span>Publish at (optional)</span><input type="datetime-local" value={at} onChange={(event) => setAt(event.target.value)} /></label>
      </div>
      {progress !== null && (
        <div className={css.progress}><div style={{ width: `${progress}%` }} /><span>{progress}%</span></div>
      )}
      <div className={css.footer}>
        <span className={base.cellSub}>{file ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(1)} MB` : "No file chosen"}</span>
        <button type="submit" className={base.primaryButton} disabled={!file || !title.trim() || progress !== null}>
          <Upload size={14} /> {progress !== null ? "Uploading…" : at ? "Upload & schedule" : "Upload"}
        </button>
      </div>
      {notice && <p className={notice.tone === "ok" ? css.success : base.errorText}>{notice.text}</p>}
    </form>
  );
}

/* ---------------- Queue ---------------- */

const STATUS_TONE: Record<string, string> = {
  published: base.pillGood,
  scheduled: base.pillGood,
  queued: base.pillWarn,
  processing: base.pillWarn,
  publishing: base.pillWarn,
  partial: base.pillWarn,
  failed: css.pillBad,
  cancelled: base.pillMuted,
};

function Queue({ posts, schedulerReady, onChanged }: { posts: SocialPostRecord[]; schedulerReady: boolean; onChanged: () => void }) {
  const [busy, setBusy] = useState<number | null>(null);
  const waiting = posts.some((post) => post.status === "queued");

  const cancel = async (id: number) => {
    setBusy(id);
    await cancelSocialPost(id);
    setBusy(null);
    onChanged();
  };

  return (
    <div className={base.panel}>
      <div className={base.panelHead}>
        <div>
          <h3 className={base.panelTitle}>Scheduled &amp; sent</h3>
          <span className={base.muted}>Everything posted from the portal.</span>
        </div>
      </div>
      {waiting && !schedulerReady && (
        <div className={base.alert}>
          <AlertTriangle size={15} /> The scheduler isn&apos;t set up yet, so Instagram, LinkedIn and X posts only go out when this tab is open after their time. Facebook schedules on its own.
        </div>
      )}
      {posts.length === 0 ? (
        <p className={base.muted}>Nothing posted from here yet.</p>
      ) : (
        <div className={base.tableWrap}>
          <table className={base.table}>
            <thead><tr><th>Post</th><th>When</th><th>Status</th><th>Accounts</th><th /></tr></thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td className={css.postCell}>
                    <span className={base.cellTitle}>{post.body.slice(0, 90) || "(media only)"}{post.body.length > 90 ? "…" : ""}</span>
                    {post.mediaType && <span className={base.cellSub}>{post.mediaType === "image" ? "Photo" : "Video"}</span>}
                  </td>
                  <td className={base.cellSub}>{when(post.scheduledAt)}</td>
                  <td><span className={`${base.pill} ${STATUS_TONE[post.status] || base.pillMuted}`}>{post.status}</span></td>
                  <td>
                    <div className={css.resultList}>
                      {post.platforms.map((platform) => {
                        const result = post.results[platform];
                        const label = `${LABEL[platform]}: ${result?.status || (post.status === "cancelled" ? "cancelled" : "waiting")}`;
                        return result?.url ? (
                          <a key={platform} href={result.url} target="_blank" rel="noreferrer" className={css.resultLink}>{label} <ExternalLink size={11} /></a>
                        ) : (
                          <span key={platform} className={result?.status === "failed" ? css.resultBad : base.cellSub} title={result?.error}>
                            {label}{result?.error ? ` — ${result.error}` : ""}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td>
                    {post.status === "queued" && (
                      <button type="button" className={base.iconButton} disabled={busy === post.id} onClick={() => cancel(post.id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Stats per post ---------------- */

function PostStats({ accounts }: { accounts: AccountCard[] }) {
  const withPosts = accounts.filter((card) => card.connected);
  const [platform, setPlatform] = useState<SocialPlatform | "">("");
  const current = withPosts.find((card) => card.platform === platform) || withPosts[0];
  if (!current) return null;
  const hasSaves = current.posts.some((post) => post.saves !== undefined);
  const hasReach = current.posts.some((post) => post.reach !== undefined);
  const hasViews = current.posts.some((post) => post.views !== undefined);

  return (
    <div className={base.panel}>
      <div className={base.panelHead}>
        <div>
          <h3 className={base.panelTitle}>How each post did</h3>
          <span className={base.muted}>Latest posts on each account.</span>
        </div>
        <div className={base.stageRow} style={{ marginBottom: 0 }}>
          {withPosts.map((card) => (
            <button key={card.platform} type="button" className={`${base.stageChip} ${card.platform === current.platform ? base.stageChipActive : ""}`} onClick={() => setPlatform(card.platform)}>
              {card.label}<span>{card.posts.length}</span>
            </button>
          ))}
        </div>
      </div>
      {current.posts.length === 0 ? (
        <p className={base.muted}>{current.error || "No posts found."}</p>
      ) : (
        <div className={base.tableWrap}>
          <table className={base.table}>
            <thead>
              <tr>
                <th>Post</th><th>Date</th>
                {hasViews && <th className={base.num}>Views</th>}
                {hasReach && <th className={base.num}>Reach</th>}
                <th className={base.num}>{current.platform === "facebook" ? "Reactions" : "Likes"}</th>
                <th className={base.num}>Comments</th>
                <th className={base.num}>Shares</th>
                {hasSaves && <th className={base.num}>Saves</th>}
              </tr>
            </thead>
            <tbody>
              {current.posts.map((post) => (
                <tr key={post.id}>
                  <td className={css.postCell}>
                    <a href={post.url} target="_blank" rel="noreferrer" className={css.postLink}>
                      {post.thumbnail && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={post.thumbnail} alt="" className={css.thumb} />
                      )}
                      <span>
                        <span className={base.cellTitle}>{post.text.slice(0, 80) || "(no caption)"}{post.text.length > 80 ? "…" : ""}</span>
                        {post.type && <span className={base.cellSub}>{post.type}</span>}
                      </span>
                    </a>
                  </td>
                  <td className={base.cellSub}>{new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</td>
                  {hasViews && <td className={base.num}>{count(post.views)}</td>}
                  {hasReach && <td className={base.num}>{count(post.reach)}</td>}
                  <td className={base.num}>{count(post.likes)}</td>
                  <td className={base.num}>{count(post.comments)}</td>
                  <td className={base.num}>{count(post.shares)}</td>
                  {hasSaves && <td className={base.num}>{count(post.saves)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------------- Tab ---------------- */

export default function SocialTab() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, startLoading] = useTransition();
  const [banner, setBanner] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const load = useCallback(() => {
    startLoading(async () => setDashboard(await getSocialDashboard()));
  }, []);

  useEffect(() => {
    load();
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("social_connected");
    const error = params.get("social_error");
    if (connected) setBanner({ tone: "ok", text: `${LABEL[connected as SocialPlatform] || connected} connected.` });
    if (error) setBanner({ tone: "error", text: error });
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
  const youtube = accounts.find((card) => card.platform === "youtube");

  return (
    <div className={base.root}>
      <div className={base.header}>
        <div>
          <h2 className={base.title}>Social</h2>
          <p className={base.muted}>
            Post, schedule and track every account from one place.
            {dashboard?.ok && ` ${connected} of ${accounts.length} accounts connected · ${count(totalFollowers)} followers in total.`}
          </p>
        </div>
        <div className={base.headerTools}>
          <button className={base.iconButton} type="button" onClick={load} disabled={loading} aria-label="Refresh">
            <RotateCw size={15} className={loading ? base.spin : ""} />
          </button>
        </div>
      </div>

      {banner && (
        <div className={banner.tone === "ok" ? css.bannerOk : base.alert}>
          {banner.tone === "ok" ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />} {banner.text}
          <button type="button" className={css.bannerClose} onClick={() => setBanner(null)} aria-label="Dismiss"><XIcon size={13} /></button>
        </div>
      )}

      {!dashboard && <div className={base.panel}><p className={base.muted}>Loading accounts…</p></div>}
      {dashboard && !dashboard.ok && <div className={base.panel}><p className={base.errorText}>{dashboard.error}</p></div>}

      {dashboard?.ok && (
        <>
          <AccountCards accounts={accounts} onChanged={load} />
          <Composer accounts={accounts} onPosted={load} />
          {youtube?.connected && <YoutubeUpload onDone={load} />}
          <Queue posts={dashboard.posts} schedulerReady={dashboard.schedulerReady} onChanged={load} />
          <PostStats accounts={accounts} />
        </>
      )}
    </div>
  );
}
