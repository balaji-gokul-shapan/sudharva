"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Minus,
  Plus,
  Storefront,
  UsersThree,
} from "@phosphor-icons/react";
import { MarathonPassTicket } from "@/components/animation/MarathonPassTicket";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default function ExpoTicketCard({
  ticket,
  quantity,
  onDecrease,
  onIncrease,
}) {
  const router = useRouter();
  const selected = quantity > 0;
  const ticketHref = `/expoticket/${encodeURIComponent(ticket.id)}`;

  const openTicket = (event) => {
    if (event.target.closest("button, [role='button']")) return;
    router.push(ticketHref);
  };

  const handleCardKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      router.push(ticketHref);
    }
  };

  return (
    <motion.article
      layout
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 240, damping: 24 }}
      onClick={openTicket}
      onKeyDown={handleCardKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`View ${ticket.title} details`}
      className={`relative flex h-full cursor-pointer flex-col rounded-lg border bg-card p-4 shadow-lg transition-colors focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--ring)_35%,transparent)] sm:p-5 ${selected ? "border-primary shadow-primary/10" : "border-border"}`}
    >
      <MarathonPassTicket
        fluid
        isCustom
        orientation="vertical"
        width={420}
        height={530}
        bodyWidth={420}
        bodyHeight={350}
        stubSize={180}
        image="/image/cta/events/event_hero.webp"
        imageAlt="Sudharva Expo runners and event atmosphere"
        imageFit="cover"
        imageRadius={10}
        artSpan={1}
        scrim
        radius={14}
        rotate={0}
        tiltMax={5}
        background="var(--card)"
        color="var(--foreground)"
        borderColor="color-mix(in srgb, var(--border) 80%, transparent)"
        tearTicketContentClassName="bg-transparent"
        tearTicketStubClassName="bg-accent/6 text-card-foreground"
        stub={
          <div className="flex h-full min-h-45 items-center justify-between gap-5 px-4 py-4">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                {ticket.shortLabel}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-foreground">
                {ticket.title}
              </h2>
              <p className="mt-2 text-xs leading-5 text-ink-soft">
                {ticket.description}
              </p>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-accent">
                Admit {quantity || 0}
              </p>
              <p className="mt-1 truncate text-base font-bold text-foreground">
                {ticket.access}
              </p>
              {/* <p className="mt-1 text-sm font-medium text-ink-soft">
                Ajeya Stadium · 23-24 Jan 2027
              </p> */}
            </div>
            <div className="shrink-0 text-right">
              <strong className="block text-3xl font-black text-primary">
                {formatMoney(ticket.price)}
              </strong>
              <span className="text-xs font-bold uppercase tracking-widest text-ink-soft">
                per ticket
              </span>
            </div>
          </div>
        }
        ariaLabel={`Tear the ${ticket.shortLabel} preview stub`}
      >
        <div className="flex h-full flex-col justify-between p-5 text-primary-foreground sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-foreground/75 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-background backdrop-blur">
              <Storefront size={14} /> Sudharva Expo
            </span>
            {ticket.popular ? (
              <span className="rounded-full bg-accent px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.12em] text-accent-foreground">
                Most popular
              </span>
            ) : null}
          </div>

          {/* <div className="mt-auto rounded-lg bg-donate-night/65 p-4 backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/70">{ticket.shortLabel}</p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-white">{ticket.title}</h2>
            <p className="mt-2 text-xs leading-5 text-white/75">{ticket.description}</p>
            <ul className="mt-3 grid gap-2">
              {ticket.benefits.slice(0, 3).map((benefit) => (
                <li key={benefit} className="flex items-center gap-2 text-[11px] text-white/85"><Check size={13} weight="bold" className="text-success" />{benefit}</li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2 border-t border-white/20 pt-3 text-[11px] font-semibold text-white/80"><UsersThree size={15} />{ticket.zone}</div>
          </div> */}
        </div>
      </MarathonPassTicket>

      <div className="mt-1 flex items-center justify-between gap-4 border-t border-border pt-4">
        <div>
          <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary">
            View ticket <ArrowUpRight size={13} />
          </p>
          {/* <p className="mt-1 text-xs text-ink-soft">Drag stub to preview · click card for details</p> */}
        </div>
        <div className="inline-flex items-center rounded-md border border-border bg-background p-1">
          <button
            type="button"
            onClick={onDecrease}
            disabled={quantity === 0}
            className="grid size-9 place-items-center rounded-sm transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35"
            aria-label={`Remove one ${ticket.shortLabel}`}
          >
            <Minus size={15} weight="bold" />
          </button>
          <span
            className="w-8 text-center text-sm font-black text-foreground"
            aria-live="polite"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={onIncrease}
            disabled={quantity >= 8}
            className="grid size-9 place-items-center rounded-sm bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label={`Add one ${ticket.shortLabel}`}
          >
            <Plus size={15} weight="bold" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
