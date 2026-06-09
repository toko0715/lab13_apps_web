import Link from "next/link"
import { auth } from "@/auth"

export default async function HomePage() {
  const session = await auth()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <div className="max-w-lg space-y-6">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white text-3xl shadow-lg">
          🔐
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-gray-900">
          NextAuth.js Demo
        </h1>

        <p className="text-lg text-gray-600">
          Autenticación con credenciales, bcrypt, bloqueo por intentos fallidos
          y proveedor OAuth de GitHub.
        </p>

        {session?.user ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-500">
              Sesión activa como <strong>{session.user.email}</strong>
            </p>
            <Link
              href="/dashboard"
              className="inline-block rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
            >
              Ir al Dashboard →
            </Link>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/login"
              className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Crear cuenta
            </Link>
          </div>
        )}

        <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-left">
          {[
            "CredentialsProvider",
            "GitHubProvider",
            "bcrypt (salt 12)",
            "Bloqueo por intentos",
            "JWT sessions",
            "Middleware protegido",
          ].map((feature) => (
            <div
              key={feature}
              className="rounded-lg bg-white border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 shadow-sm"
            >
              ✓ {feature}
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
