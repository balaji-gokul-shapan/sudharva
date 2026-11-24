"use client";

import { useState } from "react";
import {
  ArrowRightIcon,
  CaretDownIcon,
  QuestionIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    id: "register",
    q: "How can I register for the Sudharva Marathon?",
    a:
      "Visit our registration page, enter your email or phone, verify with the OTP we send, and complete your profile. You can register as an individual or with an organisation promo code.",
    link: "/register",
    linkLabel: "Start registration →",
  },
  {
    id: "categories",
    q: "What race categories are available?",
    a:
      "We offer multiple distances including the full marathon, half marathon, 10K, and 5K fun run, plus a senior citizens category. Choose the distance that matches your pace.",
    link: null,
    linkLabel: null,
  },
  {
    id: "venue",
    q: "Where is the venue and how do I reach it?",
    a:
      "The marathon starts at Ajeya Stadium, Avadi, Chennai. You can reach us by Metro, bus, taxi, or car. Detailed directions are shared with registered participants a week before race day.",
    link: null,
    linkLabel: null,
  },
  {
    id: "edit",
    q: "Can I edit my registration details?",
    a:
      "Yes. Log in to your Sudharva account and visit your profile to update details before the registration deadline. For help, email the event team.",
    link: null,
    linkLabel: null,
  },
  {
    id: "refund",
    q: "What is the refund policy?",
    a:
      "Registrations are non-refundable once processed, but you may transfer your bib to another person up to 14 days before the event, subject to a small processing fee.",
    link: null,
    linkLabel: null,
  },
  {
    id: "group",
    q: "Do you support group or corporate registration?",
    a:
      "Absolutely. Organisations can register teams together using a promo code and manage participation under one dashboard. Contact us for a corporate partnership.",
    link: "/contact",
    linkLabel: "Email the team →",
  },
];

export function FAQ() {
  const [openId, setOpenId] = useState("register");

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };
  return (
    <section className="relative isolate overflow-hidden py-16 lg:py-24 bg-background">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-primary/10 blur-[100px] -translate-y-1/3"
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary shadow-sm backdrop-blur mx-auto mb-4">
            <QuestionIcon size={14} weight="fill" aria-hidden="true" />
            Frequently asked
          </span>
          <h2 className="text-3xl font-black tracking-tight text-foreground sm:text-5xl">
            Quick answers
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-sm leading-7 text-ink-soft sm:text-base">
            Can&apos;t find what you&apos;re looking for? We&apos;re just a message away.
          </p>
        </div>

        <div className="space-y-2">
          {FAQS.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggle(faq.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${faq.id}`}
                  className={cn(
                    "flex min-h-14 w-full items-center justify-between gap-3 px-5 py-4 text-left text-sm font-semibold text-foreground",
                    isOpen && "bg-accent/10 text-accent"
                  )}
                >
                  <QuestionIcon size={16} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                  {faq.q}
                  <span
                    className={cn(
                      "shrink-0 transition-transform duration-300 ease-out",
                      isOpen && "rotate-180"
                    )}
                  >
                    <CaretDownIcon size={16} weight="bold" />
                  </span>
                </Button>

                <div
                  id={`faq-panel-${faq.id}`}
                  aria-hidden={!isOpen}
                  className={cn(
                    "grid border-t border-border/40 bg-background/30 transition-[grid-template-rows,opacity] duration-300 ease-out",
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="px-5 pb-5 pt-3">
                      <p className="text-sm leading-relaxed text-ink-soft">
                        {faq.a}
                      </p>
                      {faq.link && (
                        <div className="mt-4 flex items-center gap-2">
                          <Link
                            href={faq.link}
                            tabIndex={isOpen ? 0 : -1}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary underline-offset-4 hover:underline"
                          >
                            {faq.linkLabel}
                            <ArrowRightIcon size={14} weight="bold" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 border-t border-border/60 pt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-sm text-ink-soft">Still need help?</p>
          <Link
            href="/contact"
            className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-primary px-4 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Write to us <ArrowRightIcon size={14} weight="bold" />
          </Link>
        </div>
      </div>
    </section>
  );
}

