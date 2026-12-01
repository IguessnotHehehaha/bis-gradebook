"use server";

import { rateLimit } from "@gradebook/shared";
import { redirect } from "next/navigation";
import { devFakeAuth, devRecoveryToTerminal } from "@/lib/env";
import { authRateLimitKey } from "@/lib/login-rate-limit";
import { createSupabaseAdminClient, createSupabaseRecoveryClient } from "@/lib/supabase";

function recoveryEmail(formData: FormData): string | null {
  const value = formData.get("email");
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

export async function requestPasswordRecovery(formData: FormData) {
  if (devFakeAuth()) redirect("/login");
  if (!rateLimit(await authRateLimitKey("recovery-request")).ok) {
    redirect("/login?mode=forgot&error=rate");
  }

  const email = recoveryEmail(formData);
  if (!email) redirect("/login?mode=forgot&error=invalid");

  if (devRecoveryToTerminal()) {
    const { data, error } = await createSupabaseAdminClient().auth.admin.generateLink({ type: "recovery", email });
    const code = data?.properties?.email_otp;
    if (code) console.info(`[dev password recovery] code: ${code}`);
    if (error) console.warn("Supabase development recovery request failed", { status: error.status, code: error.code });
  } else {
    const { error } = await createSupabaseRecoveryClient().auth.resetPasswordForEmail(email);
    if (error) console.warn("Supabase password recovery request failed", { status: error.status, code: error.code });
  }
  // The response is the same for existing and unknown addresses.
  redirect("/login?mode=reset&status=requested");
}

export async function resetPassword(formData: FormData) {
  if (devFakeAuth()) redirect("/login");
  if (!rateLimit(await authRateLimitKey("recovery-verify")).ok) {
    redirect("/login?mode=reset&error=rate");
  }

  const email = recoveryEmail(formData);
  const code = formData.get("code");
  const password = formData.get("password");
  if (!email || typeof code !== "string" || !/^\d{6,10}$/.test(code.trim())) {
    redirect("/login?mode=reset&error=invalid");
  }
  if (typeof password !== "string" || password.length < 8 || new TextEncoder().encode(password).length > 72) {
    redirect("/login?mode=reset&error=password");
  }
  if (password !== formData.get("confirmation")) redirect("/login?mode=reset&error=mismatch");

  const supabase = createSupabaseRecoveryClient();
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code.trim(), type: "recovery" });
  if (error || !data.session) redirect("/login?mode=reset&error=code");

  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) {
    console.warn("Supabase password update failed", { status: updateError.status, code: updateError.code });
    if (updateError.code === "same_password") redirect("/login?mode=forgot&error=same-password");
    if (updateError.code === "weak_password") redirect("/login?mode=forgot&error=weak-password");
    redirect("/login?mode=forgot&error=failed");
  }
  redirect("/login?status=password-reset");
}
