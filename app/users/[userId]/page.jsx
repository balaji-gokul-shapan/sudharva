import Link from "next/link";
import {
  ArrowUpRight01Icon,
  Calendar01Icon,
  CheckListIcon,
  Clock01Icon,
  Flag01Icon,
  Target01Icon,
} from "@animateicons/react/huge";
import RunnerRegistrationCard from "./RunnerRegistrationCard";
import RegistrationStepper from "./components/RegistrationStepper";
import RaceCountdown from "./components/RaceCountdown";
import { getUserRegistrationServer } from "@/lib/server/getUserRegistration";
import PendingPaymentPanel from "./components/PendingPaymentPanel";
import { isRegistrationRecord } from "@/lib/users/registrationPayload";
import { getUserData } from "./data/userData";

export const instant = false;

const hasMeaningfulRegistration = (entry) => {
  if (!isRegistrationRecord(entry)) return false;

  const hasReference = Boolean(
    entry?.registration_id ||
      entry?.id ||
      entry?.participant_reference ||
      entry?.participantReference ||
      entry?.reference,
  );
  const hasRunner = Boolean(
    entry?.runner &&
      typeof entry.runner === "object" &&
      Object.keys(entry.runner).length > 0,
  );
  const hasEventMeta = Boolean(
    entry?.event ||
      entry?.event_name ||
      entry?.category ||
      entry?.category_name ||
      entry?.runner_category_id,
  );

  return hasReference || hasRunner || hasEventMeta;
};

const hasRegistrationData = (registration) => {
  if (Array.isArray(registration)) {
    return registration.some((entry) => hasMeaningfulRegistration(entry));
  }

  return hasMeaningfulRegistration(registration);
};

const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");

const getPrimaryRegistrationRecord = (payload) => {
  if (!payload) return null;

  const mergeParentRunner = (record, parentRunner) => {
    if (!record || typeof record !== "object") return null;

    const resolvedRunner =
      (record.runner && typeof record.runner === "object" ? record.runner : null) ||
      (parentRunner && typeof parentRunner === "object" ? parentRunner : null);

    if (!resolvedRunner) return record;

    const runnerProfile =
      resolvedRunner.profile && typeof resolvedRunner.profile === "object"
        ? resolvedRunner.profile
        : {};
    const runnerAddress =
      resolvedRunner.address && typeof resolvedRunner.address === "object"
        ? resolvedRunner.address
        : {};
    const runnerEmergency =
      resolvedRunner.emergency_contact &&
      typeof resolvedRunner.emergency_contact === "object"
        ? resolvedRunner.emergency_contact
        : {};

    const normalizedRunnerDetails =
      resolvedRunner.details && typeof resolvedRunner.details === "object"
        ? resolvedRunner.details
        : {
            ...runnerProfile,
            resident_address_line1: runnerAddress.line1,
            resident_address_line2: runnerAddress.line2,
            resident_city: runnerAddress.city,
            resident_state: runnerAddress.state,
            resident_taulk: runnerAddress.taulk,
            resident_district: runnerAddress.district,
            resident_pincode: runnerAddress.pincode,
            emergency_contact_name: runnerEmergency.name,
            emergency_contact_relationship: runnerEmergency.relationship,
            emergency_contact_mobile: runnerEmergency.mobile_number,
            emergency_contact_mobile_number: runnerEmergency.mobile_number,
          };

    return {
      ...record,
      runner: {
        ...resolvedRunner,
        details: normalizedRunnerDetails,
      },
    };
  };

  if (Array.isArray(payload)) {
    return mergeParentRunner(payload[0] || null, null);
  }

  if (Array.isArray(payload?.registrations)) {
    return mergeParentRunner(payload.registrations[0] || null, payload?.runner);
  }

  if (Array.isArray(payload?.data?.registrations)) {
    return mergeParentRunner(
      payload.data.registrations[0] || null,
      payload?.data?.runner || payload?.runner,
    );
  }

  return mergeParentRunner(payload, payload?.runner);
};

const stats = [
  {
    label: "Total Registrations",
    value: "02",
    detail: "Marathon entries",
    icon: Target01Icon,
  },
  {
    label: "Upcoming Events",
    value: "01",
    detail: "Your next race",
    icon: Calendar01Icon,
  },
  {
    label: "Completed Orders",
    value: "02",
    detail: "Payment confirmed",
    icon: CheckListIcon,
  },
];

export default async function UserDashboard({ params }) {
  const { userId } = await params;
  const encodedUserId = userId ? encodeURIComponent(userId) : "";
  const registrationPayload = await getUserRegistrationServer(userId, {
    redirectPath: `/users/${encodeURIComponent(String(userId || ""))}`,
  });
  const registration = getPrimaryRegistrationRecord(registrationPayload);
  
  const hasRegistration = hasRegistrationData(registration);
  const normalizedPaymentStatus = normalizeStatus(
    registration?.payment_status ||
      registration?.registration_status ||
      registration?.status ||
      registration?.paymentStatus,
  );
  const isPendingPayment =
    hasRegistration && normalizedPaymentStatus === "pending_payment";
  const isPaymentCompleted = !isPendingPayment;

  if (!hasRegistration) {
    return <RegistrationStepper />;
  }

  const showPaymentStepper = isPendingPayment;
  const raceStatusLabel = showPaymentStepper ? "Payment pending" : "Confirmed";
  const raceStatusTone = showPaymentStepper
    ? "bg-warning/12 text-warning"
    : "bg-success/12 text-success";

  const getData = getUserData(userId, registration);
  const userData = {
    name: getData.fullName,
    email: getData.email,
    registrationId: getData.registrationId,
    eventName: getData.eventName,
    distance: getData.category,
    location: `${getData.city}, ${getData.state}`,
    status: getData.registrationStatus,
  };

  const user = userData;

  return (
    <>
      <div className="space-y-8">
        <section className="relative isolate overflow-hidden rounded-[2rem] border border-border bg-card p-5 text-card-foreground shadow-2xl shadow-primary/50 sm:p-8 lg:p-10">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent via-primary to-success" aria-hidden="true" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 -z-10 size-96 rounded-full border border-primary/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-20 -z-10 size-72 rounded-full border border-dashed border-accent/10"
          />
          <div className="pointer-events-none absolute -bottom-28 left-1/4 -z-10 size-72 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />

          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(340px,0.95fr)] lg:items-center lg:gap-10">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
                <span className="size-1.5 rounded-full bg-success" />
                Sudharva Marathon · Runner portal
              </p>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                Welcome back,
                <span className="mt-1 block font-serif font-medium text-accent">
                  {user.name}
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-ink-soft sm:text-base">
                Your marathon journey, registrations, payments, and race updates -
                all in one place.
              </p>

              <Link
                href={encodedUserId ? `/users/${encodedUserId}/events` : "/users"}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                View My Events <ArrowUpRight01Icon size={18} />
              </Link>
            </div>

            <RaceCountdown />
          </div>
        </section>

        {/* <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, detail, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-border bg-card p-5 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-ink-soft">{label}</p>
                <p className="mt-3 text-3xl font-bold">{value}</p>
                <p className="mt-2 text-xs text-ink-soft">{detail}</p>
              </div>

              <div className="rounded-xl bg-accent/10 p-3 text-accent">
                <Icon size={22} />
              </div>
            </div>
          </div>
        ))}
      </section> */}

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.8fr)]">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-accent/5 blur-2xl" aria-hidden="true" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                  Your race briefing
                </p>
                <h2 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
                  {user.eventName || "Sudharva Marathon 2027"}
                </h2>
              </div>

              <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${raceStatusTone}`}>
                {raceStatusLabel}
              </span>
            </div>

            <div className="relative mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-2xl border border-accent/15 bg-accent/5 p-4">
                <div className="flex items-center justify-between">
                  <Calendar01Icon className="text-accent" size={20} />
                  <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-accent">
                    Race day
                  </span>
                </div>
                <p className="mt-4 font-serif text-3xl font-bold tracking-tight">
                  24 <span className="text-xl text-accent">JAN</span>
                </p>
                <p className="mt-1 text-xs font-medium text-ink-soft">
                  Sunday · 2027
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/50 p-4">
                <Target01Icon className="text-primary" size={20} />
                <p className="mt-4 text-xs font-medium text-ink-soft">
                  Race category
                </p>
                <p className="mt-1 font-semibold">
                  {user.distance || "Marathon"}
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-muted/50 p-4 sm:col-span-2 xl:col-span-1">
                <Flag01Icon className="text-primary" size={20} />
                <p className="mt-4 text-xs font-medium text-ink-soft">Venue</p>
                <p className="mt-1 font-semibold">
                  Ajeya Stadium, Avadi
                </p>
                <Link
                  target="_blank"
                  rel="noopener noreferrer"
                  href="https://www.google.com/maps/place/ajeya+stadium/data=!4m2!3m1!1s0x3a52627fc6dca50d:0xad76da86c69d66ca?sa=X&ved=1t:242&ictx=111"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  Open venue map <ArrowUpRight01Icon size={14} />
                </Link>
              </div>
            </div>

            {showPaymentStepper ? (
              <div className="mt-5">
                <PendingPaymentPanel
                  registration={registration}
                  userId={userId}
                />
              </div>
            ) : null}

            <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5">
              {/* <div>
              <p className="text-xs text-ink-soft">Registration ID</p>
              <p className="mt-1 font-semibold">{user.registrationId}</p>
            </div> */}

              <Link
                href={
                  encodedUserId ? `/users/${encodedUserId}/events` : "/users"
                }
                className="text-sm font-semibold text-accent hover:text-accent/80"
              >
                View details →
              </Link>
            </div>
          </div>

          <div className="space-y-6">
            {!showPaymentStepper && (

            <RunnerRegistrationCard />
            )}

            <div className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                    Your journey
                  </p>
                  <h2 className="mt-1 text-lg font-bold">Recent Activity</h2>
                </div>
                <span className="rounded-xl bg-primary/5 p-2 text-primary">
                  <Clock01Icon size={19} />
                </span>
              </div>

              <div className="mt-6 space-y-5">
                <div className="flex gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/12 text-success">
                    <CheckListIcon size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      Registration confirmed
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      Your marathon entry is confirmed.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                    <Clock01Icon size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Race preparation</p>
                    <p className="mt-1 text-xs text-ink-soft">
                      Check your event updates before race day.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                      isPaymentCompleted
                        ? "bg-success/12 text-success"
                        : "bg-warning/12 text-warning"
                    }`}
                  >
                    {isPaymentCompleted ? (
                      <CheckListIcon size={20} />
                    ) : (
                      <Clock01Icon size={20} />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      {isPaymentCompleted
                        ? "Payment completed"
                        : "Pending payment"}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {isPaymentCompleted
                        ? "Your payment is complete and your entry is secured."
                        : "Complete your payment to finish registration."}
                    </p>
                  </div>
                </div>
              </div>

              <Link
                href={
                  encodedUserId ? `/users/${encodedUserId}/timeline` : "/users"
                }
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-accent"
              >
                Full activity timeline <ArrowUpRight01Icon size={17} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
