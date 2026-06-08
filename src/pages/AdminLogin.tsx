import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { authApi } from "@/api/auth";
import { useAuth } from "@/contexts/AuthContext";
import { clearAuthToken } from "@/lib/demoMode";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const from = (location.state as { from?: string } | null)?.from ?? "/app/admin";

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      const tokenRes = await authApi.login(data.email.trim(), data.password);
      const me = tokenRes.user;

      if (me.role !== "admin") {
        clearAuthToken();
        toast.error("Admin access only", {
          description: "This login is restricted to platform administrators.",
        });
        return;
      }

      signIn(tokenRes.access_token, me);
      toast.success("Welcome back");
      navigate(from, { replace: true });
    } catch {
      clearAuthToken();
      toast.error("Invalid credentials", {
        description: "Check your email and password and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6"
      style={{
        background: "linear-gradient(160deg, #1a1a2e 0%, #0f0f14 50%, #0a0a0a 100%)",
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-600">
            <span className="font-display text-xs font-bold text-white">BT</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Admin sign in</h1>
          <p className="mt-2 font-sans text-sm text-white/50">Platform operations access only</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1.5 block font-sans text-xs font-medium text-white/60">Email</label>
            <input
              type="email"
              autoComplete="username"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 font-sans text-sm text-white outline-none focus:border-violet-500"
              {...form.register("email")}
            />
            {form.formState.errors.email && (
              <p className="mt-1 font-sans text-xs text-red-400">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div>
            <label className="mb-1.5 block font-sans text-xs font-medium text-white/60">Password</label>
            <input
              type="password"
              autoComplete="current-password"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-4 py-3 font-sans text-sm text-white outline-none focus:border-violet-500"
              {...form.register("password")}
            />
            {form.formState.errors.password && (
              <p className="mt-1 font-sans text-xs text-red-400">{form.formState.errors.password.message}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-violet-600 py-3 font-sans text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center font-sans text-xs text-white/40">
          <Link to="/" className="text-violet-400 hover:text-violet-300">
            Back to homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
