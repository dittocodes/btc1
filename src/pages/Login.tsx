import { useState, useCallback, forwardRef } from "react";
import { WireframeGlobe } from "@/components/landing/WireframeGlobe";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { authApi } from "@/api/auth";
import { useAuth } from "@/contexts/AuthContext";
import type { Role } from "@/mocks/users";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

const passwordLoginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

const otpSchema = z.object({
  code: z.string().min(4, "Enter the code from your email").max(12),
});

const registerQuickSchema = z.object({
  firstName: z.string().min(2, "Required"),
  lastName: z.string().optional(),
  email: z.string().email("Valid email required"),
  phone: z.string().min(10, "Valid phone required"),
});

type LoginForm = z.infer<typeof loginSchema>;
type PasswordLoginForm = z.infer<typeof passwordLoginSchema>;
type OtpForm = z.infer<typeof otpSchema>;
type RegisterQuickForm = z.infer<typeof registerQuickSchema>;

interface PillInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const PillInput = forwardRef<HTMLInputElement, PillInputProps>(({ error, className = "", style, ...props }, ref) => (
  <div className="relative">
    <input
      ref={ref}
      {...props}
      className={`w-full px-6 py-4 rounded-full text-sm font-medium outline-none transition-all duration-200 placeholder:font-medium ${error ? "ring-2 ring-red-400/50" : ""} ${className}`}
      style={{
        background: "rgba(255,255,255,0.12)",
        color: "white",
        border: "1px solid rgba(255,255,255,0.2)",
        ...style,
      }}
    />
    {error && <p className="absolute -bottom-5 left-4 text-red-300 text-[10px] font-medium">{error}</p>}
  </div>
));
PillInput.displayName = "PillInput";

const ROLE_MAP: Record<string, Role> = {
  Founder: "founder",
  Developer: "developer",
  Investor: "investor",
  Designer: "designer",
  Mentor: "mentor",
  Student: "student",
};

const PURPLE_BG = "linear-gradient(160deg, #6D28D9 0%, #7C3AED 40%, #5B21B6 80%, #4C1D95 100%)";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  const [tab, setTab] = useState<"login" | "register">("login");
  const [loginMode, setLoginMode] = useState<"otp" | "password">("otp");
  const [loginStep, setLoginStep] = useState<"email" | "otp">("email");
  const [pendingEmail, setPendingEmail] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const passwordLoginForm = useForm<PasswordLoginForm>({ resolver: zodResolver(passwordLoginSchema) });
  const otpForm = useForm<OtpForm>({ resolver: zodResolver(otpSchema) });
  const registerForm = useForm<RegisterQuickForm>({ resolver: zodResolver(registerQuickSchema) });

  const completeSignIn = useCallback(
    (token: string, user: Record<string, unknown>) => {
      signIn(token, user);
      toast.success("You're signed in");
      navigate(from, { replace: true });
    },
    [signIn, navigate, from]
  );

  const handleSendOtp = async (data: LoginForm) => {
    setIsSubmitting(true);
    setDevCode(null);
    try {
      const res = await authApi.sendLoginOtp(data.email.trim());
      setPendingEmail(data.email.trim());
      setLoginStep("otp");
      if (res.dev_code) {
        setDevCode(res.dev_code);
        toast.message("Dev mode", { description: `Sign-in code: ${res.dev_code}` });
      } else {
        toast.success("Check your inbox for your sign-in code");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send code");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordLogin = async (data: PasswordLoginForm) => {
    setIsSubmitting(true);
    try {
      const res = await authApi.login(data.email.trim(), data.password);
      if (res?.access_token) {
        completeSignIn(res.access_token, res.user);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid email or password");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (data: OtpForm) => {
    setIsSubmitting(true);
    try {
      const res = await authApi.verifyLoginOtp(pendingEmail, data.code.trim());
      if (res?.access_token) {
        completeSignIn(res.access_token, res.user);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid code");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueRegister = (data: RegisterQuickForm) => {
    const role = selectedRole ? ROLE_MAP[selectedRole] : undefined;
    const name = [data.firstName, data.lastName].filter(Boolean).join(" ").trim();
    navigate("/register", {
      state: {
        prefill: {
          name,
          email: data.email,
          phone: data.phone,
          role,
        },
      },
    });
  };

  return (
    <div className="fixed inset-0 flex">
      <button
        type="button"
        onClick={() => navigate("/")}
        className="absolute top-6 right-6 z-50 w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-transform duration-150"
        aria-label="Close"
      >
        <svg width="16" height="16" fill="none" stroke="#0a0a0a" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="hidden md:block w-1/2 h-full relative overflow-hidden bg-black">
        <WireframeGlobe variant="dark" />
        <div className="absolute bottom-8 left-8">
          <p className="text-violet-400/50 text-xs font-bold uppercase tracking-[0.3em]">BengaluruTech</p>
          <p className="text-violet-400/30 text-xs uppercase tracking-[0.3em]">Community</p>
        </div>
      </div>

      <div className="w-full md:w-1/2 h-full overflow-y-auto flex flex-col" style={{ background: PURPLE_BG }}>
        <div className="flex-1 flex flex-col justify-center px-8 md:px-12 py-16 max-w-lg mx-auto w-full">
          <div className="flex gap-1 p-1 rounded-full bg-black/20 mb-10 self-start">
            {(["login", "register"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTab(t);
                  setLoginStep("email");
                  setLoginMode("otp");
                }}
                className="px-6 py-2 rounded-full text-sm font-bold uppercase tracking-widest transition-all duration-200"
                style={{
                  background: tab === t ? "white" : "transparent",
                  color: tab === t ? "#4C1D95" : "rgba(255,255,255,0.6)",
                }}
              >
                {t === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <h1 className="text-white font-black text-3xl md:text-4xl mb-2 uppercase tracking-widest font-display">
                  LOGIN
                </h1>
                <p className="text-violet-200 text-sm mb-8">
                  {loginMode === "password"
                    ? "Sign in with your email and password."
                    : loginStep === "email"
                      ? "Enter your email to receive a sign-in code."
                      : "Enter the 6-digit code we sent to your inbox."}
                </p>

                {loginMode === "password" ? (
                  <form onSubmit={passwordLoginForm.handleSubmit(handlePasswordLogin)} className="space-y-4">
                    <PillInput
                      {...passwordLoginForm.register("email")}
                      type="email"
                      placeholder="Email"
                      error={passwordLoginForm.formState.errors.email?.message}
                    />
                    <PillInput
                      {...passwordLoginForm.register("password")}
                      type="password"
                      placeholder="Password"
                      autoComplete="current-password"
                      error={passwordLoginForm.formState.errors.password?.message}
                    />
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-full font-black text-sm uppercase tracking-widest text-violet-900 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      style={{ background: "white" }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isSubmitting ? "Signing in…" : "SIGN IN →"}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMode("otp");
                        setLoginStep("email");
                      }}
                      className="w-full text-violet-200 text-xs hover:text-white underline transition-colors"
                    >
                      Use email code instead
                    </button>
                  </form>
                ) : loginStep === "email" ? (
                  <form onSubmit={loginForm.handleSubmit(handleSendOtp)} className="space-y-4">
                    <PillInput
                      {...loginForm.register("email")}
                      type="email"
                      placeholder="Email"
                      error={loginForm.formState.errors.email?.message}
                    />
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-full font-black text-sm uppercase tracking-widest text-violet-900 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      style={{ background: "white" }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isSubmitting ? (
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      ) : null}
                      SEND CODE →
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => setLoginMode("password")}
                      className="w-full text-violet-200 text-xs hover:text-white underline transition-colors"
                    >
                      Sign in with password instead
                    </button>
                  </form>
                ) : (
                  <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="space-y-4">
                    <p className="text-violet-200/80 text-xs mb-2">
                      Code sent to <strong className="text-white">{pendingEmail}</strong>
                      {devCode && (
                        <span className="block mt-1 text-violet-300">Dev code: {devCode}</span>
                      )}
                    </p>
                    <PillInput
                      {...otpForm.register("code")}
                      placeholder="6-digit code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      error={otpForm.formState.errors.code?.message}
                    />
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-full font-black text-sm uppercase tracking-widest text-violet-900 disabled:opacity-60 flex items-center justify-center gap-2"
                      style={{ background: "white" }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {isSubmitting ? "Verifying…" : "VERIFY →"}
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginStep("email");
                        otpForm.reset();
                      }}
                      className="w-full text-violet-200 text-xs hover:text-white underline transition-colors"
                    >
                      Use a different email
                    </button>
                  </form>
                )}

                <div className="mt-6 text-center">
                  <p className="text-violet-300 text-xs">
                    Don&apos;t have an account?{" "}
                    <button type="button" onClick={() => setTab("register")} className="text-white font-bold hover:underline">
                      Register here
                    </button>
                  </p>
                </div>
              </motion.div>
            )}

            {tab === "register" && (
              <motion.div
                key="register"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-white font-black text-2xl mb-1 uppercase tracking-widest font-display">REGISTER</h2>
                <p className="text-violet-200 text-xs mb-6 uppercase tracking-widest">To never miss a beat.</p>

                <form onSubmit={registerForm.handleSubmit(handleContinueRegister)} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <PillInput
                      {...registerForm.register("firstName")}
                      placeholder="*First name"
                      error={registerForm.formState.errors.firstName?.message}
                    />
                    <PillInput {...registerForm.register("lastName")} placeholder="Last name" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <PillInput
                      {...registerForm.register("email")}
                      type="email"
                      placeholder="*Email"
                      error={registerForm.formState.errors.email?.message}
                    />
                    <PillInput
                      {...registerForm.register("phone")}
                      type="tel"
                      placeholder="*Phone"
                      error={registerForm.formState.errors.phone?.message}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {["Founder", "Developer", "Investor", "Designer", "Mentor", "Student"].map((role) => (
                      <motion.button
                        key={role}
                        type="button"
                        onClick={() => setSelectedRole(role)}
                        className="py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all duration-150"
                        style={{
                          background: selectedRole === role ? "white" : "rgba(255,255,255,0.1)",
                          color: selectedRole === role ? "#4C1D95" : "rgba(255,255,255,0.7)",
                          border: selectedRole === role ? "none" : "1px solid rgba(255,255,255,0.15)",
                        }}
                        whileTap={{ scale: 0.96 }}
                      >
                        {role}
                      </motion.button>
                    ))}
                  </div>

                  <p className="text-violet-300/60 text-[10px] text-center pt-1">
                    By continuing you agree to our{" "}
                    <a href="#terms" className="text-violet-200 hover:text-white underline">
                      Terms
                    </a>{" "}
                    &amp;{" "}
                    <a href="#privacy" className="text-violet-200 hover:text-white underline">
                      Privacy Policy
                    </a>
                  </p>

                  <motion.button
                    type="submit"
                    className="w-full py-4 rounded-full font-black text-sm uppercase tracking-widest text-violet-900 flex items-center justify-center gap-2 mt-2"
                    style={{ background: "white" }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Continue to full application →
                  </motion.button>

                  <p className="text-center text-violet-300 text-xs">
                    Or go directly to the{" "}
                    <Link to="/register" className="text-white font-bold hover:underline">
                      full registration wizard
                    </Link>
                  </p>

                  <div className="text-center">
                    <p className="text-violet-300 text-xs">
                      Already a member?{" "}
                      <button type="button" onClick={() => setTab("login")} className="text-white font-bold hover:underline">
                        Login
                      </button>
                    </p>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
