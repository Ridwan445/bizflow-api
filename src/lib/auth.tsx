import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { SessionUser } from '../data/types'
import { delay, isValidEmail } from './format'

const STORAGE_KEY = 'bizflow.session'
const ACCOUNT_KEY = 'bizflow.account'

const DEMO_USER: SessionUser = {
  name: 'Adaeze Okafor',
  email: 'adaeze@bizflow.ng',
  role: 'OWNER',
  businessName: 'Adaeze Retail Ltd',
  businessEmail: 'hello@adaezeretail.ng',
  businessPhone: '+234 803 555 0142',
  businessAddress: '14B Adeola Odeku Street, Victoria Island, Lagos',
}

interface StoredAccount {
  name: string
  email: string
  businessName: string
}

interface AuthContextValue {
  user: SessionUser | null
  signIn: (email: string, password: string, remember: boolean) => Promise<void>
  signUp: (input: { businessName: string; name: string; email: string; password: string }) => Promise<void>
  signOut: () => void
  updateProfile: (patch: Partial<SessionUser>) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as SessionUser) : null
  } catch {
    return null
  }
}

function readAccount(email: string): StoredAccount | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    if (!raw) return null
    const account = JSON.parse(raw) as StoredAccount
    return account.email === email ? account : null
  } catch {
    return null
  }
}

function persistSession(user: SessionUser, remember = true) {
  const target = remember ? localStorage : sessionStorage
  const other = remember ? sessionStorage : localStorage
  other.removeItem(STORAGE_KEY)
  target.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(() => readStoredSession())

  const signIn = useCallback(async (email: string, password: string, remember: boolean) => {
    const normalized = email.trim().toLowerCase()
    if (!isValidEmail(normalized)) throw new Error('Enter a valid email address.')
    if (password.length < 6) throw new Error('Password must be at least 6 characters.')
    await delay(700)

    const account = readAccount(normalized)
    const nextUser: SessionUser = account
      ? { ...DEMO_USER, name: account.name, email: account.email, businessName: account.businessName }
      : normalized === DEMO_USER.email
        ? DEMO_USER
        : {
            ...DEMO_USER,
            name: normalized.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            email: normalized,
            businessName: 'My Business',
          }

    setUser(nextUser)
    persistSession(nextUser, remember)
  }, [])

  const signUp = useCallback(
    async (input: { businessName: string; name: string; email: string; password: string }) => {
      const normalized = input.email.trim().toLowerCase()
      if (!isValidEmail(normalized)) throw new Error('Enter a valid email address.')
      if (input.password.length < 8) throw new Error('Password must be at least 8 characters.')
      await delay(900)

      const account: StoredAccount = {
        name: input.name.trim(),
        email: normalized,
        businessName: input.businessName.trim(),
      }
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))

      const nextUser: SessionUser = {
        ...DEMO_USER,
        name: account.name,
        email: account.email,
        businessName: account.businessName,
      }
      setUser(nextUser)
      persistSession(nextUser, true)
    },
    [],
  )

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }, [])

  const updateProfile = useCallback((patch: Partial<SessionUser>) => {
    setUser((current) => {
      if (!current) return current
      const next = { ...current, ...patch }
      const remember = Boolean(localStorage.getItem(STORAGE_KEY))
      persistSession(next, remember)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ user, signIn, signUp, signOut, updateProfile }),
    [user, signIn, signUp, signOut, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export const DEMO_CREDENTIALS = { email: DEMO_USER.email, password: 'demo1234' }
