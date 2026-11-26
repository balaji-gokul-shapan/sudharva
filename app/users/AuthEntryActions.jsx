"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, SignIn } from "@phosphor-icons/react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { resetClientSessionData } from "@/lib/resetClientSession";
import { selectLoginUserMetadata } from "@/store/slices/users/userLoginSlice";

export default function AuthEntryActions() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const metadata = useAppSelector(selectLoginUserMetadata);
  const [isNavigating, setIsNavigating] = useState(false);
  const dashboardPath = metadata?.auth_user_id
    ? `/users/${encodeURIComponent(String(metadata.auth_user_id))}`
    : null;
console.log(metadata,"metadata");

  const handleFreshStartNavigation = async (path) => {
    if (isNavigating) return;

    setIsNavigating(true);
    try {
      await resetClientSessionData(dispatch);
    } catch {
      // Even if reset fails partially, continue navigation.
    } finally {
      router.push(path);
      setIsNavigating(false);
    }
  };

  return (
    <div className="mt-7 flex flex-col items-center justify-center gap-3">
      {dashboardPath ? (
        <>
          <span className="rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-primary">
            {metadata.is_institute_user ? "Institute member" : "Individual runner"}
          </span>
          <button
            type="button"
            onClick={() => router.push(dashboardPath)}
            disabled={isNavigating}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-primary/40"
          >
            Continue to dashboard
            <ArrowRight size={16} weight="bold" />
          </button>
          {metadata.institute?.institute_name ? (
            <p className="text-sm text-ink-soft">
              {metadata.institute.institute_name}
            </p>
          ) : null}
        </>
      ) : null}

      <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
        <button
        type="button"
        onClick={() => handleFreshStartNavigation("/login")}
        disabled={isNavigating || Boolean(dashboardPath)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-foreground transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-accent/40 disabled:hidden"
      >
        <SignIn size={18} weight="bold" />
        Continue to login
      </button>

        <button
        type="button"
        onClick={() => handleFreshStartNavigation("/register")}
        disabled={isNavigating || Boolean(dashboardPath)}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition hover:border-accent/50 hover:bg-accent/5 focus-visible:outline-none focus-visible:ring-accent/30 disabled:hidden"
      >
          Create account
          <ArrowRight size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
}