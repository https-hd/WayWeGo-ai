import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { Avatar, Badge, Button, Card, EmptyState, PageHeader } from '../components/UI'
import { Icon } from '../components/Icon'

export function UserProfilePage({ userId }: { userId: string }) {
  const user = useAppStore((state) => state.users.find((item) => item.id === userId))
  const currentUser = useCurrentUser()

  if (!user) {
    return <div><PageHeader title="Profile not found" onBack={() => navigate('/requests')} /><div className="p-4"><EmptyState title="This profile is unavailable" description="The person may have been removed from this local demo." action={<Button onClick={() => navigate('/requests')}>Back to requests</Button>} /></div></div>
  }

  const isOwnProfile = currentUser?.id === user.id
  const tripCount = (user.tripsTaken || 0) + (user.tripsGiven || 0)

  return (
    <div>
      <PageHeader title="Community profile" subtitle="A little about this WayWeGo member" onBack={() => navigate('/requests')} />
      <div className="space-y-4 px-4 py-5">
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <Avatar name={user.name} size="lg" userId={user.id} src={user.avatarUrl} />
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-bold text-ink-900">{user.name}</h2>
              <p className="mt-1 text-sm text-gray-500">{user.university}</p>
              <div className="mt-2 flex flex-wrap gap-1">{user.roles.map((role) => <Badge key={role} tone="brand">{role}</Badge>)}<Badge tone="green">★ {user.rating.toFixed(1)}</Badge></div>
            </div>
          </div>
          {isOwnProfile && <Button variant="secondary" full className="mt-4" onClick={() => navigate('/profile')}>Edit my profile</Button>}
        </Card>

        <div className="grid grid-cols-3 gap-2">
          <Card className="p-3 text-center"><p className="text-lg font-bold text-brand-700">{tripCount}</p><p className="mt-1 text-[11px] text-gray-500">Carpool trips</p></Card>
          <Card className="p-3 text-center"><p className="text-lg font-bold text-emerald-700">{(user.co2Saved || 0).toFixed(1)} kg</p><p className="mt-1 text-[11px] text-gray-500">CO₂ saved</p></Card>
          <Card className="p-3 text-center"><p className="text-lg font-bold text-brand-700">{user.rating.toFixed(1)}</p><p className="mt-1 text-[11px] text-gray-500">Rating</p></Card>
        </div>

        <Card>
          <h3 className="flex items-center gap-2 text-base font-bold text-ink-900"><Icon name="user" size={18} />About</h3>
          <dl className="mt-3 space-y-3 text-sm">
            <div className="flex items-start justify-between gap-4"><dt className="text-gray-500">Home emirate</dt><dd className="text-right font-medium text-ink-800">{user.emirate}</dd></div>
            <div className="flex items-start justify-between gap-4"><dt className="text-gray-500">University</dt><dd className="max-w-[65%] text-right font-medium text-ink-800">{user.university}</dd></div>
            <div className="flex items-start justify-between gap-4"><dt className="text-gray-500">Eco credits</dt><dd className="text-right font-medium text-emerald-700">{(user.ecoCredits || 0).toFixed(2)}</dd></div>
          </dl>
        </Card>

        {user.driver && (
          <Card>
            <div className="flex items-center justify-between gap-3"><h3 className="flex items-center gap-2 text-base font-bold text-ink-900"><Icon name="car" size={18} />Driver & car</h3><Badge tone={user.driver.verified ? 'green' : 'amber'}>{user.driver.verified ? 'Verified' : 'Pending'}</Badge></div>
            <p className="mt-3 font-semibold text-ink-800">{user.driver.car.make} {user.driver.car.model}</p>
            <p className="mt-1 text-sm text-gray-500">{user.driver.car.color} · {user.driver.car.plate} · {user.driver.car.emirate}</p>
            <p className="mt-1 text-xs text-gray-500">{user.driver.car.seats} seats · Driver rating {user.driver.rating.toFixed(1)}</p>
          </Card>
        )}

        <Button variant="secondary" full onClick={() => navigate('/requests')}>Back to requests</Button>
      </div>
    </div>
  )
}
