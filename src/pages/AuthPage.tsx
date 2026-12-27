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
    <div className="min-h-screen bg-[#F6F7F2] px-4 py-6">
      <div className="mx-auto w-full max-w-md">
        <div className="relative mb-5 overflow-hidden rounded-[30px] bg-brand-900 text-white shadow-float">
          <img src="./images/waywego-hero.jpg" alt="A scenic road ready for a shared journey" className="h-48 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-900 via-brand-900/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-300 text-brand-900 shadow-card"><Icon name="leaf" size={23} /></div>
            <h1 className="text-3xl font-bold tracking-tight">WayWeGo</h1>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-brand-100">Sustainable carpooling for university students in Dubai &amp; Sharjah.</p>
          </div>
        </div>
        <Card className="p-5 sm:p-6">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">Welcome back</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink-900">Let’s go somewhere.</h2>
            <p className="mt-1 text-sm text-gray-500">Log in to continue your journey.</p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Email"><TextInput type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@university.ac.ae" autoComplete="email" required /></Field>
            <Field label="Password"><TextInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" autoComplete="current-password" required /></Field>
            {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
            <Button type="submit" full>Log in</Button>
          </form>
          <div className="mt-4 border-t border-[#e7ede6] pt-4">
            <Button variant="secondary" full onClick={() => { const result = loginDemo(); if (result.ok) navigate('/') }}>
              <Icon name="leaf" size={17} /> Explore the demo account
            </Button>
            <p className="mt-2 text-center text-xs text-gray-400">Demo: jen@waywego.demo · demo1234</p>
          </div>
          <div className="mt-5 text-center text-sm text-gray-500">
            New to WayWeGo?{' '}
            <button type="button" onClick={() => { setError(''); navigate('/auth/register') }} className="font-bold text-brand-700 hover:text-brand-900">Create account</button>
          </div>
        </Card>
        <p className="mt-5 text-center text-xs leading-relaxed text-gray-400">This is a local product demo. Passwords and payments are not connected to a real service.</p>
      </div>
    </div>
  )
}
