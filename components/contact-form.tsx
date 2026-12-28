"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { isEmail, MAX_EMAIL, MAX_MESSAGE, MAX_NAME, type Contact } from "@/lib/contact";

type Step = "writing" | "sending" | "sent" | "failed";
type Field = keyof Contact;

const EMPTY: Contact = { name: "", email: "", message: "" };
const order: Field[] = ["name", "email", "message"];
const checks: Record<Field, (value: string) => string> = {
  name: (v) => (v ? "" : "Please add your name"),
  email: (v) => (!v ? "Please add your email" : isEmail(v) ? "" : "Please check this email address"),
  message: (v) => (v ? "" : "Please write a short message"),
};

export function ContactForm({ email }: { email: string }) {
  const [values, setValues] = useState(EMPTY);
  const [step, setStep] = useState<Step>("writing");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const problem = (f: Field) => (tried ? checks[f](values[f].trim()) : "");

  useEffect(() => { if (step === "sent") done.current?.focus({ preventScroll: true }); }, [step]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === "sending") return;
    setTried(true);
    const wrong = order.find((f) => checks[f](values[f].trim()));
    if (wrong) return (form.current!.elements.namedItem(wrong) as HTMLElement).focus();
    setStep("sending");
    let reason = "Your message couldn’t be sent from here.";
    try {
      const company_site = new FormData(form.current!).get("company_site");
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...values, company_site }) });
      if (res.ok) return setStep("sent");
      reason = (await res.json()).error ?? reason;
    } catch { /* offline: the line below still offers email */ }
    setError(reason);
    setStep("failed");
  };

  if (step === "sent") {
    return (
      <div className="form form-sent">
        <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 25l8 8 15-17" /></svg>
        <h3 ref={done} tabIndex={-1}>Message sent</h3>
        <p>Thanks, {values.name.trim()}. I’ll reply to {values.email.trim()}.</p>
        <button type="button" className="button button-line" onClick={() => { setValues({ ...values, message: "" }); setTried(false); setStep("writing"); }}>Send another message</button>
      </div>
    );
  }

  const set = (key: Field, value: string) => {
    setValues({ ...values, [key]: value });
    if (step === "failed") setStep("writing");
  };
  const field = (name: Field) => ({
    name,
    value: values[name],
    required: true,
    placeholder: " ", // lets the label know whether the field is empty
    readOnly: step === "sending",
    "aria-invalid": !!problem(name),
    "aria-describedby": problem(name) ? `contact-${name}-error` : undefined,
    onChange: (e: { target: { value: string } }) => set(name, e.target.value),
  });
  const note = (name: Field) => problem(name) && <p className="field-error" id={`contact-${name}-error`}>{problem(name)}</p>;

  return (
    <form ref={form} className="form" onSubmit={submit} noValidate>
      <div className="half"><label className="field"><input {...field("name")} autoComplete="name" maxLength={MAX_NAME} /><span>Your name</span></label>{note("name")}</div>
      <div className="half"><label className="field"><input {...field("email")} type="email" autoComplete="email" maxLength={MAX_EMAIL} /><span>Your email</span></label>{note("email")}</div>
      <div><label className="field"><textarea {...field("message")} rows={4} maxLength={MAX_MESSAGE} /><span>Your message</span></label>{note("message")}</div>
      <div className="sr-only" aria-hidden="true"><label>Leave this empty<input name="company_site" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" className="button form-send" aria-disabled={step === "sending"}>{step === "sending" ? "Sending…" : step === "failed" ? "Try again" : "Send message"}</button>
      <div className="form-failed" role="status">
        {step === "failed" && <p>{error} <a href={`mailto:${email}?subject=${encodeURIComponent(`Message from ${values.name.trim()}`)}&body=${encodeURIComponent(values.message)}`}>Send it by email instead</a></p>}
      </div>
    </form>
  );
}
