const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

function formatDetail(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((x: { msg?: string }) => x.msg || "").filter(Boolean).join(" ") || "Invalid request";
  return "Request failed";
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { detail?: unknown };
  if (!res.ok) {
    throw new Error(formatDetail(data.detail) || `Request failed: ${res.status}`);
  }
  return data as T;
}

export type SendOtpResponse = { ok?: boolean; message?: string; dev_code?: string | null };
export type VerifyOtpResponse = { verified?: boolean };
export type SubmitApplicationPayload = {
  email: string;
  name: string;
  role: string;
  location: string;
  bio: string;
  prof_detail: string;
  interests: string[];
  linkedin: boolean;
  github: boolean;
};
export type SubmitApplicationResponse = { ok?: boolean; application_id: string; message?: string };

export const registrationApi = {
  sendOtp: (email: string) => postJson<SendOtpResponse>("/api/registration/send-otp", { email }),
  verifyOtp: (email: string, code: string) =>
    postJson<VerifyOtpResponse>("/api/registration/verify-otp", { email, code }),
  submitApplication: (payload: SubmitApplicationPayload) =>
    postJson<SubmitApplicationResponse>("/api/registration/submit", payload),
};
