import { useCurrentUser } from '../store'
import { navigate } from '../router'
import { Button, Card } from '../components/UI'
import { Icon } from '../components/Icon'

export function RegistrationSuccessPage() {
  const user = useCurrentUser()
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50 via-white to-white px-4 py-8">
      <div className="w-full max-w-sm">
        <Card className="p-7 text-center shadow-float" >
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <Icon name="user" size={38} />
            <span className="-ml-3 mt-10 rounded-full bg-emerald-600 p-1 text-white"><Icon name="check" size={15} /></span>
          </div>
          <h1 className="mt-5 text-2xl font-bold text-gray-900">Registration Successful!</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Welcome{user ? `, ${user.name.split(' ')[0]}` : ''}. Your account is ready and you’re logged in.
          </p>
          <Button full className="mt-6" onClick={() => navigate('/')}>OK</Button>
        </Card>
        <p className="mt-4 text-center text-xs text-gray-400">You’ll go straight to your WayWeGo home page.</p>
      </div>
    </div>
  )
}
