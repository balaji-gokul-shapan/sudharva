import { formatDateTime } from "./RegistrationTimeline";

/**
 * Builds the registration milestone list from a normalized registration record.
 *
 * Statuses:
 *  - completed  -> milestone has already happened (green)
 *  - pending    -> milestone is the next one awaiting action (grey)
 *  - upcoming   -> milestone is scheduled for later (grey)
 */
const normalizeStatus = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_");

const isPaidStatus = (value) => {
  const status = normalizeStatus(value);
  if (!status || /pending|unpaid|failed|cancel|refund/.test(status)) return false;
  return /paid|payment_done|success|captured|verified/.test(status);
};

const toBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  return ["true", "1", "yes", "allocated", "active", "completed"].includes(
    normalizeStatus(value),
  );
};

export const buildRegistrationMilestones = (registration, eventDate) => {
  const accountCreatedAt =
    registration?.runner?.created_at ||
    registration?.user_created_at ||
    registration?.account_created_at ||
    registration?.timestamps?.account_created_at ||
    "";
  const registeredAt =
    registration?.registered_at ||
    registration?.created_at ||
    registration?.timestamps?.registered_at ||
    "";
  const confirmedAt =
    registration?.confirmed_at ||
    registration?.payment_confirmed_at ||
    registration?.verified_at ||
    registration?.timestamps?.confirmed_at ||
    "";
  const paymentAt =
    registration?.payment_completed_timestamp ||
    registration?.payment_confirmed_at ||
    registration?.paid_at ||
    registration?.timestamps?.payment_completed_at ||
    "";
  const bibNumber =
    registration?.bib_number ||
    registration?.bib?.bib_number ||
    registration?.premium_bib_number ||
    "";
  const bibStatus =
    registration?.premium_bib_number_status ??
    registration?.bib?.premium_bib_number_status ??
    registration?.bib_number_status;
  const categoryName =
    registration?.category_name ||
    registration?.event_category ||
    registration?.category?.name ||
    "marathon";

  const paymentStatus =
    registration?.payment_status || registration?.payment?.status || "";
  const paymentCompleted =
    registration?.payment_completed === true ||
    Boolean(paymentAt) ||
    isPaidStatus(paymentStatus);
  const registrationStatus = normalizeStatus(registration?.registration_status);
  const isConfirmed =
    Boolean(confirmedAt) ||
    /confirm|verified|completed/.test(registrationStatus) ||
    paymentCompleted;
  const isBibAllocated =
    Boolean(String(bibNumber).trim()) &&
    (bibStatus === undefined || bibStatus === null || toBoolean(bibStatus));

  const milestones = [
    {
      id: "account-created",
      title: "Account Created",
      status: accountCreatedAt || registeredAt ? "completed" : "upcoming",
      date: formatDateTime(accountCreatedAt || registeredAt),
      description: "Your runner account was successfully created.",
    },
    {
      id: "registration-submitted",
      title: "Registration Submitted",
      status: registeredAt ? "completed" : "upcoming",
      date: formatDateTime(registeredAt),
      description: `Your ${categoryName} registration was submitted.`,
    },
    {
      id: "registration-confirmed",
      title: "Registration Confirmed",
      status: isConfirmed ? "completed" : "upcoming",
      date: formatDateTime(confirmedAt || (isConfirmed ? registeredAt : "")),
      description: "Your participation has been confirmed.",
    },
    {
      id: "payment-successful",
      title: "Payment Successful",
      status: paymentCompleted ? "completed" : "upcoming",
      date: formatDateTime(paymentAt),
      description: "Your registration fee was received.",
    },
    {
      id: "bib-allocated",
      title: "Bib Number Allocated",
      status: isBibAllocated ? "completed" : "upcoming",
      date: formatDateTime(
        registration?.bib?.allocated_at || registration?.bib_allocated_at || "",
      ),
      description: isBibAllocated
        ? `Your official race bib is ${bibNumber}.`
        : "Your official race bib will be assigned.",
    },
    {
      id: "race-day",
      title: "Race Day",
      status: "upcoming",
      date: formatDateTime(eventDate),
      description: "Get ready to cross the finish line!",
    },
  ];

  let foundIncomplete = false;
  return milestones.map((milestone) => {
    if (milestone.status === "completed") return milestone;
    if (foundIncomplete) return { ...milestone, status: "upcoming" };
    foundIncomplete = true;
    return { ...milestone, status: "pending" };
  });
};

export const computeProgress = (milestones) => {
  const total = milestones.length;
  const completed = milestones.filter((m) => m.status === "completed").length;
  return { completed, total, percent: total ? Math.round((completed / total) * 100) : 0 };
};
