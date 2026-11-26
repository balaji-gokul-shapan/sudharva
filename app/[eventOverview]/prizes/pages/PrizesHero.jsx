"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { Reveal } from "@/components/animation/Reveal";
import {
  Award01Icon,
  MoneyBag01Icon,
  Target01Icon,
  UserGroupIcon,
} from "@animateicons/react/huge";
import {
  PRIZE_CATEGORY_GROUPS,
  PRIZE_ROWS,
} from "@/components/registration/datas/data";
import { NumberTicker } from "@/components/animation/NumberTicker";
import { MedalIcon } from "@/components/ui/icons/medal-icon";
import { IndianRupeeIcon } from "@/components/ui/icons/indian-rupee-icon";
import { RainbowButton } from "@/components/animation/rainbowButton";
import Link from "next/link";
import { GemIcon } from "@/components/ui/icons/gem-icon";
import { cn } from "@/lib/utils";

const withRowTotals = (rows = []) =>
  rows.map((row) => ({
    ...row,
    total: row.prize1 + row.prize2 + row.prize3,
  }));

const BASE_TOTALS = withRowTotals(PRIZE_ROWS);
const DEFAULT_TOTAL_GIFT_PRIZE = BASE_TOTALS.reduce(
  (sum, row) => sum + row.total,
  0,
);
const DEFAULT_TOTAL_CATEGORIES = BASE_TOTALS.length;

const tableHeader = [
  {
    label: "Category",
    icon: UserGroupIcon,
  },
  {
    label: "Prize 1",
    icon: MedalIcon,
  },
  {
    label: "Prize 2",
    icon: MoneyBag01Icon,
  },
  {
    label: "Prize 3",
    icon: Target01Icon,
  },
  {
    label: "Total",
    icon: UserGroupIcon,
  },
];

const PrizeRibbon = ({ amount, variant = "total" }) => {
  return (
    <div className="relative inline-flex items-center">
      <div className={cn("prize-ribbon", `prize-ribbon--${variant}`)}>
        <span className="prize-ribbon-icon">
          <Award01Icon className="size-4" />
        </span>

        <span className="text-sm sm:text-lg font-bold ">₹{amount}</span>
      </div>
    </div>
  );
};
const currency = (value) => new Intl.NumberFormat("en-IN").format(value);

const getPodiumTotalsForRows = (rows = []) => {
  return rows.reduce(
    (acc, row) => {
      acc.prize1 += Number(row?.prize1 || 0);
      acc.prize2 += Number(row?.prize2 || 0);
      acc.prize3 += Number(row?.prize3 || 0);
      return acc;
    },
    { prize1: 0, prize2: 0, prize3: 0 },
  );
};

const PrizesHero = () => {
  const [activePrizeGroup, setActivePrizeGroup] = useState("all");
  const rootRef = useRef(null);
  const isReducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (isReducedMotion || !rootRef.current) return;

    const context = gsap.context(() => {
      gsap.to("[data-prizes-orb='left']", {
        x: 42,
        y: -24,
        duration: 8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      gsap.to("[data-prizes-orb='right']", {
        x: -34,
        y: 22,
        duration: 9,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      gsap.to("[data-prizes-medallion]", {
        rotation: (index) => (index % 2 === 0 ? 7 : -7),
        y: -18,
        duration: 5,
        stagger: 0.7,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      gsap.fromTo(
        "[data-prizes-confetti]",
        { y: -30, rotation: 0, opacity: 0 },
        {
          y: 900,
          rotation: 280,
          opacity: 0.65,
          duration: 12,
          stagger: { each: 0.55, repeat: -1 },
          ease: "none",
        },
      );
    }, rootRef);

    return () => context.revert();
  }, [isReducedMotion]);

  const selectedPrizeGroup = useMemo(
    () =>
      PRIZE_CATEGORY_GROUPS.find((group) => group.key === activePrizeGroup) ||
      PRIZE_CATEGORY_GROUPS[0],
    [activePrizeGroup],
  );

  const withTotals = useMemo(
    () => withRowTotals(selectedPrizeGroup?.rows || PRIZE_ROWS),
    [selectedPrizeGroup],
  );

  const totalGiftPrize = useMemo(
    () => withTotals.reduce((sum, row) => sum + row.total, 0),
    [withTotals],
  );
  const totalCategories = withTotals.length || DEFAULT_TOTAL_CATEGORIES;

  const activePodiumLadder = useMemo(() => {
    const fallbackGroup = PRIZE_CATEGORY_GROUPS.find(
      (group) => group.key !== "all",
    );
    const sourceGroup =
      selectedPrizeGroup?.key === "all"
        ? fallbackGroup
        : selectedPrizeGroup || fallbackGroup;

    return {
      key: sourceGroup?.key || "all",
      label: sourceGroup?.label || "All",
      ...getPodiumTotalsForRows(sourceGroup?.rows || []),
    };
  }, [selectedPrizeGroup]);

  return (
    <section ref={rootRef} className="relative isolate min-h-screen overflow-x-hidden bg-surface text-ink">
      <motion.div
        aria-hidden="true"
        initial={isReducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,color-mix(in_srgb,var(--color-prize-gold)_16%,transparent),transparent_36%),linear-gradient(135deg,color-mix(in_srgb,var(--color-surface)_98%,white),color-mix(in_srgb,var(--color-prize-total)_5%,var(--color-surface)))]" />
        <motion.div
          className="absolute -top-20 left-1/2 h-168 w-2xl -translate-x-1/2 opacity-45 blur-3xl"
          animate={
            isReducedMotion
              ? undefined
              : { scale: [0.92, 1.08, 0.92], opacity: [0.25, 0.5, 0.25] }
          }
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--color-prize-gold) 24%, transparent), transparent 68%)",
          }}
        />
        <div
          data-prizes-orb="left"
          className="absolute -left-36 top-28 h-128 w-60 rotate-12 bg-linear-to-b from-prize-gold/14 via-prize-silver/7 to-transparent blur-2xl"
        />
        <div
          data-prizes-orb="right"
          className="absolute -right-40 top-1/3 h-120 w-[16rem] -rotate-12 bg-linear-to-b from-prize-total/12 via-prize-bronze/7 to-transparent blur-2xl"
        />
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            data-prizes-medallion
            className="absolute grid aspect-square place-items-center rounded-full border border-prize-gold/20 bg-linear-to-br from-prize-gold/12 via-prize-silver/5 to-prize-bronze/4 shadow-[0_0_60px_color-mix(in_srgb,var(--color-prize-gold)_8%,transparent)]"
            style={{
              width: index === 1 ? 260 : 190,
              top: [220, 720, 1240][index],
              left: index === 1 ? "72%" : index === 2 ? "8%" : "4%",
              opacity: index === 1 ? 0.55 : 0.38,
            }}
          >
            <div className="absolute inset-4 rounded-full border border-dashed border-prize-gold/25" />
            <span className="text-7xl font-black text-prize-gold/10">
              {index + 1}
            </span>
            <div className="absolute top-full h-20 w-16 bg-linear-to-b from-prize-total/8 to-transparent [clip-path:polygon(0_0,100%_0,100%_100%,50%_68%,0_100%)]" />
          </div>
        ))}
        <div className="absolute inset-x-0 top-184 flex h-72 items-end justify-center gap-4 opacity-30">
          {["h-32", "h-52", "h-24"].map((height, index) => (
            <motion.div
              key={height}
              className={`w-24 rounded-t-lg border-x border-t border-prize-gold/20 bg-linear-to-t from-prize-bronze/3 via-prize-gold/10 to-prize-silver/14 ${height}`}
              animate={
                isReducedMotion
                  ? undefined
                  : { opacity: [0.35, 0.8, 0.35], y: [0, -8, 0] }
              }
              transition={{ duration: 4 + index, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>
        {!isReducedMotion && (
          <div className="absolute inset-x-0 top-0 h-full">
            {Array.from({ length: 18 }, (_, index) => (
              <div
                key={index}
                data-prizes-confetti
                className="absolute top-0 h-2.5 w-1.5 rounded-sm"
                style={{
                  left: `${6 + ((index * 29) % 88)}%`,
                  background:
                    index % 3 === 0
                      ? "var(--color-prize-gold)"
                      : index % 3 === 1
                        ? "var(--color-prize-silver)"
                        : "var(--color-prize-bronze)",
                }}
              />
            ))}
          </div>
        )}
      </motion.div>

      <section className="relative z-10 pb-14 pt-28 sm:pb-16 sm:pt-36">
        <div className="container-page mx-auto max-w-5xl px-4 text-center">
          <Reveal preset="fade-up" delay={0}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-ink-soft)]">
              <span
                className="size-1.5 animate-pulse rounded-full bg-accent"
                aria-hidden="true"
              />
              Sudharva Marathon 2025
            </span>
          </Reveal>

          <Reveal preset="blur" delay={0.08} className="mt-5 block">
            <h1 className="text-4xl font-bold tracking-tight text-[var(--color-ink)] sm:text-5xl lg:text-6xl">
              Prizes & <span className="text-accent">Awards</span>
            </h1>
          </Reveal>

          <Reveal preset="fade-up" delay={0.16} className="mt-5 block">
            <p className="mx-auto max-w-3xl text-base leading-7 text-[var(--color-ink-soft)] sm:text-lg">
              A transparent prize structure for every division. Top three
              finishers in each category win cash rewards, with a total gift
              pool of Rs. {currency(totalGiftPrize || DEFAULT_TOTAL_GIFT_PRIZE)}/-.
            </p>
          </Reveal>

          <Reveal preset="fade-up" delay={0.24} className="mt-8 block">
            <div className="mx-auto grid max-w-4xl grid-cols-1 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Total Gift Prize",
                  value: `Rs. ${currency(totalGiftPrize || DEFAULT_TOTAL_GIFT_PRIZE)}/-`,
                  icon: Award01Icon,
                },
                {
                  label: "Per Category Prize",
                  value: `Rs. ${currency((totalGiftPrize || DEFAULT_TOTAL_GIFT_PRIZE) / totalCategories)}/-`,
                  icon: MoneyBag01Icon,
                },
                {
                  label: "Prize Categories",
                  value: `${totalCategories}`,
                  icon: UserGroupIcon,
                },
                {
                  label: "Podium Slots",
                  value: "1st, 2nd, 3rd",
                  icon: Target01Icon,
                },
              ].map(({ label, value, icon: Icon }, index) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: 0.1 + index * 0.08 }}
                  className="rounded-2xl border flex flex-col items-center border-primary bg-bg p-6 text-left space-y-2 shadow-sm backdrop-blur"
                >
                  <div className="mb-3 inline-flex rounded-xl border border-accent/30 bg-accent/10 p-2 text-accent">
                    <Icon size={18} />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-soft)]">
                    {label}
                  </p>
                  <NumberTicker
                    value={value}
                    className="text-2xl font-bold text-primary sm:text-2xl leading-none whitespace-nowrap"
                  />
                  {/* <NumberTicker className="mt-1 text-lg font-extrabold text-[var(--color-ink)]">{value}</NumberTicker> */}
                </motion.div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-page relative z-10 mx-auto max-w-7xl px-4 pb-24">

        
        <Reveal preset="fade-up" delay={0}>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
                Prize Matrix
              </h2>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                Showing: {selectedPrizeGroup?.label || "All"}
              </p>
            </div>
            <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              Transparent Breakdown
            </span>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            {PRIZE_CATEGORY_GROUPS.map((group) => {
              const isActive = group.key === selectedPrizeGroup?.key;
              return (
                <button
                  key={group.key}
                  type="button"
                  onClick={() => setActivePrizeGroup(group.key)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.08em] transition",
                    isActive
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-[var(--color-surface)] text-[var(--color-ink-soft)] hover:border-accent/40 hover:text-[var(--color-ink)]",
                  )}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </Reveal>
  <Reveal preset="fade-up" delay={0.1} className="mt-10 block">
          <div className="rounded-3xl border border-border/70 bg-[var(--color-surface)]/75 p-4 my-4 shadow-[0_20px_70px_-35px_rgba(10,10,30,0.35)] backdrop-blur sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-primary sm:text-xl">
                Podium Ladder by Category
              </h3>
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                1st / 2nd / 3rd
              </span>
            </div>

            <motion.article
              key={activePodiumLadder.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-border/70 bg-background/90 p-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-soft)]">
                {activePodiumLadder.label}
              </p>

              <div className="mt-4 flex items-end justify-center gap-2">
                <div className="flex w-1/3 flex-col items-center">
                  <span className="mb-1 rounded-full border border-slate-400/50 bg-slate-300/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                    2nd
                  </span>
                  <div className="flex min-h-20 w-full items-end justify-center rounded-t-xl border border-slate-400/50 bg-linear-to-b from-slate-100 to-slate-200 px-1 pb-2">
                    <span className="text-[11px] font-extrabold text-slate-700">
                      ₹{currency(activePodiumLadder.prize2)}
                    </span>
                  </div>
                </div>

                <div className="flex w-1/3 flex-col items-center">
                  <span className="mb-1 rounded-full border border-amber-500/50 bg-amber-300/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                    1st
                  </span>
                  <div className="flex min-h-28 w-full items-end justify-center rounded-t-xl border border-amber-500/50 bg-linear-to-b from-amber-100 to-amber-200 px-1 pb-2">
                    <span className="text-[11px] font-extrabold text-amber-800">
                      ₹{currency(activePodiumLadder.prize1)}
                    </span>
                  </div>
                </div>

                <div className="flex w-1/3 flex-col items-center">
                  <span className="mb-1 rounded-full border border-orange-500/50 bg-orange-300/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-orange-800">
                    3rd
                  </span>
                  <div className="flex min-h-16 w-full items-end justify-center rounded-t-xl border border-orange-500/50 bg-linear-to-b from-orange-100 to-orange-200 px-1 pb-2">
                    <span className="text-[11px] font-extrabold text-orange-800">
                      ₹{currency(activePodiumLadder.prize3)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>
          </div>
        </Reveal>
        <Reveal preset="fade-up" delay={0.06} className="hidden lg:block">
          <div className="overflow-hidden rounded-3xl border border-border/70 bg-[var(--color-surface)]/70 shadow-[0_20px_70px_-35px_rgba(10,10,30,0.35)] backdrop-blur">
            <div className="overflow-x-auto">
              <table className="w-full min-w-225 text-left">
                <thead className="bg-ink/3">
                  <tr>
                    {tableHeader.map(({ label, icon: Icon }) => (
                      <th
                        key={label}
                        className="border-b border-border/60 px-6 py-4 text-sm font-black uppercase tracking-[0.08em] text-[var(--color-ink)]"
                      >
                        <div className="flex items-center gap-2">
                          <Icon size={16} />
                          {label}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {withTotals.map((row, index) => (
                    <motion.tr
                      key={row.id}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-80px" }}
                      transition={{ duration: 0.35, delay: index * 0.05 }}
                      className="odd:bg-primary/5 even:bg-accent/5"
                    >
                      <td className="border-b border-border/50 px-6 py-4 text-lg font-semibold text-[var(--color-ink)]">
                        {row.category}
                      </td>
                      <td className="border-b border-border/50 px-6 py-4 text-lg font-medium text-[var(--color-ink)]">
                        <PrizeRibbon amount={currency(row.prize1)} variant="gold" />
                      </td>
                      <td className="border-b border-border/50 px-6 py-4 text-lg font-medium text-[var(--color-ink)]">
                        <PrizeRibbon amount={currency(row.prize2)} variant="silver" />
                      </td>
                      <td className="border-b border-border/50 px-6 py-4 text-lg font-medium text-[var(--color-ink)]">
                        <PrizeRibbon amount={currency(row.prize3)} variant="bronze" />
                      </td>
                      <td className="border-b border-border/50 px-6 py-4 text-xl font-extrabold text-accent">
                        <PrizeRibbon amount={currency(row.total)} variant="total" />
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>

        <div className="space-y-4 lg:hidden">
          {withTotals.map((row, index) => (
            <motion.article
              key={row.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              className="overflow-hidden rounded-2xl border border-border/60 bg-[var(--color-surface)]/75 shadow-sm backdrop-blur"
            >
              <header className="border-b border-border/60 bg-accent/6 px-4 py-3">
                <h3 className="text-base font-bold text-[var(--color-ink)]">{row.category}</h3>
              </header>
              <div className="grid grid-cols-2 gap-2 p-4 text-sm">
                <div className="rounded-xl border border-border/50 bg-[var(--color-surface)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]">
                    Prize 1
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--color-ink)]">
                    {currency(row.prize1)}
                  </p>
                </div>
                <div className="rounded-xl border border-border/50 bg-[var(--color-surface)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]">
                    Prize 2
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--color-ink)]">
                    {currency(row.prize2)}
                  </p>
                </div>
                <div className="rounded-xl border border-border/50 bg-[var(--color-surface)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-soft)]">
                    Prize 3
                  </p>
                  <p className="mt-1 text-lg font-bold text-[var(--color-ink)]">
                    {currency(row.prize3)}
                  </p>
                </div>
                <div className="rounded-xl border border-accent/40 bg-accent/10 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                    Total
                  </p>
                  <p className="mt-1 text-lg font-extrabold text-accent">
                    {currency(row.total)}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

      

        <Reveal preset="fade-up" delay={0.12} className="mt-10 block">
          <div className="relative overflow-hidden rounded-2xl flex flex-col sm:flex-row items-center  border border-accent/30 bg-linear-to-r from-accent/10 via-primary/10 to-volunteer/10 p-6">
            <div
              className="pointer-events-none absolute inset-0 opacity-40"
              aria-hidden="true"
            >
              <div className="absolute -left-12 top-1/2 size-24 -translate-y-1/2 rounded-full border border-accent/30" />
              <div className="absolute -right-12 top-1/2 size-24 -translate-y-1/2 rounded-full border border-primary/30" />
            </div>
            <div className="flex flex-1 flex-col sm:flex-col w-auto">
              <div className="">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-soft)]">
                  Total Gift Prize
                </p>
                <IndianRupeeIcon
                  className="mr-2 inline-block size-6 text-accent sm:size-7 lg:size-8"
                />
                <NumberTicker
                  value={`Rs. ${currency(totalGiftPrize || DEFAULT_TOTAL_GIFT_PRIZE)}/-`}
                  className="text-2xl font-bold text-accent sm:text-4xl leading-none whitespace-nowrap"
                />
              </div>
            </div>
            <div className="italic flex flex-col sm:flex-row  items-center gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-xl font-bold text-accent sm:text-2xl">
                  Your Finish Line
                </p>
                <p className="text-lg font-bold text-primary sm:text-xl">
                  Your Moment
                </p>
              </div>
              <RainbowButton
                asChild
                variant="accent"
                size="default"
                className="shrink-0 px-5 py-2.5 text-sm font-bold uppercase tracking-wider"
              >
                <GemIcon size={32} duration={1} color="#ffffff" />
                <Link
                  href="/register"
                  className="group flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap"
                >
                  Register Now
                </Link>
              </RainbowButton>
            </div>
          </div>
        </Reveal>
      </section>
    </section>
  );
};

export default PrizesHero;
