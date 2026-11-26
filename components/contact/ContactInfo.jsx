"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRightIcon,
  ClockIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const INFO = [
  {
    icon: EnvelopeIcon,
    title: "Email us",
    copy: "sudharvarun@yahoo.com",
    label: "Event team",
    href: "mailto:sudharvarun@yahoo.com",
    external: false,
  },
  {
    icon: PhoneIcon,
    title: "Call us",
    copy: "+91 84455 05533",
    label: "Mon–Sat, 10 AM – 6 PM",
    href: "tel:+918445505533",
    external: false,
  },
  {
    icon: MapPinIcon,
    title: "Visit us",
    copy: "Ajeya Stadium, Avadi, Chennai",
    label: "Tamil Nadu, India",
    href:
      "https://www.google.com/maps/place/Ajeya+Stadium/@13.1330554,80.1024462,17z",
    external: true,
  },
  {
    icon: ClockIcon,
    title: "Office hours",
    copy: "10:00 AM – 6:00 PM",
    label: "Monday to Saturday",
    href: null,
    external: false,
  },
];

export function ContactInfo() {
  return (
    <section
      aria-labelledby="contact-info-heading "
      className="relative isolate w-full overflow-hidden rounded-2xl border border-border bg-gradient-mesh px-5 py-6 sm:px-7 sm:py-8 lg:h-full lg:px-8 lg:py-9"
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-0 z-0 w-150 -translate-x-1/2 bg-linear-to-r from-primary/10 to-transparent blur-3xl sm:w-175"
      />

      <div className="relative z-10 mx-auto w-full max-w-xl">
        <div className="mx-auto max-w-lg text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary shadow-sm backdrop-blur mx-auto mb-4">
            <MapPinIcon size={14} weight="bold" aria-hidden="true" />
            Other ways to reach us
          </span>
          <h2 id="contact-info-heading" className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Find us here.!
          </h2>
          <p className="mt-4 max-w-md mx-auto text-sm leading-7 text-ink-soft sm:text-base">
            Prefer to talk to a human? Here&apos;s how you can reach the Sudharva
            Marathon team directly.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {INFO.map((item) => (
            <motion.div
              key={item.title}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "relative overflow-hidden rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm transition-all hover:border-primary/50 hover:shadow-md cursor-pointer group",
                !item.href ? "opacity-70 pointer-events-none" : ""
              )}
            >
              {item.href && (
                <Link
                  href={item.href}
                  target={item.external ? "_blank" : undefined}
                  rel={item.external ? "noreferrer" : undefined}
                  className="absolute inset-0 z-20"
                  aria-hidden="true"
                />
              )}
              <div className="relative z-10 flex items-start gap-3">
                <div className="shrink-0 size-9 rounded-xl border border-border/60 bg-background/60 flex items-center justify-center text-accent">
                  <item.icon size={20} weight="bold" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink-soft">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-foreground">
                    {item.title}
                  </p>
                  {item.copy && (
                    <p className="mt-1 text-sm text-ink-soft">{item.copy}</p>
                  )}
                </div>
              </div>
              {item.href && (
                <div className="absolute right-5 top-1/2 z-10 -translate-y-1/2 size-8 rounded-full bg-accent/10 text-accent flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRightIcon size={15} weight="bold" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
