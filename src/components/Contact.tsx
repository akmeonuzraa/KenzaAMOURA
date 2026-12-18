import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { profile, socials } from "../lib/content";
import { useI18n } from "../lib/i18n";
import { cn } from "../lib/utils";
import { AlertIcon, CheckIcon, FileIcon, MailIcon, PhoneIcon } from "./Icons";
import Reveal from "./Reveal";
import Section from "./Section";

/* ------------------------------------------------------------------ */
/*  Types & constants                                                  */
/* ------------------------------------------------------------------ */

type FormType = "hello" | "call" | "internship";
type FieldName = "name" | "email" | "company" | "role" | "duration" | "message" | "date" | "time" | "topic";
type Errors = Partial<Record<FieldName, string>>;

interface FormValues {
  name: string;
  email: string;
  company: string;
  role: string;
  duration: string;
  message: string;
  date: string;
  time: string;
  topic: string;
}

const EMPTY_VALUES: FormValues = {
  name: "",
  email: "",
  company: "",
  role: "",
  duration: "",
  message: "",
  date: "",
  time: "",
  topic: "",
};

const FORM_TYPES: FormType[] = ["hello", "call", "internship"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Raw bytes; base64-encoded this stays under serverless request body limits.
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const ALLOWED_FILE_RE = /\.(pdf|docx?|png|jpe?g)$/i;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
]);

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });
}

function mapServerError(
  code: string | undefined,
  errors: { notConfigured: string; rate: string; invalid: string; send: string; email: string; fileSize: string; fileType: string },
): string {
  switch (code) {
    case "not_configured":
      return errors.notConfigured;
    case "rate_limited":
      return errors.rate;
    case "invalid_email":
      return errors.email;
    case "attachment_too_large":
      return errors.fileSize;
    case "attachment_type":
      return errors.fileType;
    case "invalid":
    case "invalid_json":
      return errors.invalid;
    default:
      return errors.send;
  }
}

/* ------------------------------------------------------------------ */
/*  Field wrapper                                                      */
/* ------------------------------------------------------------------ */

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  optionalText?: string;
  error?: string;
  hint?: string;
  hintId?: string;
  className?: string;
  children: ReactNode;
}

function Field({ id, label, required, optionalText, error, hint, hintId, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-accent-ink">
            *
          </span>
        ) : optionalText ? (
          <span className="ml-2 normal-case tracking-normal text-muted">({optionalText})</span>
        ) : null}
      </label>
      {children}
      {hint ? (
        <p id={hintId} className="mt-1.5 font-mono text-[10.5px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-danger">
          <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export default function Contact() {
  const { t, pick } = useI18n();

  const [tab, setTab] = useState<FormType>("hello");
  const [values, setValues] = useState<FormValues>(EMPTY_VALUES);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [formError, setFormError] = useState<string | null>(null);

  const honeypotRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tabRefs = useRef<Record<FormType, HTMLButtonElement | null>>({
    hello: null,
    call: null,
    internship: null,
  });

  const clearForm = () => {
    setValues(EMPTY_VALUES);
    setFile(null);
    setFileError(null);
    setErrors({});
    setFormError(null);
    setStatus("idle");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (honeypotRef.current) honeypotRef.current.value = "";
  };

  const selectTab = (next: FormType) => {
    if (next === tab) return;
    clearForm();
    setTab(next);
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: FormType) => {
    const index = FORM_TYPES.indexOf(current);
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % FORM_TYPES.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + FORM_TYPES.length) % FORM_TYPES.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = FORM_TYPES.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const next = FORM_TYPES[nextIndex];
    selectTab(next);
    tabRefs.current[next]?.focus();
  };

  const validate = (type: FormType, input: FormValues): Errors => {
    const next: Errors = {};
    const copy = t.contact.errors;

    if (input.name.trim().length < 2) next.name = copy.name;
    if (!EMAIL_RE.test(input.email.trim())) next.email = copy.email;

    if (type === "hello" && input.message.trim().length < 10) {
      next.message = copy.message;
    }

    if (type === "call" && input.topic.trim().length < 2) {
      next.topic = copy.topic;
    }

    if (type === "internship") {
      if (input.company.trim().length < 2) next.company = copy.company;
      if (input.role.trim().length < 2) next.role = copy.role;
      if (input.duration.trim().length < 1) next.duration = copy.duration;
      if (input.message.trim().length < 10) next.message = copy.message;
    }

    return next;
  };

  const update = (field: FieldName) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value;
    setValues((previous) => ({ ...previous, [field]: value }));
    if (errors[field]) {
      setErrors((previous) => ({ ...previous, [field]: undefined }));
    }
  };

  const checkFile = (candidate: File): string | null => {
    const typeOk = ALLOWED_MIME.has(candidate.type) || (candidate.type === "" && ALLOWED_FILE_RE.test(candidate.name));
    const extOk = ALLOWED_FILE_RE.test(candidate.name);
    if (!typeOk && !extOk) return t.contact.errors.fileType;
    if (candidate.size > MAX_FILE_BYTES) return t.contact.errors.fileSize;
    return null;
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const candidate = event.target.files?.[0] ?? null;
    if (!candidate) {
      setFile(null);
      setFileError(null);
      return;
    }
    const problem = checkFile(candidate);
    if (problem) {
      setFile(null);
      setFileError(problem);
      event.target.value = "";
      return;
    }
    setFile(candidate);
    setFileError(null);
  };

  const removeFile = () => {
    setFile(null);
    setFileError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;

    // Honeypot: real visitors never see or fill this field.
    if (honeypotRef.current?.value) {
      setStatus("success");
      return;
    }

    const nextErrors = validate(tab, values);
    if (fileError) {
      setErrors(nextErrors);
      setFormError(fileError);
      return;
    }
    setErrors(nextErrors);

    const firstInvalid = (Object.keys(nextErrors) as FieldName[]).find((key) => nextErrors[key]);
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }

    setStatus("sending");
    setFormError(null);

    try {
      let attachment: { name: string; type: string; size: number; data: string } | undefined;
      if (tab === "hello" && file) {
        try {
          attachment = {
            name: file.name,
            type: file.type || "application/octet-stream",
            size: file.size,
            data: await readFileAsBase64(file),
          };
        } catch {
          setFileError(t.contact.errors.fileRead);
          setStatus("idle");
          return;
        }
      }

      const payload = {
        formType: tab,
        name: values.name.trim(),
        email: values.email.trim(),
        company: values.company.trim(),
        role: values.role.trim(),
        duration: values.duration.trim(),
        message: values.message.trim(),
        date: values.date,
        time: values.time,
        topic: values.topic.trim(),
        website: honeypotRef.current?.value ?? "",
        attachment,
      };

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let body: { ok?: boolean; error?: string } = {};
      try {
        body = (await response.json()) as { ok?: boolean; error?: string };
      } catch {
        /* Non-JSON response — e.g. static hosting without functions. */
      }

      if (response.ok && body.ok) {
        setValues(EMPTY_VALUES);
        setFile(null);
        setErrors({});
        setFormError(null);
        setStatus("success");
        return;
      }

      setFormError(mapServerError(body.error, t.contact.errors));
      setStatus("error");
    } catch {
      setFormError(t.contact.errors.send);
      setStatus("error");
    }
  };

  const optional = t.contact.optional.toLowerCase();
  const fieldClass = (name: FieldName) => cn("field", errors[name] && "!border-danger");
  const describedBy = (name: FieldName) => (errors[name] ? `contact-${name}-error` : undefined);

  const renderFormFields = () => {
    if (tab === "call") {
      return (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="contact-name" label={t.contact.fields.name} required error={errors.name}>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                className={fieldClass("name")}
                placeholder={t.contact.placeholders.name}
                value={values.name}
                onChange={update("name")}
                aria-required="true"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={describedBy("name")}
                maxLength={120}
              />
            </Field>
            <Field id="contact-email" label={t.contact.fields.email} required error={errors.email}>
              <input
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={fieldClass("email")}
                placeholder={t.contact.placeholders.email}
                value={values.email}
                onChange={update("email")}
                aria-required="true"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describedBy("email")}
                maxLength={200}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="contact-company" label={t.contact.fields.company} optionalText={optional}>
              <input
                id="contact-company"
                name="company"
                type="text"
                autoComplete="organization"
                className="field"
                placeholder={t.contact.placeholders.company}
                value={values.company}
                onChange={update("company")}
                maxLength={160}
              />
            </Field>
            <Field id="contact-topic" label={t.contact.fields.topic} required error={errors.topic}>
              <input
                id="contact-topic"
                name="topic"
                type="text"
                className={fieldClass("topic")}
                placeholder={t.contact.placeholders.topic}
                value={values.topic}
                onChange={update("topic")}
                aria-required="true"
                aria-invalid={errors.topic ? true : undefined}
                aria-describedby={describedBy("topic")}
                maxLength={160}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="contact-date" label={t.contact.fields.date} optionalText={optional}>
              <input
                id="contact-date"
                name="date"
                type="date"
                className="field"
                value={values.date}
                onChange={update("date")}
              />
            </Field>
            <Field id="contact-time" label={t.contact.fields.time} optionalText={optional}>
              <input
                id="contact-time"
                name="time"
                type="time"
                className="field"
                value={values.time}
                onChange={update("time")}
              />
            </Field>
          </div>
        </>
      );
    }

    if (tab === "internship") {
      return (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="contact-company" label={t.contact.fields.company} required error={errors.company}>
              <input
                id="contact-company"
                name="company"
                type="text"
                autoComplete="organization"
                className={fieldClass("company")}
                placeholder={t.contact.placeholders.company}
                value={values.company}
                onChange={update("company")}
                aria-required="true"
                aria-invalid={errors.company ? true : undefined}
                aria-describedby={describedBy("company")}
                maxLength={160}
              />
            </Field>
            <Field id="contact-role" label={t.contact.fields.role} required error={errors.role}>
              <input
                id="contact-role"
                name="role"
                type="text"
                className={fieldClass("role")}
                placeholder={t.contact.placeholders.role}
                value={values.role}
                onChange={update("role")}
                aria-required="true"
                aria-invalid={errors.role ? true : undefined}
                aria-describedby={describedBy("role")}
                maxLength={160}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="contact-name" label={t.contact.fields.name} required error={errors.name}>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                className={fieldClass("name")}
                placeholder={t.contact.placeholders.name}
                value={values.name}
                onChange={update("name")}
                aria-required="true"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={describedBy("name")}
                maxLength={120}
              />
            </Field>
            <Field id="contact-email" label={t.contact.fields.email} required error={errors.email}>
              <input
                id="contact-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className={fieldClass("email")}
                placeholder={t.contact.placeholders.email}
                value={values.email}
                onChange={update("email")}
                aria-required="true"
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={describedBy("email")}
                maxLength={200}
              />
            </Field>
          </div>

          <Field id="contact-duration" label={t.contact.fields.duration} required error={errors.duration}>
            <input
              id="contact-duration"
              name="duration"
              type="text"
              className={fieldClass("duration")}
              placeholder={t.contact.placeholders.duration}
              value={values.duration}
              onChange={update("duration")}
              aria-required="true"
              aria-invalid={errors.duration ? true : undefined}
              aria-describedby={describedBy("duration")}
              maxLength={80}
            />
          </Field>

          <Field id="contact-message" label={t.contact.fields.message} required error={errors.message}>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              className={cn(fieldClass("message"), "resize-y")}
              placeholder={t.contact.placeholders.message}
              value={values.message}
              onChange={update("message")}
              aria-required="true"
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={describedBy("message")}
              maxLength={5000}
            />
          </Field>
        </>
      );
    }

    // "hello"
    return (
      <>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="contact-name" label={t.contact.fields.name} required error={errors.name}>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              className={fieldClass("name")}
              placeholder={t.contact.placeholders.name}
              value={values.name}
              onChange={update("name")}
              aria-required="true"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={describedBy("name")}
              maxLength={120}
            />
          </Field>
          <Field id="contact-email" label={t.contact.fields.email} required error={errors.email}>
            <input
              id="contact-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              className={fieldClass("email")}
              placeholder={t.contact.placeholders.email}
              value={values.email}
              onChange={update("email")}
              aria-required="true"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={describedBy("email")}
              maxLength={200}
            />
          </Field>
        </div>

        <Field id="contact-message" label={t.contact.fields.message} required error={errors.message}>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            className={cn(fieldClass("message"), "resize-y")}
            placeholder={t.contact.placeholders.message}
            value={values.message}
            onChange={update("message")}
            aria-required="true"
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={describedBy("message")}
            maxLength={5000}
          />
        </Field>

        {/* Optional attachment */}
        <div>
          <span className="field-label">{t.contact.fields.file}</span>
          <div
            className={cn(
              "flex flex-col gap-3 rounded-xl border border-dashed border-line bg-panel p-4 transition focus-within:ring-2 focus-within:ring-accent/40 sm:flex-row sm:items-center sm:justify-between",
              fileError && "!border-danger",
            )}
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-ink-soft">{file ? file.name : t.contact.placeholders.fileNone}</p>
              <p className="mt-1 font-mono text-[10.5px] text-muted">
                {file ? `${Math.max(1, Math.round(file.size / 1024))} KB · ` : ""}
                {t.contact.placeholders.fileHint}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {file ? (
                <button type="button" onClick={removeFile} className="btn btn-ghost !px-3.5 !py-2 text-xs">
                  {t.contact.placeholders.fileRemove}
                </button>
              ) : null}
              <label htmlFor="contact-file" className="btn btn-ghost cursor-pointer !px-4 !py-2 text-xs">
                <FileIcon className="h-4 w-4" />
                {t.contact.placeholders.fileButton}
              </label>
              <input
                ref={fileInputRef}
                id="contact-file"
                name="attachment"
                type="file"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                className="sr-only"
                onChange={onFileChange}
                aria-invalid={fileError ? true : undefined}
                aria-describedby={fileError ? "contact-file-error" : "contact-file-hint"}
              />
            </div>
          </div>
          <p id="contact-file-hint" className="sr-only">
            {t.contact.placeholders.fileHint}
          </p>
          {fileError ? (
            <p
              id="contact-file-error"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs leading-snug text-danger"
            >
              <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{fileError}</span>
            </p>
          ) : null}
        </div>
      </>
    );
  };

  return (
    <Section id="contact" index="10" eyebrow={t.contact.eyebrow} title={t.contact.title} intro={t.contact.intro}>
      <div className="grid items-start gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
        {/* Context column */}
        <Reveal>
          <div className="glass rounded-3xl p-6 sm:p-7 lg:sticky lg:top-28">
            <p className="eyebrow text-accent-ink">{t.contact.openTo}</p>
            <ul className="mt-4 space-y-3">
              {t.contact.openToItems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-snug text-ink-soft">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-accent" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-line pt-6">
              <p className="text-sm font-semibold text-ink">{t.contact.directTitle}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{t.contact.directBody}</p>
              <div className="mt-4 space-y-2.5">
                <a
                  href={`mailto:${socials.email}`}
                  className="flex items-center gap-2.5 text-sm text-ink-soft transition-colors hover:text-accent-ink"
                >
                  <MailIcon className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span className="break-all">{socials.email}</span>
                </a>
                <a
                  href={socials.phoneHref}
                  className="flex items-center gap-2.5 text-sm text-ink-soft transition-colors hover:text-accent-ink"
                >
                  <PhoneIcon className="h-4 w-4 shrink-0 text-accent-ink" />
                  <span>{socials.phone}</span>
                </a>
              </div>
            </div>

            <p className="mt-6 inline-flex items-start gap-2.5 rounded-xl border border-accent/25 bg-accent/10 px-3.5 py-3 text-sm leading-snug text-ink-soft">
              <span className="pulse-dot mt-1.5" aria-hidden="true" />
              {pick(profile.availability)}
            </p>
          </div>
        </Reveal>

        {/* Forms */}
        <Reveal delay={0.08}>
          <div className="glass rounded-3xl p-5 sm:p-7">
            {/* Tabs */}
            <div
              role="tablist"
              aria-label={t.contact.tabsLabel}
              className="grid gap-1.5 rounded-2xl border border-line bg-panel p-1.5 sm:flex sm:flex-wrap"
            >
              {FORM_TYPES.map((type) => {
                const selected = tab === type;
                return (
                  <button
                    key={type}
                    ref={(node) => {
                      tabRefs.current[type] = node;
                    }}
                    id={`contact-tab-${type}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`contact-panel-${type}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectTab(type)}
                    onKeyDown={(event) => onTabKeyDown(event, type)}
                    className={cn(
                      "rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors sm:py-2",
                      selected
                        ? "bg-accent-strong text-white shadow-[0_8px_20px_-10px_rgba(224,33,138,0.8)]"
                        : "text-muted hover:bg-panel-2 hover:text-ink",
                    )}
                  >
                    {t.contact.tabs[type]}
                  </button>
                );
              })}
            </div>

            <div
              id={`contact-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`contact-tab-${tab}`}
              className="mt-6"
            >
              {status === "success" ? (
                <div role="status" aria-live="polite" className="flex flex-col items-start py-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent-ink">
                    <CheckIcon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-xl font-semibold tracking-[-0.02em] text-ink">{t.contact.successTitle}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{t.contact.successBody}</p>
                  <button type="button" onClick={clearForm} className="btn btn-ghost mt-6">
                    {t.contact.successReset}
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm leading-relaxed text-muted">{t.contact.tabIntro[tab]}</p>

                  <form
                    noValidate
                    onSubmit={handleSubmit}
                    aria-busy={status === "sending"}
                    className="mt-5 space-y-4"
                  >
                    {/* Honeypot — hidden from humans, tempting to bots */}
                    <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        ref={honeypotRef}
                        id="contact-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    {renderFormFields()}

                    {formError ? (
                      <p
                        role="alert"
                        className="flex items-start gap-2.5 rounded-xl border border-danger/35 bg-danger/10 px-4 py-3 text-sm leading-relaxed text-danger"
                      >
                        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{formError}</span>
                      </p>
                    ) : null}

                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <button type="submit" disabled={status === "sending"} className="btn btn-primary disabled:cursor-not-allowed disabled:opacity-70">
                        {status === "sending" ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                            />
                            {t.contact.sending}
                          </>
                        ) : (
                          t.contact.submit[tab]
                        )}
                      </button>
                      <p className="font-mono text-[10.5px] leading-relaxed text-muted">
                        {t.contact.requiredNote} {t.contact.privacy}
                      </p>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}
