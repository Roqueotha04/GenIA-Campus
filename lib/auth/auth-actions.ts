"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";
import { errorState, successState, type FormState } from "@/lib/forms/form-state";
import { CAMPUS_PATH, LOGIN_PATH, MIN_PASSWORD_LENGTH } from "./roles";
import { mustChangePassword, PASSWORD_CHANGE_PATH, resolveLoginEmail } from "./dni-login";
import { getSiteUrl } from "./site-url";

const credentialsSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

const emailSchema = z.object({ email: z.email() });

const newPasswordSchema = z
  .object({
    password: z.string().min(MIN_PASSWORD_LENGTH),
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation);

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function clearPasswordChangeRequirement(userId: string): Promise<void> {
  await createSupabaseAdminClient().auth.admin.updateUserById(userId, {
    app_metadata: { must_change_password: false },
  });
}

export async function signIn(_previousState: FormState, formData: FormData): Promise<FormState> {
  const parsed = credentialsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return errorState("Completá tu email o DNI y tu clave.");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: resolveLoginEmail(parsed.data.identifier),
    password: parsed.data.password,
  });

  if (error) {
    return errorState("El usuario o la clave no coinciden. Revisalos e intentá de nuevo.");
  }
  redirect(mustChangePassword(data.user.app_metadata) ? PASSWORD_CHANGE_PATH : CAMPUS_PATH);
}

export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}

export async function requestPasswordReset(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = emailSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return errorState("Ingresá un email válido.");

  const supabase = await createSupabaseServerClient();
  const siteUrl = await getSiteUrl();
  await supabase.auth.resetPasswordForEmail(normalizeEmail(parsed.data.email), {
    redirectTo: `${siteUrl}/auth/confirm?next=/acceso/nueva-clave`,
  });

  return successState(
    "Si el email está registrado, te llega un link para elegir una clave nueva. Revisá también el correo no deseado.",
  );
}

export async function updatePassword(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return errorState(
      `La clave tiene que tener al menos ${MIN_PASSWORD_LENGTH} caracteres y coincidir en los dos campos.`,
    );
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error?.code === "same_password") {
    return errorState("La clave nueva tiene que ser distinta de la actual. Elegí otra.");
  }
  if (error) {
    return errorState("El link venció o ya se usó. Pedí uno nuevo desde “Olvidé mi clave”.");
  }

  if (mustChangePassword(data.user.app_metadata)) {
    await clearPasswordChangeRequirement(data.user.id);
    await supabase.auth.refreshSession();
  }

  redirect(CAMPUS_PATH);
}
