"use client";

import { IndividualDetails } from "./IndividualDetails";
import { CorporateDetails } from "./CorporateDetails";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowCounterClockwise,
  Buildings,
  Calendar,
  CaretLeft,
  CaretRight,
  Check,
  Confetti,
  CreditCard,
  Envelope,
  FileText,
  GenderFemaleIcon,
  GenderIntersexIcon,
  GenderMaleIcon,
  Heartbeat,
  Info,
  Lock,
  MapPin,
  Percent,
  Phone,
  SealCheck,
  ShieldCheck,
  Sparkle,
  Tag,
  Ticket,
  Trophy,
  User,
  Warning,
  X,
} from "@phosphor-icons/react";
import { RainbowButton } from "@/components/animation/rainbowButton";
import { ConfettiSideCannons } from "@/components/animation/confetti-side-cannons";
import { Button } from "@/components/ui/button";
import PaymentStep from "@/components/registration/PaymentStep";
import { cn } from "@/lib/utils";
import { calculateAge } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Compass01Icon,
  CreditCardIcon,
  HeartIcon,
  LayoutListIcon,
  PassportValidIcon,
  UserCircleIcon,
} from "@animateicons/react/huge";
import { PersonalDetails } from "./RegistrationStep";
import { HealthDeclaration } from "./HealthDeclaration";
import { EventDetails } from "./EventDetails";
import { ReviewDetails } from "./ReviewDetails";
import { CATEGORIES, TEAM_SIZES } from "./datas/data";
import { usePincodeLookup } from "./PincodeContext";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  createRegistration,
  setCreateRegistrationSnapshot,
} from "@/store/slices/registration/createRegistrationSlice";
import { getMasterData } from "@/store/slices/masters/getMasterSlice";
import { createPaymentOrder } from "@/store/slices/payment/createPaymentOrderSlice";
import { saveRegistrationDraft } from "@/store/slices/registration/registrationDraftSlice";
import { resetClientSessionData } from "@/lib/resetClientSession";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { selectValidateOrgState } from "@/store/slices/organisation/ValidateOrgSlice";
import { extractApiErrorMessage } from "@/store/utils/apiError";
import {
  selectLoginUserInfo,
  selectLoginUserMetadata,
} from "@/store/slices/users/userLoginSlice";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const DELIVERY_FIELDS = [
  "delivery_address_line1",
  "delivery_address_line2",
  "delivery_city",
  "delivery_taulk",
  "delivery_district",
  "delivery_pincode",
  "delivery_state",
];

const STEP_FIELDS = {
  individual: [
    [
      "first_name",
      "last_name",
      // "email", // Temporary: do not block step progression on email
      "mobile_number",
      "date_of_birth",
      "gender",
      "resident_address_line1",
      "resident_address_line2",
      "resident_city",
      "resident_state",
      "resident_taulk",
      "resident_district",
      "resident_pincode",
      // "blood_group_id",
      // "height",
      // "weight",
      // "bloodGroup",
    ],
    [
      "runner_category_id",
      "tshirt_size_id",
      "emergency_contact_name",
      "emergency_contact_mobile",
      "emergency_contact_relationship",
      // "delivery_address_line1",
      // "delivery_address_line2",
      // "delivery_city",
      // "delivery_taulk",
      // "delivery_district",
      // "delivery_pincode",
      // "delivery_state",
    ],
    [
      "medical_fitness_declaration",
      "physical_exertion_acknowledgement",
      "event_rules_acceptance",
      "event_communication_consent",
      "anonymized_impact_reporting_consent",
    ],
    [],
    [],
    [],
  ],
  corporate: [
    [
      "runner_category_id",
      "tshirt_size_id",
      "emergency_contact_name",
      "emergency_contact_mobile",
      "emergency_contact_relationship",
      // "delivery_address_line1",
      // "delivery_address_line2",
      // "delivery_city",
      // "delivery_taulk",
      // "delivery_district",
      // "delivery_pincode",
      // "delivery_state",
    ],
    [
      "medical_fitness_declaration",
      "physical_exertion_acknowledgement",
      "event_rules_acceptance",
      "event_communication_consent",
      "anonymized_impact_reporting_consent",
    ],
    ["institute_register_number", "institute_id_image"],
    [],
    [],
  ],
};

const REGISTRATION_TYPE_IDS = {
  individual: 1,
  corporate: 2,
  sponsored: 3,
};

function toBooleanOrDefault(value, fallback = false) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "y"].includes(normalized)) return true;
    if (["false", "0", "no", "n"].includes(normalized)) return false;
  }
  return fallback;
}

function mapRegistrationToForm(registerData, identifier) {
  if (!registerData || typeof registerData !== "object") {
    return {};
  }

  const runner = registerData?.runner || {};
  const details = runner?.details || registerData?.details || {};
  const normalizedIdentifier = String(identifier || "").trim();
  const isIdentifierEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    normalizedIdentifier,
  );

  const emergency =
    details?.emergency_contact || registerData?.emergency_contact || {};
  const emergencyName =
    details?.emergency_contact_name ||
    details?.emergencyName ||
    runner?.emergencyName ||
    runner?.emergency_contact_name ||
    emergency?.name ||
    registerData?.emergencyName ||
    registerData?.emergency_contact_name ||
    "";
  const emergencyPhone =
    details?.emergency_contact_mobile ||
    details?.emergencyPhone ||
    details?.emergency_contact_phone ||
    runner?.emergencyPhone ||
    runner?.emergency_contact_mobile ||
    runner?.emergency_contact_phone ||
    emergency?.mobile ||
    emergency?.phone ||
    registerData?.emergencyPhone ||
    registerData?.emergency_contact_mobile ||
    registerData?.emergency_contact_phone ||
    "";
  const emergencyRelation =
    details?.emergency_contact_relationship ||
    details?.emergencyRelation ||
    details?.emergency_contact_relation ||
    runner?.emergencyRelation ||
    runner?.emergency_contact_relationship ||
    runner?.emergency_contact_relation ||
    emergency?.relationship ||
    emergency?.relation ||
    registerData?.emergencyRelation ||
    registerData?.emergency_contact_relationship ||
    registerData?.emergency_contact_relation ||
    "";

  return {
    first_name: runner?.first_name || "",
    last_name: runner?.last_name || "",
    // email: isIdentifierEmail
    //   ? normalizedIdentifier
    //   : runner?.email || normalizedIdentifier || "",
    mobile_number: isIdentifierEmail
      ? details?.mobile_number || ""
      : normalizedIdentifier || details?.mobile_number || "",
    date_of_birth: details?.date_of_birth || "",
    gender: details?.gender || "",
    height: details?.height || "",
    weight: details?.weight || "",
    blood_group_id:
      details?.blood_group ??
      details?.blood_group_id ??
      details?.bloodGroup ??
      registerData?.blood_group ??
      registerData?.blood_group_id ??
      registerData?.bloodGroup ??
      "",
    resident_address_line1: details?.resident_address_line1 || "",
    resident_address_line2: details?.resident_address_line2 || "",
    resident_city: details?.resident_city || "",
    resident_state: details?.resident_state || "",
    resident_taulk: details?.resident_taulk || "",
    resident_district: details?.resident_district || "",
    resident_pincode: details?.resident_pincode || "",
    has_diabetes: toBooleanOrDefault(
      details?.has_diabetes ?? registerData?.has_diabetes,
    ),
    cardiac_condition: toBooleanOrDefault(
      details?.cardiac_condition ?? registerData?.cardiac_condition,
    ),
    hypertension: toBooleanOrDefault(
      details?.hypertension ?? registerData?.hypertension,
    ),
    allergies: details?.allergies || "",
    other_medical_conditions: registerData?.other_medical_conditions || "",
    emergency_contact_name: emergencyName,
    emergency_contact_mobile: emergencyPhone,
    emergency_contact_relationship: emergencyRelation,
    emergencyName,
    emergencyPhone,
    emergencyRelation,
    previous_marathon_participation: toBooleanOrDefault(
      details?.previous_marathon_participation ??
        registerData?.previous_marathon_participation,
    ),
    participant_reference:
      registerData?.participant_reference ||
      registerData?.participantReference ||
      registerData?.reference ||
      registerData?.id ||
      "",
    medical_fitness_declaration: toBooleanOrDefault(
      registerData?.medical_fitness_declaration,
    ),
    physical_exertion_acknowledgement: toBooleanOrDefault(
      registerData?.physical_exertion_acknowledgement,
    ),
    event_rules_acceptance: toBooleanOrDefault(
      registerData?.event_rules_acceptance,
    ),
    event_communication_consent: toBooleanOrDefault(
      registerData?.event_communication_consent,
    ),
    anonymized_impact_reporting_consent: toBooleanOrDefault(
      registerData?.anonymized_impact_reporting_consent,
    ),
    runner_category_id:
      registerData?.runner_category_id || registerData?.category_id || "",
    tshirt_size_id: registerData?.tshirt_size || "",
  };
}

function createInitialForm(identifier, getRegistrationType, registerData, isCorporate) {
  const mappedRegistrationData = mapRegistrationToForm(
    registerData,
    identifier,
  );
  const mirroredTermsConsent = toBooleanOrDefault(
    registerData?.terms ?? mappedRegistrationData?.event_rules_acceptance,
    true,
  );
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier || "");
  const registrationTypes = Array.isArray(getRegistrationType)
    ? getRegistrationType
    : [];
  const entryType = isCorporate ? "corporate" : "individual";
  const registrationTypeId =
    registrationTypes.find(
      (item) => String(item?.value || "").toLowerCase() === entryType,
    )?.id ?? REGISTRATION_TYPE_IDS[entryType];

  return {
    entryType,
    registration_type_id: registrationTypeId,
    first_name: "",
    // email: isEmail ? identifier : "",
    mobile_number: isEmail ? "" : identifier || "",
    alternate_mobile_number: "",
    date_of_birth: "",
    institute_register_number: "",
    institute_id_image: "",
    // age: "",
    gender: "",
    height: "",
    weight: "",
    blood_group_id: "",
    last_name: "",
    companyName: "",
    contactName: "",
    workEmail: "",
    companyPhone: "",
    teamSize: "",
    tshirt_size_id: "",
    emergency_contact_name: "",
    emergency_contact_mobile: "",
    emergency_contact_relationship: "",
    // useNominee: false,
    // useResidentAddress: false,
    has_diabetes: false,
    runner_category_id: "",
    // beneficiary_name: "",
    // beneficiary_mobile: "",
    // beneficiary_email: "",
    // beneficiary_address: "",
    resident_address_line1: "",
    resident_address_line2: "",
    resident_city: "",
    resident_state: "",
    resident_taulk: "",
    resident_district: "",
    resident_pincode: "",
    // delivery_address_line1: "",
    // delivery_address_line2: "",
    // delivery_city: "",
    // delivery_state: "",
    // delivery_taulk: "",
    // delivery_district: "",
    // delivery_pincode: "",
    medical_fitness_declaration: false,
    previous_marathon_participation: false,
    cardiac_condition: false,
    hypertension: false,
    allergies: "",
    other_medical_conditions: "",
    physical_exertion_acknowledgement: false,
    event_rules_acceptance: true, // new
    event_communication_consent: false, // new
    anonymized_impact_reporting_consent: false, // new
    eventUpdates: false,
    dataPrivacy: false,
    terms: mirroredTermsConsent,
    // promoCode: "",
    // promoApplied: null,
    // paymentReported: false,
    ...mappedRegistrationData,
  };
}

function validateField(name, value) {
  const trimmedValue = typeof value === "string" ? value.trim() : value;

  switch (name) {
    case "first_name":
      if (!trimmedValue) return "Please enter your first name.";
      return trimmedValue.length > 3
        ? ""
        : "Your first name must be more than 3 characters.";
    case "last_name":
      if (!trimmedValue) return "Please enter your last name.";
      return trimmedValue.length > 3
        ? ""
        : "Your last name must be more than 3 characters.";
    // case "email":
    //   if (!trimmedValue) return "Please enter your email address.";
    //   return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)
    //     ? ""
    //     : "Enter a valid email address.";
    case "mobile_number": {
      if (!trimmedValue) return "Please enter your mobile number.";
      const digits = trimmedValue.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a phone number with 7-15 digits.";
    }
    case "alternate_mobile_number": {
      if (!trimmedValue) return "Please enter your alternate phone number.";
      const digits = trimmedValue.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a phone number with 7-15 digits.";
    }

    // case "height":
    //   return trimmedValue ? "" : "Please enter your height.";
    // case "weight":
    //   return trimmedValue ? "" : "Please enter your weight.";
    // case "blood_group_id":
    //   return trimmedValue ? "" : "Please select your blood group.";
    case "resident_address_line1":
      return trimmedValue ? "" : "Please enter your residential address.";
    case "resident_address_line2":
      return "";
    case "institute_register_number":
      return trimmedValue ? "" : "Please enter your corporate ID card number.";
    case "institute_id_image": {
      const hasImage =
        typeof File !== "undefined" && value instanceof File
          ? value.size > 0
          : false;
      return hasImage ? "" : "Please upload your corporate ID card image.";
    }
    case "resident_city":
      return trimmedValue ? "" : "Please enter your city.";
    case "resident_state":
      return trimmedValue ? "" : "Please enter your state.";
    case "resident_taulk":
    case "resident_district":
      return "";
    case "resident_pincode":
      return trimmedValue ? "" : "Please enter your pincode.";
    case "date_of_birth": {
      if (!trimmedValue) {
        return "Please enter your date of birth.";
      }
      const dob = new Date(`${trimmedValue}T00:00:00`);
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      if (Number.isNaN(dob.getTime())) {
        return "Please enter a valid date of birth.";
      }

      if (dob > today) {
        return "Date of birth cannot be in the future.";
      }

      let age = today.getFullYear() - dob.getFullYear();

      const hasHadBirthdayThisYear =
        today.getMonth() > dob.getMonth() ||
        (today.getMonth() === dob.getMonth() &&
          today.getDate() >= dob.getDate());

      if (!hasHadBirthdayThisYear) {
        age--;
      }

      if (age < 6) {
        return "You must be at least 6 years old to register.";
      }

      if (age > 80) {
        return "Participants must be 80 years old or younger.";
      }
      return "";
    }

    case "age": {
      if (!trimmedValue) return "";
      const age = Number(trimmedValue);
      if (Number.isNaN(age)) return "";
      if (age < 6) return "You must be at least 6 years old to register.";
      if (age > 80) return "Participants must be 80 years old or younger.";
      return "";
    }

    case "gender":
      return trimmedValue ? "" : "Please choose an option.";
    case "companyName":
      return trimmedValue ? "" : "Please enter your company name.";
    case "contactName":
      return trimmedValue ? "" : "Please enter the contact person's name.";
    case "workEmail":
      if (!trimmedValue) return "Please enter your work email address.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)
        ? ""
        : "Enter a valid work email address.";
    case "companyPhone": {
      if (!trimmedValue) return "Please enter your company phone number.";
      const digits = trimmedValue.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a phone number with 7-15 digits.";
    }
    case "teamSize":
      return trimmedValue ? "" : "Please choose your team size.";
    case "runner_category_id":
      return trimmedValue ? "" : "Choose an event to continue.";
    case "tshirt_size_id":
      return trimmedValue ? "" : "Choose a T-shirt size.";
    case "emergency_contact_name":
      return trimmedValue ? "" : "Enter your emergency contact's name.";
    case "emergency_contact_mobile": {
      if (!trimmedValue) return "Enter your contact's phone.";
      const digits = trimmedValue.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a phone number with 7-15 digits.";
    }
    case "emergency_contact_relationship":
      return trimmedValue ? "" : "Enter your contact's relation.";
    case "beneficiary_name":
      return trimmedValue ? "" : "Enter your nominee's name.";
    case "beneficiary_mobile": {
      if (!trimmedValue) return "Enter your nominee's phone.";
      const digits = trimmedValue.replace(/\D/g, "");
      return digits.length >= 7 && digits.length <= 15
        ? ""
        : "Enter a phone number with 7-15 digits.";
    }
    case "beneficiary_email":
      if (!trimmedValue) return "Enter your nominee's email.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)
        ? ""
        : "Enter a valid email address.";
    // case "beneficiary_address":
    //   return trimmedValue ? "" : "Enter your nominee's address.";
    case "medical_fitness_declaration":
      return value
        ? ""
        : "Please confirm you are medically fit to participate.";
    case "physical_exertion_acknowledgement":
      return value ? "" : "Please acknowledge the physical activity involved.";
    case "event_rules_acceptance":
      return value ? "" : "Please accept the event rules to continue.";
    case "event_communication_consent":
      return value
        ? ""
        : "Please consent to communication regarding event updates.";
    case "anonymized_impact_reporting_consent":
      return value ? "" : "Please consent to anonymized impact reporting.";
    case "eventUpdates":
      return value ? "" : "Please consent to receive event updates.";
    case "dataPrivacy":
      return value ? "" : "Please authorize data use for wellness reporting.";
    case "terms":
      return value ? "" : "Please accept the event rules to continue.";
    default:
      return "";
  }
}

function normalizePhoneForApi(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const digits = raw.replace(/\D/g, "");
  return digits ? `+${digits}` : "";
}

function getSteps(isOrganisation) {
  return [
    {
      label: "Your details",
      description: "Tell us who is taking part",
      icon: UserCircleIcon,
    },
    {
      label: "Race & gear",
      description: "Find your pace, pick your race, gear up",
      icon: Compass01Icon,
    },
    {
      label: "Run Safe, Run Strong",
      description: "Your well-being comes first, always!",
      icon: HeartIcon,
    },
    ...(isOrganisation
      ? [
          {
            label: "Corporate Details",
            description: "Provide your corporate information",
            icon: PassportValidIcon,
          },
        ]
      : []),
    {
      label: "Complete Your Entry",
      description:
        "Check everything before finishing,  Your race journey awaits",
      icon: LayoutListIcon,
    },
    {
      label: "Ready, Set, Pay",
      description: "Check your fee & payment status",
      icon: CreditCardIcon,
    },
  ];
}

function StepProgress({ activeIndex, onSelect, isOrganisation }) {
  
  const STEPS = getSteps(isOrganisation);
  const progressPercent =
    STEPS.length > 1 ? (activeIndex / (STEPS.length - 1)) * 100 : 0;
  return (
    <nav aria-label="Registration progress" className="relative w-full">
      <div className="rounded-2xl border border-border/60 bg-background/80 p-3 shadow-sm backdrop-blur-sm sm:hidden">
        <div className="relative px-1">
          <div
            className="absolute left-4 right-4 top-4 h-px bg-gradient-to-r from-success/50 via-accent/40 to-border/60"
            aria-hidden="true"
          />
          <ol className="relative flex items-center justify-between gap-1">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const complete = index < activeIndex;
              const active = index === activeIndex;
              const canVisit = index <= activeIndex;
              return (
                <li
                  key={`mobile-${step.label}`}
                  className="flex min-w-0 flex-1 justify-center"
                >
                  <button
                    type="button"
                    onClick={() => canVisit && onSelect(index)}
                    disabled={!canVisit}
                    aria-current={active ? "step" : undefined}
                    className={cn(
                      "relative z-10 grid h-9 w-9 place-items-center rounded-2xl border text-[10px] font-bold outline-none transition-all duration-300",
                      active &&
                        "scale-110 border-accent bg-accent text-accent-foreground shadow-[0_8px_20px_color-mix(in_srgb,var(--accent)_25%,transparent)]",
                      complete &&
                        "border-success bg-success text-success-foreground",
                      !active &&
                        !complete &&
                        "border-border bg-background text-ink-soft",
                      !canVisit && "opacity-60",
                    )}
                  >
                    {complete ? (
                      <Check size={13} weight="bold" color="white" />
                    ) : (
                      <Icon size={13} color="currentColor" />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="mt-3 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
            Step {activeIndex + 1} of {STEPS.length}
          </p>
          <p className="mt-1 text-sm font-bold text-foreground">
            {STEPS[activeIndex]?.label}
          </p>
          <p className="mt-0.5 text-xs leading-snug text-ink-soft">
            {STEPS[activeIndex]?.description}
          </p>
        </div>
      </div>

      <div className="relative hidden sm:block">
        <div
          className="absolute left-0 right-0 top-[40px] h-0.5 rounded-full bg-border/50"
          aria-hidden="true"
        />
        <motion.div
          aria-hidden="true"
          className="absolute left-0 top-[40px] h-0.5 rounded-full bg-gradient-to-r from-accent via-primary to-success shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_40%,transparent)]"
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
        <div className="w-full overflow-x-auto pb-4">
          <ol
            className="relative grid w-full gap-3 px-2 py-4 sm:gap-4"
            style={{
              gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))`,
            }}
          >
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const complete = index < activeIndex;
              const active = index === activeIndex;
              const canVisit = index === activeIndex;

              return (
                <li
                  key={`desktop-${step.label}`}
                  className="flex flex-col items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => canVisit && onSelect(index)}
                    disabled={!canVisit}
                    aria-current={active ? "step" : undefined}
                    aria-describedby={
                      active ? "active-step-description" : undefined
                    }
                    className={cn(
                      "group relative flex flex-col items-center gap-1.5  text-center outline-none transition-all duration-300",
                      !canVisit && "cursor-not-allowed",
                    )}
                  >
                    <span
                      className={cn(
                        "relative z-10 grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-[1.25rem] border-2 transition-all duration-300",
                        active &&
                          "scale-105 border-accent bg-background text-accent shadow-[0_0_0_6px_color-mix(in_srgb,var(--accent)_18%,transparent),0_10px_24px_color-mix(in_srgb,var(--accent)_20%,transparent)]",
                        complete &&
                          "border-success bg-success text-success-foreground scale-100 pointer-events-none",
                        !active &&
                          !complete &&
                          "border-border/90 text-ink-soft bg-background group-hover:border-accent/50 group-hover:bg-accent/10 group-hover:scale-105",
                        "group-focus-visible:ring-4 group-focus-visible:ring-accent/20 b",
                      )}
                    >
                      {complete ? (
                        <Check size={18} weight="bold" color="white" />
                      ) : (
                        <Icon
                          size={18}
                          className="text-ink-soft"
                          color="currentColor"
                        />
                      )}
                    </span>
                    <span
                      className={cn(
                        "max-w-[110px] text-[9px] sm:text-sm mt-2 font-bold text-center leading-snug",
                        active
                          ? "text-foreground"
                          : complete
                            ? "text-success"
                            : "text-ink-soft",
                      )}
                    >
                      {step.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        {/* <p
          id="active-step-description"
          className="mt-2 px-2 text-center text-[10px] font-semibold leading-relaxed text-accent sm:text-xs"
        >
          {STEPS[activeIndex]?.description}
        </p> */}
      </div>
    </nav>
  );
}

function StepIntro({ stepIndex, steps }) {
  const Icon = steps[stepIndex].icon;

  return (
    <div className="mb-7 flex items-center gap-4 rounded-2xl border border-border/50 bg-background/60 p-4 sm:gap-5 sm:p-5">
      <span className="relative grid h-14 w-14 shrink-0 place-items-center rounded-[1.25rem] bg-primary text-primary-foreground shadow-lg shadow-primary/15 sm:h-16 sm:w-16">
        <span className="absolute inset-1 rounded-[1rem] border border-white/20" />
        <Icon size={26} weight="duotone" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
          Checkpoint {String(stepIndex + 1).padStart(2, "0")}
        </p>
        <h2
          id="registration-step-heading"
          tabIndex={-1}
          className="font-serif text-xl font-bold tracking-tight text-foreground outline-none sm:text-3xl"
        >
          {steps[stepIndex].label}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
          {steps[stepIndex].description}
        </p>
      </div>
      <span className="hidden shrink-0 text-4xl font-black tabular-nums tracking-tighter text-accent/15 sm:block">
        {String(stepIndex + 1).padStart(2, "0")}
      </span>
    </div>
  );
}

function StepperFormContent({
  identifier,
  setIdentifier,
  step,
  registerData,
  isOrganisation: organisationState,
  setIsOrganisation,
  isOrganisationRoute = false,
  preserveSessionOnPaymentCompletion = false,
}) {
  const validatedOrganisation = useAppSelector(selectValidateOrgState);
  const loginUserInfo = useAppSelector(selectLoginUserInfo);
  const loginUserMetadata = useAppSelector(selectLoginUserMetadata);

  const stateIsOrganisation =
    organisationState && typeof organisationState === "object"
      ? Boolean(organisationState.isOrganisation)
      : Boolean(organisationState);
  const loginData = loginUserInfo?.data ?? loginUserInfo;
  const loginProfile = loginData?.user ?? loginData?.runner ?? loginData;
  const validatedData =
    validatedOrganisation?.data?.data ?? validatedOrganisation?.data ?? null;
  const routeOrganisationData =
    organisationState && typeof organisationState === "object"
      ? organisationState.orgData
      : null;
  
  const getOrganisationData = useMemo(() => {
    const institute =
      loginUserMetadata?.institute ??
      loginProfile?.institute ??
      loginProfile?.organisation ??
      loginData?.institute ??
      loginData?.organisation ??
      routeOrganisationData?.institute ??
      routeOrganisationData?.organisation ??
      routeOrganisationData ??
      validatedData?.institute ??
      validatedData?.organisation ??
      validatedData ??
      null;

    const sources = [
      institute,
      validatedData,
      loginProfile,
      loginData,
      loginUserMetadata,
    ].filter((source) => source && typeof source === "object");
    const sourceValue = (key) => {
      for (let index = sources.length - 1; index >= 0; index -= 1) {
        if (sources[index]?.[key] !== undefined) return sources[index][key];
      }
      return undefined;
    };

    return {
      institute_id:
        sourceValue("institute_id") ?? sourceValue("organisation_id") ?? null,
      institute_uuid:
        sourceValue("institute_uuid") ?? sourceValue("organisation_uuid") ?? null,
      institute_name:
        sourceValue("institute_name") ??
        sourceValue("organisation_name") ??
        sourceValue("name") ??
        null,
      auth_user_id:
        sourceValue("auth_user_id") ?? sourceValue("user_id") ?? null,
      is_institute_user: toBooleanOrDefault(
        sourceValue("is_institute_user"),
        Boolean(isOrganisationRoute || stateIsOrganisation),
      ),
      is_promocode_discount_valid: toBooleanOrDefault(
        sourceValue("is_promocode_discount_valid"),
        false,
      ),
      promocode_discount_message:
        sourceValue("promocode_discount_message") ?? null,
      promocode_discounted_amount:
        sourceValue("promocode_discounted_amount") ?? null,
      payment_completed: toBooleanOrDefault(
        sourceValue("payment_completed"),
        false,
      ),
      registration_completed: toBooleanOrDefault(
        sourceValue("registration_completed"),
        false,
      ),
      // raw: loginData ?? null,
      institute,
    };
  }, [
    isOrganisationRoute,
    loginData,
    loginProfile,
    loginUserMetadata,
    routeOrganisationData,
    stateIsOrganisation,
    validatedData,
  ]);

  const isOrganisation =
    Boolean(isOrganisationRoute) ||
    stateIsOrganisation ||
    getOrganisationData.is_institute_user ||
    Boolean(validatedOrganisation?.success);

  useEffect(() => {
    if (!setIsOrganisation) return;

    const nextIsOrganisation = isOrganisation;
    const nextOrgData = getOrganisationData.institute;

    setIsOrganisation((current) => {
      if (typeof current !== "object") {
        return { isOrganisation: nextIsOrganisation, orgData: nextOrgData };
      }

      if (
        current.isOrganisation === nextIsOrganisation &&
        current.orgData === nextOrgData
      ) {
        return current;
      }

      return {
        isOrganisation: nextIsOrganisation,
        orgData: nextOrgData,
      };
    });
  }, [
    getOrganisationData.institute,
    isOrganisation,
    setIsOrganisation,
  ]);

  const createRegistrationMutation = useMutation({
    mutationFn: async (payload) => {
      return await dispatch(createRegistration(payload)).unwrap();
    },
  });

  const STEPS = getSteps(isOrganisation);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const isMobile = useIsMobile();
  const draft = useAppSelector((state) => state.registrationDraft);

  const loading = createRegistrationMutation.isPending;
  const success = createRegistrationMutation.isSuccess;
  const data = createRegistrationMutation.data ?? null;

  const registrationResult =
    data?.data || data?.result || data?.registration || data || null;

  const participantReference =
    registrationResult?.participant_reference ||
    registrationResult?.participantReference ||
    registrationResult?.reference ||
    registrationResult?.id ||
    "";
  const registrationStatus =
    registrationResult?.status ||
    registrationResult?.registration_status ||
    registrationResult?.payment_status;
  const payableAmount =
    registrationResult?.payable_amount ||
    registrationResult?.amount_payable ||
    registrationResult?.amount;
  const hasRequestedPaymentOrderRef = useRef(false);
  const resolveRegistrationError = (errorLike) => {
    if (!errorLike) return null;
    if (typeof errorLike === "string") return errorLike;

    const data = errorLike?.response?.data;
    const status = errorLike?.response?.status;

    // Detect raw HTML responses (server error pages)
    const htmlError =
      typeof data === "string" &&
      (/^<(!DOCTYPE|html|head|body|br\s*\/?|img\s*\/?)/i.test(data.trim()) ||
        (status === 404 && /<!DOCTYPE|<html|<body/i.test(data.trim())));

    if (htmlError) {
      if (status === 404) {
        return "The registration page is not available. Please try again later.";
      }
      return "Something went wrong. Please try saving your registration again.";
    }

    return (
      data?.message ||
      data?.error ||
      data?.detail ||
      errorLike?.message ||
      "Unable to save registration. Please try again."
    );
  };

  const registrationMutationError = createRegistrationMutation.error;
  const error = !registrationMutationError
    ? ""
    : typeof registrationMutationError === "string"
      ? registrationMutationError.trim()
      : extractApiErrorMessage(registrationMutationError, {
          fallback: "Unable to save registration. Please try again.",
          htmlFallback:
            "The registration service returned an unexpected response. Please try again.",
        });

  const safeDraftStep =
    typeof draft?.stepIndex === "number"
      ? Math.min(Math.max(draft.stepIndex, 0), STEPS.length - 1)
      : 0;
  const isFixedStepFlow =
    step !== undefined && step !== null && String(step).trim() !== "";

  // const [stepIndex, setStepIndex] = useState(3);
  const [stepIndex, setStepIndex] = useState(
    step ? parseInt(step, 10) : safeDraftStep,
  );
  console.log(stepIndex,"idsd");
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const { data: masterData = null, refetch: refetchMasterData } = useQuery({
    queryKey: ["master-data"],
    queryFn: async () => await dispatch(getMasterData()).unwrap(),
    staleTime: 5 * 60 * 1000,
  });
  // console.log(masterData,"masterData");

  const [isSavingRegistration, setIsSavingRegistration] = useState(false);
  const [isRegisterSubmitting, setIsRegisterSubmitting] = useState(false);

  const authAccessToken = useAppSelector(
    (state) => state.userRefreshToken?.accessToken || null,
  );
  const authReady =
    !!authAccessToken || window.localStorage.getItem("auth.accessToken");
  const [isRegistrationSuccessModalOpen, setIsRegistrationSuccessModalOpen] =
    useState(false);
  const [isRegistrationErrorModalOpen, setIsRegistrationErrorModalOpen] =
    useState(false);
  const [registrationErrorMessage, setRegistrationErrorMessage] = useState("");
  const registrationErrorLines = String(registrationErrorMessage || "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const [registrationSuccessConfettiKey, setRegistrationSuccessConfettiKey] =
    useState(0);
  const getRegistrationType = masterData?.registration_type ?? [];
  const hasRegisterData =
    !!registerData &&
    typeof registerData === "object" &&
    Object.keys(registerData).length > 0;
  const seededForm = createInitialForm(
    identifier,
    getRegistrationType,
    registerData,
    Boolean(loginUserMetadata?.is_institute_user),
  );

  const initialForm = draft?.form
    ? hasRegisterData
      ? { ...draft.form, ...seededForm }
      : { ...seededForm, ...draft.form }
    : seededForm;

  const [form, setForm] = useState(initialForm);
  const paymentResetStartedRef = useRef(false);
  const effectiveRegistrationReference =
    participantReference ||
    form?.participant_reference ||
    form?.participantReference ||
    form?.reference ||
    registerData?.participant_reference ||
    registerData?.participantReference ||
    registerData?.reference ||
    "";
  const hasPersistedRegistrationSuccess = Boolean(
    effectiveRegistrationReference,
  );
  const normalizedIdentifier = String(identifier || "").trim();
  const lockedIdentifierField = normalizedIdentifier
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedIdentifier)
      ? "email"
      : "mobile_number"
    : null;

  const calculatedAge = form.date_of_birth
    ? String(calculateAge(form.date_of_birth))
    : "";

  useEffect(() => {
    if (!effectiveRegistrationReference) return;

    const paymentCompletionKey = `payment.completed.${effectiveRegistrationReference}`;
    const resetSessionAfterPayment = async () => {
      if (!window.localStorage.getItem(paymentCompletionKey)) return;
      if (preserveSessionOnPaymentCompletion) return;
      if (paymentResetStartedRef.current) return;

      paymentResetStartedRef.current = true;
      try {
        await resetClientSessionData(dispatch);
      } catch (error) {
        console.error("Failed to reset session after payment.", error);
      } finally {
        window.location.replace("/register");
      }
    };

    const handlePaymentCompleted = (event) => {
      if (event.key === paymentCompletionKey && event.newValue) {
        void resetSessionAfterPayment();
      }
    };

    window.addEventListener("storage", handlePaymentCompleted);

    return () => {
      window.removeEventListener("storage", handlePaymentCompleted);
    };
  }, [
    dispatch,
    effectiveRegistrationReference,
    preserveSessionOnPaymentCompletion,
  ]);

  useEffect(() => {
    if (stepIndex > 0) {
      document
        .getElementById("registration-step-heading")
        ?.focus({ preventScroll: true });
    }
  }, [stepIndex]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;

    const stepperRoot = document.getElementById("registration-flow");
    if (!stepperRoot) return;

    window.requestAnimationFrame(() => {
      stepperRoot.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [stepIndex]);

  const { options } = usePincodeLookup(form.resident_pincode);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      effectiveRegistrationReference &&
      window.localStorage.getItem(
        `payment.completed.${effectiveRegistrationReference}`,
      )
    ) {
      return;
    }

    const shouldPinPaymentStep =
      success &&
      Boolean(
        participantReference ||
        form?.participant_reference ||
        form?.participantReference ||
        form?.reference,
      );

    const { institute_id_image: _instituteIdImage, ...serializableForm } = form;
    const persistedForm = shouldPinPaymentStep
      ? {
          ...serializableForm,
          participant_reference:
            participantReference ||
            form?.participant_reference ||
            form?.participantReference ||
            form?.reference ||
            "",
          participantReference:
            participantReference ||
            form?.participant_reference ||
            form?.participantReference ||
            form?.reference ||
            "",
          reference:
            participantReference ||
            form?.participant_reference ||
            form?.participantReference ||
            form?.reference ||
            "",
        }
      : serializableForm;

    dispatch(
      saveRegistrationDraft({
        stepIndex: shouldPinPaymentStep ? STEPS.length - 1 : stepIndex,
        form: persistedForm,
      }),
    );
  }, [dispatch, form, participantReference, stepIndex, success]);

  useEffect(() => {
    if (
      !success ||
      !participantReference ||
      hasRequestedPaymentOrderRef.current
    )
      return;

    dispatch(
      createPaymentOrder({
        participant_reference: participantReference,
        registration_status: registrationStatus,
        payable_amount: payableAmount,
      }),
    )
      .unwrap()
      .then((order) => {
        queryClient.setQueryData(["payment-order"], order ?? null);
        queryClient.setQueryData(
          ["payment-order", participantReference],
          order ?? null,
        );
      })
      .catch(() => {
        queryClient.setQueryData(["payment-order"], null);
        queryClient.setQueryData(["payment-order", participantReference], null);
      });

    hasRequestedPaymentOrderRef.current = true;
  }, [
    dispatch,
    participantReference,
    payableAmount,
    queryClient,
    registrationStatus,
    success,
  ]);

  const isGettingDetails = Array.isArray(options) && options.length > 0;

  // Memoized so the location option lists below are referentially stable
  // across renders (they only recompute when the underlying master data
  // changes). This keeps `SelectField`'s auto-select effect from running on
  // every render.
  const getOptions = useCallback(
    (key) => {
      if (!isGettingDetails) return [];

      return [
        ...new Set(options.map((option) => option[key]).filter(Boolean)),
      ].map((value) => ({
        value,
        label: value,
      }));
    },
    [options, isGettingDetails],
  );

  const cities = useMemo(() => getOptions("city"), [getOptions]);
  const states = useMemo(() => getOptions("state"), [getOptions]);
  const districts = useMemo(() => getOptions("district"), [getOptions]);
  const taluks = useMemo(() => getOptions("taluk"), [getOptions]);

  const hasCities = cities.length > 0;
  const hasStates = states.length > 0;
  const hasDistricts = districts.length > 0;
  const hasTaulks = taluks.length > 0;

  const withResidentAddress = (current) => {
    if (!current.useResidentAddress) return current;
    return {
      ...current,
      delivery_address_line1: current.resident_address_line1,
      delivery_address_line2: current.resident_address_line2,
      delivery_city: current.resident_city,
      delivery_taulk: current.resident_taulk,
      delivery_district: current.resident_district,
      delivery_state: current.resident_state,
      delivery_pincode: current.resident_pincode,
    };
  };

  const updateField = (name, value) => {
    if (isSavingRegistration) {
      setIsSavingRegistration(false);
    }

    setForm((current) => {
      if (current[name] === value) {
        return current;
      }

      const next = { ...current, [name]: value };
      return withResidentAddress(next);
    });

    // Turning on the resident-address switch supersedes the delivery fields.
    if (name === "useResidentAddress" && value) {
      setErrors((current) => {
        const next = { ...current };
        DELIVERY_FIELDS.forEach((field) => delete next[field]);
        return next;
      });
    }

    if (touched[name] || errors[name]) {
      const message = validateField(name, value);
      setErrors((current) => {
        const next = { ...current };
        if (message) next[name] = message;
        else delete next[name];
        return next;
      });
    }
  };

  const clearTabErrors = (entryType) => {
    // Clearing the fields of the type we are leaving (the other tab).
    const otherFields =
      entryType === "corporate"
        ? STEP_FIELDS.individual[0]
        : STEP_FIELDS.corporate[0];
    setErrors((current) => {
      const next = { ...current };
      otherFields.forEach((field) => delete next[field]);
      return next;
    });
    setTouched((current) => {
      const next = { ...current };
      otherFields.forEach((field) => delete next[field]);
      return next;
    });
  };

  const selectEntryType = (entryType) => {
    if (form.entryType === entryType) return;
    setForm((current) => {
      const next = {
        ...current,
        entryType,
        registration_type_id:
          REGISTRATION_TYPE_IDS[entryType] ?? REGISTRATION_TYPE_IDS.individual,
      };
      // Corporate entries have no residential address to mirror.
      if (entryType === "corporate") next.useResidentAddress = false;
      return next;
    });
    clearTabErrors(entryType);
  };

  const handleDetailsChange = (name, value) => {
    if (name === "entryType") {
      selectEntryType(value);
      return;
    }
    updateField(name, value);
  };

  const validateFields = (fields) => {
    const nextErrors = { ...errors };
    const nextTouched = { ...touched };
    let firstInvalid = null;

    fields.forEach((field) => {
      const message = validateField(field, form[field]);
      nextTouched[field] = true;
      if (message) {
        nextErrors[field] = message;
        firstInvalid ??= field;
      } else {
        delete nextErrors[field];
      }
    });

    setErrors(nextErrors);
    setTouched(nextTouched);

    if (firstInvalid) {
      window.requestAnimationFrame(() => {
        const targetId =
          firstInvalid === "runner_category_id"
            ? document
                .querySelector('input[name="runner_category_id"]')
                ?.getAttribute("id")
            : firstInvalid === "tshirt_size_id"
              ? "shirt-xs"
              : firstInvalid === "teamSize"
                ? "teamsize-1-10"
                : firstInvalid === "gender"
                  ? "gender-male"
                  : firstInvalid;
        if (targetId) {
          document.getElementById(targetId)?.focus();
        }
      });
      return false;
    }

    return true;
  };

  const handleContinue = (event) => {
    event.preventDefault();
    const fields = isOrganisation
      ? stepIndex === 3
        ? STEP_FIELDS.corporate[2]
        : STEP_FIELDS.individual[stepIndex]
      : STEP_FIELDS.individual[stepIndex];
    if (!fields) return;

    const fieldsToValidate = form.useResidentAddress
      ? fields.filter((field) => !DELIVERY_FIELDS.includes(field))
      : fields;

    if (!validateFields(fieldsToValidate)) return;
    setStepIndex((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const handleSubmitRegistration = async (event) => {
    event.preventDefault();
    if (isRegisterSubmitting) return;
    if (
      isOrganisation &&
      !validateFields(STEP_FIELDS.corporate[2])
    ) {
      setStepIndex(3);
      return;
    }
    createRegistrationMutation.reset();
    // if (form.paymentReported !== true) return;
    hasRequestedPaymentOrderRef.current = false;
    queryClient.setQueryData(["payment-order"], null);
    setIsRegistrationErrorModalOpen(false);
    setRegistrationErrorMessage("");

    if (!authReady) {
      setRegistrationErrorMessage(
        "Your session is still initializing. Please wait a moment and try again.",
      );
      setIsRegistrationErrorModalOpen(true);
      setIsSavingRegistration(false);
      return;
    }

    setIsRegisterSubmitting(true);

    const { ...basePayload } = form;

    const payload =
      (form.entryType ?? "individual") === "individual"
        ? {
            ...basePayload,
            registration_type_id:
              Number(form.registration_type_id) ||
              REGISTRATION_TYPE_IDS.individual,
            event_id: 1,
          }
        : {
            ...basePayload,
            registration_type_id:
              Number(form.registration_type_id) ||
              REGISTRATION_TYPE_IDS.corporate,
            event_id: 1,
            institute_register_number: form.institute_register_number
          };
    // payload.blood_group_id = payload.blood_group_id ?? payload.bloodGroup ?? "";
    delete payload.bloodGroup;
    payload.terms = toBooleanOrDefault(
      payload.event_rules_acceptance ?? payload.terms,
      false,
    );
    payload.previous_marathon_participation = toBooleanOrDefault(
      payload.previous_marathon_participation,
      false,
    );
    payload.cardiac_condition = toBooleanOrDefault(
      payload.cardiac_condition,
      false,
    );
    payload.hypertension = toBooleanOrDefault(payload.hypertension, false);
    payload.has_diabetes = toBooleanOrDefault(payload.has_diabetes, false);
    payload.medical_fitness_declaration = toBooleanOrDefault(
      payload.medical_fitness_declaration,
      false,
    );
    payload.physical_exertion_acknowledgement = toBooleanOrDefault(
      payload.physical_exertion_acknowledgement,
      false,
    );
    payload.event_rules_acceptance = toBooleanOrDefault(
      payload.event_rules_acceptance,
      false,
    );
    payload.event_communication_consent = toBooleanOrDefault(
      payload.event_communication_consent,
      false,
    );
    payload.anonymized_impact_reporting_consent = toBooleanOrDefault(
      payload.anonymized_impact_reporting_consent,
      false,
    );
    payload.mobile_number = normalizePhoneForApi(payload.mobile_number);
    payload.alternate_mobile_number = normalizePhoneForApi(
      payload.alternate_mobile_number,
    );
    payload.emergency_contact_mobile = normalizePhoneForApi(
      payload.emergency_contact_mobile,
    );
    payload.beneficiary_mobile = normalizePhoneForApi(
      payload.beneficiary_mobile,
    );
    payload.companyPhone = normalizePhoneForApi(payload.companyPhone);
    // console.log("payload", payload);

    try {
      const registrationResponse =
        await createRegistrationMutation.mutateAsync(payload);
      const savedRegistration =
        registrationResponse?.data ||
        registrationResponse?.result ||
        registrationResponse?.registration ||
        registrationResponse ||
        null;
      const savedParticipantReference =
        savedRegistration?.participant_reference ||
        savedRegistration?.participantReference ||
        savedRegistration?.reference ||
        savedRegistration?.id ||
        "";

      if (savedParticipantReference) {
        setForm((current) => ({
          ...current,
          participant_reference: savedParticipantReference,
          participantReference: savedParticipantReference,
          reference: savedParticipantReference,
        }));
      }

      const { institute_id_image: uploadedImage, ...serializablePayload } = payload;
      dispatch(
        setCreateRegistrationSnapshot({
          requestPayload: {
            ...serializablePayload,
            ...(typeof File !== "undefined" && uploadedImage instanceof File
              ? { institute_id_image: uploadedImage.name }
              : {}),
          },
          response: registrationResponse,
          data: registrationResponse,
        }),
      );

      setRegistrationSuccessConfettiKey((current) => current + 1);
      setIsSavingRegistration(true);
      setIsRegistrationSuccessModalOpen(true);
    } catch (caughtError) {
      const saveErrorMessage = resolveRegistrationError(caughtError);
      setRegistrationErrorMessage(
        saveErrorMessage || "Unable to save registration. Please try again.",
      );
      setIsRegistrationErrorModalOpen(true);
      setIsSavingRegistration(false);
    } finally {
      setIsRegisterSubmitting(false);
    }
  };

  const fetchMasterData = useCallback(async () => {
    try {
      const result = await refetchMasterData();
      return result.data ?? null;
    } catch {
      return null;
    }
  }, [refetchMasterData]);

  const primaryCtaLabel =
    stepIndex === 0
      ? isMobile
        ? "Continue"
        : "Continue to race details"
      : stepIndex === 1
        ? isMobile
          ? "Continue"
          : "Continue to health declaration"
        : stepIndex === 2
          ? isOrganisation
            ? isMobile
              ? "Upload"
              : "Upload corporate ID"
            : isMobile
              ? "Review"
              : "Review registration"
          : stepIndex === (isOrganisation ? 3 : 4)
            ? isMobile
              ? "Review"
              : "Review registration"
            : isRegisterSubmitting
              ? isMobile
                ? "Saving..."
                : "Saving registration..."
              : isSavingRegistration
                ? isMobile
                  ? "Continue"
                  : "Continue to payment"
                : isMobile
                  ? "Save"
                  : "Save registratiwwon";

  const saveRegistrationCtaLabel = isRegisterSubmitting
    ? isMobile
      ? "Saving..."
      : "Saving registration..."
    : isSavingRegistration
      ? isMobile
        ? "Continue"
        : "Continue to payment"
      : isMobile
        ? "Save"
        : "Save registration";

  const isSaveRegistrationCta = stepIndex === STEPS.length - 2;

  return (
    <section
      id="registration-flow"
      aria-label="Marathon registration"
      className="relative isolate mx-auto w-full max-w-5xl scroll-mt-6 px-1 sm:px-2"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-0 -z-10 hidden h-72 w-72 rounded-full border border-dashed border-accent/15 md:block"
      />
      <div
        className="pointer-events-none absolute right-11 top-8 -z-10 hidden h-52 w-52 rounded-full border border-primary/10 md:block"
        aria-hidden="true"
      />
      <>
        <header className="relative mx-auto mb-7 grid max-w-5xl items-center gap-6 text-center md:mb-10 md:grid-cols-[1fr_auto] md:text-left">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
              <span className="relative flex h-2 w-2 rounded-full bg-accent">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-40" />
              </span>
              Marathon entry - Official registration
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-foreground sm:text-5xl md:max-w-3xl md:text-6xl">
              Your next{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-primary to-success">
                great stride
              </span>{" "}
              starts here.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-soft wrap-break-word sm:text-base md:mx-0">
              Every great race begins with a first step. Let&apos;s get your
              entry ready.
            </p>
          </div>
          <aside className="mx-auto hidden min-w-52 rotate-2 rounded-2xl border border-border/60 bg-background/80 p-4 text-left shadow-lg shadow-primary/5 backdrop-blur-sm md:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-soft">
              You&rsquo;re at checkpoint
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-serif text-5xl font-bold tracking-tight text-accent">
                {String(stepIndex + 1).padStart(2, "0")}
              </span>
              <span className="text-sm font-semibold text-ink-soft">
                / {String(STEPS.length).padStart(2, "0")}
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border/50">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-accent to-success"
                initial={{ width: 0 }}
                animate={{
                  width: `${((stepIndex + 1) / STEPS.length) * 100}%`,
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
            </div>
            <p className="mt-2 text-xs font-semibold text-primary">
              {STEPS[stepIndex].label}
            </p>
          </aside>
        </header>

        <div className="relative mb-6 overflow-hidden rounded-[1.75rem] border border-border/60 bg-gradient-to-br from-surface via-surface to-primary/5 p-4 shadow-xl shadow-primary/5 ring-1 ring-white/40 sm:p-6 md:p-7">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-accent via-primary to-success" />
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-soft">
              Your race plan
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-accent">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              {stepIndex + 1} / {STEPS.length} steps
            </span>
          </div>
          <StepProgress
            activeIndex={stepIndex}
            onSelect={(index) => setStepIndex(index)}
            isOrganisation={isOrganisation}
          />
        </div>

        <motion.div
          key={stepIndex}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-[2rem] border border-border/70 bg-surface shadow-2xl shadow-primary/10 ring-1 ring-white/50"
        >
          <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-accent via-primary to-success" />
          <form
            className="p-4 pt-7 sm:p-7 sm:pt-8 md:p-9 md:pt-10"
            noValidate
            onSubmit={(event) => {
              if (stepIndex === STEPS.length - 2) {
                if (isSavingRegistration) {
                  handleContinue(event);
                } else {
                  handleSubmitRegistration(event);
                }
              } else {
                handleContinue(event);
              }
            }}
          >
            <StepIntro stepIndex={stepIndex} steps={STEPS} />
            {stepIndex === 0 && (
              <PersonalDetails
                form={form}
                errors={errors}
                onChange={handleDetailsChange}
                lockedIdentifierField={lockedIdentifierField}
                age={calculatedAge}
                hasCities={hasCities}
                hasStates={hasStates}
                hasDistricts={hasDistricts}
                hasTaulks={hasTaulks}
                cities={cities}
                states={states}
                districts={districts}
                taluks={taluks}
              />
            )}
            {stepIndex === 1 && (
              <EventDetails
                form={form}
                errors={errors}
                onChange={updateField}
                masterData={masterData}
                fetchMasterData={fetchMasterData}
              />
            )}
            {stepIndex === 2 && (
              <HealthDeclaration
                form={form}
                errors={errors}
                onChange={updateField}
                hasCities={hasCities}
              />
            )}
            {stepIndex === 3 && isOrganisation && (
              <CorporateDetails
                form={form}
                errors={errors}
                onChange={updateField}
              />
            )}
            {stepIndex === (isOrganisation ? 4 : 3) && (
              <ReviewDetails
                form={form}
                onEdit={(index) => setStepIndex(index)}
              />
            )}
            {stepIndex === (isOrganisation ? 5 : 4) && (
              <PaymentStep
                form={form}
                step={step}
                registerData={registerData}
                organisationData={getOrganisationData}
                category={CATEGORIES.find(
                  (item) => item.value === form.category,
                )}
                teamSize={TEAM_SIZES.find(
                  (item) => item.value === form.teamSize,
                )}
                onChange={updateField}
                participantReferenceNo={
                  registrationResult?.participant_reference ||
                  registrationResult?.participantReference ||
                  registrationResult?.reference ||
                  registrationResult?.id ||
                  form?.participant_reference ||
                  form?.participantReference ||
                  form?.reference ||
                  registerData?.participant_reference ||
                  registerData?.participantReference ||
                  registerData?.reference ||
                  ""
                }
              />
            )}

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-dashed border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
              {!isFixedStepFlow && stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((current) => current - 1)}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold text-foreground transition hover:border-accent/50 hover:bg-background focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15 sm:w-auto"
                >
                  <CaretLeft size={17} weight="bold" />
                  Back
                </button>
              ) : (
                <p className="text-center text-xs text-ink-soft sm:text-left">
                  <span className="text-accent">*</span> Required fields
                </p>
              )}

              {stepIndex < STEPS.length - 1 ? (
                isSaveRegistrationCta ? (
                  <div className="flex w-full flex-col items-stretch gap-2 sm:w-auto sm:items-end">
                    <ConfettiSideCannons
                      type={isSavingRegistration ? "button" : "submit"}
                      onClick={
                        isSavingRegistration
                          ? () => setStepIndex(STEPS.length - 1)
                          : undefined
                      }
                      disabled={isRegisterSubmitting}
                      fireOnClick={false}
                      triggerKey={registrationSuccessConfettiKey}
                      className="min-h-12 w-full rounded-xl border-0 bg-accent px-6 text-sm font-bold text-accent-foreground shadow-md hover:brightness-105 sm:w-auto"
                    >
                      {isRegisterSubmitting ? (
                        <ArrowCounterClockwise
                          size={18}
                          className="animate-spin"
                        />
                      ) : null}
                      {saveRegistrationCtaLabel}
                      <CaretRight size={18} weight="bold" />
                    </ConfettiSideCannons>
                    {error ? (
                      <p
                        role="alert"
                        className="w-full text-left text-xs font-medium text-destructive sm:max-w-[66%] sm:text-right"
                      >
                        {error}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <RainbowButton
                    type="submit"
                    variant="accent"
                    size="lg"
                    className="min-h-12 w-full px-6 sm:w-auto"
                    disabled={isRegisterSubmitting}
                  >
                    {isRegisterSubmitting && stepIndex === STEPS.length - 2 ? (
                      <ArrowCounterClockwise
                        size={18}
                        className="animate-spin"
                      />
                    ) : null}
                    {primaryCtaLabel}
                    <CaretRight size={18} weight="bold" />
                  </RainbowButton>
                )
              ) : (
                <div className="text-center text-xs leading-relaxed text-ink-soft sm:max-w-xs sm:text-right">
                  {success || hasPersistedRegistrationSuccess ? (
                    <>
                      <p className="mb-2 font-semibold text-foreground">
                        Registration details saved. Complete payment above to
                        finalize your entry.
                      </p>
                      {/* {effectiveRegistrationReference && (
                        <p className="text-ink-soft/80">
                          Reference:{" "}
                          {String(effectiveRegistrationReference)}
                        </p>
                      )} */}
                    </>
                  ) : error ? (
                    <p className="text-destructive font-semibold">{error}</p>
                  ) : form.paymentReported !== true ? (
                    <>
                      <p className="mb-2">
                        Use the Razorpay button above to open secure checkout in
                        a new tab. Payment is not confirmed here.
                      </p>
                      <RainbowButton
                        type="submit"
                        disabled={loading}
                        variant="accent"
                        size="lg"
                        className="min-h-12 w-full px-6 sm:w-auto mt-4"
                      >
                        {loading
                          ? "Submitting..."
                          : "Confirm & submit registration"}
                        <CaretRight size={18} weight="bold" />
                      </RainbowButton>
                    </>
                  ) : (
                    <RainbowButton
                      type="submit"
                      disabled={loading}
                      variant="accent"
                      size="lg"
                      className="min-h-12 w-full px-6 sm:w-auto mt-4"
                    >
                      {loading ? "Submitting..." : "Submit registration"}
                      <CaretRight size={18} weight="bold" />
                    </RainbowButton>
                  )}
                </div>
              )}
            </div>
          </form>
        </motion.div>
        <div className="mx-auto mt-7 flex max-w-3xl flex-col items-center justify-center gap-3 rounded-2xl border border-border/50 bg-background/60 px-5 py-4 text-center sm:flex-row sm:text-left">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/5 text-primary">
            <ShieldCheck size={19} weight="duotone" />
            <div className="absolute inset-0 rounded-2xl border border-primary/15" />
          </div>
          <div>
            <p className="text-xs font-bold text-foreground">
              Your details are in safe hands
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
              Your information is submitted securely to the event organizers.
            </p>
          </div>
        </div>

        <Dialog
          open={isRegistrationSuccessModalOpen}
          onOpenChange={setIsRegistrationSuccessModalOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registration Saved Successfully</DialogTitle>
              <DialogDescription>
                Your registration details were saved. You can now continue to
                payment.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <RainbowButton
                loading={loading}
                size="sm"
                variant="accent"
                onClick={() => {
                  setIsRegistrationSuccessModalOpen(false);
                  setStepIndex(STEPS.length - 1);
                }}
                className="min-w-28"
              >
                Continue to payment
              </RainbowButton>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={isRegistrationErrorModalOpen}
          onOpenChange={setIsRegistrationErrorModalOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Unable to Save Registration</DialogTitle>
              {registrationErrorLines.length > 1 ? (
                <div className="space-y-2 text-sm text-foreground">
                  <p>Please fix the following issues and try again:</p>
                  <ul className="list-disc pl-5 space-y-1">
                    {registrationErrorLines.map((line, index) => (
                      <li key={`registration-error-${index}`}>{line}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <DialogDescription>
                  {registrationErrorMessage ||
                    "Something went wrong while saving your registration. Please try again."}
                </DialogDescription>
              )}
            </DialogHeader>
            <DialogFooter>
              <RainbowButton
                size="sm"
                variant="accent"
                onClick={() => setIsRegistrationErrorModalOpen(false)}
                className="min-w-28"
              >
                OK
              </RainbowButton>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    </section>
  );
}

export default function StepperForm({
  identifier,
  setIdentifier,
  step,
  registerData,
  isCorporate,
  setIsCorporate,
  isOrganisationRoute = false,
  preserveSessionOnPaymentCompletion = false,
}) {
  return (
    <StepperFormContent
      identifier={identifier}
      setIdentifier={setIdentifier}
      step={step}
      registerData={registerData}
      isOrganisation={isCorporate}
      setIsOrganisation={setIsCorporate}
      isOrganisationRoute={isOrganisationRoute}
      preserveSessionOnPaymentCompletion={preserveSessionOnPaymentCompletion}
    />
  );
}
