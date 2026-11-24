"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeSlash,
  Envelope,
  Heartbeat,
  Phone,
  ShieldCheck,
  Sparkle,
  InformationCircle,
} from "@phosphor-icons/react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { resetClientSessionData } from "@/lib/resetClientSession";
import { RainbowButton } from "@/components/animation/rainbowButton";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { requestOtp } from "@/store/slices/otp/otpRequestSlice";
import { registerUser } from "@/store/slices/users/userRegisterSlice";
import { loginUser } from "@/store/slices/users/userLoginSlice";
import { verifyOtp } from "@/store/slices/otp/otpVerifySlice";
import { selectValidateOrgState, validateOrgAcc } from "@/store/slices/organisation/ValidateOrgSlice";
import {
  ArrowRightDoubleIcon,
  BadgeCheckIcon,
  CancelCircleIcon,
  CheckListIcon,
  Coupon01Icon,
  EyeIcon,
  EyeOffIcon,
  HelpCircleIcon,
  Mail01Icon,
  PasswordValidationIcon,
  PhoneIcon,
  UserCircleIcon,
} from "@animateicons/react/huge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import CodeSlots from "../animation/CodeSlots";
import OrganisationQuestionnaire from "@/app/register/[organisation]/Questionnaire";
import { AuroraText } from "../animation/AuroraText";
import { usePathname, useSearchParams } from "next/navigation";

const panelVariants = {
  enter: (direction) => ({
    opacity: 0,
    x: direction > 0 ? 35 : -35,
    filter: "blur(5px)",
  }),
  center: {
    opacity: 1,
    x: 0,
    filter: "blur(0px)",
  },
  exit: (direction) => ({
    opacity: 0,
    x: direction > 0 ? -35 : 35,
    filter: "blur(5px)",
  }),
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateIdentifier(value, type) {
  const identifier = value.trim();

  if (!identifier) {
    return type === "email"
      ? "Enter your email address to continue."
      : "Enter your phone number to continue.";
  }

  if (type === "email") {
    return emailPattern.test(identifier) ? "" : "Enter a valid email address.";
  }

  const digits = identifier.replace(/\D/g, "").length;

  return digits >= 7 && digits <= 15
    ? ""
    : "Enter a valid phone number with 7–15 digits.";
}

function validateAccountPayload({ username, password, confirmPassword }) {
  const trimmedUsername = username.trim();

  if (!trimmedUsername) {
    return "Choose a username to continue.";
  }

  if (trimmedUsername.length < 3) {
    return "Username should be at least 3 characters.";
  }

  if (!password) {
    return "Create a password to secure your account.";
  }

  if (password.length < 8) {
    return "Password should be at least 8 characters.";
  }

  if (password !== confirmPassword) {
    return "Passwords do not match. Please re-check.";
  }

  return "";
}

const stripHtml = (html) => {
  if (typeof window === "undefined") {
    return html
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const doc = new DOMParser().parseFromString(html, "text/html");

  // Remove scripts, styles, and other non-readable elements
  doc
    .querySelectorAll("script, style, noscript, svg")
    .forEach((el) => el.remove());

  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};
export const toReadableErrorMessage = (payload, fallback = "Login failed") => {
  if (!payload) return fallback;

  if (typeof payload === "string") {
    try {
      return toReadableErrorMessage(JSON.parse(payload), fallback);
    } catch {
      const readable = stripHtml(payload);
      return readable || fallback;
    }
  }

  if (Array.isArray(payload)) {
    return toReadableErrorMessage(payload[0], fallback);
  }

  if (typeof payload === "object") {
    if (
      Array.isArray(payload.non_field_errors) &&
      payload.non_field_errors[0]
    ) {
      return toReadableErrorMessage(payload.non_field_errors[0], fallback);
    }

    if (payload.detail) {
      return toReadableErrorMessage(payload.detail, fallback);
    }

    if (payload.message) {
      return toReadableErrorMessage(payload.message, fallback);
    }

    const firstKey = Object.keys(payload)[0];

    if (!firstKey) return fallback;

    const firstValue = payload[firstKey];

    if (Array.isArray(firstValue) && firstValue[0]) {
      return `${firstKey}: ${toReadableErrorMessage(firstValue[0], fallback)}`;
    }

    if (typeof firstValue === "string" && firstValue.trim()) {
      return `${firstKey}: ${toReadableErrorMessage(firstValue, fallback)}`;
    }
  }

  return fallback;
};

export default function RegisterForm({
  isAuthenticated,
  setIsAuthenticated,
  identifier,
  setIdentifier,
  isCorporate,
  setIsCorporate,
}) {
  const dispatch = useAppDispatch();
  const [isResettingSession, setIsResettingSession] = useState(false);
  const [identifierType, setIdentifierType] = useState("email");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(isCorporate ? "couponCode" : "identifier");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [justVerified, setJustVerified] = useState(false);
  const [direction, setDirection] = useState(1);
  const [isRequestingOtp, setIsRequestingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSubmitAccessCode, setIsSubmitAccessCode] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [userCreds, setUserCreds] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState("idle");
  const [isValidatingPromoCode, setIsValidatingPromoCode] = useState(false);
  const [validatedPromoCode, setValidatedPromoCode] = useState("");
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);

  
  const pageRef = useRef(null);
  const visualRef = useRef(null);
  const reducedMotion = useReducedMotion();

  const isEmail = identifierType === "email";
  console.log(isValidatingPromoCode);

  const handleSignInClick = async (event) => {
    event.preventDefault();
    if (isResettingSession) return;

    setIsResettingSession(true);

    try {
      await resetClientSessionData(dispatch);
    } catch {
      // Continue to sign in even if reset has partial failures.
    } finally {
      window.location.replace("/login");
    }
  };

  // GSAP entrance animation for the registration-only visual panel.
  useEffect(() => {
    if (!visualRef.current || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      tl.fromTo(
        ".register-eyebrow",
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.65 },
      )
        .fromTo(
          ".register-headline",
          { opacity: 0, y: 35, clipPath: "inset(0 0 100% 0)" },
          {
            opacity: 1,
            y: 0,
            clipPath: "inset(0 0 0% 0)",
            duration: 0.9,
          },
          "-=0.3",
        )
        .fromTo(
          ".register-copy",
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.6 },
          "-=0.45",
        )
        .fromTo(
          ".register-stat",
          { opacity: 0, y: 16, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.55,
            stagger: 0.12,
          },
          "-=0.25",
        );

      gsap.to(".register-orbit", {
        rotation: 360,
        duration: 35,
        repeat: -1,
        ease: "none",
        transformOrigin: "50% 50%",
      });
    }, visualRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const switchIdentifierType = (type) => {
    setIdentifierType(type);
    setIdentifier("");
    setOtp("");
    setError("");
    setNotice("");
  };

  const handleCredsChange = (event) => {
    const { name, value } = event.target;
    setUserCreds((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
    setNotice("");
  };

  useEffect(() => {
    if (resendCountdown <= 0) return undefined;

    const countdownTimer = setInterval(() => {
      setResendCountdown((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => clearInterval(countdownTimer);
  }, [resendCountdown]);

  const requestRegistrationOtp = async ({ payload, successMessage }) => {
    try {
      setIsRequestingOtp(true);
      const result = await dispatch(requestOtp(payload)).unwrap();

      // The API can return HTTP 200 while refusing to send an OTP
      // (e.g. the email already has login credentials). In that case
      // do not advance to the OTP step.
      if (
        result?.login_required ||
        result?.otp_sent === false ||
        result?.success === false
      ) {
        setError(
          result?.message || "Unable to send OTP right now. Please try again.",
        );
        setNotice("");
        return false;
      }

      setError("");
      setNotice(successMessage);
      setResendCountdown(30);
      return true;
    } catch (requestError) {
      const message = toReadableErrorMessage(
        requestError,
        "Unable to send OTP right now. Please try again.",
      );
      setError(message);
      setNotice("");
      return false;
    } finally {
      setIsRequestingOtp(false);
    }
  };

  const handleIdentifierSubmit = async (event) => {
    event.preventDefault();

    if (isRequestingOtp) return;

    const validationError = validateIdentifier(identifier, identifierType);

    if (validationError) {
      setError(validationError);
      setNotice("");
      return;
    }

    const trimmedIdentifier = identifier.trim();
    const payload = {
      purpose: identifierType,
      email: identifierType === "email" ? trimmedIdentifier : "",
      mobile_number: identifierType === "phone" ? trimmedIdentifier : "",
    };

    const sent = await requestRegistrationOtp({
      payload,
      successMessage:
        "Verification code sent. Enter the 6-digit OTP to continue.",
    });

    if (!sent) return;

    setError("");
    setOtp("");
    setDirection(1);
    setStep("otp");
  };

  const handleResendOtp = async () => {
    if (isRequestingOtp || resendCountdown > 0) return;

    const validationError = validateIdentifier(identifier, identifierType);
    if (validationError) {
      setError(validationError);
      setNotice("");
      return;
    }

    const trimmedIdentifier = identifier.trim();
    const payload = {
      purpose: identifierType,
      email: identifierType === "email" ? trimmedIdentifier : "",
      mobile_number: identifierType === "phone" ? trimmedIdentifier : "",
    };

    await requestRegistrationOtp({
      payload,
      successMessage: "A new OTP has been sent.",
    });
  };

  const handleOtpSubmit = async (event) => {
    event.preventDefault();

    if (isVerifyingOtp) return;

    const validationError = validateIdentifier(identifier, identifierType);

    if (validationError) {
      setError(validationError);
      setNotice("");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter all 6 digits to continue.");
      setNotice("");
      return;
    }
    const trimmedIdentifier = identifier.trim() || null;
    const payload = {
      email: identifierType === "email" ? trimmedIdentifier : null,
      mobile_number: identifierType === "phone" ? trimmedIdentifier : null,
      otp: otp || null,
    };
    setIsVerifyingOtp(true);
    try {
      await dispatch(verifyOtp(payload)).unwrap();
    } catch (error) {
      const message = toReadableErrorMessage(
        error,
        "Unable to verify OTP right now. Please try again.",
      );
      setError(message);
      setNotice("");
      setIsVerifyingOtp(false);
      return;
    }
    setIsVerifyingOtp(false);
    setError("");
    setNotice("OTP verified. Complete your account setup.");
    setDirection(1);
    setStep("account");
  };

  const handleCreateAccountSubmit = async (event) => {
    event.preventDefault();
    if (isCreatingAccount) return;

    const validationError = validateAccountPayload({
      username: userCreds.username,
      password: userCreds.password,
      confirmPassword: userCreds.confirmPassword,
    });

    if (validationError) {
      setError(validationError);
      setNotice("");
      return;
    }

    try {
      setIsCreatingAccount(true);
      await dispatch(
        registerUser({
          username: userCreds.username,
          password: userCreds.password,
          email: identifier.trim(),
          web_url: getUrl
        }),
      ).unwrap();

      // Stepper APIs require runner auth token; login immediately after account creation.
      await dispatch(
        loginUser({
          user_credentials: userCreds.username,
          password: userCreds.password,
        }),
      ).unwrap();
    } catch (requestError) {
      const message = toReadableErrorMessage(
        requestError,
        "Account created, but auto-login failed. Please login and continue.",
      );
      setError(message);
      setNotice("");
      return;
    } finally {
      setIsCreatingAccount(false);
    }
    setError("");
    setNotice("Account created successfully. Welcome to Sudharva Marathon!");
    setJustVerified(true);
    setTimeout(() => {
      setJustVerified(false);
      setIsAuthenticated(true);
    }, 1400);
  };

  const handleOtpChange = (valueOrEvent) => {
    const nextValue =
      typeof valueOrEvent === "string"
        ? valueOrEvent
        : valueOrEvent?.target?.value || "";
    const sanitizedOtp = nextValue.replace(/\D/g, "").slice(0, 6);
    const currentOtp = String(otp || "");

    if (sanitizedOtp === currentOtp) {
      return;
    }

    setOtp(sanitizedOtp);
    setError("");
    setNotice("");
    setIsAuthenticated(false);
  };

  const handleOtpComplete = async (code) => {
    const completedOtp = String(code ?? "")
      .replace(/\D/g, "")
      .slice(0, 6);
    const validationError = validateIdentifier(identifier, identifierType);

    if (isVerifyingOtp || validationError || !/^\d{6}$/.test(completedOtp)) {
      if (validationError) {
        setError(validationError);
        setNotice("");
      }
      return;
    }

    const trimmedIdentifier = identifier.trim();

    try {
      setIsVerifyingOtp(true);
      setError("");
      setNotice("");
      await dispatch(
        verifyOtp({
          email: identifierType === "email" ? trimmedIdentifier : null,
          mobile_number: identifierType === "phone" ? trimmedIdentifier : null,
          otp: completedOtp,
        }),
      ).unwrap();

      setOtp(completedOtp);
      setNotice("OTP verified. Complete your account setup.");
      setDirection(1);
      setStep("account");
    } catch (verificationError) {
      setError(
        toReadableErrorMessage(
          verificationError,
          "Unable to verify OTP right now. Please try again.",
        ),
      );
      setNotice("");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const goBack = () => {
    setDirection(-1);

    if (step === "account") {
      setStep("otp");
      // setPassword("");
      // setConfirmPassword("");
    } else {
      setStep("identifier");
      setOtp("");
      setResendCountdown(0);
    }

    setError("");
    setNotice("");
    setIsAuthenticated(false);
  };

  const isIdentifierStep = step === "identifier";
  const isOtpStep = step === "otp";
  const isAccountStep = step === "account";
  const trimmedIdentifier = identifier.trim();
  const isCouponCode = step === "couponCode";
  const isQuestionnaire = step === "questionnaire";
  const hasCompletedCoupon =
    isQuestionnaire || isIdentifierStep || isOtpStep || isAccountStep;
  const hasCompletedQuestionnaire =
    isIdentifierStep || isOtpStep || isAccountStep;
  const hasCompletedIdentifier = isOtpStep || isAccountStep;
  const pathname = usePathname();
  const searchParams = useSearchParams();
 const getUrl = ` https://www.sudharva.com${pathname}?${searchParams.toString()}`;
    console.log(getUrl, "urk");
  const handlePromoCodeComplete = async (code) => {
    const promoCode = String(code ?? "").trim();
    // ${window.location.origin}
   

    if (!/^\d{6}$/.test(promoCode)) return;

    setIsValidatingPromoCode(true);
    setValidatedPromoCode("");
    setError("");
    setNotice("");

    try {
      const validationData = await dispatch(
        validateOrgAcc({ promocode: promoCode, web_url: getUrl }),
      ).unwrap();
      setIsCorporate?.({
        isOrganisation: true,
        orgData: validationData,
      });
      setValidatedPromoCode(promoCode);
      setNotice("Organisation promo code validated.");
      setStep("questionnaire");
    } catch (validationError) {
      setError(
        toReadableErrorMessage(
          validationError,
          "Unable to validate the organisation promo code. Please try again.",
        ),
      );
    } finally {
      setIsValidatingPromoCode(false);
    }
  };

  const handleCouponCodeSubmit = (event) => {
    event.preventDefault();

    const promoCode = identifier.trim();
    if (!/^\d{6}$/.test(promoCode)) {
      setError("Enter all 6 digits of the organisation promo code.");
      setNotice("");
      return;
    }
    
    if (isValidatingPromoCode || validatedPromoCode !== promoCode) {
      setError("Validate your organisation promo code before continuing.");
      setNotice("");
      return;
    }

    setError("");
    setNotice("");
    setDirection(1);
    setIsValidatingPromoCode(false);
    setStep("questionnaire");
  };

  const handleQuestionnaireSubmit = (event) => {
    event?.preventDefault?.();
    setError("");
    setNotice("");
    setDirection(1);
    setStep("identifier");
  };

  const handleQuestionnaireBack = () => {
    setDirection(-1);
    setStep("couponCode");
    setError("");
    setNotice("");
  };

  const handleBackToQuestionnaire = () => {
    setDirection(-1);
    setStep("questionnaire");
    setError("");
    setNotice("");
  };

  const stepContent = isCouponCode
    ? {
        eyebrow: "COUPON CHECK",
        title: "Apply your coupon code.",
        description: "Enter your organization coupon code to continue.",
      }
    : isQuestionnaire
      ? {
          eyebrow: "ORGANISATION PROFILE",
          title: "Complete the questionnaire.",
          description:
            "Answer the organisation questions to proceed to contact verification.",
        }
      : isIdentifierStep
        ? {
            eyebrow: "YOUR MARATHON STORY",
            title: "Make your first move.",
            description:
              "Start with your email. Your journey to the starting line begins here.",
          }
        : isOtpStep
          ? {
              eyebrow: "ONE LAST CHECK",
              title: "Let’s make it official.",
              description: `Enter the 6-digit verification code for ${trimmedIdentifier}.`,
            }
          : {
              eyebrow: "ONE LAST CHECK",
              title: "Create your account.",
              description:
                "Choose a username and password to finish creating your account.",
            };

  const editorialContent = isCorporate
    ? {
        eyebrow: "ORGANISATION REGISTRATION",
        titleLine1: "Turn team spirit into impact.",
        titleLine2: "Register your organisation with purpose.",
        description:
          "Bring your colleagues, community, or institution together for a healthier tomorrow. Manage participation under one unified organisation registration flow.",
        stat1Title: "Team Participation",
        stat1Copy: "Onboard your members in one coordinated flow.",
        stat2Title: "Unified Coordination",
        stat2Copy:
          "Track registration details with a single organisation profile.",
        footer: "LEAD WITH PURPOSE. RUN TOGETHER.",
      }
    : {
        eyebrow: "YOUR FIRST STEP CHANGES EVERYTHING",
        titleLine1: "Don't just watch the movement.",
        titleLine2: "Be the reason it moves.",
        description:
          "Lace up for something bigger than a finish line. Join Sudharva Marathon and take a meaningful step towards a healthier, more active tomorrow.",
        stat1Title: "Every Step Counts",
        stat1Copy: "Small steps. Lasting change.",
        stat2Title: "One Shared Goal",
        stat2Copy: "Move together. Live better.",
        footer: "MOVE WITH PURPOSE. MAKE EVERY MILE MATTER.",
      };

  return (
    <section
      ref={pageRef}
      aria-label="Register for Sudharva Marathon"
      className="mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] border border-border bg-surface shadow-2xl shadow-primary/10"
    >
      <div className="grid min-h-[620px] lg:grid-cols-[1.05fr_0.95fr]">
        {/* Registration editorial panel */}
        <aside
          ref={visualRef}
          className="relative isolate flex min-h-[200px] flex-col justify-between overflow-hidden bg-gradient-primary p-6 text-white sm:p-10 lg:p-12"
        >
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full border border-white/15"
          />

          <div
            aria-hidden="true"
            className="register-orbit absolute -bottom-40 -left-32 -z-10 h-[430px] w-[430px] rounded-full border border-dashed border-white/20"
          />

          <div
            aria-hidden="true"
            className="absolute right-0 top-1/3 -z-10 h-56 w-56 rounded-full bg-accent/25 blur-3xl"
          />

          <Link
            href="/"
            aria-label="Sudharva Marathon home"
            className="inline-flex w-fit flex-col items-center rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-white"
          >
            <Image
              src="/image/cta/logo.png"
              alt="Sudharva Marathon"
              width={190}
              height={49}
              priority
              className="h-auto w-32 sm:w-40"
              style={{ height: "auto" }}
            />
            <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-white/75">
              Run against Diabetes
            </span>
          </Link>

          <div className="my-6 max-w-lg lg:my-0 lg:py-8">
            <motion.span
              initial={reducedMotion ? false : { opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, type: "spring" }}
              className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-accent"
            >
              <Heartbeat size={27} weight="duotone" />
            </motion.span>

            <p className="register-eyebrow text-xs font-bold uppercase tracking-[0.22em] text-foreground">
              {editorialContent.eyebrow}
            </p>

            <h1 className="register-headline mt-4 text-xl font-bold leading-[1.08] text-volunteer-tint sm:text-2xl lg:text-3xl">
              {editorialContent.titleLine1}
              <AuroraText
                colors={["#FFF1B8", "#FFD08A ", "#FF9E9E ", "#F5B5E8 "]}
                className="mt-2 block text-health text-2xl font-bold leading-[1.08] sm:text-3xl lg:text-4xl"
              >
                {editorialContent.titleLine2}
              </AuroraText>
            </h1>

            <p className="register-copy mt-6 max-w-md text-sm leading-7 text-foreground sm:text-base">
              {editorialContent.description}
            </p>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="register-stat rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <Sparkle size={21} className="mb-3 text-accent" />
                <p className="text-sm font-bold text-white">
                  {editorialContent.stat1Title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/65">
                  {editorialContent.stat1Copy}
                </p>
              </div>

              <div className="register-stat rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-sm">
                <ShieldCheck size={21} className="mb-3 text-accent" />
                <p className="text-sm font-bold text-white">
                  {editorialContent.stat2Title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-white/65">
                  {editorialContent.stat2Copy}
                </p>
              </div>
            </div>
          </div>

          <p className="hidden text-xs font-medium tracking-wide text-white/70 lg:block">
            {editorialContent.footer}
          </p>
        </aside>

        {/* Form panel */}
        <div className="relative flex items-center px-5 py-9 sm:px-10 sm:py-12 lg:px-12">
          <AnimatePresence>
            {justVerified && (
              <motion.div
                key="verified"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-surface/95 px-8 text-center backdrop-blur-sm"
              >
                <motion.span
                  initial={{ scale: 0.5, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 250, damping: 16 }}
                  className="grid h-20 w-20 place-items-center rounded-full bg-success text-foreground shadow-lg shadow-success/30"
                >
                  <CheckCircle size={44} weight="fill" />
                </motion.span>

                <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                  You&apos;re on your way!
                </h2>

                <p className="text-sm text-ink-soft">
                  Moving to the next step…
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mx-auto w-full max-w-md">
            {/* Progress */}
            <div className="mb-8">
              <div className="mb-5 flex items-center gap-3">
                {isCorporate && (
                  <>
                    <span
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-full text-xs font-bold",
                        isCouponCode
                          ? "bg-accent text-accent-foreground"
                          : hasCompletedCoupon
                            ? "bg-success text-white"
                            : "bg-muted text-ink-soft",
                      )}
                    >
                      {hasCompletedCoupon ? (
                        <Coupon01Icon size={18} weight="fill" />
                      ) : (
                        "01"
                      )}
                    </span>

                    <span
                      aria-hidden="true"
                      className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
                    >
                      <motion.span
                        className="absolute inset-0 origin-left bg-success"
                        initial={false}
                        animate={{ scaleX: hasCompletedCoupon ? 1 : 0 }}
                        transition={{ duration: 0.4 }}
                      />
                    </span>

                    <span
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-full text-xs font-bold",
                        isQuestionnaire
                          ? "bg-accent text-accent-foreground"
                          : hasCompletedQuestionnaire
                            ? "bg-success text-white"
                            : "bg-muted text-ink-soft",
                      )}
                    >
                      {hasCompletedQuestionnaire ? (
                        <CheckListIcon size={18} weight="fill" />
                      ) : (
                        "02"
                      )}
                    </span>

                    <span
                      aria-hidden="true"
                      className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
                    >
                      <motion.span
                        className="absolute inset-0 origin-left bg-success"
                        initial={false}
                        animate={{ scaleX: hasCompletedQuestionnaire ? 1 : 0 }}
                        transition={{ duration: 0.4 }}
                      />
                    </span>
                  </>
                )}
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-xs font-bold",
                    isIdentifierStep
                      ? "bg-accent text-accent-foreground"
                      : hasCompletedIdentifier
                        ? "bg-success text-white"
                        : "bg-muted text-ink-soft",
                  )}
                >
                  {hasCompletedIdentifier ? (
                    <UserCircleIcon size={18} weight="fill" />
                  ) : isCorporate ? (
                    "03"
                  ) : (
                    "01"
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
                >
                  <motion.span
                    className="absolute inset-0 origin-left bg-success"
                    initial={false}
                    animate={{ scaleX: hasCompletedIdentifier ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                  />
                </span>

                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-xs font-bold",
                    isOtpStep
                      ? "bg-accent text-accent-foreground"
                      : isAccountStep
                        ? "bg-success text-white"
                        : "bg-muted text-ink-soft",
                  )}
                >
                  {isAccountStep ? (
                    <PasswordValidationIcon size={18} weight="fill" />
                  ) : isCorporate ? (
                    "04"
                  ) : (
                    "02"
                  )}
                </span>

                <span
                  aria-hidden="true"
                  className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border"
                >
                  <motion.span
                    className="absolute inset-0 origin-left bg-success"
                    initial={false}
                    animate={{ scaleX: isAccountStep ? 1 : 0 }}
                    transition={{ duration: 0.4 }}
                  />
                </span>

                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-xs font-bold",
                    isAccountStep
                      ? "bg-accent text-accent-foreground"
                      : "bg-muted text-ink-soft",
                  )}
                >
                  {isCorporate ? "05" : "03"}
                  {/* <BadgeCheckIcon size={18} weight="fill" /> */}
                </span>
              </div>

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-accent">
                {stepContent.eyebrow}
              </p>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={step}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {stepContent.title}
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                    {stepContent.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait" initial={false} custom={direction}>
              {step === "couponCode" ? (
                <motion.form
                  key="register-identifier"
                  custom={direction}
                  onSubmit={handleCouponCodeSubmit}
                  noValidate
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 32 }}
                >
                  <div>
                    <Label
                      htmlFor="register-identifier"
                      className="mb-2 block text-sm font-semibold text-foreground"
                    >
                      {"Promo Code"}
                    </Label>
                    {/* <div className="relative">
                      {isEmail ? (
                        <Mail01Icon
                          size={19}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-soft"
                        />
                      ) : (
                        <PhoneIcon
                          size={19}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-soft"
                        />
                      )}
                      <Input
                        id="register-identifier"
                        name="identifier"
                        type={isEmail ? "email" : "tel"}
                        inputMode={isEmail ? "email" : "tel"}
                        autoComplete={isEmail ? "email" : "tel"}
                        autoFocus
                        required
                        value={identifier}
                        onChange={(event) => {
                          setIdentifier(event.target.value);
                          setError("");
                          setNotice("");
                        }}
                        placeholder={
                          isEmail ? "you@example.com" : "+91 98765 43210"
                        }
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                          error ? "register-error" : "register-hint"
                        }
                        className={cn(
                          "min-h-12 w-full rounded-xl border border-border bg-background py-3 pl-12 pr-4 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-accent/10",
                          error &&
                            "border-destructive focus:border-destructive",
                          identifier.length > 0 && "pr-10",
                        )}
                      />
                      {identifier.length > 0 && (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => {
                            setIdentifier("");
                            setError("");
                            setNotice("");
                          }}
                          aria-label="Clear identifier"
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                        >
                          <CancelCircleIcon size={20} aria-hidden="true" />
                        </Button>
                      )}
                    </div> */}
                    <CodeSlots
                      length={6}
                      value={identifier}
                      status={status}
                      onChange={(code) => {
                        setIdentifier(code);
                        setStatus("idle");
                        setValidatedPromoCode("");
                        setError("");
                        setNotice("");
                      }}
                      onComplete={handlePromoCodeComplete}
                      accentColor="var(--codeslots-accent)"
                      inkColor="var(--codeslots-ink)"
                      slotColor="var(--codeslots-slot)"
                      digitColor="var(--codeslots-digit)"
                      dangerColor="var(--codeslots-danger)"
                      slotSize={64}
                      gap={8}
                      radius={12}
                      bounce={0.2}
                      settle={0.3}
                      rise={8}
                      cascade={20}
                      mask={false}
                      caret
                      outcome="accept"
                      disabled={isValidatingPromoCode}
                    />
                  </div>

                  <p
                    id={error ? "register-error" : "register-hint"}
                    role={error ? "alert" : undefined}
                    className={cn(
                      "mt-2 min-h-5 text-xs",
                      error
                        ? "font-medium text-destructive"
                        : notice
                          ? "font-medium text-success"
                          : "text-ink-soft",
                    )}
                  >
                    {error ||
                      notice ||
                      "Enter the 6-character organisation promo code."}
                  </p>

                  <RainbowButton
                    type="submit"
                    variant="accent"
                    size="lg"
                    disabled={
                      isValidatingPromoCode ||
                      !/^\d{6}$/.test(identifier.trim())
                      // || validatedPromoCode !== identifier.trim()
                    }
                    className="mt-4 min-h-12 w-full rounded-xl"
                  >
                    <motion.span className="inline-flex" whileHover={{ x: 2 }}>
                      {isValidatingPromoCode
                        ? "Validating code..."
                        : isRequestingOtp
                          ? "Sending OTP..."
                          : "Start My Journey"}
                    </motion.span>
                    <ArrowRight size={18} weight="bold" />
                  </RainbowButton>

                  <p className="mt-4 text-center text-xs leading-relaxed text-ink-soft">
                    One step closer to the start line.
                  </p>
                </motion.form>
              ) : step === "questionnaire" ? (
                <motion.div
                  key="register-questionnaire"
                  custom={direction}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 32 }}
                >
                  <OrganisationQuestionnaire
                    onSubmit={handleQuestionnaireSubmit}
                    onBack={handleQuestionnaireBack}
                  />
                </motion.div>
              ) : step === "identifier" ? (
                <motion.form
                  key="register-identifier"
                  custom={direction}
                  onSubmit={handleIdentifierSubmit}
                  noValidate
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 32 }}
                >
                  <div>
                    <Label
                      htmlFor="register-identifier"
                      className="mb-2 block text-sm font-semibold text-foreground"
                    >
                      {isEmail ? "Email" : "Phone number"}
                    </Label>
                    <div className="relative">
                      {isEmail ? (
                        <Mail01Icon
                          size={19}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-soft"
                        />
                      ) : (
                        <PhoneIcon
                          size={19}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-ink-soft"
                        />
                      )}
                      <Input
                        id="register-identifier"
                        name="identifier"
                        type={isEmail ? "email" : "tel"}
                        inputMode={isEmail ? "email" : "tel"}
                        autoComplete={isEmail ? "email" : "tel"}
                        autoFocus
                        required
                        value={identifier}
                        onChange={(event) => {
                          setIdentifier(event.target.value);
                          setError("");
                          setNotice("");
                        }}
                        placeholder={
                          isEmail ? "you@example.com" : "+91 98765 43210"
                        }
                        aria-invalid={Boolean(error)}
                        aria-describedby={
                          error ? "register-error" : "register-hint"
                        }
                        className={cn(
                          "min-h-12 w-full rounded-xl border border-border bg-background py-3 pl-12 pr-4 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-accent/10",
                          error &&
                            "border-destructive focus:border-destructive",
                          identifier.length > 0 && "pr-10",
                        )}
                      />
                      {identifier.length > 0 && (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => {
                            setIdentifier("");
                            setError("");
                            setNotice("");
                          }}
                          aria-label="Clear identifier"
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                        >
                          <CancelCircleIcon size={20} aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <p
                    id={error ? "register-error" : "register-hint"}
                    role={error ? "alert" : undefined}
                    className={cn(
                      "mt-2 min-h-5 text-xs",
                      error ? "font-medium text-destructive" : "text-ink-soft",
                    )}
                  >
                    {error ||
                      (isEmail
                        ? "Use an email address you can access."
                        : "Include your country code, for example +91.")}
                  </p>

                  <RainbowButton
                    type="submit"
                    variant="accent"
                    size="lg"
                    disabled={isRequestingOtp}
                    className="mt-4 min-h-12 w-full rounded-xl"
                  >
                    <motion.span className="inline-flex" whileHover={{ x: 2 }}>
                      {isRequestingOtp ? "Sending OTP..." : "Start My Journey"}
                    </motion.span>
                    <ArrowRight size={18} weight="bold" />
                  </RainbowButton>

                  <p className="mt-4 text-center text-xs leading-relaxed text-ink-soft">
                    One step closer to the start line.
                  </p>
                  {isCorporate && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="lg"
                      onClick={handleBackToQuestionnaire}
                      className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-soft transition hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-accent"
                    >
                      <ArrowLeft size={16} weight="bold" />
                      Back to organisation questionnaire
                    </Button>
                  )}
                </motion.form>
              ) : step === "otp" ? (
                <motion.form
                  key="register-otp"
                  custom={direction}
                  onSubmit={handleOtpSubmit}
                  noValidate
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 32 }}
                >
                  <div className="mb-5 rounded-xl border border-accent/20 bg-accent/5 p-4">
                    <div className="flex items-start gap-3">
                      <PasswordValidationIcon
                        size={20}
                        className="mt-0.5 shrink-0 text-accent"
                      />
                      <p className="text-sm leading-relaxed text-ink-soft">
                        Your verification code is for{" "}
                        <span className="break-all font-semibold text-foreground">
                          {identifier.trim()}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  <label
                    htmlFor="register-otp"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    6-digit verification code
                  </label>

                  <CodeSlots
                    length={6}
                    value={otp}
                    status="idle"
                    onChange={handleOtpChange}
                    onComplete={handleOtpComplete}
                    accentColor="var(--codeslots-accent)"
                    inkColor="var(--codeslots-ink)"
                    slotColor="var(--codeslots-slot)"
                    digitColor="var(--codeslots-digit)"
                    dangerColor="var(--codeslots-danger)"
                    slotSize={64}
                    gap={8}
                    radius={12}
                    bounce={0.2}
                    settle={0.3}
                    rise={8}
                    cascade={20}
                    mask={false}
                    caret
                    outcome="accept"
                    disabled={isVerifyingOtp}
                  />

                  <p
                    id={error ? "otp-error" : "otp-hint"}
                    role={error ? "alert" : undefined}
                    className={cn(
                      "mt-2 min-h-5 text-xs",
                      error ? "font-medium text-destructive" : "text-ink-soft",
                    )}
                  >
                    {error || "Keep your verification code private."}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-ink-soft">
                      Didn&apos;t receive the code?
                    </span>
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isRequestingOtp || resendCountdown > 0}
                      className={cn(
                        "font-semibold underline-offset-4 transition",
                        isRequestingOtp || resendCountdown > 0
                          ? "cursor-not-allowed text-ink-soft/70"
                          : "text-accent hover:underline",
                      )}
                    >
                      {isRequestingOtp
                        ? "Sending..."
                        : resendCountdown > 0
                          ? `Resend OTP in ${resendCountdown}s`
                          : "Resend OTP"}
                    </button>
                  </div>

                  <RainbowButton
                    type="submit"
                    variant="accent"
                    size="lg"
                    disabled={isVerifyingOtp}
                    className="mt-4 min-h-12 w-full rounded-xl"
                  >
                    {isVerifyingOtp ? "Verifying OTP..." : "Verify & Continue"}
                    <ArrowRightDoubleIcon size={18} weight="bold" />
                  </RainbowButton>

                  <button
                    type="button"
                    onClick={goBack}
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-soft transition hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-accent"
                  >
                    <ArrowLeft size={17} />
                    Use a different {isEmail ? "email" : "phone number"}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="register-account"
                  custom={direction}
                  onSubmit={handleCreateAccountSubmit}
                  noValidate
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 300, damping: 32 }}
                >
                  {/* <label
                    htmlFor="register-email"
                    className="mb-2 block text-sm font-semibold text-foreground"
                  >
                    Email
                  </label>
                  <input
                    id="register-email"
                    name="email"
                    type="text"
                    autoComplete="email"
                    autoFocus
                    required
                    value={identifier}
                    onChange={handleCredsChange}
                    placeholder="Enter your email"
                    readOnly={true}
                    aria-invalid={Boolean(error)}
                    className={cn(
                      "min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-accent/10",
                      error && "border-destructive focus:border-destructive",
                    )}
                  /> */}
                  <div className="mb-2 mt-4 flex items-center gap-1">
                    <Label
                      htmlFor="register-username"
                      className="text-sm font-semibold text-foreground"
                    >
                      Username
                    </Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <span
                          className="help-trigger"
                          aria-label="Username requirements"
                        >
                          <HelpCircleIcon size={14} />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="help-popover">
                        <ul className="list-disc list-inside space-y-1 text-xs text-foreground">
                          <li>Minimum 4 characters</li>
                          <li>Maximum 150 characters</li>
                          <li>Only letters, numbers, _ and .</li>
                          <li>Must start with a letter or number</li>
                          <li>Case-insensitive uniqueness</li>
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="relative">
                    <Input
                      id="register-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      autoFocus
                      required
                      value={userCreds.username}
                      onChange={handleCredsChange}
                      placeholder="Choose a username"
                      aria-invalid={Boolean(error)}
                      className={cn(
                        "min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-accent/10",
                        error && "border-destructive focus:border-destructive",
                        userCreds.username.length > 0 && "pr-10",
                      )}
                    />
                    {userCreds.username.length > 0 && (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => {
                          setUserCreds((prev) => ({ ...prev, username: "" }));
                          setError("");
                          setNotice("");
                        }}
                        aria-label="Clear username"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                      >
                        <CancelCircleIcon size={20} aria-hidden="true" />
                      </Button>
                    )}
                  </div>

                  <div className="mb-2 mt-4 flex items-center gap-1">
                    <Label
                      htmlFor="register-password"
                      className="text-sm font-semibold text-foreground"
                    >
                      Password
                    </Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <span
                          className="help-trigger"
                          aria-label="Password requirements"
                        >
                          <HelpCircleIcon size={14} />
                        </span>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="help-popover">
                        <ul className="list-disc list-inside space-y-1 text-xs text-foreground">
                          <li>Minimum 8 characters</li>
                          <li>Maximum 128 characters</li>
                          <li>At least 1 uppercase letter</li>
                          <li>At least 1 lowercase letter</li>
                          <li>At least 1 number</li>
                          <li>At least 1 special character</li>
                          <li>Username/email similarity allowed</li>
                          <li>Space allowed</li>
                        </ul>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="relative">
                    <Input
                      id="register-password"
                      name="password"
                      type={isPasswordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={userCreds.password}
                      onChange={handleCredsChange}
                      placeholder="Minimum 8 characters"
                      aria-invalid={Boolean(error)}
                      className={cn(
                        "min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 pr-4 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-accent/10",
                        error && "border-destructive focus:border-destructive",
                        userCreds.password.length > 0 && "pr-10",
                      )}
                    />
                    {userCreds.password.length > 0 && (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => {
                          setUserCreds((prev) => ({ ...prev, password: "" }));
                          setError("");
                          setNotice("");
                        }}
                        aria-label="Clear password"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                      >
                        <CancelCircleIcon size={20} aria-hidden="true" />
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setIsPasswordVisible((visible) => !visible)
                      }
                      aria-label={
                        isPasswordVisible ? "Hide password" : "Show password"
                      }
                      aria-pressed={isPasswordVisible}
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        userCreds.password.length > 0 ? "right-10" : "right-3",
                      )}
                    >
                      {isPasswordVisible ? (
                        <EyeIcon size={20} aria-hidden="true" />
                      ) : (
                        <EyeOffIcon size={20} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <Label
                    htmlFor="register-confirm-password"
                    className="mb-2 mt-4 block text-sm font-semibold text-foreground"
                  >
                    Confirm password
                  </Label>
                  <div className="relative">
                    <Input
                      id="register-confirm-password"
                      name="confirmPassword"
                      type={isConfirmPasswordVisible ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={userCreds.confirmPassword}
                      onChange={handleCredsChange}
                      placeholder="Re-enter your password"
                      aria-invalid={Boolean(error)}
                      aria-describedby={
                        error ? "account-error" : "account-hint"
                      }
                      className={cn(
                        "min-h-12 w-full rounded-xl border border-border bg-background px-4 py-3 pr-4 text-sm text-foreground outline-none transition placeholder:text-ink-soft/60 focus:border-accent focus:ring-accent/10",
                        error && "border-destructive focus:border-destructive",
                        userCreds.confirmPassword.length > 0 && "pr-10",
                      )}
                    />
                    {userCreds.confirmPassword.length > 0 && (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        onClick={() => {
                          setUserCreds((prev) => ({
                            ...prev,
                            confirmPassword: "",
                          }));
                          setError("");
                          setNotice("");
                        }}
                        aria-label="Clear confirm password"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
                      >
                        <CancelCircleIcon size={20} aria-hidden="true" />
                      </Button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setIsConfirmPasswordVisible((visible) => !visible)
                      }
                      aria-label={
                        isConfirmPasswordVisible
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      aria-pressed={isConfirmPasswordVisible}
                      className={cn(
                        "absolute top-1/2 -translate-y-1/2 rounded-md p-1 text-ink-soft transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        userCreds.confirmPassword.length > 0
                          ? "right-10"
                          : "right-3",
                      )}
                    >
                      {isConfirmPasswordVisible ? (
                        <EyeIcon size={20} aria-hidden="true" />
                      ) : (
                        <EyeOffIcon size={20} aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <p
                    id={error ? "account-error" : "account-hint"}
                    role={error ? "alert" : undefined}
                    className={cn(
                      "mt-2 min-h-5 text-xs",
                      error ? "font-medium text-destructive" : "text-ink-soft",
                    )}
                  >
                    {error || "Use a strong password to protect your account."}
                  </p>

                  <RainbowButton
                    type="submit"
                    variant="accent"
                    size="lg"
                    disabled={isCreatingAccount}
                    className="mt-4 min-h-12 w-full rounded-xl"
                  >
                    {isCreatingAccount
                      ? "Creating Account..."
                      : "Create Account"}
                    <ArrowRight size={18} weight="bold" />
                  </RainbowButton>

                  <button
                    type="button"
                    onClick={goBack}
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-ink-soft transition hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-accent"
                  >
                    <ArrowLeft size={17} />
                    Back to OTP verification
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {notice && (
              <div
                role="status"
                className="mt-5 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm leading-relaxed text-foreground"
              >
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-warning"
                />
                <p>{notice}</p>
              </div>
            )}

            <div className="mt-7 border-t border-border pt-5 text-center">
              <p className="text-sm text-ink-soft">
                Already part of the movement?{" "}
                <Link
                  href="/login"
                  onClick={handleSignInClick}
                  aria-disabled={isResettingSession}
                  className="font-bold text-accent underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-accent"
                >
                  Sign in to your account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
