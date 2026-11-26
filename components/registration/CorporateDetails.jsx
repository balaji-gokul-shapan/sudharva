"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Buildings,
  CheckCircle,
  IdentificationCard,
  ShieldCheck,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import { motion } from "framer-motion";
import { Field } from "./components/Field";
import { cn } from "@/lib/utils";
import { IdIcon } from "@animateicons/react/huge";

function IdCardImageUpload({
  id,
  label,
  side,
  number,
  file,
  onFileChange,
  required,
  validationError,
}) {
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);
  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const selectFile = (selectedFile) => {
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      setError("Choose a JPG, PNG, or WebP image.");
      return;
    }

    if (selectedFile.size > 8 * 1024 * 1024) {
      setError("Image must be smaller than 8 MB.");
      return;
    }

    setError("");
    onFileChange(selectedFile);
  };

  const handleChange = (event) => {
    selectFile(event.target.files?.[0] ?? null);
    event.target.value = "";
  };

  const removeFile = () => {
    onFileChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <motion.div
      className="group relative min-w-0 overflow-hidden rounded-lg border border-border bg-surface p-4 shadow-md shadow-primary/5 transition duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl sm:p-5"
      whileHover={{ scale: 1.005 }}
      transition={{ type: "spring", stiffness: 350, damping: 28 }}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-primary" aria-hidden="true" />
      <div className="relative mb-4 flex items-center gap-3 pt-1">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground shadow-sm">
          <IdentificationCard size={22} weight="duotone" />
        </span>
        <div className="min-w-0 flex-1"> 
          <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-foreground">{side}</p>
          <span className="text-red-500">*</span>
          </div>
          <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft">
            Corporate ID card
          </p>
        </div>
        <span className="ml-auto shrink-0 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary-deep">
          {number}
        </span>
      </div>

      <label
        htmlFor={id}
        onDragEnter={() => setIsDragging(true)}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          selectFile(event.dataTransfer.files?.[0] ?? null);
        }}
        className={cn(
          "relative flex min-h-60 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed text-center outline-none transition sm:min-h-64",
          previewUrl
            ? "border-success/40 bg-success/5"
            : isDragging
              ? "border-primary bg-primary/10"
              : "border-border bg-bg hover:border-primary/50 hover:bg-primary/5",
        )}
      >
        {previewUrl ? (
          <>
            <div
              role="img"
              aria-label={`${label} preview`}
              className="absolute inset-0 bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${previewUrl}")` }}
            />
            <span className="absolute bottom-3 rounded-full border border-white/20 bg-foreground/75 px-3 py-1.5 text-[10px] font-bold text-white opacity-0 shadow-lg backdrop-blur transition group-hover:opacity-100">
              Click to replace
            </span>
          </>
        ) : (
          <span className="flex flex-col items-center px-5">
            <span className="mb-4 grid size-14 place-items-center rounded-md bg-primary/10 text-primary transition group-hover:scale-105">
              <UploadSimple size={24} weight="duotone" />
            </span>
            <span className="text-sm font-bold text-foreground">
              {isDragging ? "Drop image here" : `Add ${side.toLowerCase()} image`}
            </span>
            <span className="mt-1.5 text-xs leading-5 text-ink-soft">
              Drag and drop, or choose a clear photo
            </span>
            <span className="mt-4 inline-flex items-center rounded-md bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">
              Choose image
            </span>
            <span className="mt-3 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft/70">
              JPG, PNG, WebP · Max 1 MB · make sure the photo and register should be in picture.
            </span>
          </span>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/*"
          aria-label={label}
          onChange={handleChange}
          className="sr-only"
          required={required}
          aria-required={required}
          aria-invalid={Boolean(validationError)}
          aria-describedby={validationError ? `${id}-error` : undefined}
        />
      </label>

      <div className="mt-3 flex min-h-8 items-center justify-between gap-3">
        {file ? (
          <>
            <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-success">
              <CheckCircle size={16} weight="fill" className="shrink-0" />
              <span className="truncate">{file.name}</span>
            </span>
            <button
              type="button"
              onClick={removeFile}
              aria-label={`Remove ${label}`}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft transition hover:bg-accent/10 hover:text-accent-deep focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_30%,transparent)]"
            >
              <X size={16} weight="bold" />
            </button>
          </>
        ) : (
          <p className="text-[11px] leading-relaxed text-ink-soft">
            Image file · Front and back can be added separately
          </p>
        )}
      </div>
      {(validationError || error) && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-xs font-medium text-destructive"
        >
          {validationError || error}
        </p>
      )}
    </motion.div>
  );
}

export const CorporateDetails = ({ form, errors, onChange }) => {
  const frontIdImage =
    typeof File !== "undefined" && form.institute_id_image instanceof File
      ? form.institute_id_image
      : null;
  const hasRegistrationNumber = Boolean(
    String(form.institute_register_number || "").trim(),
  );
  const completedItems = Number(Boolean(frontIdImage)) + Number(hasRegistrationNumber);

  const handleIdImageChange = (file) => {
    onChange("institute_id_image", file);
  };

  return (
    <motion.div
      key="corporate-fields"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="w-full min-w-0 space-y-5"
      role="tabpanel"
      aria-label="Corporate registration details"
    >
      <section className="relative overflow-hidden rounded-lg border border-border bg-primary-tint p-5 sm:p-6">
        <div className="absolute inset-y-0 left-0 w-1 bg-primary" aria-hidden="true" />
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground shadow-sm">
              <Buildings size={24} weight="duotone" />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-deep">
                Organisation verification
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-foreground sm:text-2xl">
                Let&apos;s verify your corporate identity.
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
                Upload one clear ID image and enter the matching registration number. These details link your entry to the approved organisation.
              </p>
            </div>
          </div>
          <div className="min-w-36 rounded-md border border-primary/20 bg-surface px-4 py-3">
            <div className="flex items-center justify-between text-[11px] font-bold text-ink-soft">
              <span>Verification</span>
              <span className="text-primary">{completedItems} / 2</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full rounded-full bg-primary"
                animate={{ width: `${completedItems * 50}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="corporate-id-upload-heading"
        className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]"
      >
        <IdCardImageUpload
          id="institute_id_image"
          label="Corporate ID card"
          side="ID card"
          number={frontIdImage ? "Added" : "Required"}
          file={frontIdImage}
          onFileChange={handleIdImageChange}
          required
          validationError={errors?.institute_id_image}
        />

        <div className="flex min-w-0 flex-col rounded-lg border border-border bg-surface p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3 border-b border-border pb-5">
            <span className="grid size-10 place-items-center rounded-md bg-secondary text-primary">
              <IdentificationCard size={20} weight="duotone" />
            </span>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-accent-deep">
                Identity match
              </p>
              <h3 id="corporate-id-upload-heading" className="mt-0.5 font-bold text-foreground">
                Registration number
              </h3>
            </div>
          </div>

          <div className="flex-1 py-6">
            <Field
              required
              id="institute_register_number"
              name="institute_register_number"
              label="Corporate ID card number"
              placeholder="Enter the ID number"
              value={form.institute_register_number || ""}
              onChange={onChange}
              error={errors?.institute_register_number}
              icon={IdIcon}
              autoComplete="off"
              inputClassName="font-mono text-lg font-semibold tracking-[0.08em]"
            />
            <p className="mt-3 text-xs leading-5 text-ink-soft">
              Enter it exactly as printed on the image so the organisation record can be matched.
            </p>
          </div>

          <div className="rounded-md bg-bg px-4 py-3">
            <div className="flex items-start gap-3">
              <ShieldCheck size={19} weight="duotone" className="mt-0.5 shrink-0 text-success" />
              <p className="text-xs leading-5 text-ink-soft">
                Your ID is used only for event verification and stays within the registration workflow.
              </p>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}