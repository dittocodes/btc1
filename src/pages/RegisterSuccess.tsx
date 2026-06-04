import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check } from "@phosphor-icons/react";
import { useEffect } from "react";
import confetti from "canvas-confetti";

export default function RegisterSuccess() {
  useEffect(() => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.4 },
      colors: ["#a855f7", "#7c3aed", "#c084fc", "#f0abfc"],
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-hero text-primary-foreground flex items-center justify-center px-6">
      <div className="max-w-lg text-center">
        <div className="mx-auto h-20 w-20 rounded-full bg-gradient-purple flex items-center justify-center shadow-glow mb-6">
          <Check className="h-10 w-10" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight">You're on the waitlist 🎉</h1>
        <p className="mt-4 text-white/70">
          An admin will review your profile within 24 hours. We'll email you the moment you're approved.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg" className="bg-gradient-purple shadow-button">
            <Link to="/app">Preview the platform</Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/10">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
        <div className="mt-12 grid grid-cols-3 gap-4 text-xs text-white/50">
          <div><div className="text-2xl font-bold text-white">24h</div>Avg approval time</div>
          <div><div className="text-2xl font-bold text-white">12k+</div>Verified members</div>
          <div><div className="text-2xl font-bold text-white">94%</div>Get matched in week 1</div>
        </div>
      </div>
    </div>
  );
}
