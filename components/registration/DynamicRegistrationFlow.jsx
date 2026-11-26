"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export default function DynamicRegistrationFlow({
  layout = "stepper",
  steps,
  initialValues = {},
  header,
  footer,
  renderSummary,
  renderSuccess,
  onSubmit,
  className,
}) {
  const isSinglePage = layout === "single";
  const prefersReducedMotion = useReducedMotion();
  const [values, setValues] = useState(initialValues);
  const [activeStep, setActiveStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const safeSteps = useMemo(
    () => (Array.isArray(steps) ? steps.filter(Boolean) : []),
    [steps],
  );
  const totalSteps = safeSteps.length;
  const currentStep = safeSteps[activeStep];

  const updateValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const updateValues = (patch) => {
    setValues((current) => ({ ...current, ...patch }));
    setError("");
  };

  const validateStep = (stepDefinition) => {
    if (!stepDefinition?.validate) return "";
    return stepDefinition.validate(values) || "";
  };

  const moveTo = (nextStep) => {
    if (nextStep < 0 || nextStep >= totalSteps || nextStep === activeStep) return;
    setDirection(nextStep > activeStep ? 1 : -1);
    setActiveStep(nextStep);
    setError("");
  };

  const goNext = () => {
    const message = validateStep(currentStep);
    if (message) {
      setError(message);
      return;
    }
    moveTo(activeStep + 1);
  };

  const submit = async () => {
    const invalidStep = safeSteps.find((stepDefinition) =>
      Boolean(validateStep(stepDefinition)),
    );
    if (invalidStep) {
      const message = validateStep(invalidStep);
      setError(message);
      if (!isSinglePage) moveTo(safeSteps.indexOf(invalidStep));
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const submitResult = await onSubmit?.(values);
      setResult(submitResult ?? values);
      setSubmitted(true);
    } catch (submitError) {
      setError(
        typeof submitError === "string"
          ? submitError
          : submitError?.message || "Unable to submit registration.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setValues(initialValues);
    setActiveStep(0);
    setDirection(1);
    setError("");
    setResult(null);
    setSubmitted(false);
  };

  const flowApi = {
    values,
    setValue: updateValue,
    setValues: updateValues,
    activeStep,
    error,
    setError,
    isSubmitting,
  };

  if (!totalSteps) {
    return null;
  }

  if (submitted && renderSuccess) {
    return renderSuccess({ values, result, reset, layout });
  }

  return (
    <div className={cn("container-page py-3 sm:py-4", className)}>
      {header ? <div data-registration-reveal>{header}</div> : null}

      <div
        data-registration-reveal
        className={cn(
          "overflow-hidden rounded-lg border border-border bg-card shadow-xl shadow-primary/10",
          !isSinglePage && "grid lg:grid-cols-[260px_minmax(0,1fr)]",
        )}
      >
        {!isSinglePage ? (
          <aside className="min-h-[33rem] border-b border-border bg-muted/40 p-5 lg:border-b-0 lg:border-r sm:p-6">
            <nav aria-label="Registration progress">
              <div className="flex items-center gap-2 lg:block">
                {safeSteps.map((stepDefinition, index) => {
                  const completed = index < activeStep;
                  const active = index === activeStep;
                  return (
                    <button
                      key={stepDefinition.id || stepDefinition.title}
                      type="button"
                      disabled={index > activeStep}
                      onClick={() => moveTo(index)}
                      aria-current={active ? "step" : undefined}
                      className={cn(
                        "group relative flex flex-1 items-center gap-3 rounded-md px-2 py-2.5 text-left transition lg:mb-2 lg:w-full",
                        active
                          ? "bg-card text-foreground shadow-sm"
                          : "text-ink-soft",
                        index > activeStep && "cursor-not-allowed opacity-60",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold",
                          completed
                            ? "border-success bg-success text-white"
                            : active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background",
                        )}
                      >
                        {completed ? <Check size={15} weight="bold" /> : index + 1}
                      </span>
                      <span className="hidden min-w-0 sm:block">
                        <span className="block truncate text-sm font-bold">
                          {stepDefinition.title}
                        </span>
                        <span className="mt-0.5 hidden text-[10px] lg:block">
                          Step {index + 1} of {totalSteps}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>
            {renderSummary ? (
              <div className="mt-7 hidden border-t border-border pt-6 lg:block">
                {renderSummary(flowApi)}
              </div>
            ) : null}
          </aside>
        ) : null}

        <div className="flex min-w-0 flex-col">
          <div className="flex-1 p-4 sm:p-5 lg:p-6">
            {isSinglePage ? (
              <div className="space-y-8">
                {safeSteps.map((stepDefinition) => (
                  <section
                    key={stepDefinition.id || stepDefinition.title}
                    className="rounded-lg border border-border p-4 sm:p-5"
                  >
                    {stepDefinition.render(flowApi)}
                  </section>
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                <motion.div
                  key={currentStep.id || currentStep.title}
                  custom={direction}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, x: direction * 28 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: 0, x: direction * -28 }
                  }
                  transition={{ duration: 0.24, ease: "easeOut" }}
                >
                  {currentStep.render(flowApi)}
                </motion.div>
              </AnimatePresence>
            )}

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
            {!isSinglePage ? (
              <button
                type="button"
                onClick={() => moveTo(activeStep - 1)}
                disabled={activeStep === 0 || isSubmitting}
                className="inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-bold text-ink-soft transition hover:bg-muted disabled:pointer-events-none disabled:opacity-30"
              >
                <ArrowLeft size={16} /> Back
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={
                isSinglePage || activeStep === totalSteps - 1 ? submit : goNext
              }
              disabled={isSubmitting}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Submitting..."
                : isSinglePage || activeStep === totalSteps - 1
                  ? "Submit request"
                  : "Continue"}
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {footer ? <div data-registration-reveal>{footer}</div> : null}
    </div>
  );
}
