"use client";

import { ContactHero } from "./ContactHero";
import { ContactForm } from "./ContactForm";
import { ContactInfo } from "./ContactInfo";
import { FAQ } from "./FAQ";
import { RegisterSupport } from "./RegisterSupport";

export function ContactPage() {
  return (
    <div className="relative z-0">
      <ContactHero />
      <section className="relative isolate overflow-hidden bg-background py-14 sm:py-16 lg:py-20">
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-8 xl:gap-10">
            <div className="min-w-0 lg:col-span-7 lg:flex">
              <ContactForm />
            </div>
            <div className="min-w-0 lg:col-span-5 lg:flex">
              <ContactInfo />
            </div>
          </div>
        </div>
      </section>
      <FAQ />
      <RegisterSupport />
    </div>
  );
}
