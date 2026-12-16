"use client";

import { createContext, useCallback, useContext, useMemo, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { friendlyError } from "./format";
import type { ActionResult, ShellData } from "./types";

type PortalContextValue = {
  shell: ShellData;
  displayRole: (key: string | null | undefined) => string;
};

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ shell, children }: { shell: ShellData; children: ReactNode }) {
  const value = useMemo(() => {
    const labels = new Map((shell.roleDefinitions || []).map((role) => [role.key, role.label]));
    const displayRole = (key: string | null | undefined) => {
      if (!key) return "—";
      if (key === "all") return "Everyone";
      return key
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => labels.get(part) || part.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
        .join(", ");
    };
    return { shell, displayRole };
  }, [shell]);
  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside PortalProvider");
  return ctx;
}

/**
 * Runs a server action, shows a toast and refreshes the page's server data.
 * Returns true when the action succeeded.
 */
export function useRunAction() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const run = useCallback(
    async (action: () => Promise<ActionResult | undefined | void>, options: { success?: string; refresh?: boolean } = {}) => {
      try {
        const result = await action();
        if (result && result.success === false) {
          toast.error(result.error || "That didn't work. Please try again.");
          return false;
        }
        if (options.success) toast.success(options.success);
        if (options.refresh !== false) startTransition(() => router.refresh());
        return true;
      } catch (error) {
        toast.error(friendlyError(error));
        return false;
      }
    },
    [router],
  );

  return { run, pending };
}
