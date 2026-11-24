"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heartbeat, Users, ArrowRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    num: "01",
    title: "Create your account",
    copy: "Sign up with your email or phone and verify with the OTP we send.",
  },
  {
    num: "02",
    title: "Pick your event",
    copy: "Choose your race category and complete your runner profile.",
  },
  {
    num: "03",
    title: "Join the movement",
    copy: "Get your bib, training tips, and race-day details.",
  },
];

export function RegisterSupport() {
  return (
    <section className="relative isolate overflow-hidden py-16 lg:py-24">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-accent/10 blur-[100px] -translate-y-1/4 translate-x-1/4"
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary shadow-sm backdrop-blur mx-auto mb-4">
            <Heartbeat size={14} weight="fill" aria-hidden="true" />
            Need help registering?
          </span>
          <h2 className="text-3xl font-black leading-[1.08] tracking-tight text-foreground sm:text-5xl">
            Ready to take your first step?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-sm leading-7 text-ink-soft sm:text-base">
            Not sure where to begin? We&apos;ll walk you through registration so
            you can focus on the starting line.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {STEPS.map((step) => (
            <motion.div
              key={step.num}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
              )}
            >
              <div
                className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-primary via-accent to-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"
              />
              <div className="relative z-10 flex items-center gap-3 mb-4">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  {step.num}
                </span>
                <div className="h-0.5 flex-1 bg-border" />
              </div>
              <h3 className="text-lg font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {step.copy}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center gap-6 rounded-2xl bg-primary px-5 py-7 text-center text-primary-foreground shadow-xl shadow-primary/20 sm:px-8 lg:flex-row lg:justify-between lg:gap-8 lg:px-10 lg:py-8 lg:text-left">
          <div className="flex min-w-0 items-center gap-3">
            <Users size={22} weight="bold" className="shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-bold text-primary-foreground">Still stuck with registration?</h3>
              <p className="mt-1 text-xs text-primary-foreground/80">
                Email us at{" "}
                <a
                  href="mailto:sudharvarun@yahoo.com"
                  className="underline underline-offset-4 transition-colors hover:text-accent-foreground"
                >
                  sudharvarun@yahoo.com
                </a>
              </p>
            </div>
          </div>
          <Link
            href="/register"
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-background px-6 py-2.5 text-sm font-bold text-foreground transition-all hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:w-auto"
          >
            Start registration <ArrowRight size={16} weight="bold" />
          </Link>
        </div>
      </div>
    </section>
  );
}
