"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  ClockCountdown,
  Coffee,
  Heartbeat,
  MapPin,
  Medal,
  Sneaker,
  Storefront,
  TShirt,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { ReceiptIcon, StoreAdd01Icon } from "@animateicons/react/huge";
import { AuroraText } from "@/components/animation/AuroraText";

const CATEGORIES = {
  Performance: {
    color: "var(--primary)",
    tint: "var(--brand-primary-tint)",
    Icon: Sneaker,
  },
  Nutrition: {
    color: "var(--brand-success)",
    tint: "var(--brand-environment-tint)",
    Icon: Coffee,
  },
  Wellness: {
    color: "var(--accent)",
    tint: "color-mix(in srgb, var(--accent) 12%, var(--card))",
    Icon: Heartbeat,
  },
  Apparel: {
    color: "var(--brand-education)",
    tint: "var(--brand-education-tint)",
    Icon: TShirt,
  },
};

const STATUS_STYLES = {
  booked: {
    label: "Booked",
    color: "var(--brand-ink)",
    background: "var(--muted)",
    border: "var(--border)",
  },
  prebooked: {
    label: "Pre-booked",
    color: "var(--brand-education)",
    background: "var(--brand-education-tint)",
    border: "var(--prize-gold)",
  },
  available: {
    label: "Available",
    color: "var(--brand-primary-deep)",
    background: "var(--card)",
    border: "var(--primary)",
  },
};

const BOOKED_IDS = new Set([
  1, 2, 5, 7, 11, 13, 14, 18, 19, 22, 24, 27, 31, 33, 36, 38, 40,
]);
const PREBOOKED_IDS = new Set([3, 8, 12, 16, 21, 25, 29, 34, 37]);

function createStalls() {
  return Array.from({ length: 20 }, (_, index) => {
    const id = index + 1;
    const category = Object.keys(CATEGORIES)[Math.floor(index / 10)];
    const status = BOOKED_IDS.has(id)
      ? "booked"
      : PREBOOKED_IDS.has(id)
        ? "prebooked"
        : "available";

    return {
      id,
      code: `SM-${String(id).padStart(2, "0")}`,
      category,
      status,
      size: id % 5 === 0 ? "20 x 15 m" : "13 x 13 m",
      price: id % 5 === 0 ? 30000 : 18000,
    };
  });
}

function CountUp({ value }) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) {
      if (ref.current) ref.current.textContent = String(value);
      return;
    }

    const counter = { value: 0 };
    const tween = gsap.to(counter, {
      value,
      duration: 1.15,
      delay: 0.25,
      ease: "power2.out",
      onUpdate: () => {
        if (ref.current)
          ref.current.textContent = String(Math.round(counter.value));
      },
    });

    return () => tween.kill();
  }, [value, prefersReducedMotion]);

  return <span ref={ref}>0</span>;
}

function StatCard({ label, value, note, Icon, tone }) {
  return (
    <motion.article
      className="expo-reveal relative overflow-hidden rounded-lg border border-border bg-surface p-5 shadow-sm"
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-soft">
            {label}
          </p>
          <p className="mt-3 text-4xl font-black text-ink">
            <CountUp value={value} />
          </p>
          <p className="mt-2 text-xs text-ink-soft">{note}</p>
        </div>
        <div
          className="grid size-11 place-items-center rounded-md"
          style={{
            color: tone,
            backgroundColor: `color-mix(in srgb, ${tone} 12%, var(--card))`,
          }}
        >
          <Icon size={23} weight="duotone" aria-hidden="true" />
        </div>
      </div>
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1 origin-left"
        style={{ backgroundColor: tone }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.4, duration: 0.8 }}
      />
    </motion.article>
  );
}

function StallMap({
  stalls,
  selectedId,
  onSelect,
  categoryFilter,
  statusFilter,
}) {
  const [columnCount, setColumnCount] = useState(10);

  useEffect(() => {
    const updateColumnCount = () => {
      if (window.innerWidth < 640) {
        setColumnCount(4);
      } else if (window.innerWidth < 1024) {
        setColumnCount(6);
      } else {
        setColumnCount(10);
      }
    };

    updateColumnCount();
    window.addEventListener("resize", updateColumnCount);
    return () => window.removeEventListener("resize", updateColumnCount);
  }, []);

  const gridTemplateColumns = `28px repeat(${columnCount}, minmax(0, 1fr))`;
  const gridLayout = useMemo(() => {
    const positions = [];
    let occupiedTracks = 0;
    const baseArea = 13 * 13;

    stalls.forEach((stall) => {
      const [width, depth] = stall.size.match(/\d+/g).map(Number);
      const columnSpan = Math.min(
        columnCount,
        Math.max(1, Math.round((width * depth) / baseArea)),
      );

      if ((occupiedTracks % columnCount) + columnSpan > columnCount) {
        occupiedTracks += columnCount - (occupiedTracks % columnCount);
      }

      const column = occupiedTracks % columnCount;
      const row = Math.floor(occupiedTracks / columnCount) + 1;
      positions.push({ stall, column, columnSpan, row });
      occupiedTracks += columnSpan;
    });

    return {
      positions,
      rowCount: Math.ceil(occupiedTracks / columnCount),
    };
  }, [columnCount, stalls]);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="rounded-lg border border-border bg-bg p-4 sm:p-6">
        <div className="mb-5 flex items-center gap-3 rounded-md border border-border bg-surface px-4 py-3 text-xs font-bold uppercase tracking-[0.16em] text-ink-soft">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          Main entrance
          <span className="ml-auto hidden font-normal normal-case tracking-normal sm:inline">
            Runner circulation flow
          </span>
        </div>

        <div className="mb-4 grid gap-2" style={{ gridTemplateColumns }}>
          <span />
          {Array.from({ length: columnCount }, (_, index) => (
            <span
              key={index}
              className="text-center text-[10px] font-bold text-ink-soft"
            >
              {String.fromCharCode(65 + index)}
            </span>
          ))}
        </div>

        <div className="grid gap-2" style={{ gridTemplateColumns }}>
          {Array.from({ length: gridLayout.rowCount }, (_, index) => (
            <span
              key={`row-${index + 1}`}
              className="flex items-center text-[10px] font-bold text-ink-soft"
              style={{ gridColumn: 1, gridRow: index + 1 }}
            >
              {index + 1}
            </span>
          ))}

          {gridLayout.positions.map(({ stall, column, columnSpan, row }) => {
            const style = STATUS_STYLES[stall.status];
            const category = CATEGORIES[stall.category];
            const matches =
              (categoryFilter === "All" || stall.category === categoryFilter) &&
              (statusFilter === "all" || stall.status === statusFilter);
            const CategoryIcon = category.Icon;

            return (
              <motion.button
                layout
                key={stall.id}
                type="button"
                data-stall="true"
                onClick={() => onSelect(stall)}
                className="group relative h-16 rounded-md border text-left transition-opacity focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--primary)]"
                style={{
                  gridColumn: `${column + 2} / span ${columnSpan}`,
                  gridRow: row,
                  backgroundColor: style.background,
                  borderColor: style.border,
                  color: style.color,
                  opacity: matches ? 1 : 0.18,
                  boxShadow:
                    selectedId === stall.id
                      ? "0 0 0 3px var(--accent)"
                      : undefined,
                }}
                whileHover={matches ? { scale: 1.07, zIndex: 3 } : undefined}
                whileTap={matches ? { scale: 0.97 } : undefined}
                aria-label={`${stall.code}, ${stall.size}, ${stall.category}, ${style.label}`}
                title={`${stall.code}: ${stall.size}`}
              >
                <span className="absolute inset-x-2 top-2 flex items-center justify-between">
                  <CategoryIcon
                    size={14}
                    weight="fill"
                    style={{ color: category.color }}
                  />
                  <span className="text-[9px] font-black">
                    {String(stall.id).padStart(2, "0")}
                  </span>
                </span>
                <span className="absolute inset-x-2 bottom-2 truncate text-[9px] font-bold uppercase">
                  {stall.size}
                </span>
                {stall.status === "available" && (
                  <span
                    className="absolute -right-1 -top-1 size-2.5 rounded-full bg-primary"
                    style={{ border: "2px solid var(--card)" }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="mt-6 flex h-10 items-center justify-center rounded-md border border-dashed border-border bg-secondary text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
          Open aisle / participant services
        </div>
      </div>
    </div>
  );
}

function ExpoInquiry({ stall, onClose, onConfirm }) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    onConfirm(stall.id);
    setSubmitted(true);
  }

  return (
    <motion.div
      className="fixed inset-0 z-120 grid place-items-center bg-donate-night/70 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={onClose}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="expo-inquiry-title"
        className="w-full max-w-md overflow-hidden rounded-lg border border-border bg-surface shadow-2xl"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
              Stall request
            </p>
            <h2
              id="expo-inquiry-title"
              className="mt-1 text-xl font-black text-ink"
            >
              {submitted ? "Request received" : `Reserve ${stall.code}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-md hover:bg-black/5"
            aria-label="Close inquiry"
          >
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="px-6 py-10 text-center">
            <CheckCircle
              size={52}
              weight="duotone"
              className="mx-auto text-success"
            />
            <p className="mt-5 font-bold text-ink">
              {stall.code} is now marked as pre-booked.
            </p>
            <p className="mt-2 text-sm leading-6 text-ink-soft">
              The expo team can use these details to complete the final
              confirmation.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-md bg-primary px-5 py-3 text-sm font-bold text-primary-foreground"
            >
              Back to stall map
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
            <div className="rounded-md bg-secondary p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Space</span>
                <strong>{stall.size}</strong>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-ink-soft">Category</span>
                <strong>{stall.category}</strong>
              </div>
              <div className="mt-2 flex justify-between">
                <span className="text-ink-soft">Starting rate</span>
                <strong>INR {stall.price.toLocaleString("en-IN")}</strong>
              </div>
            </div>
            <label className="block text-sm font-bold text-ink">
              Contact name
              <input
                required
                className="mt-2 w-full rounded-md border border-border bg-card px-4 py-3 font-normal text-card-foreground outline-none focus:border-primary"
                placeholder="Your full name"
              />
            </label>
            <label className="block text-sm font-bold text-ink">
              Brand / company
              <input
                required
                className="mt-2 w-full rounded-md border border-border bg-card px-4 py-3 font-normal text-card-foreground outline-none focus:border-primary"
                placeholder="Company name"
              />
            </label>
            <label className="block text-sm font-bold text-ink">
              Phone number
              <input
                required
                type="tel"
                className="mt-2 w-full rounded-md border border-border bg-card px-4 py-3 font-normal text-card-foreground outline-none focus:border-primary"
                placeholder="+91 98765 43210"
              />
            </label>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground transition-transform hover:-translate-y-0.5"
            >
              Request {stall.code} <ArrowRight size={18} weight="bold" />
            </button>
            <p className="text-center text-[11px] text-ink-soft">
              No payment is collected in this interface.
            </p>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function ExpoPage() {
  const [stalls, setStalls] = useState(createStalls);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedStallId, setSelectedStallId] = useState(4);
  const [inquiryStall, setInquiryStall] = useState(null);
  const pageRef = useRef(null);
  const mapRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const selectedStall =
    stalls.find((stall) => stall.id === selectedStallId) ?? stalls[0];
  const counts = useMemo(
    () => ({
      booked: stalls.filter((stall) => stall.status === "booked").length,
      prebooked: stalls.filter((stall) => stall.status === "prebooked").length,
      available: stalls.filter((stall) => stall.status === "available").length,
    }),
    [stalls],
  );

  useEffect(() => {
    if (prefersReducedMotion) return;

    const context = gsap.context(() => {
      gsap.from(".expo-kicker, .expo-title > *", {
        y: 34,
        autoAlpha: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
      });
      gsap.from(".expo-reveal", {
        y: 26,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.08,
        delay: 0.25,
        ease: "power3.out",
      });
      gsap.from("[data-stall='true']", {
        scale: 0.7,
        autoAlpha: 0,
        duration: 0.45,
        stagger: { each: 0.018, from: "center" },
        delay: 0.45,
        ease: "back.out(1.7)",
      });
    }, pageRef);

    return () => context.revert();
  }, [prefersReducedMotion]);

  function confirmStall(id) {
    setStalls((current) =>
      current.map((stall) =>
        stall.id === id ? { ...stall, status: "prebooked" } : stall,
      ),
    );
  }

  function focusMap() {
    mapRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  const selectedStyle = STATUS_STYLES[selectedStall.status];
  const SelectedCategoryIcon = CATEGORIES[selectedStall.category].Icon;

  return (
    <main ref={pageRef} className="min-h-screen overflow-hidden bg-bg text-ink">
      <section className="relative isolate overflow-hidden border-b border-border bg-bg">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-50"
          aria-hidden="true"
          style={{
            backgroundImage:
              "radial-gradient(var(--primary) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />
        <div className="container-page py-14 sm:py-20 lg:py-24">
          <div className="grid items-end gap-12 lg:grid-cols-[1fr_0.72fr]">
            <div className="expo-title max-w-3xl">
              <p className="expo-kicker mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                <span className="size-2 animate-pulse rounded-full bg-accent" />{" "}
                Marathon Expo 2027
              </p>
              <h1 className="font-serif text-5xl font-bold leading-[0.98] text-ink sm:text-6xl lg:text-7xl">
                Your brand belongs at the{" "}
                <AuroraText colors={["#818CF8", "#C084FC", "#F0ABFC", "#FDA4AF"]} className="text-primary">starting line.</AuroraText>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-ink-soft sm:text-lg">
                Explore the marathon expo, compare live stall availability, and
                choose the space that puts your brand in front of runners and
                families.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  render={
                    <a
                      href="/expoticket"
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  nativeButton={false}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-border bg-accent px-5 py-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-accent/80 hover:-translate-y-0.5"
                >
                  <ReceiptIcon
                    size={20}
                    className="currentColor"
                    weight="duotone"
                  />{" "}
                  Buy Ticket
                </Button>

                {/* <button
                  type="button"
                  onClick={focusMap}
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-5 py-3.5 text-sm font-bold text-primary-foreground shadow-cta transition-transform hover:-translate-y-0.5"
                >
                  Explore stall map <ArrowRight size={18} weight="bold" />
                </button> */}
                <Button
                  render={
                    <a
                      href="/register/expo"
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                  nativeButton={false}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold text-foreground transition-colors hover:bg-surface/80"
                >
                  <StoreAdd01Icon
                    size={20}
                    className="text-primary"
                    weight="duotone"
                  />{" "}
                  Be a part of the Expo
                </Button>
              </div>
            </div>

            <motion.div
              className="expo-reveal relative ml-auto w-full max-w-md"
              initial={{ rotate: 2 }}
              whileHover={{ rotate: 0 }}
            >
              <div className="rounded-lg border border-border bg-environment-tint p-6 text-donate-ink shadow-xl sm:p-8">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-donate-ink/60">
                      Expo weekend
                    </p>
                    <p className="mt-2 font-serif text-ink text-3xl font-bold">
                      Sudharva Expo 2027
                    </p>
                  </div>
                  <Medal
                    size={38}
                    weight="duotone"
                    className="text-prize-gold"
                  />
                </div>
                <div className="my-6 h-px border-t border-dashed border-donate-ink/20" />
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <CalendarBlank size={20} />
                    <p className="mt-3 text-sm sm:text-lg font-bold">23 Jan</p>
                    <p className="mt-1 text-xs sm:text-sm text-donate-ink/55">
                      Expo days
                    </p>
                  </div>
                  <div>
                    <ClockCountdown size={20} />
                    <p className="mt-3 text-sm sm:text-lg font-bold">
                      9 AM - 6 PM
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-donate-ink/55">
                      Open hours
                    </p>
                  </div>
                  <div>
                    <UsersThree size={20} />
                    <p className="mt-3 text-sm sm:text-lg font-bold">12,000+</p>
                    <p className="mt-1 text-xs sm:text-sm text-donate-ink/55">
                      Expected visitors
                    </p>
                  </div>
                  <div>
                    <Storefront size={20} />
                    <p className="mt-3 text-sm sm:text-lg font-bold">
                      40 spaces
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-donate-ink/55">
                      Curated categories
                    </p>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-3 -right-3 -z-10 h-full w-full rounded-lg bg-accent" />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="container-page relative z-10 -mt-1 py-10 sm:py-14">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total stalls"
            value={stalls.length}
            note="Four focused expo zones"
            Icon={Storefront}
            tone="var(--primary)"
          />
          <StatCard
            label="Booked"
            value={counts.booked}
            note="Contracts confirmed"
            Icon={CheckCircle}
            tone="var(--brand-ink)"
          />
          <StatCard
            label="Pre-booked"
            value={counts.prebooked}
            note="Awaiting final confirmation"
            Icon={ClockCountdown}
            tone="var(--brand-education)"
          />
          <StatCard
            label="Available"
            value={counts.available}
            note="Ready for your brand"
            Icon={MapPin}
            tone="var(--accent)"
          />
        </div>

        <div ref={mapRef} className="scroll-mt-8 pt-16">
          <div className="expo-reveal flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-accent">
                Interactive floor plan
              </p>
              <h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
                Find your best position.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-ink-soft">
                Select any booth for dimensions and rates. Use the controls to
                isolate a category or availability status.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] font-bold text-ink-soft">
              {Object.entries(STATUS_STYLES).map(([key, item]) => (
                <span key={key} className="inline-flex items-center gap-2">
                  <i
                    className="size-3 rounded-sm border"
                    style={{
                      borderColor: item.border,
                      background: item.background,
                    }}
                  />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="expo-reveal mt-7 flex flex-col gap-4 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
            <div
              className="flex flex-wrap gap-2"
              aria-label="Filter by category"
            >
              {["All", ...Object.keys(CATEGORIES)].map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryFilter(category)}
                  className={`rounded-md px-3.5 py-2 text-xs font-bold transition-colors ${categoryFilter === category ? "bg-ink text-bg" : "bg-bg text-ink-soft hover:text-ink"}`}
                >
                  {category}
                </button>
              ))}
            </div>
            <div
              className="flex rounded-md bg-bg p-1"
              aria-label="Filter by status"
            >
              {["all", "available", "prebooked"].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded px-3 py-1.5 text-xs font-bold capitalize ${statusFilter === status ? "bg-surface text-ink shadow-sm" : "text-ink-soft"}`}
                >
                  {status === "all"
                    ? "Any status"
                    : status === "prebooked"
                      ? "Pre-booked"
                      : status}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
            <StallMap
              stalls={stalls}
              selectedId={selectedStallId}
              onSelect={(stall) => setSelectedStallId(stall.id)}
              categoryFilter={categoryFilter}
              statusFilter={statusFilter}
            />

            <AnimatePresence mode="wait">
              <motion.aside
                key={selectedStall.id}
                className="rounded-lg border border-border bg-surface p-6 shadow-sm"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div
                    className="grid size-12 place-items-center rounded-md"
                    style={{
                      color: CATEGORIES[selectedStall.category].color,
                      background: CATEGORIES[selectedStall.category].tint,
                    }}
                  >
                    <SelectedCategoryIcon size={24} weight="duotone" />
                  </div>
                  <span
                    className="rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em]"
                    style={{
                      color: selectedStyle.color,
                      background: selectedStyle.background,
                      border: `1px solid ${selectedStyle.border}`,
                    }}
                  >
                    {selectedStyle.label}
                  </span>
                </div>
                <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
                  Selected stall
                </p>
                <h3 className="mt-1 text-3xl font-black">
                  {selectedStall.code}
                </h3>
                <p className="mt-2 text-sm font-bold text-primary">
                  {selectedStall.category} zone
                </p>
                <dl className="mt-6 space-y-3 border-y border-border py-5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Dimensions</dt>
                    <dd className="font-bold">{selectedStall.size}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Footfall</dt>
                    <dd className="font-bold">High visibility</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Power</dt>
                    <dd className="font-bold">15A included</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Starting rate</dt>
                    <dd className="font-bold">
                      INR {selectedStall.price.toLocaleString("en-IN")}
                    </dd>
                  </div>
                </dl>
                {selectedStall.status === "available" ? (
                  <button
                    type="button"
                    onClick={() => setInquiryStall(selectedStall)}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-accent px-5 py-3.5 text-sm font-bold text-accent-foreground"
                  >
                    Request this stall <ArrowRight size={18} weight="bold" />
                  </button>
                ) : (
                  <div className="mt-6 rounded-md bg-bg px-4 py-3 text-center text-xs font-bold text-ink-soft">
                    Choose an available stall to send a request.
                  </div>
                )}
              </motion.aside>
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-environment-tint py-16">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1fr] lg:items-center">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">
                Curated categories
              </p>
              <h2 className="mt-3 max-w-md font-serif text-3xl font-bold sm:text-4xl">
                A better expo for every runner.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-6 text-ink-soft">
                Dedicated lanes keep discovery intuitive and put complementary
                brands in high-conversion clusters.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(CATEGORIES).map(([name, item], index) => (
                <motion.article
                  key={name}
                  className="rounded-lg border border-border bg-surface p-5"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ x: 4 }}
                >
                  <div className="flex items-center gap-4">
                    <span
                      className="grid size-11 place-items-center rounded-md"
                      style={{ color: item.color, background: item.tint }}
                    >
                      <item.Icon size={22} weight="duotone" />
                    </span>
                    <div>
                      <p className="font-bold">{name}</p>
                      <p className="mt-1 text-xs text-ink-soft">
                        10 premium stall spaces
                      </p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {inquiryStall && (
          <ExpoInquiry
            stall={inquiryStall}
            onClose={() => setInquiryStall(null)}
            onConfirm={confirmStall}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
