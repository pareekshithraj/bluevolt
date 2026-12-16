"use client";

import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PortalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[14px] bg-amber-50 text-amber-600 dark:bg-amber-500/10">
          <TriangleAlert className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-semibold">This page couldn&apos;t load</h1>
        <p className="mt-1 text-sm text-muted-foreground">Usually a brief connection issue. Try again in a moment.</p>
        <Button className="mt-5" onClick={reset}>
          <RefreshCw /> Try again
        </Button>
      </div>
    </div>
  );
}
