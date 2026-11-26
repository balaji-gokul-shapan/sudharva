"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowSquareOut,
  Buildings,
  CalendarBlank,
  EnvelopeSimple,
  MapPin,
  ShareNetwork,
  Ticket,
} from "@phosphor-icons/react";
import {
  Building01,
  Calendar01Icon,
  GoogleMapsIcon,
  Location01Icon,
  Mail01,
  Phone,
} from "@animateicons/react/huge";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

const MAP_URL =
  "https://www.google.com/maps/place/Ajeya+Stadium/@13.1330554,80.1024462,17z";

export default function EventDetailsSection() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const context = gsap.context(() => {
      gsap.fromTo(
        "[data-detail-reveal]",
        { autoAlpha: 0, y: 30 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".event-details-grid",
            start: "top 82%",
            once: true,
          },
        },
      );
    }, sectionRef);

    return () => context.revert();
  }, [prefersReducedMotion]);

  async function shareEvent() {
    const shareData = {
      title: "Sudharva Marathon 2027",
      text: "Join us at the Sudharva Marathon in Chennai on 24 January 2027.",
      url: window.location.href,
    };

    setShareMessage("");

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        setShareMessage("Event shared. See you at the starting line!");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setShareMessage("Sharing isn't available right now. Please try again.");
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareMessage("Event link copied. Pass it on to your running crew!");
    } catch {
      setShareMessage(
        "We couldn't copy the link. You can copy the page address from your browser.",
      );
    }
  }

  return (
    <section
      ref={sectionRef}
      id="event-details"
      aria-labelledby="event-details-heading"
      className="relative isolate overflow-hidden bg-background py-20 text-foreground sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-50"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--primary) 16%, transparent) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        aria-hidden="true"
        className="event-details-orbit pointer-events-none absolute right-[-9rem] top-8 z-0 size-96 rounded-full border border-border/70 sm:right-[-5rem] sm:size-[34rem]"
      >
        <div className="absolute inset-8 rounded-full border border-dashed border-accent/25" />
        <div className="absolute left-[12%] top-[20%] size-3 rounded-full bg-accent shadow-[0_0_30px_var(--accent)]" />
      </div>

      <div className="container-page relative z-10">
        <header
          id="event-overview"
          className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-3xl">
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary shadow-sm backdrop-blur"
            >
              <span
                className="size-2 rounded-full bg-accent"
                aria-hidden="true"
              />
              Your race-day field guide
            </motion.span>
            <motion.h2
              id="event-details-heading"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mt-5 text-4xl font-black leading-[1.04] tracking-tight text-foreground sm:text-5xl lg:text-6xl"
            >
              Make a date
              <span className="block font-serif font-normal italic text-accent">
                with a healthier tomorrow.
              </span>
            </motion.h2>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-5 max-w-2xl text-sm leading-7 text-ink-soft sm:text-base"
            >
              Everything you need to know before you lace up: the date, the
              venue, who is bringing us together, and where to get a hand.
            </motion.p>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 md:items-end">
            <motion.button
              type="button"
              onClick={shareEvent}
              whileHover={
                prefersReducedMotion ? undefined : { y: -3, scale: 1.02 }
              }
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              className="inline-flex min-h-12 items-center gap-3 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            >
              <ShareNetwork size={19} weight="bold" aria-hidden="true" />
              Share the event
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </motion.button>
            <p className="min-h-5 text-xs text-ink-soft" aria-live="polite">
              {shareMessage}
            </p>
          </div>
        </header>

        <div className="event-details-grid mt-10 grid gap-5 lg:mt-14 lg:grid-cols-12">
          <article
            data-detail-reveal
            className="relative isolate overflow-hidden rounded-[2rem] bg-primary p-7 text-primary-foreground shadow-xl shadow-primary/10 sm:p-10 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-14 z-0 size-64 rounded-full border-[34px] border-primary-foreground/10"
            />
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-foreground/70">
                <Calendar01Icon size={18} weight="fill" aria-hidden="true" />
                When
              </span>
              <span className="rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground/80">
                Save the date
              </span>
            </div>

            <p className="mt-9 text-sm font-semibold uppercase tracking-[0.24em] text-primary-foreground/70">
              Sunday
            </p>
            <p className="mt-2 text-6xl font-black leading-none tracking-[-0.06em] sm:text-7xl">
              24<span className="ml-1 text-3xl text-accent sm:text-4xl">.</span>
            </p>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                  January
                </p>
                <p className="mt-1 text-sm text-primary-foreground/75">
                  2027 · Chennai, India
                </p>
              </div>
              <span
                aria-hidden="true"
                className="mb-1 grid size-12 place-items-center rounded-full border border-primary-foreground/25 text-accent"
              >
                <Ticket size={22} weight="duotone" />
              </span>
            </div>

            <div className="mt-8 border-t border-primary-foreground/20 pt-5">
              <p className="text-xs leading-6 text-primary-foreground/75">
                Race-day timings will be shared with registered participants.
              </p>
            </div>
          </article>

          <article
            data-detail-reveal
            className="group relative overflow-hidden rounded-[2rem] border border-border bg-card/90 p-7 text-card-foreground shadow-lg shadow-primary/5 backdrop-blur sm:p-9 lg:col-span-7"
          >
            <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
              <div className="max-w-md">
                <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                  <GoogleMapsIcon size={16} weight="fill" aria-hidden="true" />
                  Where
                </span>
                <h3 className="mt-5 text-3xl font-black tracking-tight text-primary sm:text-5xl">
                  Ajeya Stadium
                </h3>
                <p className="mt-2 text-base font-semibold text-ink">
                  Avadi, Chennai
                </p>
                <p className="mt-1 text-sm text-ink-soft">Tamil Nadu, India</p>
              </div>
              <span
                aria-hidden="true"
                className="grid size-14 shrink-0 place-items-center rounded-2xl bg-muted text-primary transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105"
              >
                <Location01Icon size={27} weight="duotone" />
              </span>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-sm text-xs leading-6 text-ink-soft">
                Find the venue, plan your route, and arrive ready for the
                starting line.
              </p>
              <motion.a
                href={MAP_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={prefersReducedMotion ? undefined : { x: 3 }}
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-primary/20 px-5 py-2.5 text-sm font-bold text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:self-auto"
              >
                Open directions
                <ArrowSquareOut size={16} weight="bold" aria-hidden="true" />
              </motion.a>
            </div>
          </article>

          <article
            data-detail-reveal
            className="rounded-[2rem] border border-border bg-card/80 p-7 text-card-foreground shadow-md shadow-primary/5 sm:p-8 lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
              <Building01 size={20} weight="duotone" aria-hidden="true" />
              The people behind the purpose
            </span>
            <h3 className="mt-5 text-2xl font-black tracking-tight text-primary sm:text-3xl">
              Organised with heart.
            </h3>
            <p className="my-3 max-w-2xl text-sm leading-7 text-ink-soft">
              The Sudharva Marathon is organised by Appa Charitable Trust. We
              bring runners, families, students, organisations, and healthcare
              communities together to champion movement, diabetes awareness,
              early detection, and healthier living.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto mt-5">
              <Button
                render={<a href="mailto:sudharvarun@yahoo.com" />}
                nativeButton={false}
                variant="default"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-background px-5 py-2.5 text-sm font-bold text-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:w-auto"
                size="lg"
              >
                <Mail01 size={17} weight="bold" aria-hidden="true" />
                Contact Us
              </Button>

              <Button
                render={<a href="tel:+918445505533" />}
                nativeButton={false}
                variant="secondary"
                size="lg"
                className="min-h-11 w-full rounded-full px-5 py-2.5 text-sm sm:w-auto"
              >
                <Phone size={17} weight="bold" aria-hidden="true" />
                Reach Out
              </Button>
            </div>
          </article>

          <article
            data-detail-reveal
            className="relative isolate overflow-hidden rounded-[2rem] bg-primary p-7 text-primary-foreground shadow-lg shadow-primary/15 sm:p-8 lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-12 z-0 size-48 rounded-full border-xl border-primary-foreground/10"
            />
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary-foreground/75">
              <EnvelopeSimple size={17} weight="duotone" aria-hidden="true" />
              Registration &amp; support
            </span>
            <h3 className="mt-5 text-2xl text-background font-black tracking-tight sm:text-3xl">
              Questions? We&apos;re here.
            </h3>
            <p className="mt-3 text-sm leading-6 text-primary-foreground/80">
              Get help with registration or send the team an event query.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center justify-between gap-3 rounded-full bg-background px-5 py-2.5 text-sm font-bold text-foreground transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Go to registration
                <ArrowRight size={17} weight="bold" aria-hidden="true" />
              </Link>
              <a
                href="mailto:sudharvarun@yahoo.com"
                className="inline-flex min-h-11 items-center justify-between gap-3 rounded-full border border-primary-foreground/30 px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              >
                Email the event team
                <ArrowSquareOut size={16} weight="bold" aria-hidden="true" />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
