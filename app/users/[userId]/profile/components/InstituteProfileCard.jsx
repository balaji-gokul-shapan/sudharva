"use client";

import { Buildings } from "@phosphor-icons/react";
import { useLoginUserMetadata } from "../../data/registerInfo";

export default function InstituteProfileCard() {
  const metadata = useLoginUserMetadata();

  if (!metadata?.is_institute_user) return null;

  const institute = metadata.institute;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 size-32 rounded-full bg-primary/10 blur-2xl"
      />
      <div className="relative flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          <Buildings size={22} weight="duotone" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            Institute member
          </p>
          <div className="mt-1 flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-lg font-bold text-foreground sm:text-xl">
              {institute?.institute_name || "Institute registration"}
            </h2>
            <span
              className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
                metadata.payment_completed
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-warning/30 bg-warning/10 text-warning"
              }`}
            >
              {metadata.payment_completed
                ? "Payment completed"
                : "Payment pending"}
            </span>
          </div>
          {/* <div className="mt-3 grid gap-2 text-sm text-ink-soft sm:grid-cols-2">
            <p>
              <span className="font-semibold text-foreground">ID:</span>{" "}
              {institute?.institute_id ?? "Not available"}
            </p>
            <p className="break-all">
              <span className="font-semibold text-foreground">UUID:</span>{" "}
              {institute?.institute_uuid ?? "Not available"}
            </p>
          </div> */}
          {metadata.promocode_discount_message ? (
            <p className="mt-3 rounded-lg bg-background/70 px-3 py-2 text-xs text-ink-soft">
              {metadata.promocode_discount_message}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
