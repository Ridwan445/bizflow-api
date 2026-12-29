import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Mail, MailCheck } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { useToast } from '../../components/ui/Toast'
import { delay, isValidEmail } from '../../lib/format'

export default function ForgotPasswordPage() {
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!email.trim()) {
      setError('Enter your email address.')
      return
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setSubmitting(true)
    await delay(800)
    setSubmitting(false)
    setSentTo(email.trim())
  }

  if (sentTo) {
    return (
      <AuthLayout>
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 text-teal-700 ring-1 ring-teal-100">
            <MailCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-[22px] font-semibold tracking-tight text-ink">Check your inbox</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            If an account exists for <span className="font-semibold text-ink">{sentTo}</span>, a reset link is on its way.
          </p>
          <p className="mt-3 rounded-lg bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-ink-muted">
            Demo environment: no email is actually sent. In production this triggers the backend reset flow.
          </p>

          <Button
            variant="secondary"
            className="mt-5 w-full"
            onClick={() => toast({ title: 'Reset link resent', description: `A new link was sent to ${sentTo}.`, variant: 'info' })}
          >
            Resend reset link
          </Button>

          <Link to="/login" className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div className="mb-6">
        <h1 className="text-[22px] font-semibold tracking-tight text-ink">Reset your password</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          Enter the email linked to your BizFlow account and we'll send a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@business.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          error={error}
          leftIcon={<Mail className="h-4 w-4" />}
          autoComplete="email"
        />
        <Button type="submit" size="lg" className="w-full" loading={submitting}>
          {submitting ? 'Sending link…' : 'Send reset link'}
        </Button>
      </form>

      <div className="mt-5 border-t border-line pt-5 text-center">
        <Link to="/login" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to sign in
        </Link>
      </div>
    </AuthLayout>
  )
}
