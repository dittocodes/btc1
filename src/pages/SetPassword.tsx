import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CaretLeft } from "@phosphor-icons/react";
import { toast } from "sonner";
import { authApi } from "@/api/auth";
import { useAuth } from "@/contexts/AuthContext";

export default function SetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      toast.error("Invalid link", { description: "Request a new invite from the admin team." });
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      const data = await authApi.setPassword(token, password);
      signIn(data.access_token, data.user);
      toast.success("Password set — welcome to BengaluruTech");
      navigate("/app");
    } catch (err) {
      toast.error("Could not set password", {
        description: err instanceof Error ? err.message : "Link may have expired.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero text-primary-foreground">
      <header className="px-6 py-5 flex items-center justify-between max-w-lg mx-auto">
        <Button variant="ghost" size="sm" asChild className="text-white/90 hover:text-white hover:bg-white/10 -ml-2">
          <Link to="/" className="flex items-center gap-1.5">
            <CaretLeft className="h-4 w-4 shrink-0" />
            Home
          </Link>
        </Button>
      </header>

      <div className="max-w-md mx-auto px-6 pb-16">
        <h1 className="text-3xl font-bold tracking-tight">Set your password</h1>
        <p className="mt-2 text-white/70">Your application was approved. Choose a password to access the platform.</p>

        <form onSubmit={onSubmit} className="mt-10 space-y-5">
          <div>
            <Label htmlFor="pw" className="text-white/80">
              Password
            </Label>
            <Input
              id="pw"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 bg-white/5 border-white/15 text-white"
            />
          </div>
          <div>
            <Label htmlFor="pw2" className="text-white/80">
              Confirm password
            </Label>
            <Input
              id="pw2"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1.5 bg-white/5 border-white/15 text-white"
            />
          </div>
          <Button type="submit" disabled={submitting} className="w-full bg-white text-primary hover:bg-white/90">
            {submitting ? "Saving…" : "Continue to dashboard"}
          </Button>
        </form>
      </div>
    </div>
  );
}
