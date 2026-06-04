import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Cloud, Code, Database, Storefront, Student, DeviceMobile, PuzzlePiece } from "@phosphor-icons/react";
import { toast } from "sonner";

const TYPES = [
  { id: "saas", label: "SaaS Tool", icon: Cloud, color: "border-cyan-500" },
  { id: "oss", label: "Open Source", icon: Code, color: "border-violet-500" },
  { id: "api", label: "API / SDK", icon: Database, color: "border-indigo-500" },
  { id: "template", label: "Template", icon: PuzzlePiece, color: "border-green-500" },
  { id: "course", label: "Course", icon: Student, color: "border-amber-500" },
  { id: "service", label: "Service", icon: Storefront, color: "border-pink-500" },
  { id: "mobile", label: "Mobile App", icon: DeviceMobile, color: "border-blue-500" },
  { id: "extension", label: "Extension", icon: PuzzlePiece, color: "border-teal-500" },
];

export default function MarketplaceNew() {
  const nav = useNavigate();
  const [step, setStep] = useState(1);
  const [type, setType] = useState("");
  const [name, setName] = useState("");

  const publish = () => {
    toast.success("Listing published!");
    nav("/app/marketplace/manage");
  };

  return (
    <div className="container-wide py-8 max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-zinc-900">List your product</h1>
      <p className="text-zinc-600">Step {step} of 5</p>
      {step === 1 && (
        <div className="grid grid-cols-2 gap-3">
          {TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setType(t.id)}
              className={`btc-card text-left ${type === t.id ? `ring-2 ${t.color}` : ""}`}
            >
              <t.icon size={24} className="text-violet-600 mb-2" aria-hidden />
              <div className="font-semibold">{t.label}</div>
            </button>
          ))}
          <Button className="col-span-2" disabled={!type} onClick={() => setStep(2)}>Continue</Button>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-3">
          <input className="btc-input" placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Product name" />
          <textarea className="btc-input min-h-[100px]" placeholder="Description" aria-label="Description" />
          <Button onClick={() => setStep(3)} disabled={!name}>Continue</Button>
        </div>
      )}
      {step >= 3 && step < 5 && <Button onClick={() => setStep((s) => s + 1)}>Next step</Button>}
      {step === 5 && <Button onClick={publish}>Publish Listing</Button>}
      {step > 1 && step < 5 && <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>Back</Button>}
    </div>
  );
}
