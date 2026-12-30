"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";

const TOPICS = ["Account & verification", "Credit", "Insurance", "Claims", "Business onboarding", "Partnerships", "Something else"];

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", topic: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er.name = "Tell us your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email address.";
    if (!form.topic) er.topic = "Choose a topic.";
    if (form.message.trim().length < 10) er.message = "Give us a little more detail (at least 10 characters).";
    setErrors(er);
    if (Object.keys(er).length) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 700)); // Mock: replace with POST /api/contact
    setSending(false);
    setSent(true);
  }

  if (sent)
    return (
      <div role="status" className="pop-in flex flex-col items-start rounded-3xl bg-canvas p-8">
        <CheckCircle2 size={32} className="text-brand" />
        <p className="mt-5 font-display text-[26px] font-bold tracking-tight text-ink">Message sent</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
          Thanks, {form.name.split(" ")[0]}. We&apos;ll reply to {form.email} within one working day.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setForm({ name: "", email: "", topic: "", message: "" });
            setSent(false);
          }}
        >
          Send another message
        </Button>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-4 rounded-3xl border border-line p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" />
        <Input label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" />
      </div>
      <Select label="Topic" options={TOPICS} value={form.topic} onChange={set("topic")} error={errors.topic} />
      <Textarea label="Message" value={form.message} onChange={set("message")} error={errors.message} rows={5} hint="Please don't include your BVN, NIN or passwords." />
      <Button type="submit" size="lg" loading={sending} className="w-full sm:w-auto">
        Send message
      </Button>
    </form>
  );
}
