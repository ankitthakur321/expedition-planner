import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@apollo/client'
import {
  ME, GET_EXPEDITION, ADD_GEAR_ITEM, CLAIM_GEAR_ITEM,
  UNCLAIM_GEAR_ITEM, ADD_ITINERARY_DAY, ADD_EXPENSE
} from '../../apollo/queries'
import type { Expedition, GearItem, ItineraryDay, Expense } from '../../types'
import Btn from '../../components/Btn'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Badge from '../../components/Badge'
import ThemeToggle from '../../components/ThemeToggle'

const TABS = ['Itinerary', 'Gear', 'Expenses'] as const
type Tab = typeof TABS[number]

interface PageProps {
  theme: 'dark' | 'light'
  toggleTheme: () => void
}

export default function ExpeditionDetail({ theme, toggleTheme }: PageProps) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('Itinerary')

  // ALL queries must be here, before any early returns
  const { data, loading, refetch } = useQuery(GET_EXPEDITION, { variables: { id } })
  const { data: meData } = useQuery(ME)

  const exp: Expedition | undefined = data?.expedition
  const username: string = meData?.me?.username || ''

  // Early returns AFTER all hooks
  if (loading) return <div style={s.center}>Loading…</div>
  if (!exp)    return <div style={s.center}>Expedition not found.</div>

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(exp.inviteToken)
    alert(`Invite token copied!\n\n${exp.inviteToken}`)
  }
  const handleLogout = () => { localStorage.removeItem('jwt_token'); navigate('/login') }

  return (
    <div style={s.page}>
      {/* Topbar */}
      <div style={s.topbar}>
        <button style={s.backBtn} onClick={() => navigate('/')}>← Back</button>
        <div style={s.topbarCenter}>
          <span style={s.topTitle}>{exp.title}</span>
          <span style={s.topSub}>📍 {exp.destination}</span>
        </div>
        <div style={s.topbarRight}>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <Btn size="sm" onClick={handleCopyInvite}>📋 Invite</Btn>
          <div style={s.divider} />
          <div style={s.userChip}>
            <div style={s.currentAvatar}>
              {username.slice(0, 2).toUpperCase()}
            </div>
            <span style={s.username}>{username}</span>
          </div>
          <button onClick={handleLogout} style={s.logoutBtn} title="Logout">↩</button>
        </div>
      </div>

      {/* Stats strip */}
      <div style={s.statsStrip}>
        <div style={s.stat}><span style={s.statVal}>{exp.members?.length}</span><span style={s.statLbl}>Members</span></div>
        <div style={s.statDiv} />
        <div style={s.stat}><span style={s.statVal}>{exp.itinerary?.length}</span><span style={s.statLbl}>Days planned</span></div>
        <div style={s.statDiv} />
        <div style={s.stat}><span style={s.statVal}>{exp.gearList?.length}</span><span style={s.statLbl}>Gear items</span></div>
        <div style={s.statDiv} />
        <div style={s.stat}>
          <span style={s.statVal}>₹{exp.expenses?.reduce((sum, e) => sum + parseFloat(e.amount), 0).toFixed(0) || 0}</span>
          <span style={s.statLbl}>Total expenses</span>
        </div>
        <div style={s.statDiv} />
        <div style={s.stat}><span style={s.statVal}>{exp.startDate}</span><span style={s.statLbl}>Departure</span></div>
      </div>

      {/* Tabs */}
      <div style={s.tabBar}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...s.tabBtn, ...(tab === t ? s.tabActive : {}) }}>
            {t}
          </button>
        ))}
      </div>

      <div style={s.body}>
        {tab === 'Itinerary' && <ItineraryTab exp={exp} refetch={refetch} />}
        {tab === 'Gear'      && <GearTab      exp={exp} refetch={refetch} />}
        {tab === 'Expenses'  && <ExpensesTab  exp={exp} refetch={refetch} />}
      </div>
    </div>
  )
}

// ── Itinerary Tab ──────────────────────────────────────────────────────────

interface TabProps { exp: Expedition; refetch: () => void }

function ItineraryTab({ exp, refetch }: TabProps) {
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ dayNumber: '', title: '', location: '', altitudeM: '', description: '' })
  const [error, setError] = useState('')

  const [addDay, { loading }] = useMutation(ADD_ITINERARY_DAY, {
    onCompleted: () => { setShow(false); setForm({ dayNumber: '', title: '', location: '', altitudeM: '', description: '' }); refetch() },
    onError: (err) => setError(err.message),
  })

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    addDay({ variables: {
      expeditionId: exp.id, dayNumber: parseInt(form.dayNumber), title: form.title,
      location: form.location, altitudeM: form.altitudeM ? parseInt(form.altitudeM) : null, description: form.description,
    }})
  }

  return (
    <div>
      <div style={s.tabHeader}>
        <h2 style={s.tabTitle}>Itinerary <span style={s.count}>{exp.itinerary?.length} days</span></h2>
        <Btn size="sm" variant="primary" onClick={() => setShow(!show)}>+ Add day</Btn>
      </div>
      {error && <div style={s.errBox}>{error}</div>}
      {show && (
        <Card style={{ marginBottom: '20px' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ width: '80px' }}><Input label="Day #" type="number" value={form.dayNumber}
                onChange={e => setForm({ ...form, dayNumber: e.target.value })} required /></div>
              <div style={{ flex: 1 }}><Input label="Title" placeholder="Acclimatization at base camp" value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 2 }}><Input label="Location" placeholder="Kaza" value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })} /></div>
              <div style={{ flex: 1 }}><Input label="Altitude (m)" type="number" placeholder="3800" value={form.altitudeM}
                onChange={e => setForm({ ...form, altitudeM: e.target.value })} /></div>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label>Notes</label>
              <textarea rows={3} value={form.description} placeholder="What's planned for this day…"
                onChange={e => setForm({ ...form, description: e.target.value })}
                style={{ width: '100%', background: 'var(--bg)', border: '1px solid var(--border-md)', borderRadius: 'var(--radius-md)', color: 'var(--text-1)', padding: '10px 14px', resize: 'vertical', outline: 'none', fontFamily: 'var(--font-body)' }} />
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <Btn onClick={() => setShow(false)}>Cancel</Btn>
              <Btn variant="primary" loading={loading} type="submit">Add day</Btn>
            </div>
          </form>
        </Card>
      )}
      {exp.itinerary?.length === 0 && <p style={s.empty}>No days planned yet. Add your first itinerary day.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {exp.itinerary?.map((day: ItineraryDay) => (
          <Card key={day.id} style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
            <div style={s.dayBadge}>
              <span style={s.dayNum}>{day.dayNumber}</span>
              <span style={s.dayLbl}>Day</span>
            </div>
            <div style={{ flex: 1 }}>
              <p style={s.dayTitle}>{day.title}</p>
              {(day.location || day.altitudeM) && (
                <p style={s.dayMeta}>
                  {day.location && `📍 ${day.location}`}
                  {day.altitudeM && <Badge color="amber">{day.altitudeM}m</Badge>}
                </p>
              )}
              {day.description && <p style={s.dayDesc}>{day.description}</p>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ── Gear Tab ───────────────────────────────────────────────────────────────

function GearTab({ exp, refetch }: TabProps) {
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ name: '', quantity: 1 })
  const [error, setError] = useState('')
  const currentUserId = getUserId()

  const [addGear, { loading }] = useMutation(ADD_GEAR_ITEM, {
    onCompleted: () => { setShow(false); setForm({ name: '', quantity: 1 }); refetch() },
    onError: (err) => setError(err.message),
  })
  const [claimGear]   = useMutation(CLAIM_GEAR_ITEM,   { onCompleted: refetch })
  const [unclaimGear] = useMutation(UNCLAIM_GEAR_ITEM, { onCompleted: refetch })

  const claimed   = exp.gearList?.filter((i: GearItem) => i.claimedBy)  || []
  const unclaimed = exp.gearList?.filter((i: GearItem) => !i.claimedBy) || []

  return (
    <div>
      <div style={s.tabHeader}>
        <h2 style={s.tabTitle}>
          Gear checklist
          <span style={s.count}>{claimed.length}/{exp.gearList?.length} claimed</span>
        </h2>
        <Btn size="sm" variant="primary" onClick={() => setShow(!show)}>+ Add item</Btn>
      </div>
      {error && <div style={s.errBox}>{error}</div>}
      {show && (
        <Card style={{ marginBottom: '20px' }}>
          <form onSubmit={(e) => { e.preventDefault(); addGear({ variables: { expeditionId: exp.id, name: form.name, quantity: form.quantity } }) }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 3 }}><Input label="Item name" placeholder="Down sleeping bag" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
              <div style={{ flex: 1 }}><Input label="Qty" type="number" min="1" value={form.quantity}
                onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) })} /></div>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <Btn onClick={() => setShow(false)}>Cancel</Btn>
              <Btn variant="primary" loading={loading} type="submit">Add item</Btn>
            </div>
          </form>
        </Card>
      )}

      {exp.gearList?.length === 0 && <p style={s.empty}>No gear items yet. Add what your team needs to bring.</p>}

      {unclaimed.length > 0 && (
        <>
          <p style={s.gearSection}>Unclaimed</p>
          {unclaimed.map((item: GearItem) => (
            <div key={item.id} style={s.gearRow}>
              <span style={s.gearName}>{item.name}</span>
              <span style={s.gearQty}>× {item.quantity}</span>
              <div style={{ marginLeft: 'auto' }}>
                <Btn size="sm" variant="primary" onClick={() => claimGear({ variables: { gearItemId: item.id } })}>Claim</Btn>
              </div>
            </div>
          ))}
        </>
      )}

      {claimed.length > 0 && (
        <>
          <p style={{ ...s.gearSection, marginTop: '24px' }}>Claimed</p>
          {claimed.map((item: GearItem) => {
            const isMine = item.claimedBy?.id === currentUserId
            return (
              <div key={item.id} style={{ ...s.gearRow, opacity: 0.8 }}>
                <span style={{ ...s.gearName, textDecoration: 'line-through', color: 'var(--text-2)' }}>{item.name}</span>
                <span style={s.gearQty}>× {item.quantity}</span>
                <Badge color="green">✓ {item.claimedBy?.username}</Badge>
                {isMine && (
                  <Btn size="sm" onClick={() => unclaimGear({ variables: { gearItemId: item.id } })}>Unclaim</Btn>
                )}
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

// ── Expenses Tab ───────────────────────────────────────────────────────────

function ExpensesTab({ exp, refetch }: TabProps) {
  const [show, setShow] = useState(false)
  const [form, setForm] = useState({ description: '', amount: '', splitAmong: [] as string[] })
  const [error, setError] = useState('')

  const [addExpense, { loading }] = useMutation(ADD_EXPENSE, {
    onCompleted: () => { setShow(false); setForm({ description: '', amount: '', splitAmong: [] }); refetch() },
    onError: (err) => setError(err.message),
  })

  const toggleSplit = (userId: string) => setForm(f => ({
    ...f,
    splitAmong: f.splitAmong.includes(userId) ? f.splitAmong.filter(id => id !== userId) : [...f.splitAmong, userId],
  }))

  const total = exp.expenses?.reduce((sum, e) => sum + parseFloat(e.amount), 0) || 0

  return (
    <div>
      <div style={s.tabHeader}>
        <h2 style={s.tabTitle}>Expenses <span style={s.count}>{exp.expenses?.length} entries</span></h2>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={s.totalChip}>Total ₹{total.toFixed(2)}</span>
          <Btn size="sm" variant="primary" onClick={() => setShow(!show)}>+ Add</Btn>
        </div>
      </div>
      {error && <div style={s.errBox}>{error}</div>}
      {show && (
        <Card style={{ marginBottom: '20px' }}>
          <form onSubmit={(e) => { e.preventDefault(); addExpense({ variables: { expeditionId: exp.id, description: form.description, amount: parseFloat(form.amount), splitAmong: form.splitAmong } }) }}>
            <Input label="Description" placeholder="Campsite fee" value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })} required />
            <Input label="Amount (₹)" type="number" step="0.01" placeholder="0.00" value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })} required />
            <div style={{ marginBottom: '16px' }}>
              <label>Split among</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                {exp.members?.map(m => (
                  <label key={m.id} style={s.splitChip}>
                    <input type="checkbox" checked={form.splitAmong.includes(m.user.id)}
                      onChange={() => toggleSplit(m.user.id)} style={{ width: 'auto', marginRight: '6px' }} />
                    {m.user.username}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <Btn onClick={() => setShow(false)}>Cancel</Btn>
              <Btn variant="primary" loading={loading} type="submit">Add expense</Btn>
            </div>
          </form>
        </Card>
      )}
      {exp.expenses?.length === 0 && <p style={s.empty}>No expenses recorded yet.</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {exp.expenses?.map((expense: Expense) => (
          <Card key={expense.id} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={s.expenseIcon}>₹</div>
            <div style={{ flex: 1 }}>
              <p style={s.expenseDesc}>{expense.description}</p>
              <p style={s.expenseMeta}>Paid by <strong>{expense.paidBy.username}</strong> · split with {expense.splitAmong?.map(u => u.username).join(', ')}</p>
            </div>
            <span style={s.expenseAmt}>₹{parseFloat(expense.amount).toFixed(2)}</span>
          </Card>
        ))}
      </div>
    </div>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────

function getUserId(): string | null {
  try {
    const token = localStorage.getItem('jwt_token')
    if (!token) return null
    const payload = JSON.parse(atob(token.split('.')[1])) as { user_id?: string; id?: string }
    return String(payload.user_id ?? payload.id ?? null)
  } catch { return null }
}

// ── Styles ─────────────────────────────────────────────────────────────────

const s: Record<string, React.CSSProperties> = {
  page:       { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  center:     { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-2)' },
  topbar:     { display: 'flex', alignItems: 'center', padding: '0 32px', height: '60px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 100, gap: '16px' },
  backBtn:    { background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: '14px', padding: '6px 0', whiteSpace: 'nowrap' },
  topbarCenter:{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px', overflow: 'hidden' },
  topTitle:   { fontWeight: 600, fontSize: '15px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  topSub:     { fontSize: '13px', color: 'var(--text-2)', whiteSpace: 'nowrap' },
  topbarRight:{ display: 'flex', alignItems: 'center', gap: '8px' },
  avatar:     { width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 600 },
  statsStrip: { display: 'flex', alignItems: 'center', padding: '0 32px', background: 'var(--bg-card)', borderBottom: '1px solid var(--border)', overflowX: 'auto' },
  stat:       { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px 24px', gap: '2px' },
  statVal:    { fontSize: '18px', fontWeight: 600, color: 'var(--text-1)' },
  statLbl:    { fontSize: '11px', color: 'var(--text-2)', whiteSpace: 'nowrap' },
  statDiv:    { width: '1px', height: '32px', background: 'var(--border)', flexShrink: 0 },
  tabBar:     { display: 'flex', padding: '0 32px', borderBottom: '1px solid var(--border)', background: 'var(--bg)' },
  tabBtn:     { padding: '14px 20px', background: 'none', border: 'none', borderBottom: '2px solid transparent', color: 'var(--text-2)', cursor: 'pointer', fontSize: '14px', fontFamily: 'var(--font-body)' },
  tabActive:  { borderBottom: '2px solid var(--accent)', color: 'var(--accent)', fontWeight: 500 },
  body:       { maxWidth: '820px', margin: '0 auto', padding: '36px 24px', width: '100%' },
  tabHeader:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  tabTitle:   { fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px' },
  count:      { fontSize: '13px', fontWeight: 400, color: 'var(--text-2)', background: 'var(--bg-card)', padding: '2px 8px', borderRadius: '20px', border: '1px solid var(--border)' },
  errBox:     { background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '13px', color: 'var(--danger)', marginBottom: '16px' },
  empty:      { color: 'var(--text-2)', fontSize: '14px', textAlign: 'center', padding: '40px' },
  dayBadge:   { display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--accent-dim)', borderRadius: 'var(--radius-md)', padding: '8px 14px', minWidth: '52px' },
  dayNum:     { fontSize: '20px', fontWeight: 600, color: 'var(--accent)', lineHeight: 1 },
  dayLbl:     { fontSize: '10px', color: 'var(--accent)', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.05em' },
  dayTitle:   { fontWeight: 500, fontSize: '15px', marginBottom: '6px' },
  dayMeta:    { fontSize: '13px', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  dayDesc:    { fontSize: '13px', color: 'var(--text-2)', marginTop: '8px', lineHeight: 1.6 },
  gearSection:{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)', marginBottom: '8px' },
  gearRow:    { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'var(--bg-card)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: '6px' },
  gearName:   { fontWeight: 500, fontSize: '14px', flex: 1 },
  gearQty:    { fontSize: '13px', color: 'var(--text-2)' },
  totalChip:  { fontSize: '13px', fontWeight: 600, color: 'var(--success)', background: 'rgba(63,185,80,0.1)', padding: '4px 12px', borderRadius: '20px' },
  splitChip:  { display: 'flex', alignItems: 'center', padding: '6px 12px', background: 'var(--bg)', border: '1px solid var(--border-md)', borderRadius: 'var(--radius-md)', fontSize: '13px', cursor: 'pointer', color: 'var(--text-1)' },
  expenseIcon:{ width: '36px', height: '36px', borderRadius: 'var(--radius-md)', background: 'rgba(63,185,80,0.12)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '16px', flexShrink: 0 },
  expenseDesc:{ fontWeight: 500, fontSize: '14px', marginBottom: '2px' },
  expenseMeta:{ fontSize: '12px', color: 'var(--text-2)' },
  expenseAmt: { fontWeight: 600, fontSize: '16px', color: 'var(--text-1)', whiteSpace: 'nowrap' },
  divider:       { width: '1px', height: '24px', background: 'var(--border-md)', margin: '0 4px' },
  userChip:      { display: 'flex', alignItems: 'center', gap: '8px' },
  currentAvatar: { width: '30px', height: '30px', borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 600, flexShrink: 0 },
  username:      { fontSize: '13px', fontWeight: 500, color: 'var(--text-1)' },
  logoutBtn:  { background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '13px', padding: '6px 8px' },
}