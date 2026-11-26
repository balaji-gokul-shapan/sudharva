"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowRight02 } from "@animateicons/react/huge";

gsap.registerPlugin(ScrollTrigger);

const blobVariants = {
  float: { y: [0, -20, 0], x: [0, 15, 0] },
};

export function ContactHero() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-contact-reveal]",
        { autoAlpha: 0, y: 40 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        }
      );

      gsap.to(".contact-orbit", {
        rotation: 360,
        duration: 50,
        repeat: -1,
        ease: "none",
        transformOrigin: "50% 50%",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="contact-hero"
      aria-labelledby="contact-hero-heading"
      className="relative isolate overflow-hidden py-16 lg:py-24"
    >
      {/* Decorative background layer */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          aria-hidden="true"
          className="contact-orbit absolute top-[-10%] left-[-10%] z-0 size-[600px] rounded-full border border-accent/20 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="contact-orbit absolute bottom-[-8%] right-[-8%] z-0 size-[700px] rounded-full border border-primary/20 blur-[80px]"
        />
        <div
          aria-hidden="true"
          className="absolute top-20 right-12 z-0 size-64 rounded-full bg-accent/10 blur-[64px]"
          style={{ animation: "float 6s ease-in-out infinite" }}
        />
        <div
          aria-hidden="true"
          className="absolute bottom-24 left-20 z-0 size-80 rounded-full bg-primary/10 blur-[64px]"
          style={{ animation: "float 7s ease-in-out infinite" }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-t from-background via-transparent to-transparent"
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center" data-contact-reveal>
          <motion.span
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-primary shadow-sm backdrop-blur"
          >
            <span className="size-2 rounded-full bg-accent" aria-hidden="true" />
            Get in touch
          </motion.span>

          <h1
            id="contact-hero-heading"
            data-contact-reveal
            className="mt-5 text-4xl font-black leading-[1.04] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
          >
            Have a question?<br />
            <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary">
              We&apos;d love to hear from you.
            </span>
          </h1>

          <p
            data-contact-reveal
            className="mt-6 max-w-xl mx-auto text-sm leading-7 text-ink-soft sm:text-base"
          >
            Whether you need help with registration, have a question about race
            day, or want to partner with us — drop us a line and we&apos;ll get
            back to you shortly.
          </p>

          <div className="mt-10 flex justify-center" data-contact-reveal>
            <Button
              asChild
              size="lg"
              render={<a href="#write-to-us" />}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-8 py-6.5 text-primary-foreground shadow-lg shadow-primary/20 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent transition-transform hover:-translate-y-1"
            >
              Write to us <ArrowRight02 size={17} weight="bold" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
