import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { db } from './db'

// The fallback is public (this repo is public), so it is only allowed outside production.
const DEV_ONLY_JWT_SECRET = 'disability-digest-local-dev-only'

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (secret) return secret
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production')
  }
  return DEV_ONLY_JWT_SECRET
}

export interface TokenPayload {
  userId: string
  email: string
  role: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, jwtSecret(), { expiresIn: '7d' })
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, jwtSecret()) as TokenPayload
  } catch (error) {
    return null
  }
}

export async function getCurrentUser() {
  try {
    const cookieStore = cookies()
    const token = cookieStore.get('dd_auth_token')?.value
    if (!token) return null

    const payload = verifyToken(token)
    if (!payload) return null

    const user = await db.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        facebookId: true,
        emailVerified: true,
        createdAt: true,
      },
    })

    if (!user || user.status === 'BANNED') return null
    return user
  } catch (error) {
    return null
  }
}

export function isStaff(user: { role: string } | null | undefined): boolean {
  return !!user && (user.role === 'ADMIN' || user.role === 'EDITOR')
}
