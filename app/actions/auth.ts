"use server"

import { signIn, signOut } from "@/auth"
import { AuthError } from "next-auth"
import {
  checkRateLimit,
  recordFailedAttempt,
  clearAttempts,
  MAX_LOGIN_ATTEMPTS,
} from "@/lib/rate-limit"

export interface LoginFormState {
  error?: string
  remainingAttempts?: number
}

export async function loginAction(
  _prevState: LoginFormState | null,
  formData: FormData
): Promise<LoginFormState | null> {
  const email = (formData.get("email") as string)?.toLowerCase()
  const password = formData.get("password") as string

  if (!email || !password) {
    return { error: "Email y contraseña son requeridos" }
  }

  // Check rate limit before attempting sign-in
  const rateLimit = checkRateLimit(email)
  if (!rateLimit.allowed) {
    const blockedTime = rateLimit.blockedUntil
      ? rateLimit.blockedUntil.toLocaleTimeString("es", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "15 minutos"
    return {
      error: `Cuenta bloqueada por demasiados intentos fallidos. Intente nuevamente después de las ${blockedTime}.`,
      remainingAttempts: 0,
    }
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" })
  } catch (error) {
    if (error instanceof AuthError) {
      recordFailedAttempt(email)
      const updated = checkRateLimit(email)

      if (!updated.allowed) {
        return {
          error: `Cuenta bloqueada después de ${MAX_LOGIN_ATTEMPTS} intentos fallidos. Intente en 15 minutos.`,
          remainingAttempts: 0,
        }
      }

      return {
        error: "Email o contraseña incorrectos.",
        remainingAttempts: updated.remainingAttempts,
      }
    }
    // Successful sign-in throws a NEXT_REDIRECT — clear attempts and re-throw
    clearAttempts(email)
    throw error
  }

  return null
}

export async function githubSignIn() {
  await signIn("github", { redirectTo: "/dashboard" })
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" })
}
