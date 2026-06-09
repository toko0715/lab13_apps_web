import bcrypt from "bcryptjs"

export interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

declare global {
  // eslint-disable-next-line no-var
  var __users: Map<string, User> | undefined
}

function getStore(): Map<string, User> {
  if (!global.__users) {
    global.__users = new Map()
  }
  return global.__users
}

export async function getUserByEmail(email: string): Promise<User | undefined> {
  return getStore().get(email.toLowerCase())
}

export async function createUser(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const store = getStore()
  const normalizedEmail = email.toLowerCase()

  if (store.has(normalizedEmail)) {
    throw new Error("El email ya está en uso")
  }

  const hashedPassword = await bcrypt.hash(password, 12)
  const user: User = {
    id: crypto.randomUUID(),
    name,
    email: normalizedEmail,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  }

  store.set(normalizedEmail, user)
  return user
}
