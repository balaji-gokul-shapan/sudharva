import Link from "next/link";
import {
  Calendar01Icon,
  CheckListIcon,
  Flag01Icon,
  Rocket01Icon,
} from "@animateicons/react/huge";
import RaceCountdown from "../components/RaceCountdown";
import EventRegistrationTabs from "./EventRegistrationTabs";

const MISSING = "Not available";

const pick = (...values) => {
  for (const value of values) {
    if (value === undefined || value === null) continue;
    if (typeof value === "object") continue;
    const text = String(value).trim();
    if (text) return text;
  }
  return "";
};

const getStatusTone = (status) => {
  const normalized = String(status || "").toLowerCase();
  console.log(normalized, "normalized");

  if (
    normalized.includes("confirm") ||
    normalized.includes("success") ||
    normalized.includes("completed")
  ) {
    return "border-success/30 bg-success/10 text-success";
  }
  if (normalized.includes("pending") || normalized.includes("hold")) {
    return "border-warning/30 bg-warning/10 text-warning";
  }
  return "border-primary/20 bg-primary/5 text-primary";
};

const formatStatus = (status) => {
  const raw = String(status || "Pending").trim();
  if (!raw) return "Pending";
  return raw
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const EventDetail = ({ icon, label, value, action }) => (
  <article className="rounded-2xl border border-border/70 bg-background/80 p-4 shadow-sm transition-colors hover:border-accent/30 sm:p-5">
    <div className="flex items-start gap-3">
      <span className="mt-0.5 rounded-xl border border-accent/10 bg-accent/5 p-2.5 text-accent">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-accent">
          {label}
        </p>
        <p className="mt-1 break-words font-semibold text-foreground">
          {value}
        </p>
        {action}
      </div>
    </div>
  </article>
);

export default function EventRegistrationModule({
  userId = "",
  registration = null,
  children,
}) {
  const encodedUserId = encodeURIComponent(userId);

  if (!registration) {
    return (
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-border bg-card p-6 text-card-foreground shadow-xl shadow-primary/10 sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 -z-10 size-64 rounded-full border border-dashed border-primary/15"
        />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
            <Calendar01Icon size={14} />
            Runner event pass
          </span>
          <h1 className="mt-5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Your next starting line is waiting.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
            We could not find a completed event registration in this session.
            Continue your registration or review your runner profile to get
            ready for race day.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={userId ? `/users/${encodedUserId}` : "/users"}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:brightness-105"
            >
              Go to dashboard <Rocket01Icon size={16} />
            </Link>
            <Link
              href={userId ? `/users/${encodedUserId}/profile` : "/users"}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:border-accent/40 hover:bg-accent/5"
            >
              Review profile
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const details = registration?.runner?.details || {};
  const eventName =
    pick(
      registration?.event_name,
      registration?.event?.name,
      registration?.event,
      registration?.event_title,
    ) || MISSING;
  const category =
    pick(
      registration?.category?.name,
      registration?.category,
      registration?.category_name,
      registration?.event_category,
    ) || MISSING;
  const tshirtSize =
    pick(
      registration?.tshirt_size_name,
      registration?.tshirt_size_label,
      registration?.tshirt_size?.name,
      registration?.tshirt_size,
      registration?.runner?.details?.tshirt_size,
      registration?.runner?.details?.tshirt_size_name,
      registration?.tshirt_size_id,
    ) || MISSING;

  const place =
    pick(
      registration?.venue,
      registration?.location,
      registration?.event_location,
      [
        details?.resident_city,
        details?.resident_district,
        details?.resident_state,
      ]
        .filter(Boolean)
        .join(", "),
    ) || MISSING;

  const participantReference =
    pick(
      registration?.participant_reference,
      registration?.participantReference,
      registration?.reference,
    ) || MISSING;

  const status = formatStatus(
    pick(
      registration?.registration_status,
      registration?.status,
      registration?.payment_status,
    ) || "Pending",
  );
  const hasRegistration = Boolean(registration);
  const paymentStatus = pick(
    registration?.status,
    registration?.registration_status,
    registration?.payment_status,
    registration?.paymentStatus,
  )
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  const isPendingPayment =
    hasRegistration && paymentStatus === "pending_payment";
  const isPaymentCompleted = hasRegistration && !isPendingPayment;

  return (
    <EventRegistrationTabs>
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-border bg-card p-5 text-card-foreground shadow-2xl shadow-accent/10 sm:p-8 lg:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 -z-10 size-80 rounded-full border border-primary/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 -z-10 size-56 rounded-full border border-dashed border-primary/10"
        />
        <div
          className="pointer-events-none absolute -bottom-28 left-1/4 -z-10 size-72 rounded-full bg-primary/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
              <Rocket01Icon size={14} />
              Your race pass
            </span>
            <span
              className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] ${getStatusTone(status)}`}
            >
              {status}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(340px,1.1fr)] lg:items-center lg:gap-8">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
                Sudharva Marathon · 2027
              </p>
              <h1 className="mt-3 break-words font-serif text-3xl font-bold tracking-tight text-primary sm:text-4xl lg:text-5xl">
                {eventName}
              </h1>
              <p className="mt-3 text-sm text-ink-soft">
                Your race snapshot, registration details, and everything you
                need before race day.
              </p>

              <div className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
                <span className="rounded-xl bg-primary/10 p-2 text-primary">
                  <CheckListIcon size={19} />
                </span>
                <span>
                  <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                    Your category
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-foreground">
                    {category}
                  </span>
                </span>
              </div>
            </div>

            {/* <RaceCountdown /> */}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              Registration details
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground">
              Your event essentials
            </h2>
          </div>
          <span className="hidden text-xs font-medium text-ink-soft sm:block">
            Keep these handy on race day
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <EventDetail
            icon={<Calendar01Icon size={18} />}
            label="Race day"
            value="Sunday, 24 January 2027"
          />
          <EventDetail
            icon={<CheckListIcon size={18} />}
            label="Category"
            value={category}
          />
          <EventDetail
            icon={<Flag01Icon size={18} />}
            label="Venue"
            value={place}
            action={
              <Link
                href="https://www.google.com/maps/place/ajeya+Stadium,/data=!4m2!3m1!1s0x3a52627fc6dca50d:0xad76da86c69d66ca?sa=X&ved=1t:242&ictx=111"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                View on map <Flag01Icon size={13} />
              </Link>
            }
          />
          <EventDetail
            icon={<CheckListIcon size={18} />}
            label="T-shirt size"
            value={tshirtSize}
          />
        </div>

        {isPaymentCompleted && participantReference !== MISSING ? (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-dashed border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-2 text-ink-soft">
              <Rocket01Icon size={17} />
              <p className="text-[10px] font-bold uppercase tracking-[0.15em]">
                Participant reference
              </p>
            </div>
            <p className="break-all font-mono text-sm font-bold tracking-wide text-primary">
              {participantReference}
            </p>
          </div>
        ) : null}
      </section>
      {children}
    </EventRegistrationTabs>
  );
}
