import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import { useNavigate } from 'react-router-dom'
import { ME, MY_EXPEDITIONS, CREATE_EXPEDITION, JOIN_EXPEDITION } from '../../apollo/queries'
import type { Expedition } from '../../types'
import Btn from '../../components/Btn'
import Card from '../../components/Card'
import Input from '../../components/Input'
import Badge from '../../components/Badge'
import ThemeToggle from '../../components/ThemeToggle'


interface PageProps {
  theme: 'dark' | 'light'
  toggleTheme: () => void
}

export default function Dashboard({ theme, toggleTheme }: PageProps) {
  const navigate = useNavigate()
  const [modal, setModal] = useState<'create' | 'join' | null>(null)
  const [joinToken, setJoinToken] = useState('')
  const [form, setForm] = useState({ title: '', destination: '', startDate: '', endDate: '' })
  const [error, setError] = useState('')

  const { data, loading, refetch } = useQuery(MY_EXPEDITIONS)

  const { data: meData } = useQuery(ME)
  const username: string = meData?.me?.username || ''

  const [createExpedition, { loading: creating }] = useMutation(CREATE_EXPEDITION, {
    onCompleted: () => { setModal(null); setForm({ title: '', destination: '', startDate: '', endDate: '' }); refetch() },
    onError: (err) => setError(err.message),
  })

  const [joinExpedition, { loading: joining }] = useMutation(JOIN_EXPEDITION, {
    onCompleted: () => { setModal(null); setJoinToken(''); refetch() },
    onError: (err) => setError(err.message),
  })

  const handleCreate = (e: React.SyntheticEvent<HTMLFormElement>) => { e.preventDefault(); setError(''); createExpedition({ variables: form }) }
  const handleJoin   = (e: React.SyntheticEvent<HTMLFormElement>) => { e.preventDefault(); setError(''); joinExpedition({ variables: { token: joinToken } }) }
  const handleLogout = () => { localStorage.removeItem('jwt_token'); navigate('/login') }

  const handleCopy = (e: React.MouseEvent<HTMLButtonElement>, token: string) => {
    e.stopPropagation()
    navigator.clipboard.writeText(token)
    const btn = e.currentTarget
    btn.textContent = '✓ Copied'
    setTimeout(() => { btn.textContent = 'Copy token' }, 1800)
  }

  const getDuration = (start: string, end: string) => {
    const days = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000)
    return `${days} day${days !== 1 ? 's' : ''}`
  }

  return (
    <div style={s.page}>
      {/* Topbar */}
      <div style={s.topbar}>
        <div style={s.logo}>
          <span style={s.logoIcon}>⛰</span>
          <span style={s.logoText}>Expedition</span>
        </div>
        <div style={s.topbarRight}>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <Btn size="sm" onClick={() => { setModal('join'); setError('') }}>Join via invite</Btn>
          <Btn size="sm" variant="primary" onClick={() => { setModal('create'); setError('') }}>+ New expedition</Btn>
          <div style={s.divider} />
          <div style={s.userChip}>
            <div style={s.avatar}>
              {username.slice(0, 2).toUpperCase()}
            </div>
            <span style={s.username}>{username}</span>
          </div>
          <button onClick={handleLogout} style={s.logoutBtn} title="Logout">↩</button>
        </div>
      </div>

      <div style={s.body}>
        {/* Page heading */}
        <div style={s.heading}>
          <h1 style={s.h1}>Your expeditions</h1>
          <p style={s.subtext}>Plan trips, manage gear, and split expenses with your team.</p>
        </div>

        {/* Modal overlay */}
        {modal && (
          <div style={s.overlay} onClick={() => setModal(null)}>
            <Card style={s.modalCard} onClick={e => e?.stopPropagation()}>
              <h2 style={s.modalTitle}>{modal === 'create' ? 'New expedition' : 'Join an expedition'}</h2>
              {error && <div style={s.errBox}>{error}</div>}

              {modal === 'create' && (
                <form onSubmit={handleCreate}>
                  <Input label="Title" placeholder="Winter Spiti Trek" value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })} required />
                  <Input label="Destination" placeholder="Spiti Valley, Himachal Pradesh" value={form.destination}
                    onChange={e => setForm({ ...form, destination: e.target.value })} required />
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{ flex: 1 }}><Input label="Start date" type="date" value={form.startDate}
                      onChange={e => setForm({ ...form, startDate: e.target.value })} required /></div>
                    <div style={{ flex: 1 }}><Input label="End date" type="date" value={form.endDate}
                      onChange={e => setForm({ ...form, endDate: e.target.value })} required /></div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <Btn onClick={() => setModal(null)}>Cancel</Btn>
                    <Btn variant="primary" loading={creating} type="submit">Create expedition</Btn>
                  </div>
                </form>
              )}

              {modal === 'join' && (
                <form onSubmit={handleJoin}>
                  <Input label="Invite token" placeholder="Paste UUID token here" value={joinToken}
                    onChange={e => setJoinToken(e.target.value)} required />
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                    <Btn onClick={() => setModal(null)}>Cancel</Btn>
                    <Btn variant="primary" loading={joining} type="submit">Join expedition</Btn>
                  </div>
                </form>
              )}
            </Card>
          </div>
        )}

        {/* Expedition grid */}
        {loading && <p style={s.muted}>Loading expeditions…</p>}
        {!loading && !data?.myExpeditions?.length && (
          <div style={s.empty}>
            <span style={s.emptyIcon}>🗺</span>
            <p style={s.emptyTitle}>No expeditions yet</p>
            <p style={s.muted}>Create one or join via an invite token from your team.</p>
          </div>
        )}
        <div style={s.grid}>
          {data?.myExpeditions?.map((exp: Expedition) => (
            <Card key={exp.id} hoverable onClick={() => navigate(`/expedition/${exp.id}`)}>
              <div style={s.expTop}>
                <div>
                  <p style={s.expTitle}>{exp.title}</p>
                  <p style={s.expDest}>📍 {exp.destination}</p>
                </div>
                <Badge color="blue">{exp.members?.length} {exp.members?.length === 1 ? 'member' : 'members'}</Badge>
              </div>
              <div style={s.expMeta}>
                <span>🗓 {exp.startDate} → {exp.endDate}</span>
                {exp.startDate && exp.endDate && (
                  <Badge color="gray">{getDuration(exp.startDate, exp.endDate)}</Badge>
                )}
              </div>
              <div style={s.tokenRow}>
                <code style={s.token}>{String(exp.inviteToken).slice(0, 18)}…</code>
                <button style={s.copyBtn} onClick={(e) => handleCopy(e, exp.inviteToken)}>Copy token</button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  page:       { minHeight: '100vh', display: 'flex', flexDirection: 'column' },
  topbar:     { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', height: '60px', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)', position: 'sticky', top: 0, zIndex: 100 },
  logo:       { display: 'flex', alignItems: 'center', gap: '8px' },
  logoIcon:   { fontSize: '20px' },
  logoText:   { fontFamily: 'var(--font-disp)', fontSize: '20px', color: 'var(--text-1)' },
  topbarRight:{ display: 'flex', alignItems: 'center', gap: '10px' },
  logoutBtn:  { background: 'none', border: 'none', color: 'var(--text-3)', cursor: 'pointer', fontSize: '13px', padding: '6px 8px' },
  body:       { maxWidth: '1000px', margin: '0 auto', padding: '48px 24px', width: '100%' },
  heading:    { marginBottom: '36px' },
  h1:         { fontFamily: 'var(--font-disp)', fontSize: '32px', fontWeight: 400, marginBottom: '6px' },
  subtext:    { color: 'var(--text-2)', fontSize: '14px' },
  grid:       { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' },
  expTop:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' },
  expTitle:   { fontWeight: 600, fontSize: '16px', marginBottom: '4px', color: 'var(--text-1)' },
  expDest:    { fontSize: '13px', color: 'var(--text-2)' },
  expMeta:    { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-2)', marginBottom: '14px' },
  tokenRow:   { display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '14px', borderTop: '1px solid var(--border)' },
  token:      { fontSize: '11px', color: 'var(--text-3)', background: 'var(--bg)', padding: '3px 8px', borderRadius: 'var(--radius-sm)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  copyBtn:    { fontSize: '11px', background: 'transparent', border: '1px solid var(--border-md)', borderRadius: 'var(--radius-sm)', color: 'var(--text-2)', padding: '3px 10px', cursor: 'pointer', whiteSpace: 'nowrap' },
  overlay:    { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: '24px' },
  modalCard:  { width: '100%', maxWidth: '520px', padding: '32px' },
  modalTitle: { fontSize: '18px', fontWeight: 600, marginBottom: '20px' },
  errBox:     { background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '13px', color: 'var(--danger)', marginBottom: '16px' },
  empty:      { textAlign: 'center', padding: '64px 24px' },
  emptyIcon:  { fontSize: '48px', display: 'block', marginBottom: '16px' },
  emptyTitle: { fontSize: '18px', fontWeight: 600, marginBottom: '8px' },
  muted:      { color: 'var(--text-2)', fontSize: '14px' },
  divider:   { width: '1px', height: '24px', background: 'var(--border-md)', margin: '0 4px' },
  userChip:  { display: 'flex', alignItems: 'center', gap: '8px' },
  avatar:    { width: '30px', height: '30px', borderRadius: '50%', background: 'var(--accent-dim)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: 600, flexShrink: 0 },
  username:  { fontSize: '13px', fontWeight: 500, color: 'var(--text-1)' },
}