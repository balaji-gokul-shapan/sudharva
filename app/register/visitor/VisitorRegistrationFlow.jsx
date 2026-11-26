"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle,
  EnvelopeSimple,
  GenderIntersex,
  IdentificationCard,
  MapPin,
  Phone,
  Sparkle,
  User,
} from "@phosphor-icons/react";
import DynamicRegistrationFlow from "@/components/registration/DynamicRegistrationFlow";
import { Field } from "@/components/registration/components/Field";
import { SearchSelect } from "@/components/registration/components/SearchSelect";
import { cn } from "@/lib/utils";

const AGE_GROUPS = ["Under 18", "18-24", "25-34", "35-44", "45-54", "55+"];
const GENDERS = ["Female", "Male", "Non-binary", "Prefer not to say"];
const PARTICIPANT_TYPES = ["Runner", "Non-runner"];
const COMMUNITIES = ["Individual", "Corporate", "School", "Community group"];
const FITNESS_INTERESTS = [
  "Running",
  "Walking",
  "Cycling",
  "Yoga",
  "Strength training",
  "Wellness activities",
];

const initialValues = {
  name: "",
  mobile: "",
  email: "",
  ageGroup: "",
  gender: "",
  city: "",
  participantType: "",
  community: "",
  fitnessInterests: [],
  consent: false,
};

function ChoiceGroup({ label, name, options, value, onChange, required = true }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 block text-sm font-semibold text-foreground">
        {label}{" "}
        {required ? <span className="text-accent" aria-hidden="true">*</span> : null}
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label
            key={option}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border bg-background px-3 text-sm transition",
              value === option
                ? "border-primary bg-primary/5 text-foreground"
                : "border-border text-ink-soft hover:border-primary/40",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={(event) => onChange(event.target.value)}
              className="accent-primary"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function VisitorDetails({ values, setValue }) {
  const updateInput = (event) => setValue(event.target.name, event.target.value);
  const toggleInterest = (interest) => {
    setValue(
      "fitnessInterests",
      values.fitnessInterests.includes(interest)
        ? values.fitnessInterests.filter((item) => item !== interest)
        : [...values.fitnessInterests, interest],
    );
  };

  return (
    <section>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
        Visitor details
      </p>
      <h2 className="mt-1 text-2xl font-black text-foreground sm:text-3xl">
        Tell us about yourself.
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        Help us tailor event updates, activities, and visitor services.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field
          id="visitor-name"
          name="name"
          label="Name"
          placeholder="Your full name"
          value={values.name}
          onChange={updateInput}
          icon={User}
          autoComplete="name"
        />
        <Field
          id="visitor-mobile"
          name="mobile"
          label="Mobile"
          type="tel"
          placeholder="+91 98765 43210"
          value={values.mobile}
          onChange={updateInput}
          icon={Phone}
          autoComplete="tel"
        />
        <Field
          id="visitor-email"
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={updateInput}
          icon={EnvelopeSimple}
          autoComplete="email"
        />
        <SearchSelect
          id="visitor-age-group"
          name="ageGroup"
          label="Age group"
          value={values.ageGroup}
          onChange={updateInput}
          options={AGE_GROUPS}
          placeholder="Select age group"
          searchPlaceholder="Search age group"
        />
        <SearchSelect
          id="visitor-gender"
          name="gender"
          label="Gender"
          value={values.gender}
          onChange={updateInput}
          options={GENDERS}
          placeholder="Select gender (optional)"
          searchPlaceholder="Search gender"
          icon={GenderIntersex}
          required={false}
        />
        <Field
          id="visitor-city"
          name="city"
          label="City / area"
          placeholder="Avadi, Chennai"
          value={values.city}
          onChange={updateInput}
          icon={MapPin}
          autoComplete="address-level2"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChoiceGroup
          label="Are you a runner?"
          name="participantType"
          options={PARTICIPANT_TYPES}
          value={values.participantType}
          onChange={(value) => setValue("participantType", value)}
        />
        <SearchSelect
          id="visitor-community"
          name="community"
          label="Registration type"
          value={values.community}
          onChange={updateInput}
          options={COMMUNITIES}
          placeholder="Select visitor type"
          searchPlaceholder="Search visitor type"
          icon={IdentificationCard}
        />
      </div>

      <fieldset className="mt-6">
        <legend className="mb-3 text-sm font-semibold text-foreground">
          Fitness interests <span className="font-normal text-ink-soft">(optional)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {FITNESS_INTERESTS.map((interest) => {
            const selected = values.fitnessInterests.includes(interest);
            return (
              <button
                key={interest}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleInterest(interest)}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-sm font-semibold transition",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-ink-soft hover:border-primary/40 hover:text-foreground",
                )}
              >
                {interest}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm leading-6 text-ink-soft">
        <input
          type="checkbox"
          checked={values.consent}
          onChange={(event) => setValue("consent", event.target.checked)}
          className="mt-1 size-4 accent-primary"
        />
        <span>
          I agree to receive Sudharva event, registration, and visitor information. I understand that my details will be used for event communication. <span className="text-accent" aria-hidden="true">*</span>
        </span>
      </label>
    </section>
  );
}

export default function VisitorRegistrationFlow() {
  const prefersReducedMotion = useReducedMotion();
  const steps = useMemo(
    () => [
      {
        id: "visitor",
        title: "Visitor registration",
        validate: (values) => {
          if (!values.name.trim()) return "Please enter your name.";
          if (String(values.mobile).replace(/\D/g, "").length < 10) {
            return "Please enter a valid mobile number.";
          }
          if (!/^\S+@\S+\.\S+$/.test(values.email)) {
            return "Please enter a valid email address.";
          }
          if (!values.ageGroup) return "Please select your age group.";
          if (!values.city.trim()) return "Please enter your city or area.";
          if (!values.participantType) return "Please select runner or non-runner.";
          if (!values.community) return "Please select your visitor type.";
          if (!values.consent) return "Please provide consent to continue.";
          return "";
        },
        render: VisitorDetails,
      },
    ],
    [],
  );

  return (
    <DynamicRegistrationFlow
      layout="single"
      steps={steps}
      initialValues={initialValues}
    //   className={"grid grid-cols-[1fr_1.5fr] gap-4 items-center"}
      header={
        <div className="mb-5 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
            <Sparkle size={14} weight="fill" /> Visitor access
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-foreground sm:text-4xl">
            Join the Sudharva experience.
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-ink-soft">
            Register as a visitor to receive expo updates and plan your event-day visit.
          </p>
        </div>
      }
      onSubmit={async (values) => values}
      renderSuccess={({ values, reset }) => (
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
              Visitor registration complete
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-foreground">
              Welcome, {values.name}.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-ink-soft">
              Your visitor details are saved. Event updates will be sent to {values.email}.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-8 inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-background px-5 text-sm font-bold text-foreground transition hover:border-primary hover:text-primary"
            >
              Register another visitor
            </button>
          </div>
        </motion.div>
      )}
    />
  );
}
