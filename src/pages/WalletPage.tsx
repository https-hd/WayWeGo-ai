import { useState, type FormEvent } from 'react'
import { useAppStore, useCurrentUser } from '../store'
import { navigate } from '../router'
import { money } from '../utils'
import type { PaymentCard } from '../types'
import { Badge, Button, Card, Field, PageHeader, SelectInput, TextInput } from '../components/UI'
import { Icon } from '../components/Icon'

const brandLabel = (brand: PaymentCard['brand']) => brand === 'applepay' ? 'Apple Pay' : brand === 'googlepay' ? 'Google Pay' : brand === 'visa' ? 'Visa' : 'Mastercard'

export function WalletPage() {
  const user = useCurrentUser()
  const topUp = useAppStore((state) => state.topUp)
  const addCard = useAppStore((state) => state.addCard)
  const setDefaultCard = useAppStore((state) => state.setDefaultCard)
  const [amount, setAmount] = useState(20)
  const [method, setMethod] = useState(user?.wallet.cards.find((card) => card.default)?.id || 'applepay')
  const [showAdd, setShowAdd] = useState(false)
  const [card, setCard] = useState({ brand: 'visa' as PaymentCard['brand'], last4: '', holder: user?.name || '', setDefault: false })
  const [error, setError] = useState('')
  if (!user) return null

  const submitTopUp = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const result = topUp(amount, method)
    if (result.ok) setAmount(20)
    else setError(result.message)
  }
  const submitCard = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    const result = addCard(card)
    if (result.ok) {
      setShowAdd(false)
      setCard({ ...card, last4: '', setDefault: false })
    } else setError(result.message)
  }

  return (
    <div>
      <PageHeader title="Wallet" subtitle="Top up and manage payments" onBack={() => navigate('/')} />
      <div className="space-y-5 px-4 py-5">
        <Card className="bg-gradient-to-br from-brand-900 to-brand-700 p-5 text-white">
          <div className="flex items-center justify-between"><p className="text-sm text-brand-100">Available balance</p><Icon name="wallet" size={25} /></div><p className="mt-2 text-3xl font-extrabold">{money(user.wallet.balance)}</p><p className="mt-2 text-xs text-brand-100">WayWeGo demo wallet · no real money</p>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-ink-900">Top up wallet</h2>
          <form onSubmit={submitTopUp} className="mt-4 space-y-4">
            <Field label="Amount (AED)"><TextInput type="number" min="1" max="5000" step="0.01" value={amount} onChange={(event) => setAmount(Number(event.target.value))} required /></Field>
            <div className="grid grid-cols-4 gap-2">{[10, 20, 50, 100].map((value) => <button key={value} type="button" onClick={() => setAmount(value)} className="rounded-xl border border-[#e3ebe3] py-2.5 text-xs font-semibold text-gray-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800">+{value}</button>)}</div>
            <Field label="Payment method"><SelectInput value={method} onChange={(event) => setMethod(event.target.value)}>{user.wallet.cards.map((item) => <option key={item.id} value={item.id}>{brandLabel(item.brand)}{item.last4 ? ` •••• ${item.last4}` : ''}{item.default ? ' (default)' : ''}</option>)}<option value="applepay">Apple Pay</option><option value="googlepay">Google Pay</option></SelectInput></Field>
            {error && <p className="rounded-2xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
            <Button type="submit" full><Icon name="plus" size={17} />Add {money(amount || 0)}</Button>
            <p className="text-center text-[11px] text-gray-400">Demo top-up only. No payment provider is contacted.</p>
          </form>
        </Card>

        <section>
          <div className="mb-3 flex items-center justify-between"><h2 className="text-base font-bold text-ink-900">Payment methods</h2><Button variant="ghost" className="px-2" onClick={() => { setShowAdd(!showAdd); setError('') }}><Icon name={showAdd ? 'close' : 'plus'} size={17} />{showAdd ? 'Close' : 'Add'}</Button></div>
          {showAdd && <Card className="mb-3"><form onSubmit={submitCard} className="space-y-3"><Field label="Method"><SelectInput value={card.brand} onChange={(event) => setCard({ ...card, brand: event.target.value as PaymentCard['brand'] })}><option value="visa">Visa</option><option value="mastercard">Mastercard</option><option value="applepay">Apple Pay</option><option value="googlepay">Google Pay</option></SelectInput></Field><Field label="Cardholder"><TextInput value={card.holder} onChange={(event) => setCard({ ...card, holder: event.target.value })} required /></Field>{(card.brand === 'visa' || card.brand === 'mastercard') && <Field label="Last 4 digits" hint="For this demo, only the last four digits are stored."><TextInput inputMode="numeric" maxLength={4} value={card.last4} onChange={(event) => setCard({ ...card, last4: event.target.value.replace(/\D/g, '') })} placeholder="4242" required /></Field>}<label className="flex items-center gap-2 text-sm text-gray-600"><input type="checkbox" checked={card.setDefault} onChange={(event) => setCard({ ...card, setDefault: event.target.checked })} className="h-4 w-4 accent-brand-600" />Make default</label><Button type="submit" full>Save payment method</Button></form></Card>}
          <div className="space-y-2">{user.wallet.cards.length === 0 ? <Card className="text-sm text-gray-500">No saved payment methods yet. Add one or use Apple Pay / Google Pay above.</Card> : user.wallet.cards.map((item) => <Card key={item.id} className="flex items-center gap-3 p-3"><span className="rounded-2xl bg-brand-50 p-2.5 text-brand-700"><Icon name="wallet" size={18} /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink-800">{brandLabel(item.brand)}{item.last4 ? ` •••• ${item.last4}` : ''}</p><p className="text-xs text-gray-400">{item.holder}</p></div>{item.default ? <Badge tone="brand">Default</Badge> : <button type="button" onClick={() => setDefaultCard(item.id)} className="text-xs font-semibold text-brand-600">Make default</button>}</Card>)}</div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-ink-900">Activity</h2>
          <Card className="p-0 divide-y divide-gray-100">{user.wallet.transactions.length === 0 ? <p className="p-4 text-sm text-gray-500">No transactions yet.</p> : user.wallet.transactions.map((transaction) => <div key={transaction.id} className="flex items-start gap-3 p-4"><span className={`rounded-lg p-2 ${transaction.type === 'charge' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}><Icon name={transaction.type === 'charge' ? 'car' : transaction.type === 'refund' ? 'back' : 'plus'} size={17} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium capitalize text-ink-800">{transaction.type}</p><p className="mt-0.5 text-xs leading-relaxed text-gray-500">{transaction.note}</p><p className="mt-1 text-[11px] text-gray-400">{new Date(transaction.at).toLocaleString('en-AE', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p></div><p className={`text-sm font-bold ${transaction.type === 'charge' ? 'text-red-600' : 'text-emerald-600'}`}>{transaction.type === 'charge' ? '−' : '+'}{money(transaction.amount)}</p></div>)}</Card>
        </section>
      </div>
    </div>
  )
}
