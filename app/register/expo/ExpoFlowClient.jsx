"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Buildings,
  CalendarBlank,
  Check,
  CheckCircle,
  Clock,
  EnvelopeSimple,
  Lightning,
  MapPin,
  Monitor,
  Package,
  Phone,
  ShieldCheck,
  Sparkle,
  Storefront,
  UsersThree,
} from "@phosphor-icons/react";
import StallInfoSection from "./components/StallInfoSection";
import ExhibitorInfoSection from "./components/ExhibitorInfoSection";
import {
  ADD_ONS,
  BOOTHS,
  STEPS,
  formatMoney,
  initialForm,
} from "./datas/expoData";
import ExpoAddonSection from "./components/ExpoAddonSection";
import DynamicRegistrationFlow from "@/components/registration/DynamicRegistrationFlow";

export function LegacyExpoFlowClient() {
  const rootRef = useRef(null);
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedBoothId, setSelectedBoothId] = useState("");
  const [selectedAddOns, setSelectedAddOns] = useState(["power"]);
  const [form, setForm] = useState(initialForm);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const selectedBooth = BOOTHS.find((booth) => booth.id === selectedBoothId);
  const addOnTotal = useMemo(
    () =>
      ADD_ONS.filter((item) => selectedAddOns.includes(item.id)).reduce(
        (total, item) => total + item.price,
        0,
      ),
    [selectedAddOns],
  );
  const subtotal = (selectedBooth?.price ?? 0) + addOnTotal;
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;

  useEffect(() => {
    if (prefersReducedMotion || !rootRef.current) return;

    const context = gsap.context(() => {
      gsap.from("[data-expo-reveal]", {
        y: 28,
        autoAlpha: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
      });
    }, rootRef);

    return () => context.revert();
  }, [prefersReducedMotion]);

  const updateForm = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setError("");
  };

  const toggleAddOn = (id) => {
    setSelectedAddOns((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const nextStep = () => {
    if (step === 1) {
      const required = [form.company, form.contactName, form.email, form.phone];
      if (required.some((value) => !value.trim())) {
        setError("Please complete the company and contact fields.");
        return;
      }
      if (!/^\S+@\S+\.\S+$/.test(form.email)) {
        setError("Please enter a valid email address.");
        return;
      }
    }

    if (step === 3 && !accepted) {
      setError("Please accept the exhibition guidelines to continue.");
      return;
    }

    setError("");
    setDirection(1);
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const previousStep = () => {
    setError("");
    setDirection(-1);
    setStep((current) => Math.max(current - 1, 0));
  };

  const submitRequest = () => {
    if (!accepted) {
      setError("Please accept the exhibition guidelines to continue.");
      return;
    }
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-3xl py-10"
      >
        <div className="relative overflow-hidden rounded-lg border border-border bg-card p-7 text-center shadow-xl sm:p-12">
          <motion.div
            initial={prefersReducedMotion ? false : { scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 14 }}
            className="mx-auto grid size-20 place-items-center rounded-full bg-success/10 text-success"
          >
            <CheckCircle size={42} weight="duotone" />
          </motion.div>
          <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
            Request received
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">
            Your brand is on the floor plan.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-ink-soft">
            We have reserved {selectedBooth.id} for 24 hours while the Expo team
            verifies your request. A confirmation will be sent to {form.email}.
          </p>
          <div className="mx-auto mt-7 grid max-w-xl grid-cols-3 divide-x divide-border rounded-lg border border-border bg-background py-4">
            <div>
              <strong className="block">{selectedBooth.id}</strong>
              <span className="text-xs text-ink-soft">Booth</span>
            </div>
            <div>
              <strong className="block">24 hours</strong>
              <span className="text-xs text-ink-soft">Hold period</span>
            </div>
            <div>
              <strong className="block">{formatMoney(total)}</strong>
              <span className="text-xs text-ink-soft">Estimated</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setStep(0);
              setAccepted(false);
            }}
            className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-background px-5 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary"
          >
            Start another request
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div ref={rootRef} className="w-full max-w-7xl py-3 sm:py-4">
      <div
        data-expo-reveal
        className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
            <Sparkle size={15} weight="fill" /> Exhibitor studio
          </p>
          <h1 className="mt-2 max-w-2xl font-serif text-3xl font-bold text-foreground sm:text-4xl">
            Build your Expo presence.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
            Choose a high-visibility space, configure your setup, and send one
            polished request to the Expo team.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-soft">
          <CalendarBlank size={18} className="text-primary" />
          <span>
            <strong className="block text-foreground">23-24 Jan 2027</strong>
            Ajeya Stadium, Chennai
          </span>
        </div>
      </div>

      <div
        data-expo-reveal
        className="grid overflow-hidden rounded-lg border border-border bg-card shadow-xl shadow-primary/10 lg:grid-cols-[260px_minmax(0,1fr)]"
      >
        <aside className="border-b min-h-[33rem] border-border bg-muted/40 p-5 lg:border-b-0 lg:border-r sm:p-6">
          <div className="flex items-center gap-2 lg:block">
            {STEPS.map((item, index) => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  if (index < step) {
                    setDirection(-1);
                    setStep(index);
                    setError("");
                  }
                }}
                className={`group relative flex flex-1 items-center gap-3 rounded-md px-2 py-2.5 text-left transition lg:mb-2 lg:w-full ${index === step ? "bg-card text-foreground shadow-sm" : "text-ink-soft"}`}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold ${index < step ? "border-success bg-success text-white" : index === step ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}
                >
                  {index < step ? <Check size={15} weight="bold" /> : index + 1}
                </span>
                <span className="hidden min-w-0 sm:block">
                  <span className="block truncate text-sm font-bold">
                    {item.title}
                  </span>
                  <span className="mt-0.5 hidden text-[10px] lg:block">
                    Step {index + 1} of {STEPS.length}
                  </span>
                </span>
              </button>
            ))}
          </div>

          {selectedBooth && (
            <div className="mt-7 hidden border-t border-border pt-6 lg:block">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
                Your selection
              </p>
              <p className="mt-3 text-2xl font-black text-primary">
                {selectedBooth.id}
              </p>
              <p className="text-sm font-semibold text-foreground">
                {selectedBooth.zone} zone
              </p>
              <p className="mt-1 text-xs text-ink-soft">{selectedBooth.size}</p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <span className="text-xs text-ink-soft">Estimated total</span>
                <strong className="text-sm text-foreground">
                  {formatMoney(total)}
                </strong>
              </div>
            </div>
          )}
        </aside>

        <div className="flex min-w-0 flex-col">
          <div className="flex-1 p-4 sm:p-5 lg:p-6">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, x: direction * 28 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, x: direction * -28 }
                }
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                {step === 0 && (
                  <ExhibitorInfoSection form={form} updateForm={updateForm} />
                )}

                {step === 1 && (
                  <StallInfoSection
                    selectedBoothId={selectedBoothId}
                    setSelectedBoothId={setSelectedBoothId}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                )}

                {step === 2 && (
                  <ExpoAddonSection
                    selectedAddOns={selectedAddOns}
                    toggleAddOn={toggleAddOn}
                  />
                )}

                {step === 3 && (
                  <section>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                      Final review
                    </p>
                    <h2 className="mt-1 text-2xl font-black text-foreground">
                      One last look.
                    </h2>
                    <div className="mt-6 overflow-hidden rounded-lg border border-border">
                      <div className="grid gap-5 bg-muted/40 p-5 sm:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                            Exhibitor
                          </p>
                          <p className="mt-2 font-bold text-foreground">
                            {form.company}
                          </p>
                          <p className="mt-1 text-xs text-ink-soft">
                            {form.contactName} · {form.category}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                            Space
                          </p>
                          <p className="mt-2 font-bold text-foreground">
                            Booth {selectedBooth.id}
                          </p>
                          <p className="mt-1 text-xs text-ink-soft">
                            {selectedBooth.size} · {selectedBooth.position}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-3 p-5 text-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-soft">Booth rental</span>
                          <strong>{formatMoney(selectedBooth.price)}</strong>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-soft">
                            Add-ons ({selectedAddOns.length})
                          </span>
                          <strong>{formatMoney(addOnTotal)}</strong>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-ink-soft">GST (18%)</span>
                          <strong>{formatMoney(tax)}</strong>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-border pt-3 text-base">
                          <span className="font-bold">Estimated total</span>
                          <strong className="text-primary">
                            {formatMoney(total)}
                          </strong>
                        </div>
                      </div>
                    </div>
                    <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink-soft">
                      <input
                        type="checkbox"
                        checked={accepted}
                        onChange={(event) => setAccepted(event.target.checked)}
                        className="mt-1 size-4 accent-primary"
                      />
                      <span>
                        I confirm these are sample booking details and accept
                        the exhibitor setup and safety guidelines.
                      </span>
                    </label>
                    <div className="mt-5 flex items-center gap-3 rounded-md bg-success/8 px-4 py-3 text-xs text-success">
                      <ShieldCheck size={20} className="shrink-0" />
                      <span>
                        No payment is collected in this sample flow. The Expo
                        team confirms the final quotation.
                      </span>
                    </div>
                  </section>
                )}
              </motion.div>
            </AnimatePresence>

            {error ? (
              <p
                role="alert"
                className="mt-5 text-sm font-semibold text-destructive"
              >
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-5 py-3 sm:px-6">
            <button
              type="button"
              onClick={previousStep}
              disabled={step === 0}
              className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-bold text-ink-soft transition hover:bg-muted disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              type="button"
              onClick={step === STEPS.length - 1 ? submitRequest : nextStep}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90"
            >
              {step === STEPS.length - 1 ? "Send request" : "Continue"}{" "}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div
        data-expo-reveal
        className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-soft"
      >
        <span className="inline-flex items-center gap-2">
          <Buildings size={15} /> Sudharva Expo 2027
        </span>
        <span className="inline-flex items-center gap-2">
          <EnvelopeSimple size={15} /> sudharvarun@yahoo.com
        </span>
        <span className="inline-flex items-center gap-2">
          <Phone size={15} /> +91 84455 05533
        </span>
      </div>
    </div>
  );
}

export default function ExpoFlowClient({ layout = "stepper" }) {
  const prefersReducedMotion = useReducedMotion();
  const expoInitialValues = useMemo(
    () => ({
      ...initialForm,
      selectedBoothId: "",
      selectedAddOns: ["power"],
      accepted: false,
    }),
    [],
  );

  const steps = useMemo(
    () => [
      {
        id: "details",
        title: "Tell us about you",
        short: "Details",
        validate: (values) => {
          const required = [
            values.company,
            values.contactName,
            values.email,
            values.phone,
          ];
          if (required.some((value) => !String(value || "").trim())) {
            return "Please complete the company and contact fields.";
          }
          if (!/^\S+@\S+\.\S+$/.test(values.email)) {
            return "Please enter a valid email address.";
          }
          return "";
        },
        render: ({ values, setValue }) => (
          <ExhibitorInfoSection
            form={values}
            updateForm={(event) =>
              setValue(event.target.name, event.target.value)
            }
          />
        ),
      },
      {
        id: "space",
        title: "Choose a space",
        short: "Space",
        validate: (values) =>
          values.selectedBoothId ? "" : "Please select an expo booth.",
        render: ({ values, setValue }) => (
          <StallInfoSection
            selectedBoothId={values.selectedBoothId}
            setSelectedBoothId={(value) => setValue("selectedBoothId", value)}
            prefersReducedMotion={prefersReducedMotion}
          />
        ),
      },
      {
        id: "setup",
        title: "Build your setup",
        short: "Setup",
        render: ({ values, setValue }) => (
          <ExpoAddonSection
            selectedAddOns={values.selectedAddOns}
            toggleAddOn={(id) =>
              setValue(
                "selectedAddOns",
                values.selectedAddOns.includes(id)
                  ? values.selectedAddOns.filter((item) => item !== id)
                  : [...values.selectedAddOns, id],
              )
            }
          />
        ),
      },
      {
        id: "review",
        title: "Review request",
        short: "Review",
        validate: (values) =>
          values.accepted
            ? ""
            : "Please accept the exhibition guidelines to continue.",
        render: ({ values, setValue }) => {
          const selectedBooth = BOOTHS.find(
            (booth) => booth.id === values.selectedBoothId,
          );
          const addOnTotal = ADD_ONS.filter((item) =>
            values.selectedAddOns.includes(item.id),
          ).reduce((total, item) => total + item.price, 0);
          const subtotal = (selectedBooth?.price ?? 0) + addOnTotal;
          const tax = Math.round(subtotal * 0.18);
          const total = subtotal + tax;

          return (
            <section>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                Final review
              </p>
              <h2 className="mt-1 text-2xl font-black text-foreground">
                One last look.
              </h2>
              <div className="mt-6 overflow-hidden rounded-lg border border-border">
                <div className="grid gap-5 bg-muted/40 p-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                      Exhibitor
                    </p>
                    <p className="mt-2 font-bold text-foreground">
                      {values.company}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {values.contactName} · {values.category}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ink-soft">
                      Space
                    </p>
                    <p className="mt-2 font-bold text-foreground">
                      Booth {selectedBooth?.id || "Not selected"}
                    </p>
                    <p className="mt-1 text-xs text-ink-soft">
                      {selectedBooth?.size} · {selectedBooth?.position}
                    </p>
                  </div>
                </div>
                <div className="space-y-3 p-5 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-soft">Booth rental</span>
                    <strong>{formatMoney(selectedBooth?.price ?? 0)}</strong>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-soft">
                      Add-ons ({values.selectedAddOns.length})
                    </span>
                    <strong>{formatMoney(addOnTotal)}</strong>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-ink-soft">GST (18%)</span>
                    <strong>{formatMoney(tax)}</strong>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-border pt-3 text-base">
                    <span className="font-bold">Estimated total</span>
                    <strong className="text-primary">{formatMoney(total)}</strong>
                  </div>
                </div>
              </div>
              <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6 text-ink-soft">
                <input
                  type="checkbox"
                  checked={values.accepted}
                  onChange={(event) => setValue("accepted", event.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  I confirm these are sample booking details and accept the
                  exhibitor setup and safety guidelines.
                </span>
              </label>
              <div className="mt-5 flex items-center gap-3 rounded-md bg-success/8 px-4 py-3 text-xs text-success">
                <ShieldCheck size={20} className="shrink-0" />
                <span>
                  No payment is collected in this sample flow. The Expo team
                  confirms the final quotation.
                </span>
              </div>
            </section>
          );
        },
      },
    ],
    [prefersReducedMotion],
  );

  const header = (
    <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
          <Sparkle size={15} weight="fill" /> Exhibitor studio
        </p>
        <h1 className="mt-2 max-w-2xl font-serif text-3xl font-bold text-foreground sm:text-4xl">
          Build your Expo presence.
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
          Choose a space, configure your setup, and send one polished request.
        </p>
      </div>
      <div className="flex items-center gap-3 text-xs text-ink-soft">
        <CalendarBlank size={18} className="text-primary" />
        <span>
          <strong className="block text-foreground">23-24 Jan 2027</strong>
          Ajeya Stadium, Chennai
        </span>
      </div>
    </div>
  );

  const footer = (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-soft">
      <span className="inline-flex items-center gap-2">
        <Buildings size={15} /> Sudharva Expo 2027
      </span>
      <span className="inline-flex items-center gap-2">
        <EnvelopeSimple size={15} /> sudharvarun@yahoo.com
      </span>
      <span className="inline-flex items-center gap-2">
        <Phone size={15} /> +91 84455 05533
      </span>
    </div>
  );

  return (
    <DynamicRegistrationFlow
      layout={layout}
      steps={steps}
      initialValues={expoInitialValues}
      header={header}
      footer={footer}
      onSubmit={async (values) => values}
      renderSummary={({ values }) => {
        const selectedBooth = BOOTHS.find(
          (booth) => booth.id === values.selectedBoothId,
        );
        const addOnTotal = ADD_ONS.filter((item) =>
          values.selectedAddOns.includes(item.id),
        ).reduce((total, item) => total + item.price, 0);
        const total = Math.round(
          ((selectedBooth?.price ?? 0) + addOnTotal) * 1.18,
        );

        if (!selectedBooth) return null;
        return (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
              Your selection
            </p>
            <p className="mt-3 text-2xl font-black text-primary">
              {selectedBooth.id}
            </p>
            <p className="text-sm font-semibold text-foreground">
              {selectedBooth.zone} zone
            </p>
            <p className="mt-1 text-xs text-ink-soft">{selectedBooth.size}</p>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs text-ink-soft">Estimated total</span>
              <strong className="text-sm text-foreground">
                {formatMoney(total)}
              </strong>
            </div>
          </div>
        );
      }}
      renderSuccess={({ values, reset }) => {
        const selectedBooth = BOOTHS.find(
          (booth) => booth.id === values.selectedBoothId,
        );
        const addOnTotal = ADD_ONS.filter((item) =>
          values.selectedAddOns.includes(item.id),
        ).reduce((total, item) => total + item.price, 0);
        const total = Math.round(
          ((selectedBooth?.price ?? 0) + addOnTotal) * 1.18,
        );

        return (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-3xl py-10"
          >
            <div className="rounded-lg border border-border bg-card p-7 text-center shadow-xl sm:p-12">
              <div className="mx-auto grid size-20 place-items-center rounded-full bg-success/10 text-success">
                <CheckCircle size={42} weight="duotone" />
              </div>
              <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                Request received
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-foreground sm:text-4xl">
                Your brand is on the floor plan.
              </h1>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-ink-soft">
                Booth {selectedBooth?.id} is held for 24 hours. A confirmation
                will be sent to {values.email}.
              </p>
              <div className="mx-auto mt-7 grid max-w-xl grid-cols-3 divide-x divide-border rounded-lg border border-border bg-background py-4">
                <div>
                  <strong className="block">{selectedBooth?.id}</strong>
                  <span className="text-xs text-ink-soft">Booth</span>
                </div>
                <div>
                  <strong className="block">24 hours</strong>
                  <span className="text-xs text-ink-soft">Hold period</span>
                </div>
                <div>
                  <strong className="block">{formatMoney(total)}</strong>
                  <span className="text-xs text-ink-soft">Estimated</span>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-background px-5 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary"
              >
                Start another request
              </button>
            </div>
          </motion.div>
        );
      }}
    />
  );
}
