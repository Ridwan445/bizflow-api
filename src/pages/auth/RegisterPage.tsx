import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Building2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { useAuth } from '../../lib/auth'
import { useToast } from '../../components/ui/Toast'
import { isValidEmail } from '../../lib/format'

interface FormState {
  businessName: string
  name: string
  email: string
  password: string
  confirmPassword: string
}

const EMPTY: FormState = { businessName: '', name: '', email: '', password: '', confirmPassword: '' }

export default function RegisterPage() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | 'form', string>>>({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const update = (field: keyof FormState) => (event: ChangeEvent<HTMLInputElement>) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const next: Partial<Record<keyof FormState | 'form', string>> = {}
    if (!form.businessName.trim()) next.businessName = 'Enter your business name.'
    if (!form.name.trim()) next.name = "Enter the owner's full name."
    if (!form.email.trim()) next.email = 'Enter your email address.'
    else if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.'
    if (form.password.length < 8) next.password = 'Use at least 8 characters.'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.'

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await signUp({
        businessName: form.businessName,
        name: form.name,
        email: form.email,
        password: form.password,
      })
      toast({
        title: 'Business account created',
        description: 'Your demo workspace is ready to explore.',
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : 'Could not create your account.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">Create your business account</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Set up BizFlow for your business in under a minute.
        </p>
      </div>

      {errors.form ? (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-danger/20 bg-danger-light px-3 py-2.5 text-xs font-medium text-danger-dark" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {errors.form}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Business name"
          placeholder="e.g. Adaeze Retail Ltd"
          value={form.businessName}
          onChange={update('businessName')}
          error={errors.businessName}
          leftIcon={<Building2 className="h-4 w-4" />}
          autoComplete="organization"
        />
        <Input
          label="Owner's full name"
          placeholder="e.g. Adaeze Okafor"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          leftIcon={<User className="h-4 w-4" />}
          autoComplete="name"
        />
        <Input
          label="Email address"
          type="email"
          placeholder="you@business.com"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="At least 8 characters"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded-md p-1.5 text-ink-faint transition hover:bg-canvas hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        />
        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          error={errors.confirmPassword}
          leftIcon={<Lock className="h-4 w-4" />}
          autoComplete="new-password"
        />

        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          {submitting ? 'Creating account…' : 'Create business account'}
        </Button>
      </form>

      <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-faint">
        This is a frontend demo — accounts are stored in your browser only.
      </p>

      <div className="mt-5 border-t border-line pt-5 text-center">
        <p className="text-[13px] text-ink-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
