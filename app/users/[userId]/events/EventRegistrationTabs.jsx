"use client";

import { useState } from "react";
import GooeyNav from "@/components/animation/GooeyNav";

const items = [
  { label: "Upcoming Events", href: "#" },
  { label: "My Registrations", href: "#" },
  { label: "Past Events", href: "#" },
];

export default function EventRegistrationTabs({ children }) {
  const [activeIndex, setActiveIndex] = useState(1);

  return (
    <div className="space-y-6">
      <GooeyNav
        items={items}
        activeIndex={activeIndex}
        onChange={setActiveIndex}
        size="xl"
        frame
        particleCount={27}
        spread={0}
        animationTime={200}
        timeVariance={300}
        gooeyness={0.5}
        wobble={0.5}
        hoverEffect
      />

      <div
        role="tabpanel"
        aria-label={`${items[activeIndex].label} panel`}
        aria-live="polite"
      >
        {activeIndex === 1 ? (
          <div className="space-y-6">{children}</div>
        ) : (
          <section className="rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
              {items[activeIndex].label}
            </p>
            <h2 className="mt-2 text-xl font-bold text-foreground">
              {activeIndex === 0
                ? "Upcoming event listings aren’t available here yet."
                : "Your past event history will appear here."}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
              {activeIndex === 0
                ? "Your event details are available under My Registrations."
                : "There are no past event details to show yet."}
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
