import { useState, type FormEvent } from 'react'
import { useAppStore } from '../store'
import { navigate, useRoute } from '../router'
import { Button, Card, Field, TextInput } from '../components/UI'
import { Icon } from '../components/Icon'
import { RegistrationFlow } from './RegistrationFlow'

export function AuthPage() {
  const { path } = useRoute()
  const [email, setEmail] = useState('jen@waywego.demo')
  const [password, setPassword] = useState('demo1234')
  const [error, setError] = useState('')
  const login = useAppStore((state) => state.login)
  const loginDemo = useAppStore((state) => state.loginDemo)

  if (path === '/auth/register') {
    return <RegistrationFlow onCancel={() => navigate('/auth')} />
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const result = login(email, password)
    if (result.ok) navigate('/')
    else setError(result.message)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-white to-white px-4 py-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-float"><Icon name="leaf" size={28} /></div>
          <h1 className="text-3xl font-extrabold tracking-tight text-brand-800">WayWeGo</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">Sustainable carpooling for university students in Dubai & Sharjah.</p>
        </div>
        <Card className="p-5">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-gray-900">Welcome back</h2>
            <p className="mt-1 text-sm text-gray-500">Log in to continue your journey.</p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email"><TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@university.ac.ae" autoComplete="email" required /></Field>
            <Field label="Password"><TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" autoComplete="current-password" required /></Field>
            {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
            <Button type="submit" full>Log in</Button>
          </form>
          <div className="mt-4 border-t border-gray-100 pt-4">
            <Button variant="secondary" full onClick={() => { const result = loginDemo(); if (result.ok) navigate('/') }}>
              <Icon name="leaf" size={17} /> Explore the demo account
            </Button>
            <p className="mt-2 text-center text-xs text-gray-400">Demo: jen@waywego.demo · demo1234</p>
          </div>
          <div className="mt-5 text-center text-sm text-gray-500">
            New to WayWeGo?{' '}
            <button type="button" onClick={() => { setError(''); navigate('/auth/register') }} className="font-semibold text-brand-600 hover:text-brand-700">Create account</button>
          </div>
        </Card>
        <p className="mt-5 text-center text-xs leading-relaxed text-gray-400">This is a local product demo. Passwords and payments are not connected to a real service.</p>
      </div>
    </div>
  )
}
