import Link from "next/link";
import { ClockCounterClockwise } from "@phosphor-icons/react/dist/ssr";
import { buildRegistrationMilestones } from "@/components/timeline/milestones";
import { RegistrationTimeline } from "@/components/timeline/RegistrationTimeline";
import { Separator } from "@/components/ui/separator";

const pick = (...values) => {
  for (const value of values) {
    if (value === undefined || value === null) continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");

const isSuccessfulPayment = (registration) => {
  const normalized = normalizeStatus(
    pick(
      registration?.registration_status,
      registration?.payment_status,
      registration?.paymentStatus,
      registration?.status,
    ),
  );
  if (!normalized) return false;
  if (/pending|fail|cancel|refund|unpaid/.test(normalized)) return false;
  return /success|confirm|complete|paid|captured|verified/.test(normalized);
};

const EventTimelineActivity = ({ user, registration }) => {
  const eventName =
    pick(
      registration?.event_name,
      registration?.event?.name,
      registration?.event,
      registration?.event_title,
    ) || "Sudharva Marathon 2027";
  const eventCategory =
    pick(
      registration?.category_name,
      registration?.event_category,
      registration?.category?.name,
      registration?.category,
    ) || "10K RUN";
  const registrationId =
    pick(
      registration?.registration_id,
      registration?.id,
      registration?.participant_reference,
      registration?.reference,
    ) || "SDH-2027-001";

  const isConfirmed =
    /confirm|verified|completed/.test(
      normalizeStatus(
        pick(
          registration?.registration_status,
          registration?.status,
          registration?.payment_status,
        ),
      ),
    ) || isSuccessfulPayment(registration);

  const eventDate = pick(
    registration?.event?.date,
    registration?.event_date,
    registration?.race_date,
  );

  const milestones = buildRegistrationMilestones(registration, eventDate);

  if (!user && !registration) {
    return (
      <div className="my-4 rounded-2xl border border-border bg-background p-4 text-sm text-ink-soft shadow-sm">
        No registration activity is available yet.
      </div>
    );
  }

  return (
    <>
      {/* Event header card */}
      <section className="rounded-3xl bg-card py-6 shadow-sm ">
        <div className="flex items-center justify-between gap-3">
          <div>
           
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              <span className="mt-2 block">{eventName}</span>
              <span className="mt-1 block text-sm font-normal leading-relaxed text-ink-soft sm:text-base">
                Every milestone brings you closer to the finish line.
              </span>
            </h1>
          </div>
          <div className="text-right space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
              Registration ID
            </p>
            <p className="mt-0.5 text-sm font-mono tabular-nums text-foreground">
              {registrationId}
            </p>
             <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              <ClockCounterClockwise size={13} weight="bold" />
              {isConfirmed ? "Confirmed" : "Active"}
            </span>
          </div>
        </div>
        <div className="mt-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-accent mb-2">
              {eventCategory}
            </span>
            {/* <Separator orientation="vertical" className="h-3 bg-border" /> */}
            {/* <span className="text-sm font-semibold text-foreground">{eventName}</span> */}
          </div>
        </div>

        <RegistrationTimeline milestones={milestones} />
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/users/${encodeURIComponent(String(user?.id || ""))}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-foreground transition hover:brightness-105"
        >
          <ClockCounterClockwise size={16} weight="fill" />
          Back to dashboard
        </Link>
        <Link
          href="/users/events"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:border-accent/50 hover:bg-accent/5"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">View my events</span>
        </Link>
      </div>
    </>
  );
};

export default EventTimelineActivity;
