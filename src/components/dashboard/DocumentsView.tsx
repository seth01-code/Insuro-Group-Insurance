"use client";

import { useState } from "react";
import { Download, FileText, FolderOpen } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Field";
import { FileUpload, useToast, type UploadedFile } from "@/components/ui/Interactive";
import { EmptyState, PageHeader } from "@/components/ui/Layout";
import { TODAY, date } from "@/lib/format";
import type { CustomerDocument } from "@/lib/mock/customer";
import { downloadText } from "./helpers";
import { useCustomer } from "./useCustomer";

const KINDS: CustomerDocument["kind"][] = ["KYC", "Business", "Credit", "Policy", "Claim"];
const KIND_LABEL: Record<CustomerDocument["kind"], string> = {
  KYC: "Identity and address",
  Business: "Business documents",
  Credit: "Credit applications",
  Policy: "Policy documents",
  Claim: "Claims",
};

export default function DocumentsView() {
  const { data, profile, user } = useCustomer();
  const { toast, toastNode } = useToast();
  const [added, setAdded] = useState<CustomerDocument[]>([]);
  const [kind, setKind] = useState<string>("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  if (!profile || !user) return null;

  const docs = [...added, ...data.documents];

  function save() {
    if (!kind || !files.length) return;
    setAdded((a) => [
      ...files.map((f, i) => ({
        id: `new-${Date.now()}-${i}`,
        profile: profile!.kind,
        name: f.name,
        kind: kind as CustomerDocument["kind"],
        uploadedAt: TODAY,
        uploadedBy: "You" as const,
        size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
      })),
      ...a,
    ]);
    setFiles([]);
    toast("Uploaded securely");
  }

  return (
    <div className="space-y-6">
      {toastNode}
      <PageHeader
        eyebrow="Documents"
        title={profile.kind === "business" ? "Business documents" : "Your documents"}
        description="Everything you've uploaded and every document issued to you. Files are stored privately and encrypted; each download uses a short-lived link and is logged."
      />
      <Card>
        <CardHeader title="Upload a document" />
        <div className="grid gap-4 md:grid-cols-[220px_1fr_auto] md:items-start">
          <Select label="Category" value={kind} onChange={(e) => setKind(e.target.value)} options={KINDS.filter((k) => profile.kind === "business" || k !== "Business").map((k) => ({ value: k, label: KIND_LABEL[k] }))} />
          <div className="md:pt-6">
            <FileUpload label="Choose files" files={files} onChange={setFiles} compact />
          </div>
          <Button className="md:mt-7" onClick={save} disabled={!kind || !files.length}>Save</Button>
        </div>
        {profile.kind === "business" && (
          <p className="mt-4 text-[12px] text-muted">Authorised representative: {user.firstName} {user.lastName}. Uploads are recorded under {profile.name}.</p>
        )}
      </Card>

      {docs.length === 0 ? (
        <EmptyState icon={<FolderOpen size={20} />} title="No documents yet" description="Documents you upload during verification, applications and claims are kept here." />
      ) : (
        KINDS.map((k) => {
          const list = docs.filter((d) => d.kind === k);
          if (!list.length) return null;
          return (
            <Card key={k}>
              <CardHeader title={KIND_LABEL[k]} description={`${list.length} file${list.length > 1 ? "s" : ""}`} />
              <ul className="divide-y divide-line">
                {list.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-canvas text-ink"><FileText size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-ink">{d.name}</span>
                      <span className="block text-[11.5px] text-muted">{date(d.uploadedAt)} · {d.size}</span>
                    </span>
                    <Badge tone={d.uploadedBy === "You" ? "neutral" : "dark"} className="hidden sm:inline-flex">
                      {d.uploadedBy === "You" ? "Uploaded by you" : `Issued by ${d.uploadedBy}`}
                    </Badge>
                    <button
                      type="button"
                      aria-label={`Download ${d.name}`}
                      onClick={() => {
                        downloadText(`${d.name}.txt`, `${d.name}\n${profile.name} · ${profile.customerId}\n(Demo document)`);
                        toast("Download started");
                      }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink hover:bg-canvas"
                    >
                      <Download size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })
      )}
    </div>
  );
}
