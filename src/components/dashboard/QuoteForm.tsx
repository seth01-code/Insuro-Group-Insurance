"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, RefreshCw } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button, buttonClass } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { FileUpload, type UploadedFile } from "@/components/ui/Interactive";
import { Notice, PageHeader } from "@/components/ui/Layout";
import { customerProducts, insurerById } from "@/lib/mock/catalogue";
import { newReference, ServiceLock } from "./helpers";
import { useCustomer } from "./useCustomer";

/** "Honda Accord 2017 · LND 210 AB" → parts, for pre-filling a renewal */
function parseVehicle(v: string) {
  const [left, reg = ""] = v.split("·").map((s) => s.trim());
  const parts = left.split(" ");
  const year = parts.pop() ?? "";
  return { make: parts[0] ?? "", model: parts.slice(1).join(" "), year, registration: reg };
}

export default function QuoteForm() {
  const params = useSearchParams();
  const { verified, data, user, profile } = useCustomer();
  const renewId = params.get("renew");
  const renewing = renewId ? data.policies.find((p) => p.id === renewId) : undefined;
  const products = customerProducts();

  const initial = (() => {
    const base: Record<string, string> = {
      product: params.get("product") ?? "",
      use: "Private",
      ownerName: profile?.name ?? "",
      ownerPhone: profile?.kind === "individual" ? user?.phone ?? "" : "",
    };
    if (renewing) {
      const v = parseVehicle(renewing.vehicle);
      const prod = products.find((p) => p.id === renewing.productId);
      return { ...base, ...v, product: prod?.id ?? "", cover: prod?.coverType ?? "" };
    }
    const prod = products.find((p) => p.id === base.product);
    return { ...base, cover: prod?.coverType ?? "" };
  })();

  const [f, setF] = useState<Record<string, string>>(initial);
  const [licence, setLicence] = useState<UploadedFile[]>([]);
  const [photos, setPhotos] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!profile) return null;

  const header = (
    <PageHeader
      back={{ href: "/dashboard/insurance", label: "Insurance" }}
      eyebrow={renewing ? "Renewal" : "Motor insurance"}
      title={renewing ? "Renew your policy" : "Get a motor quote"}
      description="Tell us about the vehicle. We send your request to our insurer partners and enter the quotes they return, usually within 1–2 working days."
    />
  );

  if (!verified)
    return (
      <div>
        {header}
        <ServiceLock service="Insurance" />
      </div>
    );

  if (done)
    return (
      <div>
        {header}
        <Card className="bg-night text-white">
          <Check size={28} className="text-brand" />
          <p className="display mt-5 text-[30px]">Quote request sent</p>
          <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-white/70">
            Reference <strong className="text-white">{done}</strong>. Our insurance team will get quotes from insurers and we&apos;ll notify you by email and in the app when they&apos;re ready. Each quote has its own expiry date.
          </p>
          <div className="mt-6 flex gap-2">
            <Link href="/dashboard/insurance" className={buttonClass()}>Back to insurance</Link>
          </div>
        </Card>
      </div>
    );

  function set(k: string, v: string) {
    setF((x) => {
      const next = { ...x, [k]: v };
      if (k === "product") next.cover = products.find((p) => p.id === v)?.coverType ?? x.cover;
      return next;
    });
    setErrors((e) => ({ ...e, [k]: "" }));
  }

  function submit() {
    const e: Record<string, string> = {};
    if (!f.product) e.product = "Choose a product.";
    if (!f.make?.trim()) e.make = "Enter the make.";
    if (!f.model?.trim()) e.model = "Enter the model.";
    const year = Number(f.year);
    if (!year || year < 1990 || year > 2027) e.year = "Enter a year between 1990 and 2027.";
    if (!/^[A-Z]{3}\s?\d{3}\s?[A-Z]{2}$/i.test((f.registration ?? "").trim())) e.registration = "Use the plate format, e.g. LND 482 KJ.";
    if (!(Number((f.value ?? "").replace(/,/g, "")) > 0)) e.value = "Enter the vehicle's current value.";
    if (!f.use) e.use = "Choose how the vehicle is used.";
    if (!f.ownerName?.trim()) e.ownerName = "Enter the registered owner.";
    if (!f.cover) e.cover = "Choose a cover type.";
    if (!licence.length) e.licence = "Upload the vehicle licence.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setDone(newReference("QT"));
    }, 700);
  }

  return (
    <div>
      {header}
      {renewing && (
        <Notice tone="info" className="mb-6" title={`Renewing ${renewing.vehicle}`}>
          We&apos;ve filled in the details from your current policy. Update anything that has changed, especially the vehicle&apos;s value.
        </Notice>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Cover" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Product"
                value={f.product ?? ""}
                onChange={(e) => set("product", e.target.value)}
                options={products.map((p) => ({ value: p.id, label: `${p.name} · ${insurerById(p.insurerId)?.short}` }))}
                error={errors.product}
              />
              <Select label="Cover type" value={f.cover ?? ""} onChange={(e) => set("cover", e.target.value)} options={["Comprehensive", "Third party, fire & theft", "Third party"]} error={errors.cover} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Vehicle" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Make" placeholder="Toyota" value={f.make ?? ""} onChange={(e) => set("make", e.target.value)} error={errors.make} />
              <Input label="Model" placeholder="Corolla" value={f.model ?? ""} onChange={(e) => set("model", e.target.value)} error={errors.model} />
              <Input label="Year" inputMode="numeric" maxLength={4} value={f.year ?? ""} onChange={(e) => set("year", e.target.value.replace(/\D/g, ""))} error={errors.year} />
              <Input label="Registration number" placeholder="LND 482 KJ" value={f.registration ?? ""} onChange={(e) => set("registration", e.target.value.toUpperCase())} error={errors.registration} />
              <Input label="Current value" prefix="₦" inputMode="numeric" value={f.value ?? ""} onChange={(e) => { const d = e.target.value.replace(/\D/g, ""); set("value", d ? Number(d).toLocaleString("en-NG") : ""); }} error={errors.value} hint="What it would cost to replace today" />
              <Select label="Use" value={f.use ?? ""} onChange={(e) => set("use", e.target.value)} options={["Private", "Commercial"]} error={errors.use} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Owner" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Registered owner" value={f.ownerName ?? ""} onChange={(e) => set("ownerName", e.target.value)} error={errors.ownerName} />
              <Input label="Owner phone" optional type="tel" value={f.ownerPhone ?? ""} onChange={(e) => set("ownerPhone", e.target.value)} />
            </div>
          </Card>
          <Card>
            <CardHeader title="Documents" />
            <div className="space-y-3">
              <div>
                <FileUpload label="Vehicle licence" required multiple={false} files={licence} onChange={(v) => { setLicence(v); setErrors((e) => ({ ...e, licence: "" })); }} />
                {errors.licence && <p className="mt-1.5 text-[12px] font-semibold text-red-600">{errors.licence}</p>}
              </div>
              <FileUpload label="Photos of the vehicle" hint="Front, back and both sides. Some insurers need these for comprehensive cover." files={photos} onChange={setPhotos} />
            </div>
          </Card>
        </div>
        <aside className="h-fit space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader title="What happens next" />
            <ol className="space-y-3 text-[12.5px] text-muted">
              <li><strong className="text-ink">1.</strong> We send your details to insurers by their agreed route.</li>
              <li><strong className="text-ink">2.</strong> You get a notification when quotes are ready, each with an expiry date.</li>
              <li><strong className="text-ink">3.</strong> Pick one and pay the premium in full into your virtual account.</li>
              <li><strong className="text-ink">4.</strong> Your policy becomes active once the insurer confirms it.</li>
            </ol>
            <Button className="mt-6 w-full" size="lg" onClick={submit} loading={submitting}>
              {renewing ? <><RefreshCw size={15} /> Request renewal quotes</> : "Request quotes"}
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
