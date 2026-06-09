import { auth } from "@/auth"
import { signOutAction } from "@/app/actions/auth"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const { user } = session
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : user.email?.[0]?.toUpperCase() ?? "?"

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <span className="text-lg font-semibold text-gray-900">Dashboard</span>
        <form action={signOutAction}>
          <button
            type="submit"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cerrar sesión
          </button>
        </form>
      </nav>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        {/* Welcome card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 flex items-center gap-6">
          <div className="flex-shrink-0 h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-2xl font-bold text-white">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              ¡Bienvenido, {user.name ?? "usuario"}!
            </h1>
            <p className="text-gray-500 mt-1">{user.email}</p>
          </div>
        </div>

        {/* Session info */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">
            Información de sesión
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoRow label="Nombre" value={user.name ?? "—"} />
            <InfoRow label="Email" value={user.email ?? "—"} />
            <InfoRow label="ID de usuario" value={user.id ?? "—"} mono />
            <InfoRow
              label="Imagen"
              value={user.image ? "Disponible (OAuth)" : "No disponible"}
            />
          </dl>
        </div>

        {/* Auth method badge */}
        <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
          <p className="text-sm text-indigo-800">
            <span className="font-semibold">Autenticado con NextAuth.js — </span>
            sesión JWT activa. La ruta <code className="bg-indigo-100 px-1 rounded">/dashboard</code>{" "}
            está protegida por el middleware de autenticación.
          </p>
        </div>
      </div>
    </main>
  )
}

function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt>
      <dd
        className={`mt-1 text-sm text-gray-800 break-all ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  )
}
