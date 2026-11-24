import { Check, Circle, Clock } from "@phosphor-icons/react/dist/ssr";
import { cn } from "@/lib/utils";

/**
 * Formats a stored timestamp string to the timeline's date/time format,
 * e.g. "12 November 2026 · 10:30 AM".
 *
 * Only formats known string values (never `new Date()`), so it is safe to
 * use during server-side prerendering.
 */
export const formatDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const STATUS_VARIANTS = {
  completed: {
    label: "Completed",
    badge: "border-primary/20 bg-primary/10 text-primary",
    title: "text-foreground",
    icon: <Check size={13} weight="bold" className="text-bg" />,
  },
  pending: {
    label: "Pending",
    badge: "border-border bg-foreground/10 text-ink-soft",
    title: "text-ink-soft",
    icon: <Circle size={13} className="text-foreground " />,
  },
  upcoming: {
    label: "Upcoming",
    badge: "border-border bg-foreground/10 text-ink-soft",
    title: "text-ink-soft",
    icon: <Clock size={13} className="text-foreground " />,
  },
};

export function RegistrationTimeline({ milestones }) {
  const completedCount = milestones.filter(
    (m) => m.status === "completed",
  ).length;
  const total = milestones.length;
  const percent = total ? Math.round((completedCount / total) * 100) : 0;

  return (
    <section className="space-y-6">
      {/* Milestone header with progress */}
      <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
              Completed milestones
            </p>
            <p className="mt-1 text-xl font-black tabular-nums text-foreground sm:text-2xl">
              {completedCount}
              <span className="text-base text-ink-soft sm:text-lg">
                / {total}
              </span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
              Progress
            </p>
            <p className="mt-1 text-xl font-black tabular-nums text-accent sm:text-2xl">
              {percent}%
            </p>
          </div>
        </div>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-border/70"
          role="progressbar"
          aria-label="Registration milestone progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-accent to-primary transition-all duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      {/* Vertical timeline */}
      <div className="relative mt-2">
        {/* Timeline rail */}
        <div
          aria-hidden="true"
          className="absolute left-[19px] top-0 bottom-0 w-px bg-border"
        />
        <div className="space-y-6">
          {milestones.map((milestone, index) => {
            const isLast = index === milestones.length - 1;
            const variant = STATUS_VARIANTS[milestone.status] || STATUS_VARIANTS.upcoming;

            return (
              <article
                key={milestone.id || milestone.title}
                className="relative pl-12"
              >
                {/* Marker */}
                <div
                  className={cn(
                    "absolute left-[5px] top-[3px] z-10 flex size-7 items-center justify-center rounded-full border border-white bg-card shadow-sm",
                    milestone.status === "completed"
                      ? "border-primary bg-primary"
                      : "border-border"
                  )}
                >
                 <span className="text-white"> {variant.icon}</span>
                </div>

                {/* Connector line between milestones */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="absolute left-[19px] top-[37px] bottom-[18px] w-px bg-border"
                  />
                )}

                {/* Milestone content */}
                <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h4 className={cn("text-sm font-semibold", variant.title)}>
                        {milestone.title}
                      </h4>
                      {milestone.date && (
                        <p className="mt-0.5 text-xs text-ink-soft tabular-nums">
                          {milestone.date}
                        </p>
                      )}
                      {milestone.description && (
                        <p className="mt-1 text-sm text-ink-soft leading-relaxed">
                          {milestone.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={cn(
                        "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.1em]",
                        variant.badge
                      )}
                    >
                      {variant.label}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
