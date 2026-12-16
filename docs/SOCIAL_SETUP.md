# Social & Ads setup (employee portal)

The **Ads & Leads** and **Social** tabs are visible only to emails in
`ADS_DASHBOARD_EMAILS`. All tokens stay on the server; LinkedIn, X and YouTube
tokens are stored encrypted in the database (key derived from `AUTH_SECRET`).

Add every variable below in **Vercel → Project → Settings → Environment
Variables**, then redeploy.

## 1. Meta: Facebook, Instagram and ads (one token)

1. Instagram must be a **professional** account linked to the Facebook Page
   (Instagram app → Settings → Account type; then Page settings → Linked accounts).
2. business.facebook.com → **Settings → Users → System users** → Add (role: Admin).
3. **Assign assets** to that system user: the Facebook Page (full control),
   the Instagram account, and the ad account *Schools24 Ads* (manage campaigns).
4. **Generate new token** → choose your app → expiry *Never* → tick:
   `ads_read, ads_management, business_management, pages_show_list,
   pages_read_engagement, pages_manage_posts, read_insights, instagram_basic,
   instagram_content_publish, instagram_manage_insights`.
5. Set `META_ACCESS_TOKEN` and `META_AD_ACCOUNT_IDS=act_988633310742293`.
   If the token sees several Pages, set `META_PAGE_ID` to the one to post to.

## 2. LinkedIn company page

1. linkedin.com/developers → Create app → link it to the company page.
2. Products → request **Community Management API** (LinkedIn reviews this;
   it can take days). Until approved, Connect will fail with a scope error.
3. Auth → Authorized redirect URL:
   `https://<your-site>/api/social/oauth/linkedin/callback`
4. Set `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`. Click **Connect** in the
   Social tab. LinkedIn logins last 60 days; the card says when to Reconnect.

## 3. X

1. developer.x.com → a project + app. Posting needs a paid plan (Basic).
2. User authentication settings: OAuth 2.0, type *Web app (confidential client)*,
   permissions *Read and write*, callback
   `https://<your-site>/api/social/oauth/x/callback`.
3. Set `X_CLIENT_ID`, `X_CLIENT_SECRET`, then **Connect**.

## 4. YouTube

1. console.cloud.google.com → new project → enable **YouTube Data API v3**.
2. OAuth consent screen (External) → add yourself as a test user.
3. Credentials → OAuth client ID → *Web application*, redirect URI
   `https://<your-site>/api/social/oauth/youtube/callback`, and add your site to
   *Authorized JavaScript origins* (the browser uploads videos directly).
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, then **Connect**.
5. **Important:** Google locks videos uploaded by an *unverified* API project to
   **private**. Submit the project for the YouTube API audit (free) to upload
   public videos; until then, change visibility in YouTube Studio.

## 5. Scheduled posts

Facebook and YouTube schedule natively. Instagram, LinkedIn and X posts wait in
the queue and are published by `GET /api/social/cron`.

1. Set `CRON_SECRET` to a long random string.
2. Call the endpoint every 5 minutes with header
   `Authorization: Bearer <CRON_SECRET>`:
   - **Vercel Pro:** add to `vercel.json`:
     `"crons": [{ "path": "/api/social/cron", "schedule": "*/5 * * * *" }]`
     (Vercel sends the header automatically).
   - **Vercel Hobby:** crons run at most daily, so use a free external pinger
     (e.g. cron-job.org) with that header.
3. Opening the Social tab also publishes anything overdue.

## Limits

- Photos: JPG/PNG up to 4 MB (Instagram: JPG only). Uploaded photos are served
  from `/api/social/media/<random id>` because the platforms fetch them by URL.
- Videos for Facebook/Instagram Reels: paste a public `.mp4` link.
  LinkedIn and X: text, link or photo only for now.
- Ads control: pause/resume campaigns and change daily budgets (campaign budget).
