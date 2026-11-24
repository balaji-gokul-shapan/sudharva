"use client";

import { useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  CheckCircleIcon,
  EnvelopeIcon,
  PaperPlaneTiltIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import apiClient from "@/lib/apiClient";
import { cn } from "@/lib/utils";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { Shield01Icon, UserIcon } from "@animateicons/react/huge";
import { Field } from "../registration/components/Field";
import { SearchSelect } from "../registration/components/SearchSelect";

const SUBJECTS = [
  { value: "registration", label: "Registration help" },
  { value: "event", label: "Event & race day" },
  { value: "partnership", label: "Partnership & sponsorship" },
  { value: "volunteer", label: "Volunteering" },
  { value: "other", label: "Other" },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// function Field({ label, children, id, error, required }) {
//   return (
//     <div className="flex flex-col gap-1.5">
//       <Label htmlFor={id} className="text-sm font-medium text-foreground">
//         {label}
//         {required && (
//           <span className="ml-1 text-xs text-accent" aria-hidden="true">
//             *
//           </span>
//         )}
//       </Label>
//       {children}
//       {error && (
//         <p
//           id={`${id}-error`}
//           className="mt-0.5 flex items-start gap-1.5 text-xs text-destructive"
//         >
//           <WarningCircleIcon
//             size={12}
//             className="mt-0.5 shrink-0"
//             aria-hidden="true"
//           />
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "registration",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [submitError, setSubmitError] = useState("");

  const validate = useCallback(() => {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your full name.";
    if (!form.email.trim()) next.email = "Please enter your email address.";
    else if (!emailPattern.test(form.email))
      next.email = "Please enter a valid email address.";
    if (!form.phone) next.phone = "Please enter a phone number.";
    if (!form.message.trim()) next.message = "Tell us how we can help.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [form]);

  const clearFieldError = (field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleChange = (field) => (value) => {
    const nextValue =
      typeof value === "string" ? value : (value?.target?.value ?? "");
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) clearFieldError(field);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setStatus("submitting");
    setSubmitError("");
    try {
      await apiClient.post("/contact", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone,
        subject: form.subject,
        message: form.message.trim(),
      });
      const duration = 2.5;
      const end = Date.now() + duration * 1000;
      const rootStyles = getComputedStyle(document.documentElement);
      const confettiColors = [
        rootStyles.getPropertyValue("--primary").trim(),
        rootStyles.getPropertyValue("--accent").trim(),
      ];
      (function frame() {
        confetti({
          particleCount: 6,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: confettiColors,
        });
        confetti({
          particleCount: 6,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: confettiColors,
        });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
      setForm({
        name: "",
        email: "",
        phone: "",
        subject: "registration",
        message: "",
      });
      setErrors({});
      setStatus("success");
    } catch (error) {
      const responseMessage = error?.response?.data?.error;
      setStatus("error");
      setSubmitError(
        typeof responseMessage === "string"
          ? responseMessage
          : "Something went wrong while sending. Please try again or email us directly.",
      );
    }
  };
  return (
    <section
      id="write-to-us"
      aria-labelledby="contact-form-heading"
      className="relative isolate w-full overflow-hidden rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-lg shadow-primary/5 sm:p-8 lg:h-full lg:p-9 xl:p-10"
    >
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-12 z-0 size-64 rounded-full border border-accent/10 blur-[60px]"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -left-12 z-0 size-48 rounded-full border border-primary/10 blur-[60px]"
      />

      <div className="relative z-10 max-w-lg">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
          <EnvelopeIcon size={15} weight="bold" aria-hidden="true" />
          Send us a message
        </span>
        <h2
          id="contact-form-heading"
          className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl"
        >
          Drop us a line
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
          We read every message and usually reply within one business day.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="relative z-10 mt-8 space-y-5"
      >
        <div className="grid gap-x-5 gap-y-6 md:grid-cols-2">
          <Field
            id="contact-name"
            name="name"
            label="Full name"
            placeholder="e.g. Arjun"
            value={form.name}
            onChange={(event) => {
              const value = event.target.value.replace(/[^a-zA-Z\s]/g, "");
              handleChange("name")(value);
            }}
            icon={UserIcon}
            error={errors.name}
            autoComplete="name"
            disabled={status === "submitting"}
          />
          <Field
            id="contact-email"
            name="email"
            type="email"
            label="Email address"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange("email")}
            icon={EnvelopeIcon}
            error={errors.email}
            autoComplete="email"
            disabled={status === "submitting"}
          />
          <div className="min-w-0">
            <label
              htmlFor="contact-phone"
              className="mb-2 block text-sm font-semibold text-foreground"
            >
              Mobile number <span className="text-accent" aria-hidden="true">*</span>
            </label>
            <PhoneInput
              id="contact-phone"
              value={form.phone}
              onChange={(value) => handleChange("phone")(value || "")}
              country="in"
              international
              placeholder="+91 98765 43210"
              disabled={status === "submitting"}
              className={cn(
                "flex min-h-12 w-full items-center rounded-xl border border-border bg-background px-3 text-sm transition focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/10 [&_.PhoneInputCountry]:mr-2 [&_.PhoneInputCountrySelect]:h-full [&_.PhoneInputInput]:min-w-0 [&_.PhoneInputInput]:flex-1 [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:px-2 [&_.PhoneInputInput]:py-3 [&_.PhoneInputInput]:text-sm [&_.PhoneInputInput]:outline-none [&_.PhoneInputInput]:placeholder:text-ink-soft/60",
                errors.phone && "border-destructive focus-within:border-destructive",
              )}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            />
            {errors.phone && (
              <p id="contact-phone-error" className="mt-1.5 text-xs font-medium text-destructive">
                {errors.phone}
              </p>
            )}
          </div>
          <SearchSelect
            id="contact-subject"
            name="subject"
            label="Subject"
            placeholder="Select subject"
            searchPlaceholder="Search subject"
            value={form.subject}
            onChange={handleChange("subject")}
            options={SUBJECTS}
            icon={Shield01Icon}
            error={errors.subject}
            required={false}
            disabled={status === "submitting"}
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="contact-message"
            className="mb-2 block text-sm font-semibold text-foreground"
          >
            Message <span className="text-accent" aria-hidden="true">*</span>
          </label>
          <Textarea
            id="contact-message"
            name="message"
            rows={5}
            value={form.message}
            onChange={handleChange("message")}
            disabled={status === "submitting"}
            placeholder="Tell us more about how we can help you..."
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={cn(
              "min-h-32 resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-ink-soft/60 focus-visible:border-accent focus-visible:ring-4 focus-visible:ring-accent/10 disabled:bg-muted/50 md:text-sm",
              errors.message && "border-destructive focus-visible:border-destructive",
            )}
          />
          {errors.message && (
            <p id="contact-message-error" className="mt-1.5 text-xs font-medium text-destructive">
              {errors.message}
            </p>
          )}
        </div>

        {submitError && (
          <p className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <WarningCircleIcon
              size={17}
              className="mt-0.5 shrink-0"
              aria-hidden="true"
            />
            {submitError}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full min-h-12 rounded-xl bg-primary px-8 py-3.5 font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-accent hover:text-accent-foreground hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          disabled={status === "submitting"}
        >
          <motion.span whileHover={{ x: 2 }} className="inline-flex">
            {status === "submitting" ? "Sending your message…" : "Send message"}
          </motion.span>
          <PaperPlaneTiltIcon size={17} weight="bold" aria-hidden="true" />
        </Button>
      </form>
      <AnimatePresence initial={false}>
        {status === "success" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="mt-6 rounded-xl border border-success/20 bg-success/5 p-6 text-center shadow-lg shadow-success/10"
          >
            <motion.span
              className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-success text-success-foreground shadow-lg"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <CheckCircleIcon size={34} weight="fill" />
            </motion.span>
            <h3 className="text-lg font-bold text-success-foreground">
              Message sent!
            </h3>
            <p className="mt-2 text-sm text-success-foreground/80">
              Thanks for reaching out. We&apos;ll get back to you shortly.
            </p>
          </motion.div>
        )}
        {status === "error" && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="mt-6 rounded-xl border border-destructive/20 bg-destructive/5 p-6 text-center shadow-lg shadow-destructive/10"
          >
            <WarningCircleIcon
              size={34}
              weight="fill"
              className="mx-auto mb-3 text-destructive"
            />
            <h3 className="text-lg font-bold text-destructive">
              Sending failed
            </h3>
            <p className="mt-2 text-sm text-destructive/80">
              Please try again or email us directly.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
