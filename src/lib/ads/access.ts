// Who may open the Ads & Leads tab. Owner-only by design: spend and lead
// data are not shared with other portal roles.
//
// ADS_DASHBOARD_EMAILS is a comma-separated allow-list. When it is unset we
// fall back to the portal's bootstrap owner (EMPLOYEE_BOOTSTRAP_EMAIL).
// With neither set, nobody sees the tab.

function allowList(): string[] {
  const raw = process.env.ADS_DASHBOARD_EMAILS || process.env.EMPLOYEE_BOOTSTRAP_EMAIL || "";
  return raw
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdsOwner(email: string | null | undefined): boolean {
  if (!email) return false;
  return allowList().includes(email.trim().toLowerCase());
}
