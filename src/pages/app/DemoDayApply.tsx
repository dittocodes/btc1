import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import NotFound from "@/pages/NotFound";

export default function DemoDayApply() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [step, setStep] = useState(1);

  if (user.role !== "founder" && user.role !== "admin") {
    return <NotFound />;
  }

  const submit = () => {
    toast.success("Demo Day application submitted for admin review");
    nav("/app/events");
  };

  return (
    <div className="container-wide py-8 max-w-xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-zinc-900">Apply to Demo Day #8</h1>
      <p className="text-zinc-600">Step {step} of 4</p>
      {step === 1 && (
        <>
          <input className="btc-input" placeholder="Startup name" aria-label="Startup name" />
          <input className="btc-input" placeholder="One-line problem" aria-label="Problem" />
          <Button onClick={() => setStep(2)}>Continue</Button>
        </>
      )}
      {step === 2 && (
        <>
          <textarea className="btc-input" placeholder="Traction metric" aria-label="Traction" />
          <Button onClick={() => setStep(3)}>Continue</Button>
        </>
      )}
      {step === 3 && (
        <>
          <input className="btc-input" type="url" placeholder="Pitch deck URL" aria-label="Deck" />
          <input className="btc-input" type="url" placeholder="Video pitch (YouTube/Loom)" aria-label="Video" />
          <Button onClick={() => setStep(4)}>Continue</Button>
        </>
      )}
      {step === 4 && (
        <>
          <textarea className="btc-input" maxLength={200} placeholder="Why ready for Demo Day (200 chars)" aria-label="Why" />
          <Button onClick={submit}>Submit application</Button>
        </>
      )}
    </div>
  );
}
